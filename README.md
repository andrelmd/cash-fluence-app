# Cash Fluence

**English** | [Português (Brasil)](README.pt-BR.md)

[![publish](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml/badge.svg)](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml)
[![Latest release](https://img.shields.io/github/v/release/andrelmd/cash-fluence-app)](https://github.com/andrelmd/cash-fluence-app/releases/latest)
[![License](https://img.shields.io/github/license/andrelmd/cash-fluence-app)](LICENSE)

> Personal finance desktop and mobile app focused on clarity, privacy and simplicity.

Cash Fluence helps you organize your money: create spending categories, plan monthly budgets, and track income and expenses with charts that make everything easier to understand. Organized as a monorepo with a shared domain core (`@cash-fluence/core`), it runs natively on Desktop (Linux and Windows via Tauri) and Android (via Expo / React Native), with all data stored locally in SQLite — no account and no cloud sync.

## ✨ Features

- **Dashboard** — monthly overview of income, expenses and balance (paid vs. projected), an interactive balance evolution chart (`Saldo em conta` / `Resultado do mês`), a category spending breakdown with budget progress, and pending transactions with one-click "mark as paid".
- **Transactions** — register income and expenses with amount, description, categories, payment method, purchase date, due date and payment date. Supports installment purchases that automatically generate future installments, and filters by due date, purchase date, category and payment status.
- **Categories** — organize transactions with custom names and colors, and set an optional monthly spending limit per category.
- **Plannings** — define a monthly budget per category and follow planned vs. actual spending. The monthly planning overrides the category limit on the dashboard.
- **Recurrences** — configure monthly recurring income and expenses; due occurrences are processed automatically on startup (and on foreground resume on mobile), guarded by an execution lock to avoid duplicate processing.
- **Portable JSON Backups** — export and import full JSON snapshots (`cash-fluence-backup-*.json`) between Desktop and Android with schema validation, referential integrity checks and atomic transactional replacement.
- **Settings** — manage JSON backup export/import, theme (`Light` / `Dark` / `System`), version/update checks, and (on Desktop) inspect, move or delete the SQLite database file.
- **Experience** — Portuguese (pt-BR) interface, light/dark/system theme, automatic signed updates on Desktop via Tauri Updater, and automatic Android updates via [Obtainium](docs/obtainium.md).

## 📥 Download

Download the latest Desktop installers (Linux and Windows) and Android APK (`cash-fluence-android-vX.Y.Z.apk`) from the [Releases](https://github.com/andrelmd/cash-fluence-app/releases/latest) page.

- **Android (Obtainium):** follow the [Obtainium installation & auto-update guide](docs/obtainium.md) to track `cash-fluence-android-v*.apk` updates directly from GitHub Releases while preserving your local SQLite database.

## 🧱 Tech Stack

| Layer   | Technologies                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------ |
| Core    | TypeScript, Zod, dayjs, TanStack Query (`@cash-fluence/core` & `@cash-fluence/core/react`), canonical SQL `v1..v4` |
| Desktop | React 19, Vite 7, Tailwind CSS 4, shadcn/ui, React Hook Form, Recharts, Tauri 2, Rust, SQLite (`tauri-plugin-sql`) |
| Mobile  | Expo SDK 58, React Native, `expo-router`, NativeWind v5 (Tailwind 4), `expo-sqlite`, `react-native-gifted-charts`  |
| Tests   | Vitest, Jest (`jest-expo`), Testing Library (React & React Native), jsdom, `node:sqlite`, `cargo test`             |

## 🔒 Data and Privacy

- **Local-first:** everything is stored in a local SQLite database on your device. There is no account, no cloud sync and no user data sent to external services.
- **Configurable desktop location & Android isolation:** on Desktop, the default database is `${VITE_DB_HOST || "cash_fluence"}.db` inside the OS app config directory (movable or deletable in **Settings**). On Android, the database lives in app-private storage (`cash_fluence.db`) with `android:allowBackup="false"`.
- **Shared SQL migrations:** canonical SQL files in `packages/core/src/database/sql/` (`v1.sql`–`v4.sql`) drive both Desktop (embedded in Rust via `sqlx` migrations) and Android (via `SqlMigrationRunner` and `migrations.generated.ts`).
- **Cross-platform backups & signed updates:** JSON backups move data cleanly between Desktop and Android. Desktop checks GitHub Releases for signed updates (`latest.json`) through the Tauri updater, and Android APKs are signed with a single release keystore so Obtainium upgrades stay seamless.

## 🛠️ Development (Building from Source)

### Prerequisites

- [mise](https://mise.jdx.dev/) for the toolchain. [Node.js](https://nodejs.org/) **26.15.1**, [Rust](https://www.rust-lang.org/) **1.101.0**, and [Java](https://adoptium.net/) **temurin-21** are pinned in `mise.toml` (you can also install them manually at those versions).
- Tauri 2 system dependencies (Desktop):
    - **Linux:** WebKitGTK 4.1, JavaScriptCoreGTK 4.1, `libappindicator3-dev`, `librsvg2-dev`, `patchelf` (see the exact packages used in CI in [publish.yml](.github/workflows/publish.yml)).
    - **Windows:** WebView2 and Microsoft C++ Build Tools.
    - See the [Tauri prerequisites guide](https://tauri.app/start/prerequisites/) for details.
- Android SDK & emulator/device (Mobile native builds): Android Studio / SDK Build-Tools (`ANDROID_HOME` configured) for `expo run:android`.

### Getting Started

1. **Clone the repository:**

    ```sh
    git clone https://github.com/andrelmd/cash-fluence-app.git
    cd cash-fluence-app
    ```

2. **Install the pinned toolchain with mise** (skip if Node.js, Rust and Java 21 are already at the required versions):

    ```sh
    mise install
    ```

3. **Install workspace dependencies:**

    ```sh
    npm install
    ```

4. **Start the development environment:**
    - **Desktop (Tauri + Vite at `http://localhost:1420`):**

        ```sh
        npm --workspace @cash-fluence/desktop run tauri dev
        ```

    - **Mobile (Expo Metro / Android):**

        ```sh
        npm run mobile
        # or build/run on Android emulator or device:
        npm --workspace @cash-fluence/mobile run android
        ```

### Available Scripts

| Command                                                 | Description                                                                   |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev:desktop`                                   | Start only the Desktop Vite frontend dev server                               |
| `npm run build:desktop`                                 | Type-check and build the Desktop frontend (`apps/desktop/dist/`)              |
| `npm --workspace @cash-fluence/desktop run tauri dev`   | Start the full Desktop development environment (Rust + Vite)                  |
| `npm --workspace @cash-fluence/desktop run tauri build` | Build production Desktop bundles                                              |
| `npm run mobile`                                        | Start the Expo dev server for `@cash-fluence/mobile`                          |
| `npm --workspace @cash-fluence/mobile run android`      | Build and launch the Android app locally                                      |
| `npm --workspace @cash-fluence/mobile test`             | Run the Mobile Jest + Testing Library suite                                   |
| `npm --workspace @cash-fluence/mobile run typecheck`    | Type-check `@cash-fluence/mobile` (`tsc --noEmit`)                            |
| `npm --workspace @cash-fluence/mobile exec expo-doctor` | Validate Expo SDK 58 project health                                           |
| `npm test`                                              | Run Vitest suites for `@cash-fluence/core` and `@cash-fluence/desktop`        |
| `npm run lint`                                          | Run ESLint across all monorepo workspaces                                     |
| `npm run format:check`                                  | Check formatting with Prettier                                                |
| `npm run sync:migrations`                               | Regenerate `migrations.generated.ts` from `packages/core/src/database/sql/`   |
| `npm run check:migrations`                              | Verify `migrations.generated.ts` is in sync (`--check`)                       |
| `npm run check:release`                                 | Validate unified version parity, migrations, Obtainium/updater & hook wiring  |
| `npm run bump:version -- <X.Y.Z>`                       | Atomically bump versions across all packages, lockfile, Cargo & Tauri configs |

### Project Structure

```text
packages/core/             # @cash-fluence/core (shared domain, SQL & React hooks)
├── src/
│   ├── backup/            # JSON backup Zod schema & BackupService
│   ├── categories/        # categories domain, repositories & helpers
│   ├── database/          # DatabaseService, QueryBuilder, DataMapper, migrations/, sql/
│   ├── lock/              # execution lock entity, repository & service
│   ├── logger/            # Logger interfaces, LoggerService & ConsoleLoggerAdapter
│   ├── plannings/         # plannings domain, repository & service
│   ├── react/             # @cash-fluence/core/react (CoreServicesProvider, PeriodFilterContext, hooks/)
│   ├── recurrences/       # recurrences domain, schedule helper & processor
│   ├── services/          # CoreServices contract & createCoreServices wiring
│   └── transactions/      # transactions domain, repository & service
apps/desktop/              # @cash-fluence/desktop (Tauri v2 desktop app)
├── src/                   # React 19 UI, Tauri SQLite/Logger adapters, settings & tests
└── src-tauri/             # Rust backend (database path, sql_transaction, backup I/O, migrations)
apps/mobile/               # @cash-fluence/mobile (Expo SDK 58 + NativeWind v5 app)
├── app/                   # expo-router file-based routes ((tabs)/, settings.tsx)
├── plugins/               # Expo config plugins (*.plugin.js, e.g. Android release signing)
└── src/                   # React Native screens, ExpoSqliteAdapter, settings & Jest specs
scripts/                   # sync-migrations.mjs, check-release-readiness.mjs, bump-version.mjs
docs/                      # documentation (e.g. docs/obtainium.md)
```

### Tests

Unit, hook, migration and component tests are colocated as `*.spec.ts(x)`. Run `npm test` (Core + Desktop Vitest), `npm --workspace @cash-fluence/mobile test` (Mobile Jest), and `cargo test --manifest-path apps/desktop/src-tauri/Cargo.toml` (Rust backend) before opening a pull request.

## 🤝 Contributing

Contributions, bug reports and feature suggestions are welcome!

1. Open an issue to discuss larger changes before starting.
2. Create a branch from `main` using Conventional Commit prefixes (for example `feat/...`, `fix/...`, `docs/...` or `refactor/...`).
3. Keep commits semantic and scoped (`commitlint` + `lint-staged` run via Husky hooks) and open a pull request.
4. Do not commit directly to `main`.

### Unified Release Workflow

Pushing a `cash-fluence-vX.Y.Z` tag pointing to a commit on `main` triggers `.github/workflows/publish.yml`, which runs preflight readiness checks (including verifying that the tag is on `main` and matches `package.json`), builds Linux/Windows Desktop installers (`latest.json` + `.sig`) and a signed Android APK (`cash-fluence-android-vX.Y.Z.apk`), and verifies that every asset is attached to the unified `cash-fluence-vX.Y.Z` draft release.

- Use `npm run bump:version -- <X.Y.Z>` to update root `package.json`, `packages/core/package.json`, `apps/desktop/package.json`, `apps/mobile/package.json`, `package-lock.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/src-tauri/Cargo.lock`, and `apps/desktop/src-tauri/tauri.conf.json` together.
- `.husky/pre-push` runs `npm run check:release` (plus clean-tree, tag parity, and `main` ancestry checks) before pushing to `main` or `cash-fluence-v*` tags to prevent incomplete or mismatched releases.

## 🤖 AI Usage Statement

Part of the code, tests, documentation and reviews in this project were produced with the assistance of artificial intelligence tools (large language model coding assistants). All AI-generated content was reviewed, tested and validated by humans before being incorporated into the project. The project maintainer is ultimately responsible for the architecture, technical decisions and behavior of the application.

Cash Fluence does not use AI at runtime and does not send user data to AI services.

## 📜 License

This project is licensed under the GNU General Public License v3.0 (GPL-3.0). See the [LICENSE](LICENSE) file for details.
