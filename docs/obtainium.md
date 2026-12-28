# Installing & Updating Cash Fluence on Android via Obtainium

Cash Fluence distributes signed Android release APKs directly through [GitHub Releases](https://github.com/andrelmd/cash-fluence-app/releases) alongside Desktop installers under unified `cash-fluence-vX.Y.Z` release tags. You can use [Obtainium](https://obtainium.imranr.dev/) to install Cash Fluence on Android and receive automatic update notifications directly from GitHub.

## Obtainium Configuration

1. Install and open **Obtainium** on your Android device.
2. Tap **Add App**.
3. Fill in the following configuration:

| Field                                     | Value                                          |
| ----------------------------------------- | ---------------------------------------------- |
| **App Source URL**                        | `https://github.com/andrelmd/cash-fluence-app` |
| **Package ID (`applicationId`)**          | `com.andrelmd.cashfluence`                     |
| **APK filter regular expression**         | `cash-fluence-android-v.*\.apk$`               |
| **Version extraction regular expression** | `cash-fluence-v([\d.]+)`                       |

4. Keep **Include prereleases** disabled unless you explicitly intend to track prerelease builds.
5. Tap **Add** and then **Install** to download and install the latest signed APK (`cash-fluence-android-vX.Y.Z.apk`).

> **Note:** New releases start as GitHub draft releases while Desktop and Android artifacts are built and verified in CI. Once the maintainer publishes the release, Obtainium detects the new `cash-fluence-vX.Y.Z` tag and `cash-fluence-android-vX.Y.Z.apk` asset automatically.

## Package Identity & Signing Certificate Continuity

- **Immutable Package ID:** The Android `applicationId` is permanently set to `com.andrelmd.cashfluence` (with `android:allowBackup="false"` so financial data is not uploaded to cloud backups).
- **Single Permanent Release Keystore:** Every official release APK is signed with the same release signing certificate. Android requires matching signing certificates to perform in-place upgrades via Obtainium without uninstalling first — preserving your local SQLite database across updates.
- **Switching from a local debug build:** Debug builds use a different signing key than official GitHub Releases. Export a JSON backup before uninstalling a debug build if you are switching to the official Obtainium release APK.

## Verifying the APK Signing Certificate Locally

Before trusting or pinning an APK fingerprint, you can inspect the signing certificate's SHA-256 fingerprint locally.

### From a downloaded APK (`apksigner`)

Using Android SDK Build-Tools (`apksigner`):

```sh
apksigner verify --print-certs -v cash-fluence-android-vX.Y.Z.apk
```

Look for the `Signer #1 certificate SHA-256 digest:` line and verify it matches across releases.

### From the release keystore (`keytool`, maintainers)

```sh
keytool -list -v -keystore cash-fluence-release.jks -alias cashfluence
```

Compare the `SHA256:` value under **Certificate fingerprints** with the SHA-256 digest reported by `apksigner verify --print-certs` on the published APK.

## Unified Releases & Cross-Platform Backup Portability

- **Unified Releases (`cash-fluence-vX.Y.Z`):** Desktop (Linux/Windows installers + `latest.json` for the Tauri updater) and Android (`cash-fluence-android-vX.Y.Z.apk` for Obtainium) share the exact same semantic version and release tag.
- **JSON Backup Portability:** Desktop and Android share the same underlying SQLite schema (`v1`–`v4`) and JSON backup format (`cash-fluence-backup-*.json`). You can export a JSON backup in **Configurações** on Desktop and import it on Android (or vice versa) to migrate your categories, transactions, plannings, and recurrences seamlessly.
