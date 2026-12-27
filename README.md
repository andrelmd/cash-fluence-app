# Cash Fluence

**English** | [Português (Brasil)](README.pt-BR.md)

[![publish](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml/badge.svg)](https://github.com/andrelmd/cash-fluence-app/actions/workflows/publish.yml)
[![Latest release](https://img.shields.io/github/v/release/andrelmd/cash-fluence-app)](https://github.com/andrelmd/cash-fluence-app/releases/latest)
[![License](https://img.shields.io/github/license/andrelmd/cash-fluence-app)](LICENSE)

> Personal finance desktop app focused on clarity, privacy and simplicity.

Cash Fluence helps you organize your money: create spending categories, plan monthly budgets, and track income and expenses with charts that make everything easier to understand. It runs as a native desktop app for Linux and Windows, with all data stored locally in SQLite — no account and no cloud sync.

## ✨ Features

- **Dashboard** — monthly overview of income, expenses and balance (paid vs. projected), a balance evolution chart, a category spending breakdown with budget progress, and a table of pending transactions with one-click "mark as paid".
- **Transactions** — register income and expenses with amount, description, categories, payment method, purchase date, due date and payment date. Supports installment purchases that automatically generate future installments, and filters by due date or purchase date.
- **Categories** — organize transactions with custom names and colors, and set an optional monthly spending limit per category.
- **Plannings** — define a monthly budget per category and follow planned vs. actual spending. The monthly planning overrides the category limit on the dashboard.
- **Recurrences** — configure monthly recurring income and expenses; due occurrences are processed automatically when the app starts (guarded by a lock to avoid duplicate processing).
- **Settings** — view the database location, move or delete the database file, and check for app updates.
- **Experience** — Portuguese (pt-BR) interface, light/dark/system theme, and automatic updates via GitHub Releases.

## 📥 Download

Download the latest installer from the [Releases](https://github.com/andrelmd/cash-fluence-app/releases/latest) page. Pre-built binaries are available for Linux and Windows.

## 🧱 Tech Stack

| Layer    | Technologies                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, shadcn/ui, TanStack Query, React Hook Form, Zod, Recharts        |
| Desktop  | Tauri 2                                                                                                         |
| Backend  | Rust, SQLite (`tauri-plugin-sql`), SQL migrations                                                               |
| Tests    | Vitest, Testing Library, jsdom                                                                                  |

## 🔒 Data and Privacy

- **Local-first:** everything is stored in a single SQLite database on your machine. There is no account, no cloud sync and no user data sent to external services.
- **Configurable location:** by default, the database is `${VITE_DB_HOST || "cash_fluence"}.db` inside the operating system's app config directory. You can move or delete it from **Settings**.
- **Migrations:** the Rust backend resolves the database path and runs SQL migrations automatically on startup.
- **Updates:** the app checks GitHub Releases for signed updates through the Tauri updater.

## 🛠️ Development (Building from Source)

### Prerequisites

- [mise](https://mise.jdx.dev/) for the toolchain. [Node.js](https://nodejs.org/) **26.15.1** and [Rust](https://www.rust-lang.org/) **1.101.0** are pinned in `mise.toml` (you can also install them manually at those versions).
- Tauri 2 system dependencies:
  - **Linux:** WebKitGTK 4.1, JavaScriptCoreGTK 4.1, `libappindicator3-dev`, `librsvg2-dev`, `patchelf` (see the exact packages used in CI in [publish.yml](.github/workflows/publish.yml)).
  - **Windows:** WebView2 and Microsoft C++ Build Tools.
  - See the [Tauri prerequisites guide](https://tauri.app/start/prerequisites/) for details.

### Getting Started

1. **Clone the repository:**

    ```sh
    git clone https://github.com/andrelmd/cash-fluence-app.git
    cd cash-fluence-app
    ```

2. **Install the pinned toolchain with mise** (skip if Node.js and Rust are already at the required versions):

    ```sh
    mise install
    ```

3. **Install the frontend dependencies:**

    ```sh
    npm install
    ```

4. **Start the development environment:**

    Tauri will install the Rust dependencies and compile the backend automatically. The frontend is served at `http://localhost:1420`.

    ```sh
    npm run tauri dev
    ```

### Available Scripts

| Command               | Description                                              |
| --------------------- | -------------------------------------------------------- |
| `npm run dev`         | Start only the Vite frontend dev server                 |
| `npm run tauri dev`   | Start the full desktop development environment           |
| `npm test`            | Run the test suite once (Vitest)                         |
| `npm run test:watch`  | Run tests in watch mode                                  |
| `npm run build`       | Type-check and build the frontend to `dist/`             |
| `npm run tauri build` | Build production desktop bundles                         |
| `npm run prettier`    | Format files in `src/` with Prettier                     |

### Project Structure

```text
src/                       # React frontend
├── categories/            # feature slice: categories
├── dashboard/             # feature slice: dashboard and charts
├── transactions/          # feature slice: transactions
├── plannings/             # feature slice: monthly plannings
├── recurrences/           # feature slice: recurring transactions
├── settings/              # feature slice: settings
├── lock/                  # feature slice: execution locks
├── database/              # generic SQLite adapter, query builder and service
├── components/            # app shell and shadcn/ui primitives
├── contexts/              # theme, period filter and updater contexts
├── hooks/                 # TanStack Query hooks
├── helpers/ utils/ types/ # shared utilities and contracts
src-tauri/                 # Rust backend
├── src/database.rs        # database path resolution and commands
├── src/migrations/        # SQL migrations (v1..v4)
└── src/lib.rs             # app setup, plugins and commands
```

### Tests

Unit and component tests are colocated with the source files as `*.spec.ts(x)` and use Vitest with Testing Library. Run `npm test` before building or opening a pull request. TypeScript checks tests during `npm run build`.

## 🤝 Contributing

Contributions, bug reports and feature suggestions are welcome!

1. Open an issue to discuss larger changes before starting.
2. Create a branch from `main` using Conventional Commit prefixes (for example `feat/...`, `fix/...`, `docs/...` or `refactor/...`).
3. Keep commits semantic and scoped, run `npm test`, and open a pull request.
4. Do not commit directly to `main` or `release`.

Pushing to the `release` branch triggers the publish workflow, which builds Linux and Windows artifacts in a draft GitHub release. Version bumps must update `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` and `src-tauri/tauri.conf.json` together.

## 🤖 AI Usage Statement

Part of the code, tests, documentation and reviews in this project were produced with the assistance of artificial intelligence tools (large language model coding assistants). All AI-generated content was reviewed, tested and validated by humans before being incorporated into the project. The project maintainer is ultimately responsible for the architecture, technical decisions and behavior of the application.

Cash Fluence does not use AI at runtime and does not send user data to AI services.

## 📜 License

This project is licensed under the GNU General Public License v3.0 (GPL-3.0). See the [LICENSE](LICENSE) file for details.
