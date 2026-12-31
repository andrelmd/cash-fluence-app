import ExpoModulesCore
import Network

public class LanSyncNativeModule: Module {
  private var listener: NWListener? = null
  private var browser: NWBrowser? = null
  private var localPort: UInt16 = 0
  private var localDeviceId: String = ""

  public func definition() -> ModuleDefinition {
    Name("LanSyncNative")

    Events("onPeerDiscovered", "onPeerLost", "onIncomingRequest")

    AsyncFunction("start") { (options: [String: Any]) -> [String: Any] in
      self.localDeviceId = (options["deviceId"] as? String) ?? UUID().uuidString
      let params = NWParameters.tcp
      let nwListener = try NWListener(using: params, on: .any)
      nwListener.service = NWListener.Service(type: "_cashfluence._tcp")
      self.listener = nwListener
      nwListener.start(queue: .global())

      let browser = NWBrowser(for: .bonjour(type: "_cashfluence._tcp", domain: nil), using: params)
      self.browser = browser
      browser.start(queue: .global())

      self.localPort = nwListener.port?.rawValue ?? 0
      return ["host": "0.0.0.0", "port": Int(self.localPort)]
    }

    AsyncFunction("stop") {
      self.browser?.cancel()
      self.browser = nil
      self.listener?.cancel()
      self.listener = nil
      self.localPort = 0
    }

    AsyncFunction("updateTxtRecords") { (_: [String: Any]) in
      // TXT updates handled when restarting the service on iOS
    }

    AsyncFunction("getLocalAddress") { () -> [String: Any]? in
      guard self.localPort > 0 else { return nil }
      return ["host": "0.0.0.0", "port": Int(self.localPort)]
    }

    AsyncFunction("sendRequest") { (host: String, port: Int, path: String, body: String, promise: Promise) in
      let normalizedPath = path.hasPrefix("/") ? path : "/\(path)"
      guard let url = URL(string: "http://\(host):\(port)\(normalizedPath)") else {
        promise.reject("INVALID_URL", "Invalid peer URL")
        return
      }
      var request = URLRequest(url: url)
      request.httpMethod = "POST"
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")
      request.httpBody = body.data(using: .utf8)

      URLSession.shared.dataTask(with: request) { data, response, error in
        if let error = error {
          promise.reject("NETWORK_ERROR", error.localizedDescription)
          return
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 500
        let text = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        promise.resolve(["status": status, "body": text])
      }.resume()
    }

    AsyncFunction("respondRequest") { (_: String, _: Int, _: String) in
      // Reserved for iOS incoming connection handler
    }
  }
}
