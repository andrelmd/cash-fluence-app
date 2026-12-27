const { withAppBuildGradle, withGradleProperties } = require("expo/config-plugins")

const TARGET_ANDROID_ARCHITECTURES = "arm64-v8a,armeabi-v7a"
const KEYSTORE_PATH_ENV = "ANDROID_KEYSTORE_PATH"
const RELEASE_SIGNING_CONFIG_EXPR = `(System.getenv("${KEYSTORE_PATH_ENV}") ? signingConfigs.release : signingConfigs.debug)`

function applyAndroidArchitectures(gradleProperties, architectures = TARGET_ANDROID_ARCHITECTURES) {
	let hasUpdated = false
	const nextProperties = []

	for (const item of gradleProperties) {
		if (item && item.type === "property" && item.key === "reactNativeArchitectures") {
			if (!hasUpdated) {
				nextProperties.push({
					type: "property",
					key: "reactNativeArchitectures",
					value: architectures,
				})
				hasUpdated = true
			}
			continue
		}

		nextProperties.push(item ? { ...item } : item)
	}

	if (!hasUpdated) {
		nextProperties.push({
			type: "property",
			key: "reactNativeArchitectures",
			value: architectures,
		})
	}

	return nextProperties
}

function skipCommentOrString(source, index) {
	const char = source[index]
	const nextChar = source[index + 1]

	if (char === "/" && nextChar === "/") {
		const newlineIndex = source.indexOf("\n", index + 2)
		return newlineIndex === -1 ? source.length : newlineIndex + 1
	}

	if (char === "/" && nextChar === "*") {
		const endIndex = source.indexOf("*/", index + 2)
		return endIndex === -1 ? source.length : endIndex + 2
	}

	if (char === "'" || char === '"') {
		let cursor = index + 1
		while (cursor < source.length) {
			if (source[cursor] === "\\") {
				cursor += 2
				continue
			}
			if (source[cursor] === char) {
				return cursor + 1
			}
			cursor += 1
		}
		return source.length
	}

	return -1
}

function findMatchingBrace(source, openBraceIndex) {
	let depth = 0
	let cursor = openBraceIndex

	while (cursor < source.length) {
		const skipped = skipCommentOrString(source, cursor)
		if (skipped !== -1) {
			cursor = skipped
			continue
		}

		const char = source[cursor]
		if (char === "{") {
			depth += 1
		} else if (char === "}") {
			depth -= 1
			if (depth === 0) {
				return cursor
			}
		}

		cursor += 1
	}

	return -1
}

function findBlockRange(source, headerRegex, searchStart = 0, searchEnd = source.length) {
	const slice = source.slice(searchStart, searchEnd)
	const flags = headerRegex.flags.includes("g") ? headerRegex.flags : `${headerRegex.flags}g`
	const regex = new RegExp(headerRegex.source, flags)
	const match = regex.exec(slice)

	if (!match) {
		return null
	}

	const absoluteStart = searchStart + match.index
	const openBraceIndex = source.indexOf("{", absoluteStart)
	if (openBraceIndex === -1 || openBraceIndex >= searchEnd) {
		return null
	}

	const closeBraceIndex = findMatchingBrace(source, openBraceIndex)
	if (closeBraceIndex === -1 || closeBraceIndex >= searchEnd) {
		return null
	}

	return {
		start: absoluteStart,
		openBrace: openBraceIndex,
		closeBrace: closeBraceIndex,
	}
}

function getLineIndentation(source, index) {
	const lineStart = source.lastIndexOf("\n", index) + 1
	const match = /^([ \t]*)/.exec(source.slice(lineStart))
	return match ? match[1] : ""
}

function buildReleaseSigningConfigBlock(indent) {
	const innerIndent = `${indent}    `
	const deepIndent = `${innerIndent}    `
	return [
		`${indent}release {`,
		`${innerIndent}def keystorePath = System.getenv("${KEYSTORE_PATH_ENV}")`,
		`${innerIndent}if (keystorePath) {`,
		`${deepIndent}storeFile file(keystorePath)`,
		`${innerIndent}}`,
		`${innerIndent}storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")`,
		`${innerIndent}keyAlias System.getenv("ANDROID_KEY_ALIAS")`,
		`${innerIndent}keyPassword System.getenv("ANDROID_KEY_PASSWORD")`,
		`${indent}}`,
	].join("\n")
}

