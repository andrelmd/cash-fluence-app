# AGENTS.md

Monorepo (`packages/*`, `apps/*`) with shared domain/React logic in `packages/core/` (`@cash-fluence/core`), a Tauri v2 desktop app (React 19 + Vite 7 + Tailwind 4 frontend in `apps/desktop/src/`, Rust backend in `apps/desktop/src-tauri/`), and an Expo SDK 58 React Native mobile app (`apps/mobile/`, `expo-router`, NativeWind v5 / Tailwind 4). shadcn/ui (`apps/desktop/components.json`, `new-york` style); `@/*` -> `src/*` inside each app. UI text and dayjs locale (`pt-br`) are Portuguese.

## Folder architecture

Treat this tree as the canonical layout. Place new code in the matching folder and update this section when adding/renaming folders here. All files follow the Angular-style naming conventions below. Only bootstrap/runtime files keep suffix-less names (`App.tsx`, `main.tsx`, `index.css`, `vite-env.d.ts`, `src/test/setup.ts`, `src/assets/*`) and framework/tooling-required files (`apps/mobile/app/*` for `expo-router` routes, `apps/mobile/global.css`, `apps/mobile/app.config.ts`, `apps/mobile/postcss.config.mjs`, `apps/mobile/plugins/*.plugin.js`).

```text
packages/core/                # @cash-fluence/core (platform-agnostic domain, SQL & React hooks)
├── package.json, tsconfig.json, vitest.config.ts
└── src/
    ├── index.ts              # pure TS entrypoint
    ├── backup/               # JSON backup Zod schema & BackupService
    ├── categories/, transactions/, plannings/, recurrences/, lock/
    ├── database/             # DatabaseService, QueryBuilder, DataMapper, migrations/, sql/
    ├── logger/               # Logger interfaces, LoggerService, ConsoleLoggerAdapter
    ├── constants/, helpers/, interfaces/, services/, types/, utils/
    └── react/                # @cash-fluence/core/react (CoreServicesProvider, PeriodFilterContext, hooks/)

apps/desktop/                 # @cash-fluence/desktop (Tauri v2 desktop app)
├── package.json, tsconfig.json, tsconfig.node.json, vite.config.ts, vitest.config.ts, components.json, index.html
├── public/                   # static desktop assets
├── src/                      # React frontend
│   ├── App.tsx, main.tsx, index.css, vite-env.d.ts
│   ├── assets/               # static frontend assets
│   ├── components/
│   │   ├── layouts/app-layout/   # app shell (+ constants/app-pages.constants.tsx)
│   │   ├── ui/                   # shadcn/ui primitives (*.component.tsx)
│   │   └── update-checker.component.tsx, update-notification.component.tsx
│   ├── categories/, dashboard/, transactions/, plannings/, recurrences/, settings/
│   ├── database/             # adapters/sqlite.adapter.ts, components/database-gate.component.tsx
│   ├── logger/               # adapters/tauri-logger.adapter.ts
│   ├── contexts/             # updater.context.tsx, theme.context.tsx
│   ├── helpers/, hooks/, services/, utils/
│   └── test/setup.ts
└── src-tauri/                # Rust backend
    ├── Cargo.toml, build.rs, tauri.conf.json
    ├── capabilities/         # Tauri permission capabilities
    ├── gen/schemas/          # generated Tauri schemas
    ├── icons/                # app icons
    └── src/
        ├── main.rs
        ├── lib.rs            # app setup, add_migrations, commands
        ├── database.rs       # database path config, move/delete/backup commands
        ├── sql_transaction.rs # single-connection SQLite transaction session commands
        ├── logger/           # backend logging
        └── migrations/v1..v4/ # each mod.rs pointing to packages/core/src/database/sql/

apps/mobile/                  # @cash-fluence/mobile (Expo SDK 58 + NativeWind v5 app)
├── package.json, app.config.ts, metro.config.js, jest.config.js, tsconfig.json, postcss.config.mjs, global.css
├── assets/                   # app icons & splash images
├── app/                      # expo-router file-based routes (_layout.tsx, (tabs)/, settings.tsx)
├── plugins/               # Expo config plugins (*.plugin.js, e.g. with-release-signing.plugin.js)
└── src/                      # mobile application modules, components & Jest specs
    ├── categories/, components/, constants/, contexts/, dashboard/, database/
    ├── plannings/, recurrences/, settings/, services/, transactions/
    └── test/                 # Jest setup, mocks & integration specs

scripts/                      # monorepo automation (sync-migrations.mjs, check-release-readiness.mjs, bump-version.mjs)
docs/                         # project documentation (obtainium.md)
```

