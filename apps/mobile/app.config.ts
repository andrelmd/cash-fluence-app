import fs from "node:fs"
import path from "node:path"
import type { ExpoConfig } from "expo/config"

interface MobilePackageJson {
	version: string
}

const packageJsonPath = path.resolve(__dirname, "package.json")
const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf8")) as MobilePackageJson

const [major = 0, minor = 0, patch = 0] = pkg.version.split(".").map(Number)
const versionCode = major * 1_000_000 + minor * 1_000 + patch

const config: ExpoConfig = {
	name: "Cash Fluence",
	slug: "cash-fluence",
	scheme: "cash-fluence",
	version: pkg.version,
	orientation: "portrait",
	icon: "./assets/icon.png",
	userInterfaceStyle: "automatic",
	ios: {
		supportsTablet: true,
		bundleIdentifier: "com.andrelmd.cashfluence",
	},
	android: {
		package: "com.andrelmd.cashfluence",
		versionCode,
		allowBackup: false,
		adaptiveIcon: {
			foregroundImage: "./assets/adaptive-icon.png",
			backgroundColor: "#ffffff",
		},
	},
	web: {
		bundler: "metro",
		output: "static",
		favicon: "./assets/favicon.png",
	},
	plugins: [
		"expo-router",
		"expo-sqlite",
		"@react-native-community/datetimepicker",
		[
			"expo-camera",
			{
				cameraPermission: "Usado para escanear o QR Code de pareamento com outros dispositivos na rede local.",
			},
		],
		"./plugins/with-lan-sync.plugin.js",
		"./plugins/with-release-signing.plugin.js",
	],
	experiments: {
		typedRoutes: true,
	},
}

export default config
