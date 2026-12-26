# AGENTS.md

Tauri v2 desktop app: React 19 + Vite 7 + Tailwind 4 frontend in `src/`, Rust backend in `src-tauri/`. shadcn/ui (`components.json`, `new-york` style); `@/*` -> `src/*`. UI text and dayjs locale (`pt-br`) are Portuguese.

## Folder architecture
Treat this tree as the canonical layout. Place new code in the matching folder and update this section when adding/renaming folders here. Existing files keep their current names; new files follow the Angular-style naming conventions below (do not mass-rename legacy files).

```text
src/                          # React frontend
├── App.tsx, main.tsx, index.css, vite-env.d.ts
├── assets/                   # static frontend assets
├── components/
│   ├── layouts/app-layout/   # app shell (+ constants/)
│   ├── theme/                # theme provider/toggle
│   ├── ui/                   # shadcn/ui primitives
│   └── update-checker.tsx, update-notification.tsx
├── categories/               # feature slice: components/ entities/ helpers/ pages/ services/
├── dashboard/                # feature slice: components/ pages/
├── transactions/             # feature slice: components/ constants/ entities/ pages/ services/
├── plannings/                # feature slice: components/ entities/ pages/ services/
├── recurrences/              # feature slice: components/ entities/ pages/ services/
├── lock/                     # feature slice: entities/ services/
├── settings/                 # feature slice: components/ entities/ pages/ services/
├── database/
│   ├── adapters/             # sqlite.adpater.ts (typo is real)
│   ├── components/           # database-gate.component.tsx
│   ├── constants/            # tables.ts, sql-operators.ts
│   ├── helpers/              # data-mapper.ts, query-builder.ts
│   ├── interfaces/           # adapter/service/repository contracts
│   ├── operators/            # query-operators.ts
│   ├── services/             # database-service-impl.ts singleton
│   └── types/                # query/where/options types
├── constants/                # colors.ts, use-query-keys.ts
├── contexts/                 # period-filter, updater
├── hooks/                    # TanStack Query fetch/update/delete hooks
├── helpers/                  # dashboard/balance calculations
├── interfaces/               # generic entity-service contracts
├── logger/                   # logger.class.ts (Tauri log bridge)
├── lib/                      # utils.ts (cn)
├── types/                    # shared types (color.ts)
└── utils/                    # case conversion, currency mask/format, query-invalidation.ts

src-tauri/                    # Rust backend
├── Cargo.toml, build.rs, tauri.conf.json
├── capabilities/             # Tauri permission capabilities
├── gen/schemas/              # generated Tauri schemas
├── icons/                    # app icons
└── src/
    ├── main.rs
    ├── lib.rs                # app setup, add_migrations, commands
    ├── database.rs           # database path config, move/delete commands
    ├── logger/               # backend logging
    └── migrations/v1..v4/    # each mod.rs + query.sql
```

## Engineering principles
Apply to all new or modified code.
- **TDD**: write the test first (`*.spec.ts(x)`), watch it fail, then implement the minimum to pass and refactor. Bug fixes start with a failing regression test. Unit-test pure helpers/services; test components/pages with Testing Library (RTL). Run `npm test` (or `npx vitest run <file>`) before `npm run build`.
- **Clean Code**: small single-purpose functions/components, intention-revealing names, early returns over deep nesting, no dead or commented-out code, no unused locals/parameters (`tsc` strict). Keep UI text in Portuguese.
- **DRY**: reuse existing helpers/hooks/primitives before writing new ones (`src/components/ui`, `src/hooks`, `src/helpers`, `src/utils`, `UseQueryKeys`, currency/date utils). Extract shared logic on the second use; never duplicate SQL table names (`Tables`), query keys, or currency/date formatting.
- **SOLID**: one reason to change per file/component; new feature slices follow the existing `*Repository*` / `*Service*` interface + impl pattern; extend generic contracts in `src/database/interfaces` and `src/interfaces` rather than special-casing them; depend on interfaces/contracts and pass dependencies in (`databaseService`, `sqliteAdapter`) instead of constructing I/O inside features; keep interfaces small and focused.

## Naming & folder conventions (Angular-style)
Applied strictly to **new files**; existing files keep their names until touched for another reason (e.g. legacy `sqlite.adpater.ts` typo, `Category.ts`, `app-layout/constants/`).
- **Folders**: kebab-case, as flat as possible. Each feature slice lives in `src/<feature>/` with type folders: `components/`, `pages/`, `services/`, `entities/` (models + repositories), `helpers/`, `constants/`. Shared code only in top-level `src/{components/ui,hooks,helpers,utils,interfaces,types,constants,contexts}`; a feature slice must not import from another feature slice.
- **File names**: kebab-case with an Angular-style type suffix, one primary export per file:
  - `foo.component.tsx` — React component (symbol `Foo`)
  - `foo.page.tsx` — routed page (symbol `FooPage`)
  - `foo.service.ts` / `foo-service-impl.ts` — service contract / implementation
  - `foo-repository.ts` / `foo-repository-impl.ts` — repository contract / implementation
  - `foo.helper.ts` — pure functions; `foo.constants.ts` — constants; `foo.context.tsx` — React context
  - `foo.model.ts` — domain model/class; `foo.interface.ts` / `foo.type.ts` — contracts and types
  - `foo.spec.ts(x)` — colocated test mirroring the file it tests
