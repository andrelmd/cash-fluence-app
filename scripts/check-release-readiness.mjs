import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_ROOT_DIR = path.resolve(SCRIPT_DIR, "..")
const STRICT_SEMVER_REGEX = /^\d+\.\d+\.\d+$/
const EXPECTED_UPDATER_ENDPOINT = "https://github.com/andrelmd/cash-fluence-app/releases/latest/download/latest.json"
const REQUIRED_HUSKY_HOOKS = [".husky/pre-push", ".husky/commit-msg", ".husky/pre-commit"]

function readTextFile(rootDir, relativePath, errors) {
	const fullPath = path.join(rootDir, relativePath)
	if (!existsSync(fullPath)) {
		errors.push(`Missing required file: ${relativePath}`)
		return null
	}

	try {
		return readFileSync(fullPath, "utf8")
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		errors.push(`Failed to read ${relativePath}: ${message}`)
		return null
	}
}

function readJsonFile(rootDir, relativePath, errors) {
	const raw = readTextFile(rootDir, relativePath, errors)
	if (raw === null) {
		return null
	}

	try {
		return JSON.parse(raw)
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		errors.push(`Invalid JSON in ${relativePath}: ${message}`)
		return null
	}
}

function extractCargoTomlPackageVersion(content) {
	let currentSection = ""
	for (const line of content.split(/\r?\n/)) {
		const trimmed = line.trim()
		if (!trimmed || trimmed.startsWith("#")) {
			continue
		}

		const sectionMatch = /^\[([^\]]+)\]$/.exec(trimmed)
		if (sectionMatch) {
			currentSection = sectionMatch[1].trim()
			continue
		}

		if (currentSection === "package") {
			const versionMatch = /^version\s*=\s*"([^"]*)"/.exec(trimmed)
			if (versionMatch) {
				return versionMatch[1]
			}
		}
	}

	return null
}

function extractCargoLockPackageVersion(content, targetPackageName) {
	let inPackageBlock = false
	let packageName = null
	let packageVersion = null

	const flushBlock = () => {
		if (inPackageBlock && packageName === targetPackageName) {
			return packageVersion
		}
		return null
	}

	for (const line of content.split(/\r?\n/)) {
		const trimmed = line.trim()
		if (trimmed === "[[package]]") {
			const found = flushBlock()
			if (found !== null) {
				return found
			}
			inPackageBlock = true
			packageName = null
			packageVersion = null
			continue
		}

		if (!inPackageBlock || !trimmed || trimmed.startsWith("#")) {
			continue
		}

		const nameMatch = /^name\s*=\s*"([^"]*)"/.exec(trimmed)
		if (nameMatch) {
			packageName = nameMatch[1]
			continue
		}

		const versionMatch = /^version\s*=\s*"([^"]*)"/.exec(trimmed)
		if (versionMatch) {
			packageVersion = versionMatch[1]
		}
	}

	return flushBlock()
}

function recordVersionTarget(targets, label, value, fileWasRead) {
	if (!fileWasRead) {
		return
	}
	targets.push({ label, value: typeof value === "string" ? value : null })
}

