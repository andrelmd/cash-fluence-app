const { withAndroidManifest, withInfoPlist } = require("expo/config-plugins")

const ANDROID_PERMISSIONS = [
	"android.permission.INTERNET",
	"android.permission.ACCESS_WIFI_STATE",
	"android.permission.CHANGE_WIFI_MULTICAST_STATE",
	"android.permission.ACCESS_NETWORK_STATE",
	"android.permission.NEARBY_WIFI_DEVICES",
]

function withLanSync(config) {
	config = withAndroidManifest(config, (modConfig) => {
		const manifest = modConfig.modResults.manifest
		if (!manifest["uses-permission"]) {
			manifest["uses-permission"] = []
		}

		for (const permission of ANDROID_PERMISSIONS) {
			const exists = manifest["uses-permission"].some((item) => item.$?.["android:name"] === permission)
			if (!exists) {
				manifest["uses-permission"].push({
					$: { "android:name": permission },
				})
			}
		}

		const application = manifest.application?.[0]
		if (application) {
			application.$ = application.$ ?? {}
			application.$["android:usesCleartextTraffic"] = "true"
		}

		return modConfig
	})

	config = withInfoPlist(config, (modConfig) => {
		modConfig.modResults.NSLocalNetworkUsageDescription =
			"Usado para descobrir e sincronizar dados financeiros com outros dispositivos na sua rede Wi-Fi."
		const existingServices = Array.isArray(modConfig.modResults.NSBonjourServices)
			? modConfig.modResults.NSBonjourServices
			: []
		if (!existingServices.includes("_cashfluence._tcp")) {
			modConfig.modResults.NSBonjourServices = [...existingServices, "_cashfluence._tcp"]
		}
		return modConfig
	})

	return config
}

module.exports = withLanSync