## Engineering principles

Apply to all new or modified code.

- **TDD**: write the test first (`*.spec.ts(x)`), watch it fail, then implement the minimum to pass and refactor. Bug fixes start with a failing regression test. Unit-test pure helpers/services; test components/pages with Testing Library (RTL). Run `npm test` (or `npx vitest run <file>`) before `npm run build`.
- **Clean Code**: small single-purpose functions/components, intention-revealing names, early returns over deep nesting, no dead or commented-out code, no unused locals/parameters (`tsc` strict). Keep UI text in Portuguese.
- **DRY**: reuse existing helpers/hooks/primitives before writing new ones (`src/components/ui`, `src/hooks`, `src/helpers`, `src/utils`, `UseQueryKeys`, currency/date utils). Extract shared logic on the second use; never duplicate SQL table names (`Tables`), query keys, or currency/date formatting.
- **SOLID**: one reason to change per file/component; new feature slices follow the existing `*Repository*` / `*Service*` interface + impl pattern; extend generic contracts in `src/database/interfaces` and `src/interfaces` rather than special-casing them; depend on interfaces/contracts and pass dependencies in (`databaseService`, `sqliteAdapter`) instead of constructing I/O inside features; keep interfaces small and focused.

## Naming & folder conventions (Angular-style)

Applied to **all files and symbols**; the legacy tree was migrated to these conventions (typos fixed: `sqlite.adpater.ts` -> `sqlite.adapter.ts`, `Trnasaction...` -> `Transaction...`; `Category.ts` -> `category.model.ts`; `I`/`T` symbol prefixes removed).

- **Folders**: kebab-case, as flat as possible. Each feature slice lives in `src/<feature>/` with type folders: `components/`, `pages/`, `services/`, `entities/` (models + repositories), `helpers/`, `constants/`. Shared code only in top-level `src/{components/ui,hooks,helpers,utils,interfaces,types,constants,contexts}`; a feature slice must not import from another feature slice. No `src/lib/` folder (`cn` lives in `src/utils/cn.util.ts`).
- **File names**: kebab-case with an Angular-style type suffix, one primary export per file:
    - `foo.component.tsx` — React component (symbol `Foo`)
    - `foo.page.tsx` — routed page (symbol `FooPage`)
    - `foo.service.ts` — service class; `foo-service-impl.ts` — singleton/wiring module exporting its instance
    - `foo-repository.ts` — repository class; `foo-repository-impl.ts` — singleton/wiring module exporting its instance
    - `foo.helper.ts` — pure functions/stateless utility classes; `foo.constants.ts` (`*.tsx` only if it contains JSX, e.g. `app-pages.constants.tsx`) — constants/enums; `foo.util.ts` — small stateless utilities (`cn.util.ts`, `format-currency.util.ts`)
    - `foo.context.tsx` — React context/provider and its hook; `foo.hook.ts` — standalone React hook (`useFoo`)
    - `foo.model.ts` — domain model/class; `foo.interface.ts` / `foo.type.ts` — contracts and types
    - `foo.adapter.ts` — adapter implementations (`sqlite.adapter.ts`)
    - `foo.spec.ts(x)` — colocated test mirroring the file it tests (`foo.component.spec.tsx`, `foo.helper.spec.ts`, `foo.adapter.spec.ts`, `foo.constants.spec.ts`)
- **Symbols**: PascalCase for components, classes, interfaces, types, enums; **no `I` prefix on interfaces and no `T` prefix on declared types/aliases** (use `DatabaseService`, `Color`, `Where`, `SaveOptions`) — the `T` prefix is reserved for generic type parameters (`TEntity`, `TData`, `TValue`); camelCase for functions, variables, hooks (`useXxx`); SCREAMING_SNAKE_CASE only for true constants; component props named `<ComponentName>Props` (e.g. `BalanceCardProps`); booleans read as predicates (`isXxx`, `hasXxx`, `canXxx`); no spelling errors or copy-pasted names.

## Git workflow

- Never work directly on `main`. Before starting any change, create a dedicated branch from an up-to-date `main` using Conventional Commit prefixes: `feat/<slug>` (new feature), `fix/<slug>` (bug fix), `refactor/<slug>` (refactor), `ci/<slug>` (CI/workflows), `chore/<slug>` (tooling/version bumps), `docs/<slug>` (documentation), `style/<slug>` (formatting only), `test/<slug>` (tests only).
- Keep commits semantic and scoped (Conventional Commits, e.g. `feat(transactions): ...`), commit on the change branch, and integrate/release through the repository workflow (pushing a `cash-fluence-vX.Y.Z` tag on `main` triggers publish).
- Version bumps update root `package.json`, `packages/core/package.json`, `apps/desktop/package.json`, `apps/mobile/package.json`, `package-lock.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/src-tauri/Cargo.lock` (`cash-fluence` package entry), and `apps/desktop/src-tauri/tauri.conf.json` together (via `npm run bump:version -- <X.Y.Z>`), and use the `cash-fluence-vX.Y.Z` tag.

