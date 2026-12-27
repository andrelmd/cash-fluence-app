const path = require("node:path")

const transformAllowlist = [
	".pnpm",
	"react-native",
	"@react-native",
	"@react-native-community",
	"expo",
	"@expo",
	"@expo-google-fonts",
	"react-navigation",
	"@react-navigation",
	"@sentry/react-native",
	"native-base",
	"standard-navigation",
	"lucide-react-native",
	"react-native-css",
	"nativewind",
	"react-native-gifted-charts",
	"gifted-charts-core",
	"sonner-native",
	"react-native-reanimated",
	"react-native-worklets",
	"react-native-gesture-handler",
	"react-native-screens",
	"react-native-safe-area-context",
	"react-native-svg",
	"@cash-fluence/core",
]

module.exports = {
	preset: "jest-expo",
	transformIgnorePatterns: [
		`node_modules/(?!(?:${transformAllowlist.join("|")}))`,
		"/node_modules/react-native-reanimated/plugin/",
		"/node_modules/@react-native/babel-preset/",
	],
	moduleNameMapper: {
		"^@/(.*)$": "<rootDir>/src/$1",
		"^@cash-fluence/core$": path.resolve(__dirname, "../../packages/core/src/index.ts"),
		"^@cash-fluence/core/react$": path.resolve(__dirname, "../../packages/core/src/react/index.ts"),
		"\\.css$": "<rootDir>/src/test/css-mock.js",
	},
}
