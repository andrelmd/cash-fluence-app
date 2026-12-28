import assert from "node:assert/strict"
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { afterEach, describe, it } from "node:test"
import { checkReleaseReadiness } from "./check-release-readiness.mjs"

const tempDirs = []

function createTempRepo() {
	const dir = mkdtempSync(path.join(os.tmpdir(), "cash-fluence-readiness-"))
	tempDirs.push(dir)
	return dir
}

function writeTextFile(rootDir, relativePath, content, { executable = false } = {}) {
	const fullPath = path.join(rootDir, relativePath)
	mkdirSync(path.dirname(fullPath), { recursive: true })
	writeFileSync(fullPath, content, "utf8")
	if (executable) {
		chmodSync(fullPath, 0o755)
	}
}

function writeJsonFile(rootDir, relativePath, data) {
	writeTextFile(rootDir, relativePath, `${JSON.stringify(data, null, 2)}\n`)
}

function createValidFixture({ version = "0.7.1" } = {}) {
	const rootDir = createTempRepo()

	writeJsonFile(rootDir, "package.json", {
		name: "cash-fluence-app",
		version,
		scripts: {
			prepare: "git rev-parse --git-dir >/dev/null 2>&1 && husky || true",
		},
	})
	writeJsonFile(rootDir, "packages/core/package.json", {
		name: "@cash-fluence/core",
		version,
	})
	writeJsonFile(rootDir, "apps/desktop/package.json", {
		name: "@cash-fluence/desktop",
		version,
	})
	writeJsonFile(rootDir, "apps/mobile/package.json", {
		name: "@cash-fluence/mobile",
		version,
	})
	writeJsonFile(rootDir, "package-lock.json", {
		name: "cash-fluence-app",
		version,
		lockfileVersion: 3,
		packages: {
			"": { name: "cash-fluence-app", version },
			"packages/core": { version },
			"apps/desktop": { version },
			"apps/mobile": { version },
		},
	})

	writeTextFile(
		rootDir,
		"apps/desktop/src-tauri/Cargo.toml",
		`[package]\nname = "cash-fluence"\nversion = "${version}"\nedition = "2021"\n\n[dependencies]\ntauri = "2"\n`
	)

	writeTextFile(
		rootDir,
		"apps/desktop/src-tauri/Cargo.lock",
		`# Cargo.lock\nversion = 4\n\n[[package]]\nname = "anyhow"\nversion = "1.0.95"\n\n[[package]]\nname = "cash-fluence"\nversion = "${version}"\ndependencies = [\n "dirs 6.0.0",\n]\n`
	)

	writeJsonFile(rootDir, "apps/desktop/src-tauri/tauri.conf.json", {
		productName: "cash-fluence",
		version,
		bundle: {
			active: true,
			createUpdaterArtifacts: true,
		},
		plugins: {
			updater: {
				active: true,
				endpoints: ["https://github.com/andrelmd/cash-fluence-app/releases/latest/download/latest.json"],
			},
		},
	})

	writeTextFile(
		rootDir,
		"apps/mobile/app.config.ts",
		`import fs from "node:fs"
import path from "node:path"

const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "package.json"), "utf8"))
const [major = 0, minor = 0, patch = 0] = pkg.version.split(".").map(Number)
const versionCode = major * 1_000_000 + minor * 1_000 + patch

export default {
	name: "Cash Fluence",
	version: pkg.version,
	android: {
		package: "com.andrelmd.cashfluence",
		versionCode,
		allowBackup: false,
	},
	plugins: ["expo-router", "expo-sqlite", "./plugins/with-release-signing.plugin.js"],
}
`
	)

	writeTextFile(rootDir, ".husky/pre-push", "#!/bin/sh\nnode scripts/check-release-readiness.mjs\n", {
		executable: true,
	})
	writeTextFile(rootDir, ".husky/commit-msg", 'npx --no -- commitlint --edit "$1"\n', {
		executable: true,
	})
	writeTextFile(rootDir, ".husky/pre-commit", "npx lint-staged\n", {
		executable: true,
	})
	writeTextFile(rootDir, "commitlint.config.mjs", 'export default { extends: ["@commitlint/config-conventional"] }\n')

	return rootDir
}

afterEach(() => {
	while (tempDirs.length > 0) {
		const dir = tempDirs.pop()
		rmSync(dir, { recursive: true, force: true })
	}
})