## Commands & verification

- `npm run dev:desktop` / `npm --workspace @cash-fluence/desktop run tauri dev` runs the desktop dev loop: Tauri runs `beforeDevCommand: npm run dev` and loads `http://localhost:1420` (strict port; Vite watch ignores `**/src-tauri/**`).
- `npm test` runs the Vitest suites across `@cash-fluence/core` (`packages/core/vitest.config.ts` using `test.projects`: `core` node environment and `react` jsdom environment) and `@cash-fluence/desktop` (`apps/desktop/vitest.config.ts` with jsdom + `apps/desktop/src/test/setup.ts`). Tests are colocated as `*.spec.ts(x)` and `tsc` (`tsconfig.base.json` with `strict`, `noUnusedLocals`, `noUnusedParameters`) typechecks them during `npm run build:desktop`.
- `npm run lint` runs ESLint (`eslint .`) using root `eslint.config.mjs` (ESLint 9+ flat config with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-expo/flat.js` scoped to `apps/mobile`, `eslint-config-prettier`).
- `npm --workspace @cash-fluence/mobile test` runs the Jest + `@testing-library/react-native` (`jest-expo`) suite, `npm --workspace @cash-fluence/mobile run typecheck` runs `tsc --noEmit`, and `npm --workspace @cash-fluence/mobile exec expo-doctor` validates Expo SDK 58 project health.
- `npm run prettier` / `npm run format` formats workspace sources and root configs, and `npm run format:check` checks formatting against root `.prettierrc` (tabs of width 4, no semicolons, double quotes, printWidth 120).
- `npm run sync:migrations` regenerates `packages/core/src/database/migrations/migrations.generated.ts` from `packages/core/src/database/sql/v*.sql`; `npm run check:migrations` validates sync via `--check`.
- `npm run check:release` runs `scripts/check-release-readiness.mjs` (enforcing monorepo version parity, `apps/mobile/app.config.ts` metadata, migration sync, Tauri updater endpoint, and Husky hook wiring); `npm run bump:version -- <X.Y.Z>` updates all versioned manifests atomically.
- Git hooks managed by `husky` (`prepare` script in root `package.json`): `.husky/pre-commit` runs `npx lint-staged` (`eslint --fix` + `prettier --write` on `*.{ts,tsx,js,mjs}`, `prettier --write` on `*.{json,css,md}`), `.husky/commit-msg` validates Conventional Commits via `commitlint` (`commitlint.config.mjs`), and `.husky/pre-push` blocks pushes to `main` or `cash-fluence-v*` tags on dirty working trees, tag/version mismatches, tags not on `main`, or `npm run check:release` failures.
- Toolchain pinned in `mise.toml` via [mise](https://mise.jdx.dev/): `node = "26.15.1"`, `rust = "1.101.0"`, `java = "temurin-21"`, with tasks `desktop:dev`, `mobile:start`, `mobile:android`, and `test`. Linux desktop builds need the webkit2gtk 4.1 / javascriptcoregtk 4.1 system packages listed in `.github/workflows/publish.yml`.

## Database (Shared SQL & Platform Adapters)

- `packages/core/src/database/sql/v1.sql..v4.sql` is the single source of truth for the SQLite schema:
    - Desktop Rust (`apps/desktop/src-tauri/src/migrations/v1..v4/mod.rs`) embeds those SQL files via `include_str!` and registers them in `apps/desktop/src-tauri/src/lib.rs` `add_migrations` so existing `_sqlx_migrations` checksums stay intact.
    - Mobile (`apps/mobile`) consumes `packages/core/src/database/migrations/migrations.generated.ts` (kept in sync by `scripts/sync-migrations.mjs`) through `SqlMigrationRunner` (`PRAGMA user_version` + `PRAGMA foreign_key_check`). A new schema change needs a new SQL file, Rust module + `lib.rs` entry, `npm run sync:migrations`, and a `Tables` enum entry (`packages/core/src/database/constants/tables.constants.ts`).
- `apps/desktop/src-tauri/src/database.rs` owns the Desktop database file path: the default is `${VITE_DB_HOST || "cash_fluence"}.db` in `app_config_dir` (read from `dotenv()` in Rust; `.env*` is gitignored and CI injects `VITE_DB_HOST` from repo vars), and a user-selected location is persisted in `database-config.json` in `app_config_dir`. Rust exposes `get_database_info`, `ensure_database_directory`, `check_move_destination`, `move_database`, `delete_database`, `reset_database_location`, `write_backup_file`, and `read_backup_file`, plus single-connection transaction commands in `sql_transaction.rs`. The Desktop frontend (`SqliteAdapter.init()`) loads the URL returned by Rust; never hardcode the DB path in the frontend.
- `DatabaseGate` (`apps/desktop/src/database/components/database-gate.component.tsx` and `apps/mobile/src/database/components/database-gate.component.tsx`) initializes the database before mounting recurrence processing and the app shell. On Desktop, if the configured directory is unavailable, it blocks the app with a retry screen instead of falling back to another location.
- `packages/core/src/database/` is a generic adapter/service layer: `DataMapper` converts camelCase TS fields <-> snake_case SQL columns and ISO date strings -> dayjs objects, so entities are camelCase while columns are snake_case. `QueryBuilder` handles `where` (arrays = `IN`, `$or`, helper operators from `packages/core/src/database/operators/query-operators.helper.ts`), `orderBy`, and `upsert` (`conflictTarget`) with `$1, $2...` placeholders and `RETURNING *;`.
- `createCoreServices` (`packages/core/src/services/create-core-services.helper.ts`) wires `DatabaseService`, repositories, domain services, `DatabaseUnitOfWork`, `BackupService`, `RecurrenceProcessor`, and `LockService` cleanly from injected `DatabaseAdapter`, `Logger`, and `IdGenerator` (`apps/desktop/src/services/core-services-impl.ts` and `apps/mobile/src/services/core-services-impl.ts`).

## App structure & runtime behavior

- Domain slices under `packages/core/src/{categories,transactions,plannings,recurrences,lock,backup}/` follow the `*Repository*` / `*Service*` interface + `DatabaseExecutor` pattern; UI slices live in `apps/desktop/src/<feature>/` and `apps/mobile/src/<feature>/`.
- Query state uses `@cash-fluence/core/react` (`CoreServicesProvider`, `PeriodFilterProvider`, TanStack Query hooks, `useInvalidateAll`) with the `UseQueryKeys` enum (`packages/core/src/constants/use-query-keys.constants.ts`).
- Desktop (`apps/desktop/src/App.tsx`) mounts `<RecurrenceProcessor />` outside `QueryClientProvider` inside `<DatabaseGate>`, and Mobile (`apps/mobile/app/_layout.tsx`) mounts `<RecurrenceLifecycle />` inside `QueryClientProvider`: both acquire `lockService.acquireLock("recurrence_processor")` before processing due recurrences (on startup and on Mobile `AppState` foreground resume); a held lock is expected when the same day's run already processed them.
- Settings (`apps/desktop/src/settings/` and `apps/mobile/src/settings/`) provide cross-platform JSON backup Export/Import via `BackupService`, plus Desktop database move/delete flows (`tauri-plugin-dialog` + relaunch).

## Release

- Pushing a `cash-fluence-vX.Y.Z` tag on `main` triggers `.github/workflows/publish.yml` to run a `preflight` readiness check (verifying the tag commit is on `main`, tag/version parity with `package.json`, and `scripts/check-release-readiness.mjs`), build Linux/Windows Desktop installers (`latest.json` + `.sig` signed with `TAURI_SIGNING_PRIVATE_KEY` / `_PASSWORD`) and a signed Android release APK (`cash-fluence-android-v__VERSION__.apk` built via `apps/mobile/plugins/with-release-signing.plugin.js` and `ANDROID_KEYSTORE_*` secrets), attach everything to a unified **draft** release tagged `cash-fluence-v__VERSION__`, and run `verify-draft-assets` to ensure all Desktop and Android artifacts are present.
- `.github/workflows/verify-published-release.yml` validates published releases on `release: [published]`, and `docs/obtainium.md` documents Android installation/auto-updates via Obtainium (`com.andrelmd.cashfluence`, APK regex `cash-fluence-android-v.*\.apk$`, version regex `cash-fluence-v([\d.]+)`).
- Bump the version across all manifests together using `npm run bump:version -- <X.Y.Z>`: root `package.json`, `packages/core/package.json`, `apps/desktop/package.json`, `apps/mobile/package.json`, `package-lock.json`, `apps/desktop/src-tauri/Cargo.toml`, `apps/desktop/src-tauri/Cargo.lock` (`cash-fluence` package entry), and `apps/desktop/src-tauri/tauri.conf.json`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:

- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
