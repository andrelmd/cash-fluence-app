package com.andrelmd.cashfluence.lansync

import android.content.Context
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.net.wifi.WifiManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import java.io.BufferedInputStream
import java.io.BufferedOutputStream
import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.Inet4Address
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket
import java.net.URL
import java.nio.charset.StandardCharsets
import java.util.UUID
import java.util.concurrent.ConcurrentHashMap

private const val SERVICE_TYPE = "_cashfluence._tcp."
private const val REQUEST_TIMEOUT_MS = 15_000L

data class OutgoingResponse(val status: Int, val body: String)

class LanSyncNativeModule : Module() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private val pendingRequests = ConcurrentHashMap<String, CompletableDeferred<OutgoingResponse>>()
    private val serviceNameToDeviceId = ConcurrentHashMap<String, String>()

    private var serverSocket: ServerSocket? = null
    private var nsdManager: NsdManager? = null
    private var multicastLock: WifiManager.MulticastLock? = null
    private var registrationListener: NsdManager.RegistrationListener? = null
    private var discoveryListener: NsdManager.DiscoveryListener? = null
    private var registeredServiceName: String? = null

    private var localDeviceId: String = ""
    private var localDeviceName: String = "Mobile"
    private var localPlatform: String = "mobile"
    private var localHost: String = "0.0.0.0"
    private var localPort: Int = 0

    override fun definition() = ModuleDefinition {
        Name("LanSyncNative")

        Events("onPeerDiscovered", "onPeerLost", "onIncomingRequest")

        AsyncFunction("start") { options: Map<String, Any?> ->
            startInternal(options)
        }

        AsyncFunction("stop") {
            stopInternal()
        }

        AsyncFunction("updateTxtRecords") { update: Map<String, Any?> ->
            val groupHash = update["groupHash"] as? String ?: ""
            val pairingActive = update["pairingActive"] as? Boolean ?: false
            val hlc = update["hlc"] as? String ?: ""
            reregisterService(groupHash, pairingActive, hlc)
        }

        AsyncFunction("getLocalAddress") {
            if (localPort > 0 && localHost != "0.0.0.0") {
                mapOf("host" to localHost, "port" to localPort)
            } else {
                null
            }
        }

        AsyncFunction("sendRequest") { host: String, port: Int, path: String, body: String ->
            sendHttpPost(host, port, path, body)
        }

        AsyncFunction("respondRequest") { requestId: String, status: Int, body: String ->
            pendingRequests.remove(requestId)?.complete(OutgoingResponse(status, body))
        }

        OnDestroy {
            stopInternal()
            scope.cancel()
        }
    }

    private fun startInternal(options: Map<String, Any?>): Map<String, Any> {
        if (serverSocket != null && localPort > 0) {
            return mapOf("host" to localHost, "port" to localPort)
        }

        localDeviceId = options["deviceId"] as? String ?: UUID.randomUUID().toString()
        localDeviceName = options["deviceName"] as? String ?: "Mobile"
        localPlatform = options["platform"] as? String ?: "mobile"
        val groupHash = options["groupHash"] as? String ?: ""
        val pairingActive = options["pairingActive"] as? Boolean ?: false
        val hlc = options["hlc"] as? String ?: ""

        localHost = findLocalIpv4Address() ?: "127.0.0.1"
        val server = ServerSocket(0)
        serverSocket = server
        localPort = server.localPort

        scope.launch {
            acceptLoop(server)
        }

        val context = appContext.reactContext
        if (context != null) {
            acquireMulticastLock(context)
            nsdManager = context.getSystemService(Context.NSD_SERVICE) as? NsdManager
            registerService(groupHash, pairingActive, hlc)
            startDiscovery()
        }

        return mapOf("host" to localHost, "port" to localPort)
    }

    private fun stopInternal() {
        try {
            discoveryListener?.let { listener ->
                nsdManager?.stopServiceDiscovery(listener)
            }
        } catch (_: Exception) {
        }
        discoveryListener = null

        try {
            registrationListener?.let { listener ->
                nsdManager?.unregisterService(listener)
            }
        } catch (_: Exception) {
        }
        registrationListener = null

        try {
            serverSocket?.close()
        } catch (_: Exception) {
        }
        serverSocket = null
        localPort = 0

        pendingRequests.values.forEach { it.cancel() }
        pendingRequests.clear()
        serviceNameToDeviceId.clear()

        releaseMulticastLock()
    }

    private fun acquireMulticastLock(context: Context) {
        if (multicastLock?.isHeld == true) return
        val wifiManager = context.applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
        val lock = wifiManager?.createMulticastLock("cash-fluence-lan-sync")
        lock?.setReferenceCounted(false)
        lock?.acquire()
        multicastLock = lock
    }

    private fun releaseMulticastLock() {
        try {
            if (multicastLock?.isHeld == true) {
                multicastLock?.release()
            }
        } catch (_: Exception) {
        }
        multicastLock = null
    }

    private fun registerService(groupHash: String, pairingActive: Boolean, hlc: String) {
        val manager = nsdManager ?: return
        val shortId = localDeviceId.filter { it.isLetterOrDigit() }.take(12)
        val serviceInfo = NsdServiceInfo().apply {
            serviceName = "cf-$shortId"
            serviceType = SERVICE_TYPE
            port = localPort
            setAttribute("id", localDeviceId)
            setAttribute("name", localDeviceName)
            setAttribute("platform", localPlatform)
            setAttribute("group", groupHash)
            setAttribute("pairing", if (pairingActive) "1" else "0")
            setAttribute("hlc", hlc)
        }

        val listener = object : NsdManager.RegistrationListener {
            override fun onServiceRegistered(info: NsdServiceInfo) {
                registeredServiceName = info.serviceName
            }

            override fun onRegistrationFailed(serviceInfo: NsdServiceInfo, errorCode: Int) {}
            override fun onServiceUnregistered(arg0: NsdServiceInfo) {}
            override fun onUnregistrationFailed(serviceInfo: NsdServiceInfo, errorCode: Int) {}
        }

        registrationListener = listener
        try {
            manager.registerService(serviceInfo, NsdManager.PROTOCOL_DNS_SD, listener)
        } catch (_: Exception) {
        }
    }

    private fun reregisterService(groupHash: String, pairingActive: Boolean, hlc: String) {
        if (localPort <= 0 || nsdManager == null) return
        try {
            registrationListener?.let { nsdManager?.unregisterService(it) }
        } catch (_: Exception) {
        }
        registerService(groupHash, pairingActive, hlc)
    }

    private fun startDiscovery() {
        val manager = nsdManager ?: return
        val listener = object : NsdManager.DiscoveryListener {
            override fun onDiscoveryStarted(regType: String) {}
            override fun onDiscoveryStopped(serviceType: String) {}
            override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) {}
            override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) {}

            override fun onServiceFound(serviceInfo: NsdServiceInfo) {
                if (serviceInfo.serviceName == registeredServiceName) return
                try {
                    manager.resolveService(serviceInfo, object : NsdManager.ResolveListener {
                        override fun onResolveFailed(info: NsdServiceInfo, errorCode: Int) {}
                        override fun onServiceResolved(info: NsdServiceInfo) {
                            val attrs = info.attributes
                            val deviceId = attrs["id"]?.toString(StandardCharsets.UTF_8) ?: return
                            if (deviceId == localDeviceId) return

                            val host = info.host?.hostAddress ?: return
                            serviceNameToDeviceId[info.serviceName] = deviceId

                            sendEvent(
                                "onPeerDiscovered",
                                mapOf(
                                    "deviceId" to deviceId,
                                    "deviceName" to (attrs["name"]?.toString(StandardCharsets.UTF_8) ?: "Dispositivo"),
                                    "platform" to (attrs["platform"]?.toString(StandardCharsets.UTF_8) ?: "mobile"),
                                    "host" to host,
                                    "port" to info.port,
                                    "groupHash" to (attrs["group"]?.toString(StandardCharsets.UTF_8) ?: ""),
                                    "pairingActive" to (attrs["pairing"]?.toString(StandardCharsets.UTF_8) == "1"),
                                    "hlc" to (attrs["hlc"]?.toString(StandardCharsets.UTF_8) ?: "")
                                )
                            )
                        }
                    })
                } catch (_: Exception) {
                }
            }

            override fun onServiceLost(serviceInfo: NsdServiceInfo) {
                val deviceId = serviceNameToDeviceId.remove(serviceInfo.serviceName) ?: return
                sendEvent("onPeerLost", mapOf("deviceId" to deviceId))
            }
        }

        discoveryListener = listener
        try {
            manager.discoverServices(SERVICE_TYPE, NsdManager.PROTOCOL_DNS_SD, listener)
        } catch (_: Exception) {
        }
    }

    private fun acceptLoop(server: ServerSocket) {
        while (!server.isClosed) {
            try {
                val socket = server.accept()
                scope.launch {
                    handleClientSocket(socket)
                }
            } catch (_: Exception) {
                break
            }
        }
    }

    private suspend fun handleClientSocket(socket: Socket) {
        socket.use { client ->
            client.soTimeout = REQUEST_TIMEOUT_MS.toInt()
            val input = BufferedInputStream(client.getInputStream())
            val output = BufferedOutputStream(client.getOutputStream())

            val headerBytes = ByteArrayOutputStream()
            var prev = -1
            var prev2 = -1
            var prev3 = -1
            while (true) {
                val b = input.read()
                if (b == -1) return
                headerBytes.write(b)
                if (prev3 == '\r'.code && prev2 == '\n'.code && prev == '\r'.code && b == '\n'.code) {
                    break
                }
                prev3 = prev2
                prev2 = prev
                prev = b
            }

            val headerText = headerBytes.toString(StandardCharsets.UTF_8.name())
            val lines = headerText.split("\r\n")
            val requestLine = lines.firstOrNull()?.split(" ") ?: return
            val path = requestLine.getOrNull(1) ?: "/"

            var contentLength = 0
            for (line in lines.drop(1)) {
                val idx = line.indexOf(':')
                if (idx > 0 && line.substring(0, idx).trim().equals("Content-Length", ignoreCase = true)) {
                    contentLength = line.substring(idx + 1).trim().toIntOrNull() ?: 0
                }
            }

            val bodyBytes = ByteArray(contentLength)
            var read = 0
            while (read < contentLength) {
                val n = input.read(bodyBytes, read, contentLength - read)
                if (n <= 0) break
                read += n
            }
            val body = String(bodyBytes, 0, read, StandardCharsets.UTF_8)

            val requestId = UUID.randomUUID().toString()
            val deferred = CompletableDeferred<OutgoingResponse>()
            pendingRequests[requestId] = deferred

            sendEvent(
                "onIncomingRequest",
                mapOf(
                    "requestId" to requestId,
                    "path" to path,
                    "body" to body
                )
            )

            val response = withTimeoutOrNull(REQUEST_TIMEOUT_MS) {
                deferred.await()
            } ?: run {
                pendingRequests.remove(requestId)
                OutgoingResponse(504, """{"error":"Sync request timed out"}""")
            }

            val respBody = response.body.toByteArray(StandardCharsets.UTF_8)
            val respHeader = (
                "HTTP/1.1 ${response.status} OK\r\n" +
                    "Content-Type: application/json\r\n" +
                    "Content-Length: ${respBody.size}\r\n" +
                    "Connection: close\r\n\r\n"
                ).toByteArray(StandardCharsets.UTF_8)

            output.write(respHeader)
            output.write(respBody)
            output.flush()
        }
    }

    private fun sendHttpPost(host: String, port: Int, path: String, body: String): Map<String, Any> {
        val normalizedPath = if (path.startsWith("/")) path else "/$path"
        val url = URL("http://$host:$port$normalizedPath")
        val connection = (url.openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = REQUEST_TIMEOUT_MS.toInt()
            readTimeout = REQUEST_TIMEOUT_MS.toInt()
            doOutput = true
            setRequestProperty("Content-Type", "application/json")
        }

        val payloadBytes = body.toByteArray(StandardCharsets.UTF_8)
        connection.outputStream.use { it.write(payloadBytes) }

        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val responseBody = stream?.bufferedReader(StandardCharsets.UTF_8)?.use { it.readText() } ?: ""
        connection.disconnect()

        return mapOf("status" to status, "body" to responseBody)
    }

    private fun findLocalIpv4Address(): String? {
        return try {
            val interfaces = NetworkInterface.getNetworkInterfaces() ?: return null
            for (iface in interfaces) {
                if (!iface.isUp || iface.isLoopback) continue
                for (addr in iface.inetAddresses) {
                    if (addr is Inet4Address && !addr.isLoopbackAddress && addr.isSiteLocalAddress) {
                        return addr.hostAddress
                    }
                }
            }
            null
        } catch (_: Exception) {
            null
        }
    }
}
