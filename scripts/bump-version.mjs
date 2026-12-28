import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_ROOT_DIR = path.resolve(SCRIPT_DIR, "..")
const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const WORKSPACE_LOCK_PACKAGES = ["", "packages/core", "apps/desktop", "apps/mobile"]

function validateSemver(version) {
	if (typeof version !== "string" || !SEMVER_PATTERN.test(version)) {
		throw new Error(`Invalid version "${String(version)}". Expected strict X.Y.Z semver (e.g. 0.8.0).`)
	}
}

function detectEol(content) {
	return content.includes("\r\n") ? "\r\n" : "\n"
}

function applyEol(content, eol) {
	return eol === "\r\n" ? content.replace(/\n/g, "\r\n") : content
}

function updateTabJsonFile(rawContent, updater) {
	const eol = detectEol(rawContent)
	const hasTrailingNewline = rawContent.endsWith("\n")
	const parsed = JSON.parse(rawContent)
	updater(parsed)
	const serialized = `${JSON.stringify(parsed, null, "\t")}${hasTrailingNewline ? "\n" : ""}`
	return applyEol(serialized, eol)
}

function updatePackageJsonVersion(rawContent, nextVersion, relativePath) {
	return updateTabJsonFile(rawContent, (parsed) => {
		if (!parsed || typeof parsed !== "object" || typeof parsed.version !== "string") {
			throw new Error(`Missing string "version" field in ${relativePath}`)
		}
		parsed.version = nextVersion
	})
}

function updatePackageLockVersion(rawContent, nextVersion, relativePath) {
	return updateTabJsonFile(rawContent, (parsed) => {
		if (!parsed || typeof parsed !== "object" || typeof parsed.version !== "string") {
			throw new Error(`Missing root "version" field in ${relativePath}`)
		}
		if (!parsed.packages || typeof parsed.packages !== "object") {
			throw new Error(`Missing "packages" map in ${relativePath}`)
		}

		parsed.version = nextVersion

		for (const pkgKey of WORKSPACE_LOCK_PACKAGES) {
			const entry = parsed.packages[pkgKey]
			if (!entry || typeof entry !== "object" || typeof entry.version !== "string") {
				throw new Error(`Missing workspace entry "${pkgKey}" with "version" in ${relativePath}`)
			}
			entry.version = nextVersion
		}
	})
}

function skipJsonString(source, startIndex) {
	let cursor = startIndex + 1
	while (cursor < source.length) {
		if (source[cursor] === "\\") {
			cursor += 2
			continue
		}
		if (source[cursor] === '"') {
			return cursor + 1
		}
		cursor += 1
	}
	throw new Error("Unterminated string literal in JSON file")
}

function skipWhitespace(source, startIndex) {
	let cursor = startIndex
	while (cursor < source.length && /\s/.test(source[cursor])) {
		cursor += 1
	}
	return cursor
}

function updateTopLevelJsonVersionInPlace(rawContent, nextVersion, relativePath) {
	const parsed = JSON.parse(rawContent)
	if (!parsed || typeof parsed !== "object" || typeof parsed.version !== "string") {
		throw new Error(`Missing top-level string "version" field in ${relativePath}`)
	}

	let depth = 0
	let cursor = 0

	while (cursor < rawContent.length) {
		const char = rawContent[cursor]

		if (char === "{") {
			depth += 1
			cursor += 1
			continue
		}

		if (char === "}") {
			depth -= 1
			cursor += 1
			continue
		}

		if (char === '"') {
			const stringEnd = skipJsonString(rawContent, cursor)
			if (depth === 1) {
				const key = JSON.parse(rawContent.slice(cursor, stringEnd))
				const afterKey = skipWhitespace(rawContent, stringEnd)
				if (key === "version" && rawContent[afterKey] === ":") {
					const valueStart = skipWhitespace(rawContent, afterKey + 1)
					if (rawContent[valueStart] !== '"') {
						throw new Error(`Expected string value for top-level "version" in ${relativePath}`)
					}
					const valueEnd = skipJsonString(rawContent, valueStart)
					const updated = `${rawContent.slice(0, valueStart)}${JSON.stringify(nextVersion)}${rawContent.slice(valueEnd)}`
					const reparsed = JSON.parse(updated)
					if (reparsed.version !== nextVersion) {
						throw new Error(`Failed to verify updated "version" in ${relativePath}`)
					}
					return updated
				}
			}
			cursor = stringEnd
			continue
		}

		cursor += 1
	}

	throw new Error(`Could not locate top-level "version" property in ${relativePath}`)
}

