const path = require("node:path")
const { getDefaultConfig } = require("expo/metro-config")
const { withNativewind } = require("nativewind/metro")

const projectRoot = __dirname
const workspaceRoot = path.resolve(projectRoot, "../..")

const config = getDefaultConfig(projectRoot)

const singletonPackages = {
	react: path.dirname(require.resolve("react/package.json")),
	"react-dom": path.dirname(require.resolve("react-dom/package.json")),
	"@tanstack/react-query": path.dirname(require.resolve("@tanstack/react-query/package.json")),
}

config.watchFolders = [workspaceRoot]
config.resolver.nodeModulesPaths = [
	path.resolve(projectRoot, "node_modules"),
	path.resolve(workspaceRoot, "node_modules"),
]
config.resolver.extraNodeModules = {
	...(config.resolver.extraNodeModules || {}),
	...singletonPackages,
}

const defaultResolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
	const matchedSingleton = Object.keys(singletonPackages).find(
		(pkg) => moduleName === pkg || moduleName.startsWith(`${pkg}/`)
	)

	const nextContext = matchedSingleton
		? { ...context, originModulePath: path.join(projectRoot, "package.json") }
		: context

	if (defaultResolveRequest) {
		return defaultResolveRequest(nextContext, moduleName, platform)
	}

	return nextContext.resolveRequest(nextContext, moduleName, platform)
}

module.exports = withNativewind(config, {
	disableTypeScriptGeneration: true,
})