function upsertReleaseSigningConfig(source, androidBlock) {
	const signingConfigsBlock = findBlockRange(
		source,
		/^[ \t]*signingConfigs\s*\{/m,
		androidBlock.openBrace + 1,
		androidBlock.closeBrace
	)

	if (!signingConfigsBlock) {
		const blockIndent = `${getLineIndentation(source, androidBlock.start)}    `
		const releaseBlock = buildReleaseSigningConfigBlock(`${blockIndent}    `)
		const injectedSigningConfigs = `\n${blockIndent}signingConfigs {\n${releaseBlock}\n${blockIndent}}\n`
		const buildTypesBlock = findBlockRange(
			source,
			/^[ \t]*buildTypes\s*\{/m,
			androidBlock.openBrace + 1,
			androidBlock.closeBrace
		)
		const insertAt = buildTypesBlock ? buildTypesBlock.start : androidBlock.closeBrace
		return `${source.slice(0, insertAt)}${injectedSigningConfigs}${source.slice(insertAt)}`
	}

	const existingReleaseBlock = findBlockRange(
		source,
		/^[ \t]*release\s*\{/m,
		signingConfigsBlock.openBrace + 1,
		signingConfigsBlock.closeBrace
	)

	if (existingReleaseBlock) {
		const indent = getLineIndentation(source, existingReleaseBlock.start)
		const replacement = buildReleaseSigningConfigBlock(indent)
		const lineStart = source.lastIndexOf("\n", existingReleaseBlock.start) + 1
		return `${source.slice(0, lineStart)}${replacement}${source.slice(existingReleaseBlock.closeBrace + 1)}`
	}

	const signingConfigsIndent = getLineIndentation(source, signingConfigsBlock.start)
	const releaseBlock = buildReleaseSigningConfigBlock(`${signingConfigsIndent}    `)
	const closeLineStart = source.lastIndexOf("\n", signingConfigsBlock.closeBrace) + 1
	return `${source.slice(0, closeLineStart)}${releaseBlock}\n${source.slice(closeLineStart)}`
}

function updateReleaseBuildTypeSigningConfig(source) {
	const androidBlock = findBlockRange(source, /^[ \t]*android\s*\{/m)
	if (!androidBlock) {
		throw new Error("Could not find android { ... } block in android/app/build.gradle")
	}

	const buildTypesBlock = findBlockRange(
		source,
		/^[ \t]*buildTypes\s*\{/m,
		androidBlock.openBrace + 1,
		androidBlock.closeBrace
	)
	if (!buildTypesBlock) {
		throw new Error("Could not find android.buildTypes { ... } block in android/app/build.gradle")
	}

	const releaseBuildType = findBlockRange(
		source,
		/^[ \t]*release\s*\{/m,
		buildTypesBlock.openBrace + 1,
		buildTypesBlock.closeBrace
	)
	if (!releaseBuildType) {
		throw new Error("Could not find android.buildTypes.release { ... } block in android/app/build.gradle")
	}

	const releaseBodyStart = releaseBuildType.openBrace + 1
	const releaseBody = source.slice(releaseBodyStart, releaseBuildType.closeBrace)
	const signingConfigLinePattern = /^([ \t]*)signingConfig\s+[^\r\n]*$/m

	if (signingConfigLinePattern.test(releaseBody)) {
		const updatedBody = releaseBody.replace(
			signingConfigLinePattern,
			(_, indent) => `${indent}signingConfig ${RELEASE_SIGNING_CONFIG_EXPR}`
		)
		return `${source.slice(0, releaseBodyStart)}${updatedBody}${source.slice(releaseBuildType.closeBrace)}`
	}

	const releaseIndent = getLineIndentation(source, releaseBuildType.start)
	const innerIndent = `${releaseIndent}    `
	return `${source.slice(0, releaseBodyStart)}\n${innerIndent}signingConfig ${RELEASE_SIGNING_CONFIG_EXPR}${releaseBody}${source.slice(releaseBuildType.closeBrace)}`
}

function applyReleaseSigningToBuildGradle(buildGradle) {
	const androidBlock = findBlockRange(buildGradle, /^[ \t]*android\s*\{/m)
	if (!androidBlock) {
		throw new Error("Could not find android { ... } block in android/app/build.gradle")
	}

	const withSigningConfigs = upsertReleaseSigningConfig(buildGradle, androidBlock)
	return updateReleaseBuildTypeSigningConfig(withSigningConfigs)
}

function withReleaseSigning(config) {
	let nextConfig = withGradleProperties(config, (gradleConfig) => {
		gradleConfig.modResults = applyAndroidArchitectures(gradleConfig.modResults)
		return gradleConfig
	})

	nextConfig = withAppBuildGradle(nextConfig, (gradleConfig) => {
		gradleConfig.modResults.contents = applyReleaseSigningToBuildGradle(gradleConfig.modResults.contents)
		return gradleConfig
	})

	return nextConfig
}

withReleaseSigning.applyAndroidArchitectures = applyAndroidArchitectures
withReleaseSigning.applyReleaseSigningToBuildGradle = applyReleaseSigningToBuildGradle

module.exports = withReleaseSigning