function updateCargoTomlVersion(rawContent, nextVersion, relativePath) {
	const eol = detectEol(rawContent)
	const lines = rawContent.split(/\r?\n/)
	let inPackageSection = false
	let updated = false

	const nextLines = lines.map((line) => {
		const trimmed = line.trim()
		if (trimmed.startsWith("[")) {
			inPackageSection = trimmed === "[package]"
			return line
		}

		if (inPackageSection && !updated) {
			const match = /^(\s*version\s*=\s*)"[^"]*"(.*)$/.exec(line)
			if (match) {
				updated = true
				return `${match[1]}"${nextVersion}"${match[2]}`
			}
		}

		return line
	})

	if (!updated) {
		throw new Error(`Could not find [package] version in ${relativePath}`)
	}

	return nextLines.join(eol)
}

function updateCargoLockVersion(rawContent, nextVersion, relativePath) {
	const eol = detectEol(rawContent)
	const lines = rawContent.split(/\r?\n/)
	let inPackageBlock = false
	let isCashFluencePackage = false
	let updated = false

	const nextLines = lines.map((line) => {
		const trimmed = line.trim()
		if (trimmed === "[[package]]") {
			inPackageBlock = true
			isCashFluencePackage = false
			return line
		}

		if (trimmed.startsWith("[") && trimmed !== "[[package]]") {
			inPackageBlock = false
			isCashFluencePackage = false
			return line
		}

		if (inPackageBlock && trimmed === 'name = "cash-fluence"') {
			isCashFluencePackage = true
			return line
		}

		if (inPackageBlock && isCashFluencePackage && !updated) {
			const match = /^(\s*version\s*=\s*)"[^"]*"(.*)$/.exec(line)
			if (match) {
				updated = true
				return `${match[1]}"${nextVersion}"${match[2]}`
			}
		}

		return line
	})

	if (!updated) {
		throw new Error(`Could not find [[package]] entry for "cash-fluence" in ${relativePath}`)
	}

	return nextLines.join(eol)
}

function createTargetSpecs(nextVersion) {
	return [
		{
			relativePath: "package.json",
			transform: (content, rel) => updatePackageJsonVersion(content, nextVersion, rel),
		},
		{
			relativePath: "packages/core/package.json",
			transform: (content, rel) => updatePackageJsonVersion(content, nextVersion, rel),
		},
		{
			relativePath: "apps/desktop/package.json",
			transform: (content, rel) => updatePackageJsonVersion(content, nextVersion, rel),
		},
		{
			relativePath: "apps/mobile/package.json",
			transform: (content, rel) => updatePackageJsonVersion(content, nextVersion, rel),
		},
		{
			relativePath: "package-lock.json",
			transform: (content, rel) => updatePackageLockVersion(content, nextVersion, rel),
		},
		{
			relativePath: "apps/desktop/src-tauri/Cargo.toml",
			transform: (content, rel) => updateCargoTomlVersion(content, nextVersion, rel),
		},
		{
			relativePath: "apps/desktop/src-tauri/Cargo.lock",
			transform: (content, rel) => updateCargoLockVersion(content, nextVersion, rel),
		},
		{
			relativePath: "apps/desktop/src-tauri/tauri.conf.json",
			transform: (content, rel) => updateTopLevelJsonVersionInPlace(content, nextVersion, rel),
		},
	]
}

export function bumpVersion(nextVersion, rootDir = DEFAULT_ROOT_DIR) {
	validateSemver(nextVersion)

	const targets = createTargetSpecs(nextVersion)
	const prepared = targets.map(({ relativePath, transform }) => {
		const absolutePath = path.join(rootDir, relativePath)
		if (!existsSync(absolutePath)) {
			throw new Error(`Missing version target file: ${relativePath}`)
		}

		const originalContent = readFileSync(absolutePath, "utf8")
		const nextContent = transform(originalContent, relativePath)
		return { relativePath, absolutePath, originalContent, nextContent }
	})

	const written = []
	try {
		for (const item of prepared) {
			if (item.nextContent !== item.originalContent) {
				writeFileSync(item.absolutePath, item.nextContent, "utf8")
				written.push(item)
			}
		}
	} catch (error) {
		for (const item of written.reverse()) {
			writeFileSync(item.absolutePath, item.originalContent, "utf8")
		}
		throw error
	}

	return {
		version: nextVersion,
		updatedFiles: prepared.map((item) => item.relativePath),
	}
}

function isExecutedDirectly() {
	const entryPath = process.argv[1]
	if (!entryPath || !existsSync(entryPath)) {
		return false
	}

	return realpathSync(entryPath) === realpathSync(fileURLToPath(import.meta.url))
}

function main() {
	const args = process.argv.slice(2)
	if (args.includes("--help") || args.includes("-h")) {
		console.log("Usage: node scripts/bump-version.mjs <X.Y.Z>")
		return
	}

	if (args.length !== 1) {
		console.error("Usage: node scripts/bump-version.mjs <X.Y.Z>")
		process.exit(1)
	}

	try {
		const result = bumpVersion(args[0], DEFAULT_ROOT_DIR)
		console.log(`Updated version to ${result.version} across ${result.updatedFiles.length} files.`)
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error))
		process.exit(1)
	}
}

if (isExecutedDirectly()) {
	main()
}