function validateVersionParity(rootDir, errors) {
	const rootPkg = readJsonFile(rootDir, "package.json", errors)
	const corePkg = readJsonFile(rootDir, "packages/core/package.json", errors)
	const desktopPkg = readJsonFile(rootDir, "apps/desktop/package.json", errors)
	const mobilePkg = readJsonFile(rootDir, "apps/mobile/package.json", errors)
	const packageLock = readJsonFile(rootDir, "package-lock.json", errors)
	const cargoTomlRaw = readTextFile(rootDir, "apps/desktop/src-tauri/Cargo.toml", errors)
	const cargoLockRaw = readTextFile(rootDir, "apps/desktop/src-tauri/Cargo.lock", errors)
	const tauriConf = readJsonFile(rootDir, "apps/desktop/src-tauri/tauri.conf.json", errors)

	const rootVersion = typeof rootPkg?.version === "string" ? rootPkg.version : null
	const canonicalVersion = rootVersion && STRICT_SEMVER_REGEX.test(rootVersion) ? rootVersion : null

	const targets = []
	recordVersionTarget(targets, "package.json", rootPkg?.version, rootPkg !== null)
	recordVersionTarget(targets, "packages/core/package.json", corePkg?.version, corePkg !== null)
	recordVersionTarget(targets, "apps/desktop/package.json", desktopPkg?.version, desktopPkg !== null)
	recordVersionTarget(targets, "apps/mobile/package.json", mobilePkg?.version, mobilePkg !== null)

	if (packageLock !== null) {
		recordVersionTarget(targets, "package-lock.json (version)", packageLock.version, true)
		for (const workspaceKey of ["", "packages/core", "apps/desktop", "apps/mobile"]) {
			const entryVersion = packageLock.packages?.[workspaceKey]?.version
			recordVersionTarget(
				targets,
				`package-lock.json (packages[${JSON.stringify(workspaceKey)}])`,
				entryVersion,
				true
			)
		}
	}

	if (cargoTomlRaw !== null) {
		recordVersionTarget(
			targets,
			"apps/desktop/src-tauri/Cargo.toml",
			extractCargoTomlPackageVersion(cargoTomlRaw),
			true
		)
	}

	if (cargoLockRaw !== null) {
		recordVersionTarget(
			targets,
			"apps/desktop/src-tauri/Cargo.lock (cash-fluence)",
			extractCargoLockPackageVersion(cargoLockRaw, "cash-fluence"),
			true
		)
	}

	recordVersionTarget(targets, "apps/desktop/src-tauri/tauri.conf.json", tauriConf?.version, tauriConf !== null)

	for (const { label, value } of targets) {
		if (value === null) {
			errors.push(`${label} is missing a version field`)
			continue
		}

		if (!STRICT_SEMVER_REGEX.test(value)) {
			errors.push(`${label} version "${value}" is not strict semver (expected X.Y.Z)`)
			continue
		}

		if (canonicalVersion !== null && value !== canonicalVersion) {
			errors.push(`${label} version "${value}" does not match root package.json version "${canonicalVersion}"`)
		}
	}

	return { canonicalVersion, rootPkg, tauriConf }
}

function extractNamedObjectBlock(source, propertyName) {
	const match = new RegExp(`\\b${propertyName}\\s*:\\s*\\{`).exec(source)
	if (!match) {
		return null
	}

	const openBraceIndex = match.index + match[0].length - 1
	let depth = 0
	let quote = null
	let escaped = false

	for (let index = openBraceIndex; index < source.length; index += 1) {
		const char = source[index]
		if (quote !== null) {
			if (escaped) {
				escaped = false
			} else if (char === "\\") {
				escaped = true
			} else if (char === quote) {
				quote = null
			}
			continue
		}

		if (char === "'" || char === '"' || char === "`") {
			quote = char
			continue
		}

		if (char === "{") {
			depth += 1
		} else if (char === "}") {
			depth -= 1
			if (depth === 0) {
				return source.slice(openBraceIndex, index + 1)
			}
		}
	}

	return null
}

