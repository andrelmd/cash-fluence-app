import type { AndroidConfig, ExportedConfig } from "expo/config-plugins"

type PropertiesItem = AndroidConfig.Properties.PropertiesItem
type GradleProjectFile = AndroidConfig.Paths.GradleProjectFile

interface ReleaseSigningPluginModule {
	(config: ExportedConfig): ExportedConfig
	applyAndroidArchitectures: (properties: PropertiesItem[], architectures?: string) => PropertiesItem[]
	applyReleaseSigningToBuildGradle: (buildGradle: string) => string
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const plugin = require("./with-release-signing.plugin") as ReleaseSigningPluginModule
const { applyAndroidArchitectures, applyReleaseSigningToBuildGradle } = plugin

const SAMPLE_EXPO_BUILD_GRADLE = `apply plugin: "com.android.application"
apply plugin: "org.jetbrains.kotlin.android"
apply plugin: "com.facebook.react"

android {
    ndkVersion rootProject.ext.ndkVersion

    buildToolsVersion rootProject.ext.buildToolsVersion
    compileSdk rootProject.ext.compileSdkVersion

    namespace 'com.andrelmd.cashfluence'
    defaultConfig {
        applicationId 'com.andrelmd.cashfluence'
        minSdkVersion rootProject.ext.minSdkVersion
        targetSdkVersion rootProject.ext.targetSdkVersion
        versionCode 7001
        versionName "0.7.1"
    }
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            // Caution! In production, you need to generate your own keystore file.
            // see https://reactnative.dev/docs/signed-apk-and-gradle-build.
            signingConfig signingConfigs.debug
            shrinkResources (findProperty('android.enableShrinkResourcesInReleaseBuilds')?.toBoolean() ?: false)
            minifyEnabled enableProguardInReleaseBuilds
            proguardFiles getDefaultProguardFile("proguard-android.txt"), "proguard-rules.pro"
        }
    }
}
`

describe("with-release-signing.plugin", () => {
	describe("applyAndroidArchitectures", () => {
		it("appends reactNativeArchitectures when missing without mutating input", () => {
			const original: PropertiesItem[] = [
				{ type: "comment", value: "Android Gradle settings" },
				{ type: "property", key: "org.gradle.jvmargs", value: "-Xmx2048m" },
			]
			const snapshot = structuredClone(original)

			const updated = applyAndroidArchitectures(original)

			expect(original).toEqual(snapshot)
			expect(updated).toEqual([
				{ type: "comment", value: "Android Gradle settings" },
				{ type: "property", key: "org.gradle.jvmargs", value: "-Xmx2048m" },
				{ type: "property", key: "reactNativeArchitectures", value: "arm64-v8a,armeabi-v7a" },
			])
		})

		it("updates existing reactNativeArchitectures and deduplicates repeated entries", () => {
			const original: PropertiesItem[] = [
				{ type: "property", key: "reactNativeArchitectures", value: "armeabi-v7a,arm64-v8a,x86,x86_64" },
				{ type: "property", key: "hermesEnabled", value: "true" },
				{ type: "property", key: "reactNativeArchitectures", value: "x86" },
			]

			const updated = applyAndroidArchitectures(original)

			expect(updated).toEqual([
				{ type: "property", key: "reactNativeArchitectures", value: "arm64-v8a,armeabi-v7a" },
				{ type: "property", key: "hermesEnabled", value: "true" },
			])
		})

		it("is idempotent across repeated invocations", () => {
			const original: PropertiesItem[] = [{ type: "property", key: "hermesEnabled", value: "true" }]
			const once = applyAndroidArchitectures(original)
			const twice = applyAndroidArchitectures(once)

			expect(twice).toEqual(once)
		})
	})

	describe("applyReleaseSigningToBuildGradle", () => {
		it("injects signingConfigs.release and updates buildTypes.release.signingConfig", () => {
			const updated = applyReleaseSigningToBuildGradle(SAMPLE_EXPO_BUILD_GRADLE)

			expect(updated).toContain("signingConfigs {")
			expect(updated).toContain("debug {")
			expect(updated).toContain("release {")
			expect(updated).toContain('System.getenv("ANDROID_KEYSTORE_PATH")')
			expect(updated).toContain('System.getenv("ANDROID_KEYSTORE_PASSWORD")')
			expect(updated).toContain('System.getenv("ANDROID_KEY_ALIAS")')
			expect(updated).toContain('System.getenv("ANDROID_KEY_PASSWORD")')
			expect(updated).toContain("if (keystorePath) {")
			expect(updated).toContain("storeFile file(keystorePath)")
			expect(updated).toContain(
				'signingConfig (System.getenv("ANDROID_KEYSTORE_PATH") ? signingConfigs.release : signingConfigs.debug)'
			)
			expect(updated).not.toMatch(/\n\s*signingConfig signingConfigs\.debug\s*\n\s*shrinkResources/)
		})

		it("updates an existing signingConfigs.release block without duplicating it", () => {
			const existingRelease = SAMPLE_EXPO_BUILD_GRADLE.replace(
				"    signingConfigs {\n",
				`    signingConfigs {
        release {
            storeFile file('old.keystore')
            storePassword 'old'
        }
`
			)

			const updated = applyReleaseSigningToBuildGradle(existingRelease)

			const signingConfigsSection = updated.slice(
				updated.indexOf("signingConfigs {"),
				updated.indexOf("buildTypes {")
			)
			expect(signingConfigsSection.match(/\brelease\s*\{/g)).toHaveLength(1)
			expect(signingConfigsSection).not.toContain("old.keystore")
			expect(signingConfigsSection).toContain('System.getenv("ANDROID_KEYSTORE_PATH")')
		})

		it("injects signingConfig into buildTypes.release when omitted", () => {
			const withoutReleaseSigningConfig = SAMPLE_EXPO_BUILD_GRADLE.replace(
				"            signingConfig signingConfigs.debug\n",
				""
			)

			const updated = applyReleaseSigningToBuildGradle(withoutReleaseSigningConfig)
			const releaseBuildTypeSection = updated.slice(updated.indexOf("buildTypes {"))

			expect(releaseBuildTypeSection).toContain(
				'signingConfig (System.getenv("ANDROID_KEYSTORE_PATH") ? signingConfigs.release : signingConfigs.debug)'
			)
		})

		it("is idempotent when applied multiple times", () => {
			const once = applyReleaseSigningToBuildGradle(SAMPLE_EXPO_BUILD_GRADLE)
			const twice = applyReleaseSigningToBuildGradle(once)

			expect(twice).toBe(once)
		})

		it("throws a clear error when android or buildTypes.release block is missing", () => {
			expect(() => applyReleaseSigningToBuildGradle("apply plugin: 'com.android.application'")).toThrow(
				/signingConfigs|android/i
			)
		})
	})

	describe("Expo config plugin integration", () => {
		it("wires withGradleProperties and withAppBuildGradle mods", async () => {
			const baseConfig: ExportedConfig = {
				name: "Cash Fluence",
				slug: "cash-fluence",
			}

			const configured = plugin(baseConfig)
			expect(configured.mods?.android?.gradleProperties).toBeDefined()
			expect(configured.mods?.android?.appBuildGradle).toBeDefined()

			const propsResult = await configured.mods!.android!.gradleProperties!({
				...configured,
				modRawConfig: baseConfig,
				modRequest: {
					projectRoot: "/tmp/app",
					platformProjectRoot: "/tmp/app/android",
					modName: "gradleProperties",
					platform: "android",
					introspect: false,
				},
				modResults: [{ type: "property", key: "hermesEnabled", value: "true" }],
			})

			expect(propsResult.modResults).toContainEqual({
				type: "property",
				key: "reactNativeArchitectures",
				value: "arm64-v8a,armeabi-v7a",
			})

			const gradleResult = await configured.mods!.android!.appBuildGradle!({
				...configured,
				modRawConfig: baseConfig,
				modRequest: {
					projectRoot: "/tmp/app",
					platformProjectRoot: "/tmp/app/android",
					modName: "appBuildGradle",
					platform: "android",
					introspect: false,
				},
				modResults: {
					path: "android/app/build.gradle",
					language: "groovy",
					contents: SAMPLE_EXPO_BUILD_GRADLE,
				} satisfies GradleProjectFile,
			})

			expect(gradleResult.modResults.contents).toContain('System.getenv("ANDROID_KEYSTORE_PATH")')
		})
	})
})
