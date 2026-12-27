# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 322 files · ~92,987 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 2088 nodes · 5537 edges · 149 communities (99 shown, 50 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 107 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `71244221`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- query-operators.helper.ts
- transaction-form.component.tsx
- dependencies
- SqlTransactionState
- steps
- Button
- expo-sqlite.adapter.ts
- use-dashboard-data.hook.ts
- cn
- TransactionType
- DatabaseExecutor
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- AppPage
- vibe-coding-advisor/SKILL.md
- dependencies
- Recurrence
- story.mjs
- Label
- controlled-color-select.component.tsx
- devDependencies
- create_temp_dir
- interface-auditor/SKILL.md
- package.json
- field.component.tsx
- backup.service.ts
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- DatabaseServiceImpl
- scripts
- transactions.service.ts
- Category
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- database-gate.component.tsx
- Signs of slop
- create-core-services.helper.ts
- Audit Workflow
- QueryBuilder
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- button.component.tsx
- sql-migration-runner.helper.spec.ts
- dropdown-menu.component.tsx
- metro.config.js
- createInMemoryRelationalHarness
- cn
- sql_transaction.rs
- date-fns
- recurrence-lifecycle.component.spec.tsx
- SQLite Database
- @radix-ui/react-progress
- cash-fluence
- lock-repository.ts
- SKILL.md
- mobile/src/services/core-services-impl.ts
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- categories.page.spec.tsx
- sync-migrations.mjs
- scripts
- database-settings-service-impl.ts
- desktop/src/services/core-services-impl.ts
- desktop/package.json
- core/src/transactions/entities/transaction-repository.ts
- src/index.ts
- publish-tauri
- snapshot.mjs
- ref_react
- use-dashboard-data.hook.ts
- @radix-ui/react-dropdown-menu
- SidebarContextProps
- expo-sqlite.adapter.spec.ts
- database.rs
- @radix-ui/react-tabs
- Cash Fluence
- compilerOptions
- with
- SqliteAdapter
- core/package.json
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- chart.component.tsx
- ExpoSqliteAdapter
- ref_dayjs
- @tanstack/react-query@^5.90.5
- ResizeObserverMock
- @radix-ui/react-label
- DatabaseSettingsServiceImpl
- @tauri-apps/plugin-opener@^2
- global.d.ts
- zod@^4.1.12
- sheet.component.tsx
- toSqliteNamedParameters
- desktop/src-tauri/tauri.conf.json
- BackupService
- devDependencies
- App.tsx
- DatabaseSettingsService
- desktop/components.json
- Planning
- expo-linking@~58.0.18
- calendar.component.tsx
- .exportJson
- clsx
- eslint.config.mjs
- next-themes
- scripts
- @radix-ui/react-dialog
- desktop/src-tauri/capabilities/default.json
- @radix-ui/react-toggle
- lint-staged
- cmdk
- react@19.3.0
- react-day-picker
- dayjs@^1.11.18
- expo-document-picker@~58.0.5
- expo-file-system@~58.0.18
- expo-sharing@~58.0.25
- expo-status-bar
- @hookform/resolvers@^5.2.2
- lucide-react-native@^1.96.0
- react-native-css@4.0.0-rc.1
- react-native-gifted-charts@^1.4.83
- react-native-reanimated@4.7.1
- react-native-screens@~4.31.0
- react-native-svg@15.16.0
- @tanstack/react-query@^5.90.5
- zod@^4.1.12

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 60 edges
3. `Button()` - 53 edges
4. `useCoreServices()` - 49 edges
5. `DatabaseExecutor` - 42 edges
6. `TransactionType` - 42 edges
7. `Tables` - 38 edges
8. `MutationResult` - 35 edges
9. `TransactionsService` - 33 edges
10. `Category` - 30 edges

## Surprising Connections (you probably didn't know these)

- `CategoryCardProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-card.component.tsx → packages/core/src/categories/entities/category.model.ts
- `CategoryFormProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-form.component.tsx → packages/core/src/categories/entities/category.model.ts
- `RecurrenceCardProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-card.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `handleOnsubmit()` --calls--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-form.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `RecurrenceFormProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-form.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts

## Import Cycles

- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`
- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (149 total, 50 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.20
Nodes (6): TransactionFormProps, Between(), BalanceSeriesInput, transaction(), Transaction, TransactionsService

### Community 1 - "query-operators.helper.ts"

Cohesion: 0.12
Nodes (17): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+9 more)

### Community 2 - "transaction-form.component.tsx"

Cohesion: 0.07
Nodes (61): CategoryForm(), formSchema, SchemaInput, SchemaOutput, Button(), Collapsible(), CollapsibleContent(), CommandDialog() (+53 more)

### Community 3 - "dependencies"

Cohesion: 0.08
Nodes (25): dependencies, @cash-fluence/core@\*, expo-application@~58.1.2, expo-constants@~58.0.16, expo-crypto@~58.0.9, expo-font@~58.0.12, expo-router@~58.1.2, react@19.3.0 (+17 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.34
Nodes (13): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir(), enforces_foreign_keys_inside_transaction() (+5 more)

### Community 5 - "steps"

Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "Button"

Cohesion: 0.23
Nodes (16): ControlledSelectProps, DateFilter(), Select(), SelectContent(), SelectItem(), SelectScrollDownButton(), SelectScrollUpButton(), SelectTrigger() (+8 more)

### Community 7 - "expo-sqlite.adapter.ts"

Cohesion: 0.11
Nodes (3): expo-sqlite@~58.0.20, SqliteQueryHandle, expo-sqlite

### Community 8 - "use-dashboard-data.hook.ts"

Cohesion: 0.12
Nodes (26): Categories(), categories, mockCoreServices, mocks, renderCategories(), AppLayout(), CardList(), CardListProps (+18 more)

### Community 9 - "cn"

Cohesion: 0.11
Nodes (29): AppSidebar(), mocks, Input(), SidebarContent(), SidebarContext, SidebarFooter(), SidebarGroup(), SidebarGroupAction() (+21 more)

### Community 10 - "TransactionType"

Cohesion: 0.11
Nodes (17): BalanceSummary, calculateBalanceSummary(), emptyValues(), paid(), unpaid(), categories, expense(), accumulateBuckets() (+9 more)

### Community 11 - "DatabaseExecutor"

Cohesion: 0.25
Nodes (4): DatabaseExecutor, TransactionRunner, DatabaseUnitOfWork, SumOptionsWithoutTable

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "AppPage"

Cohesion: 0.23
Nodes (10): AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS, appPages (+2 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.07
Nodes (28): dependencies, @cash-fluence/core@\*, class-variance-authority@^0.7.1, framer-motion@^12.23.26, lucide-react@^0.552.0, @radix-ui/react-collapsible@^1.1.12, @radix-ui/react-popover@^1.1.15, @radix-ui/react-select@^2.2.6 (+20 more)

### Community 18 - "Recurrence"

Cohesion: 0.17
Nodes (5): RecurrenceCardProps, RecurrenceFormProps, Recurrence, createRecurrence(), RecurrencesService

### Community 19 - "story.mjs"

Cohesion: 0.07
Nodes (25): args, chrome, file, frame, frames, [frameX, frameY, frameWidth], html, [input, out] (+17 more)

### Community 20 - "Label"

Cohesion: 0.21
Nodes (9): Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategoriesProps, Progress(), ProgressProps, Switch(), UpdateNotification() (+1 more)

### Community 21 - "controlled-color-select.component.tsx"

Cohesion: 0.27
Nodes (9): ColorButton(), colorButtonVariants, colorHover, ControlledColorSelect(), ControlledColorSelectProps, Field(), FieldError(), FieldLabel() (+1 more)

### Community 22 - "devDependencies"

Cohesion: 0.12
Nodes (23): devDependencies, eslint-config-expo@~58.0.4, expo-doctor@^1.21.9, jest@^30.0.0, jest-expo@~58.0.18, tailwindcss@^4.1.17, test-renderer@^1.0.0, @types/jest@^30.0.0 (+15 more)

### Community 23 - "create_temp_dir"

Cohesion: 0.22
Nodes (14): create_temp_dir(), database_file_variants(), deletes_database_and_sidecar_files_ignoring_missing_files(), move_database_files(), move_file(), moves_database_and_sidecar_files(), read_backup_file(), refuses_to_overwrite_destination_unless_allowed() (+6 more)

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "package.json"

Cohesion: 0.08
Nodes (32): devDependencies, @commitlint/cli@^21.3.0, @commitlint/config-conventional@^21.3.0, eslint@^10.17.0, @eslint/js@^10.0.1, eslint-plugin-react-refresh@^0.5.8, husky@^9.1.7, lint-staged@^17.7.1 (+24 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.16
Nodes (20): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+12 more)

### Community 27 - "backup.service.ts"

Cohesion: 0.12
Nodes (18): ColorButtonProps, ColorCircleProps, BackupPayloadSchema, CategoryBackupSchema, collectUniqueIds(), PlanningBackupSchema, RecurrenceBackupSchema, RecurrenceCategoryBackupSchema (+10 more)

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.16
Nodes (34): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton(), Table() (+26 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "transactions.service.ts"

Cohesion: 0.19
Nodes (7): EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate, IdGenerator

### Community 35 - "Category"

Cohesion: 0.10
Nodes (17): CategoryCardProps, CategoryFormProps, CategoryExpenseCardProps, CategoryExpenseRowProps, PendingTransactionsTableProps, Category, buildSpentByCategoryMap(), filterCategories() (+9 more)

### Community 36 - "publish.yml"

Cohesion: 0.22
Nodes (5): jobs, name, on, push, branches

### Community 37 - "Unslop"

Cohesion: 0.12
Nodes (16): 1. Spacing, 2. Color, 3. Icons, 4. Copy, 5. Type, 6. Layout, 7. Details, 8. Visuals (+8 more)

### Community 38 - "Tokens"

Cohesion: 0.14
Nodes (14): Accent, App layout, Buttons, Dark, Depth, Icons, Light, Motion (+6 more)

### Community 39 - "skills/README.md"

Cohesion: 0.25
Nodes (7): Framework Structure, Installation, License, Skills, UX/UI Principles — Agent Skills, What the API Key Unlocks, With API Key (enriched output)

### Community 40 - "Right to left"

Cohesion: 0.15
Nodes (13): Copy, Copy, Direction, Hebrew, Icons, Mixed text, Numbers, Numbers and dates (+5 more)

### Community 41 - "Evaluation Workflow"

Cohesion: 0.29
Nodes (7): Evaluation Workflow, Step 1: Classify the Interface, Step 2: Select Relevant Principles, Step 3: Enrich with Toolbox (if API key is set), Step 4: Assign Severity, Step 5: Score and Band, Step 6: Output JSON

### Community 42 - "database-gate.component.tsx"

Cohesion: 0.21
Nodes (9): Spinner(), DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, handleConfirmImport(), handleExportBackup(), databaseSettingsService (+1 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "create-core-services.helper.ts"

Cohesion: 0.16
Nodes (13): CategoryService, DatabaseAdapter, DatabaseService, LockService, Logger, PlanningsService, CoreServicesProviderProps, RecurrenceProcessor (+5 more)

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "QueryBuilder"

Cohesion: 0.10
Nodes (14): DataMapper, QueryBuilder, assertSqlIdentifier(), COMPARISON_OPERATORS, CompiledCondition, ParameterState, WhereClauseBuilder, BuiltQuery (+6 more)

### Community 47 - "Smell Taxonomy"

Cohesion: 0.29
Nodes (7): Category: accessibility, Category: consistency, Category: efficiency, Category: error-prevention, Category: feedback, Category: learnability, Smell Taxonomy

### Community 48 - "Evaluation Workflow"

Cohesion: 0.29
Nodes (7): Evaluation Workflow, Step 1: Classify the Interface, Step 2: Select Relevant Parts, Step 3: Identify Violations, Step 4: Enrich with Toolbox (if API key is set), Step 5: Score and Band, Step 6: Output JSON

### Community 49 - "Generation Workflow"

Cohesion: 0.29
Nodes (7): Generation Workflow, Step 1: Identify Component Type, Step 2: Extract Tech Stack, Step 3: Fetch vibeCodingPrompts (if API key is set), Step 3b: Internal Knowledge Fallback, Step 4: Select and Assemble, Step 5: Output JSON

### Community 50 - "Audit Workflow"

Cohesion: 0.33
Nodes (6): Audit Workflow, Step 1: Identify the Flow Type, Step 2: Fetch Flow Data (if API key is set), Step 3: Run Preflight, Step 4: Run Postflight, Step 5: Output JSON

### Community 51 - "button.component.tsx"

Cohesion: 0.14
Nodes (17): CategoryCard, Badge(), badgeVariants, ColorCircle(), colorCircleVariants, colorVariants, CategoryExpenseRow(), getProgressClassName() (+9 more)

### Community 52 - "sql-migration-runner.helper.spec.ts"

Cohesion: 0.18
Nodes (5): SqlMigration, sqlMigrations, createNodeSqliteMigrationDatabase(), SqlMigrationDatabase, SqlMigrationRunner

### Community 53 - "dropdown-menu.component.tsx"

Cohesion: 0.11
Nodes (18): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+10 more)

### Community 54 - "metro.config.js"

Cohesion: 0.18
Nodes (10): config, { getDefaultConfig }, path, singletonPackages, { withNativewind }, workspaceRoot, expo@~58.1.5, nativewind@5.0.0-rc.2 (+2 more)

### Community 55 - "createInMemoryRelationalHarness"

Cohesion: 0.19
Nodes (5): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow()

### Community 56 - "cn"

Cohesion: 0.14
Nodes (21): CardFooter(), FieldDescription(), FieldGroup(), FieldLegend(), FieldSeparator(), FieldSet(), FieldTitle(), fieldVariants (+13 more)

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (4): next_tx_id(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER

### Community 59 - "recurrence-lifecycle.component.spec.tsx"

Cohesion: 0.08
Nodes (23): HomeScreen(), queryClient, RootLayout(), react-native@0.88.2, @testing-library/react-native@^14.1.1, DatabaseGate(), DatabaseGateProps, DatabaseGateStatus (+15 more)

### Community 63 - "lock-repository.ts"

Cohesion: 0.17
Nodes (5): RepositoryUpsert, DeleteOptionsWithoutTable, UpsertOptionsWithoutTable, Lock, LockRepository

### Community 65 - "mobile/src/services/core-services-impl.ts"

Cohesion: 0.29
Nodes (3): coreServices, expoSqliteAdapter, mobileLogger

### Community 66 - "Effects"

Cohesion: 0.29
Nodes (7): Dithering, Duotone, Effects, Glyphs, Halftone dots, Implementation, Performance

### Community 67 - "Visuals"

Cohesion: 0.29
Nodes (7): Decide what the visual is, Generate it, Objects for moments, Prompt recipe, Put it on the page, Styles that work, Visuals

### Community 68 - "interface"

Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 69 - "Korean, Japanese and Chinese"

Cohesion: 0.40
Nodes (5): Copy, Fonts, Korean, Japanese and Chinese, Line breaking, Type

### Community 70 - "categories.page.spec.tsx"

Cohesion: 0.10
Nodes (17): @testing-library/user-event@^14.6.15, mockCoreServices, pending, renderDashboard(), customInfo, defaultInfo, mockCoreServices, mocks (+9 more)

### Community 71 - "sync-migrations.mjs"

Cohesion: 0.25
Nodes (9): formatMigrationEntry(), generateFileContent(), main(), measureVisualWidth(), OUTPUT_FILE, readSqlMigrations(), REPO_ROOT, SCRIPT_DIR (+1 more)

### Community 72 - "scripts"

Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 73 - "database-settings-service-impl.ts"

Cohesion: 0.17
Nodes (7): DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, BackupImportResult, databaseInfo, mocks, BackupImportSummary

### Community 74 - "desktop/src/services/core-services-impl.ts"

Cohesion: 0.16
Nodes (10): @tauri-apps/api@^2, TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, ConsoleLoggerAdapter, LoggerAdapter, LogLevel (+2 more)

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): dayjs@^1.11.18, @hookform/resolvers@^5.2.2, @radix-ui/react-separator@^1.1.8, @radix-ui/react-tooltip@^1.2.8, tailwind-merge@^3.3.1, @tauri-apps/plugin-dialog@^2.9.0, @tauri-apps/plugin-sql@^2.3.0, dayjs (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.16
Nodes (15): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, SaveOptionsWithoutTable (+7 more)

### Community 77 - "src/index.ts"

Cohesion: 0.14
Nodes (19): RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES (+11 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 79 - "snapshot.mjs"

Cohesion: 0.11
Nodes (11): args, chrome, onDisk, positionals, config, [major = 0, minor = 0, patch = 0], MobilePackageJson, packageJsonPath (+3 more)

### Community 80 - "ref_react"

Cohesion: 0.16
Nodes (21): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, CoreServicesContext (+13 more)

### Community 81 - "use-dashboard-data.hook.ts"

Cohesion: 0.13
Nodes (13): TransactionCardProps, PeriodFilterContext, PeriodFilterContextData, EMPTY_CATEGORIES, EMPTY_PLANNINGS, EMPTY_TRANSACTIONS, UseFetchTransactionsOptions, useFetchUnpaidTransactions() (+5 more)

### Community 85 - "database.rs"

Cohesion: 0.10
Nodes (28): build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path(), database_info(), DatabaseConfig (+20 more)

### Community 87 - "Cash Fluence"

Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 88 - "compilerOptions"

Cohesion: 0.04
Nodes (40): compilerOptions, allowImportingTsExtensions, jsx, lib, paths, extends, include, compilerOptions (+32 more)

### Community 89 - "with"

Cohesion: 0.22
Nodes (9): with, args, cache, node-version-file, prerelease, releaseBody, releaseDraft, releaseName (+1 more)

### Community 90 - "SqliteAdapter"

Cohesion: 0.10
Nodes (5): info, mocks, SqliteAdapter, run(), SqlRunner

### Community 91 - "core/package.json"

Cohesion: 0.08
Nodes (34): dependencies, dayjs@^1.11.18, zod@^4.1.12, devDependencies, jsdom@^31.3.0, react@19.3.0, react-dom@19.3.0, @tanstack/react-query@^5.90.5 (+26 more)

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"

Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 93 - "chart.component.tsx"

Cohesion: 0.22
Nodes (12): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent(), getPayloadConfigFromPayload() (+4 more)

### Community 95 - "ref_dayjs"

Cohesion: 0.32
Nodes (6): UnitOfWork, getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule, today

### Community 97 - "ResizeObserverMock"

Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom

### Community 103 - "sheet.component.tsx"

Cohesion: 0.26
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+1 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "BackupService"

Cohesion: 0.31
Nodes (3): BackupPayload, BackupService, chunkValues()

### Community 107 - "devDependencies"

Cohesion: 0.10
Nodes (21): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+13 more)

### Community 108 - "App.tsx"

Cohesion: 0.14
Nodes (13): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater(), RecurrenceProcessor() (+5 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "Planning"

Cohesion: 0.19
Nodes (3): PlanningCardProps, PlanningFormProps, Planning

### Community 112 - "expo-linking@~58.0.18"

Cohesion: 0.20
Nodes (6): expo-linking@~58.0.18, react-dom@19.3.0, @react-native-community/datetimepicker@9.2.1, react-dom, expo-linking, @react-native-community/datetimepicker

### Community 114 - "calendar.component.tsx"

Cohesion: 0.83
Nodes (3): buttonVariants, Calendar(), CalendarDayButton()

### Community 118 - "eslint.config.mjs"

Cohesion: 0.17
Nodes (10): expoConfigDir, mobileExpoConfigs, require, tsResolverPath, eslint-config-prettier@^10.2.0, eslint-plugin-react-hooks@^7.1.1, typescript-eslint@^8.77.0, eslint-config-prettier (+2 more)

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 126 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

## Knowledge Gaps

- **35 isolated node(s):** `BETWEEN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL`, `IS_NULL`, `LESS_THAN` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 678 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **50 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `recurrence-lifecycle.component.spec.tsx` to `devDependencies`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `BETWEEN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `query-operators.helper.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12318840579710146 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `transaction-form.component.tsx`, `Button`, `sheet.component.tsx`, `use-dashboard-data.hook.ts`, `cn`, `database-gate.component.tsx`, `calendar.component.tsx`, `button.component.tsx`, `Label`, `controlled-color-select.component.tsx`, `dropdown-menu.component.tsx`, `field.component.tsx`, `chart.component.tsx`, `pending-transactions-table.component.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06923282544774124 - nodes in this community are weakly interconnected._
- **Why does `TransactionType` connect `TransactionType` to `Transaction`, `query-operators.helper.ts`, `transaction-form.component.tsx`, `Category`, `transactions.service.ts`, `categories.page.spec.tsx`, `use-dashboard-data.hook.ts`, `create-core-services.helper.ts`, `src/index.ts`, `ref_react`, `use-dashboard-data.hook.ts`, `Recurrence`, `button.component.tsx`, `backup.service.ts`, `pending-transactions-table.component.tsx`, `ref_dayjs`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