describe("checkReleaseReadiness", () => {
	it("passes for a valid monorepo fixture", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		let migrationsChecked = false

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {
				migrationsChecked = true
			},
		})

		assert.equal(migrationsChecked, true)
		assert.equal(result.ok, true)
		assert.equal(result.version, "0.7.1")
		assert.deepEqual(result.errors, [])
	})

	it("detects version mismatch in Cargo.toml", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		writeTextFile(
			rootDir,
			"apps/desktop/src-tauri/Cargo.toml",
			`[package]\nname = "cash-fluence"\nversion = "0.7.0"\nedition = "2021"\n`
		)

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("Cargo.toml") && err.includes("0.7.0")))
	})

	it("detects version mismatch in Cargo.lock for cash-fluence", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		writeTextFile(
			rootDir,
			"apps/desktop/src-tauri/Cargo.lock",
			`[[package]]\nname = "cash-fluence"\nversion = "0.7.0"\n`
		)

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("Cargo.lock") && err.includes("0.7.0")))
	})

	it("detects version mismatch in package-lock.json workspace entries", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		const lockPath = path.join(rootDir, "package-lock.json")
		const lock = JSON.parse(readFileSync(lockPath, "utf8"))
		lock.packages["apps/mobile"].version = "0.7.0"
		writeJsonFile(rootDir, "package-lock.json", lock)

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("package-lock.json") && err.includes("apps/mobile")))
	})

	it("rejects non-strict semver versions", () => {
		const rootDir = createValidFixture({ version: "0.7.1-beta.1" })

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.equal(result.version, null)
		assert.ok(result.errors.some((err) => err.includes("semver")))
	})

	it("detects wrong android.package, allowBackup, and missing signing plugin in app.config.ts", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		writeTextFile(
			rootDir,
			"apps/mobile/app.config.ts",
			`export default {
	android: {
		package: "com.wrong.app",
		versionCode: 1,
		allowBackup: true,
	},
	plugins: ["expo-router"],
}
`
		)

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("com.andrelmd.cashfluence")))
		assert.ok(result.errors.some((err) => err.includes("allowBackup")))
		assert.ok(result.errors.some((err) => err.includes("versionCode")))
		assert.ok(result.errors.some((err) => err.includes("with-release-signing.plugin.js")))
	})

	it("detects missing updater artifacts, inactive updater, or missing updater endpoint in tauri.conf.json", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		writeJsonFile(rootDir, "apps/desktop/src-tauri/tauri.conf.json", {
			productName: "cash-fluence",
			version: "0.7.1",
			bundle: {
				createUpdaterArtifacts: false,
			},
			plugins: {
				updater: {
					active: false,
					endpoints: ["https://example.com/latest.json"],
				},
			},
		})

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("createUpdaterArtifacts")))
		assert.ok(result.errors.some((err) => err.includes("plugins.updater.active")))
		assert.ok(
			result.errors.some((err) =>
				err.includes("https://github.com/andrelmd/cash-fluence-app/releases/latest/download/latest.json")
			)
		)
	})

	it("detects failing migration sync check", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {
				throw new Error("Migration file is out of sync")
			},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes("sync-migrations") || err.includes("out of sync")))
	})

	it("detects missing or non-executable husky hooks, commitlint config, and prepare script", () => {
		const rootDir = createValidFixture({ version: "0.7.1" })
		chmodSync(path.join(rootDir, ".husky/pre-push"), 0o644)
		rmSync(path.join(rootDir, ".husky/pre-commit"))
		rmSync(path.join(rootDir, "commitlint.config.mjs"))
		writeJsonFile(rootDir, "package.json", {
			name: "cash-fluence-app",
			version: "0.7.1",
			scripts: {},
		})

		const result = checkReleaseReadiness({
			rootDir,
			runSyncMigrationsCheck: () => {},
		})

		assert.equal(result.ok, false)
		assert.ok(result.errors.some((err) => err.includes(".husky/pre-push") && err.includes("executable")))
		assert.ok(result.errors.some((err) => err.includes(".husky/pre-commit")))
		assert.ok(result.errors.some((err) => err.includes("commitlint.config.mjs")))
		assert.ok(result.errors.some((err) => err.includes("prepare")))
	})
})