function validateMobileConfig(rootDir, errors) {
	const appConfigRaw = readTextFile(rootDir, "apps/mobile/app.config.ts", errors)
	if (appConfigRaw === null) {
		return
	}

	const androidBlock = extractNamedObjectBlock(appConfigRaw, "android")
	if (androidBlock === null) {
		errors.push("apps/mobile/app.config.ts is missing an android configuration block")
	} else {
		if (!/\bpackage\s*:\s*["']com\.andrelmd\.cashfluence["']/.test(androidBlock)) {
			errors.push('apps/mobile/app.config.ts must set android.package to "com.andrelmd.cashfluence"')
		}

		if (!/\ballowBackup\s*:\s*false\b/.test(androidBlock)) {
			errors.push("apps/mobile/app.config.ts must set android.allowBackup to false")
		}

		if (!/\bversionCode\b/.test(androidBlock)) {
			errors.push("apps/mobile/app.config.ts must configure android.versionCode")
		}
	}

	if (!/major\s*\*\s*1_?000_?000\s*\+\s*minor\s*\*\s*1_?000\s*\+\s*patch/.test(appConfigRaw)) {
		errors.push("apps/mobile/app.config.ts must derive versionCode via major * 1_000_000 + minor * 1_000 + patch")
	}

	if (
		!/\bplugins\s*:\s*\[[\s\S]*?["']\.\/plugins\/with-release-signing\.plugin\.js["'][\s\S]*?\]/.test(appConfigRaw)
	) {
		errors.push('apps/mobile/app.config.ts must register "./plugins/with-release-signing.plugin.js" in plugins')
	}
}

function validateMigrationsSync(rootDir, runSyncMigrationsCheck, errors) {
	try {
		if (typeof runSyncMigrationsCheck === "function") {
			runSyncMigrationsCheck({ rootDir })
			return
		}

		const scriptPath = path.join(rootDir, "scripts", "sync-migrations.mjs")
		execFileSync(process.execPath, [scriptPath, "--check"], {
			cwd: rootDir,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "pipe"],
		})
	} catch (error) {
		const details =
			error &&
			typeof error === "object" &&
			"stderr" in error &&
			typeof error.stderr === "string" &&
			error.stderr.trim()
				? error.stderr.trim()
				: error instanceof Error
					? error.message
					: String(error)
		errors.push(`scripts/sync-migrations.mjs --check failed: ${details}`)
	}
}

function validateTauriUpdater(tauriConf, errors) {
	if (tauriConf === null) {
		return
	}

	if (tauriConf.bundle?.createUpdaterArtifacts !== true) {
		errors.push("apps/desktop/src-tauri/tauri.conf.json must set bundle.createUpdaterArtifacts to true")
	}

	if (tauriConf.plugins?.updater?.active !== true) {
		errors.push("apps/desktop/src-tauri/tauri.conf.json must set plugins.updater.active to true")
	}

	const endpoints = tauriConf.plugins?.updater?.endpoints
	if (!Array.isArray(endpoints) || !endpoints.includes(EXPECTED_UPDATER_ENDPOINT)) {
		errors.push(
			`apps/desktop/src-tauri/tauri.conf.json plugins.updater.endpoints must include "${EXPECTED_UPDATER_ENDPOINT}"`
		)
	}
}

function validateHooksAndCommitlint(rootDir, rootPkg, errors) {
	for (const hookPath of REQUIRED_HUSKY_HOOKS) {
		const fullPath = path.join(rootDir, hookPath)
		if (!existsSync(fullPath)) {
			errors.push(`Missing required Git hook: ${hookPath}`)
			continue
		}

		const stat = statSync(fullPath)
		if (!stat.isFile()) {
			errors.push(`${hookPath} must be a regular file`)
			continue
		}

		if (process.platform !== "win32" && (stat.mode & 0o111) === 0) {
			errors.push(`${hookPath} must be executable (run chmod +x ${hookPath})`)
		}
	}

	const commitlintRaw = readTextFile(rootDir, "commitlint.config.mjs", errors)
	if (commitlintRaw !== null && commitlintRaw.trim().length === 0) {
		errors.push("commitlint.config.mjs must not be empty")
	}

	if (rootPkg !== null) {
		const prepareScript = rootPkg.scripts?.prepare
		if (typeof prepareScript !== "string" || !prepareScript.includes("husky")) {
			errors.push('Root package.json scripts.prepare must configure "husky"')
		}
	}
}

export function checkReleaseReadiness({ rootDir = DEFAULT_ROOT_DIR, runSyncMigrationsCheck } = {}) {
	const errors = []
	const { canonicalVersion, rootPkg, tauriConf } = validateVersionParity(rootDir, errors)

	validateMobileConfig(rootDir, errors)
	validateMigrationsSync(rootDir, runSyncMigrationsCheck, errors)
	validateTauriUpdater(tauriConf, errors)
	validateHooksAndCommitlint(rootDir, rootPkg, errors)

	return {
		ok: errors.length === 0,
		version: canonicalVersion,
		errors,
	}
}

function isExecutedDirectly() {
	if (!process.argv[1]) {
		return false
	}

	try {
		return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
	} catch {
		return false
	}
}

if (isExecutedDirectly()) {
	const result = checkReleaseReadiness()
	if (!result.ok) {
		console.error("Release readiness check failed:")
		for (const error of result.errors) {
			console.error(` - ${error}`)
		}
		process.exit(1)
	}

	console.log(`Release readiness check passed (v${result.version}).`)
}