- **Symbols**: PascalCase for components, classes, types, interfaces, enums; camelCase for functions, variables, hooks (`useXxx`); SCREAMING_SNAKE_CASE only for true constants; no `I` prefix on interfaces; component props named `XxxProps`; booleans read as predicates (`isXxx`, `hasXxx`, `canXxx`).

## Commands & verification
- `npm run tauri dev` is the real dev loop: Tauri runs `beforeDevCommand: npm run dev` and loads `http://localhost:1420` (strict port; Vite watch ignores `src-tauri/**`).
- `npm test` (`vitest run`) / `npm run test:watch` run the Vitest suite; config in `vitest.config.ts` (jsdom, `src/test/setup.ts` with jest-dom matchers + RTL cleanup). Tests are colocated as `*.spec.ts(x)` and `tsc` typechecks them during `npm run build`. No linter or standalone typecheck script; `tsc` has `strict`, `noUnusedLocals`, `noUnusedParameters`.
- `npm run prettier` formats only `src/` (not `src-tauri/`). `.prettierrc`: tabs of width 4, no semicolons, double quotes, printWidth 120.
- Toolchain pinned by `.tool-versions` via asdf (`.envrc`): rust 1.101.0, node 26.15.1. Linux builds need the webkit2gtk 4.1 / javascriptcoregtk 4.1 system packages listed in `.github/workflows/publish.yml`.

## Database (Rust owns the schema)
- `src-tauri/src/database.rs` owns the database file path: the default is `${VITE_DB_HOST || "cash_fluence"}.db` in `app_config_dir` (read from `dotenv()` in Rust; `.env*` is gitignored and CI injects `VITE_DB_HOST` from repo vars), and a user-selected location is persisted in `database-config.json` in `app_config_dir`. Rust resolves the path, registers migrations for its `sqlite:<path>` URL and exposes `get_database_info`, `ensure_database_directory`, `check_move_destination`, `move_database`, `delete_database`, `reset_database_location`. The frontend (`SqliteAdapter.init()`) loads the URL returned by Rust; never hardcode the DB path in the frontend.
- `DatabaseGate` (`src/database/components/database-gate.component.tsx`) initializes the database before mounting `RecurrenceProcessor` and `AppLayout`. If the configured directory is unavailable, it blocks the app with a retry screen instead of falling back to another location.
- Migrations live in `src-tauri/src/migrations/v1..v4/{mod.rs,query.sql}` and are registered explicitly, in order, in `src-tauri/src/lib.rs` `add_migrations`. A new schema change needs both a new module and a `lib.rs` entry; mirror new table names in `src/database/constants/tables.ts` (`Tables` enum).
- `src/database/` is a generic adapter/service layer: `DataMapper` converts camelCase TS fields <-> snake_case SQL columns and ISO date strings -> dayjs objects, so entities are camelCase while columns are snake_case. `QueryBuilder` handles `where` (arrays = `IN`, `$or`, helper operators from `src/database/operators/query-operators.ts`), `orderBy`, and `upsert` (`conflictTarget`). Every query is logged through Tauri `invoke("log")` -> Rust `println!`.
- `databaseService` (`src/database/services/database-service-impl.ts`) is a module-level singleton; initialization is explicit via `databaseService.init()` (with `close()` for move/delete flows), not started at import time.

## App structure & runtime behavior
- Feature slices under `src/<feature>/{components,entities,pages,services}` follow a `*Repository*` / `*Service*` interface + impl pattern (`categories`, `transactions`, `plannings`, `recurrences`, `lock`).
- Query state uses TanStack Query with the `UseQueryKeys` enum (`src/constants/use-query-keys.ts`) and `useInvalidateAll(key)` (`src/utils/query-invalidation.ts`) for cache invalidation.
- `App.tsx` mounts `<RecurrenceProcessor />` outside `QueryClientProvider` but inside `<DatabaseGate>`: on every app start it tries `lockService.acquireLock("recurrence_processor")` before processing due recurrences; a held lock is expected when another instance or the same day's run already processed them.
- Settings (`src/settings/`) has the `DatabaseCard` for moving the database file to another folder (closing the connection, moving `.db`/`-wal`/`-shm`, updating config and relaunching) and deleting it (recreated empty at the same location after relaunch), using `tauri-plugin-dialog` for folder selection.

## Release
- Pushing to branch `release` triggers `.github/workflows/publish.yml` (Ubuntu 24.04 + Windows) to build and upload a **draft** release tagged `cash-fluence-v__VERSION__`, signed with `TAURI_SIGNING_PRIVATE_KEY` / `_PASSWORD` secrets; the updater fetches `latest.json` from that release.
- Bump the version in all three places together: `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json` (currently `0.6.0`).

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
