# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 420 files · ~124,078 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 2525 nodes · 7474 edges · 141 communities (103 shown, 38 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 125 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `2ba390fc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- formatCurrency
- transaction-form.component.tsx
- dependencies
- SqlTransactionState
- steps
- Button
- transaction-form-modal.component.tsx
- Button
- cn
- TransactionType
- DatabaseExecutor
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- category-form-modal.component.tsx
- vibe-coding-advisor/SKILL.md
- dependencies
- ref_dayjs
- story.mjs
- mobile/src/categories/components/category-card.component.tsx
- balance-chart.helper.ts
- devDependencies
- mobile/src/test/setup.ts
- interface-auditor/SKILL.md
- package.json
- field.component.tsx
- backup-payload.schema.ts
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- transaction-modal.context.tsx
- scripts
- Planning
- category-expense-calculation.helper.ts
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- desktop/src/transactions/components/transaction-card.component.tsx
- Signs of slop
- create-core-services.helper.ts
- Audit Workflow
- QueryBuilder
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- Button
- src/index.ts
- dropdown-menu.component.tsx
- metro.config.js
- createInMemoryRelationalHarness
- current_database_path
- sql_transaction.rs
- date-fns
- app/\_layout.tsx
- SQLite Database
- @radix-ui/react-progress
- cash-fluence
- (tabs)/\_layout.tsx
- SKILL.md
- mobile/src/services/core-services-impl.ts
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- mobile/src/dashboard/pages/dashboard.page.spec.tsx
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
- Category
- @radix-ui/react-dropdown-menu
- SidebarContextProps
- mobile/src/contexts/theme.context.tsx
- database.rs
- @radix-ui/react-tabs
- Cash Fluence
- compilerOptions
- with
- desktop/src/categories/pages/categories.page.spec.tsx
- core/package.json
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- navigation-and-fab.spec.tsx
- ExpoSqliteAdapter
- useDashboardData
- @tanstack/react-query@^5.90.5
- ResizeObserverMock
- @radix-ui/react-label
- DatabaseSettingsServiceImpl
- desktop/src/services/core-services-impl.ts
- global.d.ts
- zod@^4.1.12
- filter-transactions.helper.ts
- database-card.component.spec.tsx
- desktop/src-tauri/tauri.conf.json
- CoreServicesProvider
- devDependencies
- createNodeSqliteMigrationDatabase
- DatabaseSettingsService
- desktop/components.json
- dayjs@^1.11.18
- react-native-gifted-charts
- @radix-ui/react-collapsible
- @radix-ui/react-popover
- MobileBackupService
- @radix-ui/react-separator
- eslint.config.mjs
- next-themes
- scripts
- lib.rs
- @radix-ui/react-switch
- desktop/src-tauri/capabilities/default.json
- tailwindcss@^4.1.17
- lint-staged
- @tauri-apps/api
- @tauri-apps/plugin-process
- expo-constants
- dayjs@^1.11.18
- react-hook-form@^7.66.0
- @hookform/resolvers@^5.2.2
- react-native
- react-native-svg@15.16.0

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 91 edges
3. `TransactionType` - 67 edges
4. `Category` - 56 edges
5. `react-native` - 55 edges
6. `useCoreServices()` - 55 edges
7. `Button()` - 53 edges
8. `DatabaseExecutor` - 52 edges
9. `MutationResult` - 50 edges
10. `Tables` - 41 edges

## Surprising Connections (you probably didn't know these)

- `ColorButtonProps` --references--> `Color` [EXTRACTED]
  apps/desktop/src/components/ui/color-button.component.tsx → packages/core/src/types/color.type.ts
- `handleResetToDefault()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/database/components/database-gate.component.tsx → packages/core/src/utils/error-message.util.ts
- `handleExportBackup()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/settings/components/database-card.component.tsx → packages/core/src/utils/error-message.util.ts
- `handleConfirmImport()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/settings/components/database-card.component.tsx → packages/core/src/utils/error-message.util.ts
- `TransactionModalContextValue` --references--> `Transaction` [EXTRACTED]
  apps/mobile/src/contexts/transaction-modal.context.tsx → packages/core/src/transactions/entities/transaction.model.ts

## Import Cycles

- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`
- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (141 total, 38 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.14
Nodes (7): TransactionFormProps, TransactionFormModalProps, Between(), BalanceSeriesInput, transaction(), Transaction, TransactionsService

### Community 1 - "formatCurrency"

Cohesion: 0.12
Nodes (39): DashboardScreen(), Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardProps, CardTextProps (+31 more)

### Community 2 - "transaction-form.component.tsx"

Cohesion: 0.08
Nodes (47): CategoryForm(), formSchema, SchemaInput, SchemaOutput, Collapsible(), CollapsibleContent(), CommandDialog(), ControlledSelect() (+39 more)

### Community 3 - "dependencies"

Cohesion: 0.06
Nodes (32): dependencies, @cash-fluence/core@\*, expo-application@~58.1.2, expo-crypto@~58.0.9, expo-document-picker@~58.0.5, expo-file-system@~58.0.18, expo-linking@~58.0.18, expo-router@~58.1.2 (+24 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.34
Nodes (13): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir(), enforces_foreign_keys_inside_transaction() (+5 more)

### Community 5 - "steps"

Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "Button"

Cohesion: 0.12
Nodes (31): ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, DateFilter(), Field(), FieldDescription(), FieldError(), FieldGroup() (+23 more)

### Community 7 - "transaction-form-modal.component.tsx"

Cohesion: 0.06
Nodes (38): CurrencyField(), handleChangeText(), CurrencyFieldProps, DatePickerField(), MultiSelectSheet(), buildDefaultValues(), PlanningFormInput, PlanningFormOutput (+30 more)

### Community 8 - "Button"

Cohesion: 0.12
Nodes (25): Categories(), Button(), buttonVariants, Calendar(), CalendarDayButton(), CardList(), CardListProps, ColorButton() (+17 more)

### Community 9 - "cn"

Cohesion: 0.08
Nodes (47): AppSidebar(), mocks, CardFooter(), FieldSeparator(), Input(), Separator(), Sheet(), SheetContent() (+39 more)

### Community 10 - "TransactionType"

Cohesion: 0.13
Nodes (14): RecurrenceRow, TransactionRow, ExampleEntity, BalanceSummary, calculateBalanceSummary(), emptyValues(), paid(), unpaid() (+6 more)

### Community 11 - "DatabaseExecutor"

Cohesion: 0.14
Nodes (10): mockOpenDatabaseAsync, MockSqliteHandle, PlanningRow, RecurrenceCategoryRow, TransactionCategoryRow, DatabaseExecutor, TransactionRunner, UnitOfWork (+2 more)

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "category-form-modal.component.tsx"

Cohesion: 0.10
Nodes (23): ColorCircleProps, CategoriesScreen(), buildDefaultValues(), CategoryFormModal(), onSubmit(), mockUpdateAsync, CategoriesPage(), CategoryFormInput (+15 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.07
Nodes (27): dependencies, class-variance-authority@^0.7.1, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4 (+19 more)

### Community 18 - "ref_dayjs"

Cohesion: 0.11
Nodes (15): RecurrenceCardProps, RecurrenceFormProps, RecurrenceCardProps, RecurrenceFormModalProps, EntityServiceGetOne, Recurrence, getDueOccurrences(), getNextExecutionDate() (+7 more)

### Community 19 - "story.mjs"

Cohesion: 0.07
Nodes (25): args, chrome, file, frame, frames, [frameX, frameY, frameWidth], html, [input, out] (+17 more)

### Community 20 - "mobile/src/categories/components/category-card.component.tsx"

Cohesion: 0.17
Nodes (16): CategoryCard, getDeleteErrorMessage(), getProgressTone(), mockDeleteAsync, Badge(), BadgeProps, BadgeVariant, CONTAINER_VARIANTS (+8 more)

### Community 21 - "balance-chart.helper.ts"

Cohesion: 0.17
Nodes (12): BalanceChartProps, BalanceChartProps, BalanceChartDataPoint, ChartSeriesMode, computeYAxisBounds(), formatChartYLabel(), mapDailySeriesToChartData(), MappedBalanceChartData (+4 more)

### Community 22 - "devDependencies"

Cohesion: 0.10
Nodes (26): devDependencies, eslint-config-expo@~58.0.4, expo-doctor@^1.21.9, jest@^30.0.0, jest-expo@~58.0.18, tailwindcss@^4.1.17, @tailwindcss/postcss@^4.3.5, test-renderer@^1.0.0 (+18 more)

### Community 23 - "mobile/src/test/setup.ts"

Cohesion: 0.13
Nodes (7): react-native-gesture-handler@~3.3.0, createMockKvStorage(), MockFile, mockFileContents, mockKvStorage, mockKvStoreMap, react-native-gesture-handler

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "package.json"

Cohesion: 0.08
Nodes (32): devDependencies, @commitlint/cli@^21.3.0, @commitlint/config-conventional@^21.3.0, eslint-config-prettier@^10.2.0, eslint-plugin-react-hooks@^7.1.1, husky@^9.1.7, lint-staged@^17.7.1, prettier@^3.6.2 (+24 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.10
Nodes (28): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+20 more)

### Community 27 - "backup-payload.schema.ts"

Cohesion: 0.22
Nodes (8): BackupPayloadSchema, CategoryBackupSchema, collectUniqueIds(), PlanningBackupSchema, RecurrenceBackupSchema, RecurrenceCategoryBackupSchema, TransactionBackupSchema, TransactionCategoryBackupSchema

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.07
Nodes (61): recharts@^2.15.4, CategoryCard, Badge(), badgeVariants, Card(), CardAction(), CardContent(), CardDescription() (+53 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "transaction-modal.context.tsx"

Cohesion: 0.24
Nodes (11): QuickTransactionFab(), QuickTransactionFabProps, ModalStateObserver(), renderFab(), InvalidConsumer(), ModalHarness(), sampleTransaction, TransactionModalContext (+3 more)

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "Planning"

Cohesion: 0.08
Nodes (18): PlanningCardProps, PlanningFormProps, PlanningCardProps, PlanningFormModalProps, CategoryService, LockEntity, ExampleEntity, OperatorEntity (+10 more)

### Community 35 - "category-expense-calculation.helper.ts"

Cohesion: 0.29
Nodes (6): addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource, createActivity()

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

### Community 42 - "desktop/src/transactions/components/transaction-card.component.tsx"

Cohesion: 0.16
Nodes (18): Tooltip(), TooltipContent(), TooltipProvider(), TooltipTrigger(), DatabaseCard(), handleChangeLocation(), handleConfirmDelete(), handleConfirmImport() (+10 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "create-core-services.helper.ts"

Cohesion: 0.10
Nodes (13): DatabaseAdapter, DatabaseService, RepositoryUpsert, DatabaseServiceImpl, UpsertOptionsWithoutTable, Lock, LockRepository, LockService (+5 more)

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "QueryBuilder"

Cohesion: 0.05
Nodes (23): SqliteAdapter, run(), SqlRunner, SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL (+15 more)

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

### Community 51 - "Button"

Cohesion: 0.07
Nodes (46): PlanningsScreen(), Button(), ButtonProps, ButtonSize, ButtonVariant, CONTAINER_VARIANTS, SIZE_CLASSES, TEXT_VARIANTS (+38 more)

### Community 52 - "src/index.ts"

Cohesion: 0.13
Nodes (6): SqlMigration, sqlMigrations, SqlMigrationRunner, ComparisonOperator, camelCaseToSnakeCase(), snakeCaseToCamelCase()

### Community 53 - "dropdown-menu.component.tsx"

Cohesion: 0.07
Nodes (32): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+24 more)

### Community 54 - "metro.config.js"

Cohesion: 0.18
Nodes (10): config, { getDefaultConfig }, path, singletonPackages, { withNativewind }, workspaceRoot, expo@~58.1.5, nativewind@5.0.0-rc.2 (+2 more)

### Community 55 - "createInMemoryRelationalHarness"

Cohesion: 0.19
Nodes (5): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow()

### Community 56 - "current_database_path"

Cohesion: 0.29
Nodes (13): build_target_path(), check_move_destination(), current_database_path(), database_info(), DatabaseInfo, DatabaseMoveDestination, delete_database(), ensure_database_directory() (+5 more)

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (4): next_tx_id(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER

### Community 59 - "app/\_layout.tsx"

Cohesion: 0.19
Nodes (10): queryClient, RootContent(), RootLayout(), DatabaseGate(), mockClose, mockCoreServices, mockInit, mockLoggerError (+2 more)

### Community 63 - "(tabs)/\_layout.tsx"

Cohesion: 0.24
Nodes (10): TabsLayout(), AppHeader(), AppHeaderProps, mockCoreServices, mockPush, renderAppHeader(), TransactionModalHost(), MultiTabShellHarness() (+2 more)

### Community 65 - "mobile/src/services/core-services-impl.ts"

Cohesion: 0.50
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

### Community 70 - "mobile/src/dashboard/pages/dashboard.page.spec.tsx"

Cohesion: 0.12
Nodes (9): BalanceCardProps, mockCoreServices, pending, renderDashboard(), BalanceCardProps, mockCoreServices, pendingTransaction, renderDashboardPage() (+1 more)

### Community 71 - "sync-migrations.mjs"

Cohesion: 0.25
Nodes (9): formatMigrationEntry(), generateFileContent(), main(), measureVisualWidth(), OUTPUT_FILE, readSqlMigrations(), REPO_ROOT, SCRIPT_DIR (+1 more)

### Community 72 - "scripts"

Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 73 - "database-settings-service-impl.ts"

Cohesion: 0.18
Nodes (8): DatabaseGateProps, DatabaseGateStatus, DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, BackupExportResult, BackupImportResult, databaseSettingsService

### Community 74 - "desktop/src/services/core-services-impl.ts"

Cohesion: 0.33
Nodes (4): ConsoleLoggerAdapter, LoggerAdapter, LogLevel, LoggerService

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): @cash-fluence/core@\*, clsx@^2.1.1, cmdk@^1.1.1, @radix-ui/react-toggle-group@^1.1.11, react@19.3.0, @tauri-apps/plugin-opener@^2, @tauri-apps/plugin-updater@^2.9.0, @cash-fluence/core (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.16
Nodes (16): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+8 more)

### Community 77 - "src/index.ts"

Cohesion: 0.11
Nodes (25): SqliteQueryHandle, DashboardSnapshot, silentLogger, RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS (+17 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 79 - "snapshot.mjs"

Cohesion: 0.10
Nodes (11): args, chrome, onDisk, positionals, config, [major = 0, minor = 0, patch = 0], MobilePackageJson, packageJsonPath (+3 more)

### Community 80 - "ref_react"

Cohesion: 0.05
Nodes (59): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater(), DatabaseGate() (+51 more)

### Community 81 - "Category"

Cohesion: 0.04
Nodes (50): CategoryCardProps, CategoryFormProps, PendingTransactionsTableProps, TransactionCardProps, CategoryCardProps, CategoryFormModalProps, mockCategories, mockPeriodDate (+42 more)

### Community 84 - "mobile/src/contexts/theme.context.tsx"

Cohesion: 0.21
Nodes (11): applyAppearanceColorScheme(), isValidTheme(), ThemeContext, ThemeContextValue, ThemeProvider(), ThemeProviderProps, balanceSeries, capturedLineChartProps (+3 more)

### Community 85 - "database.rs"

Cohesion: 0.11
Nodes (21): CONFIG_FILE_NAME, create_temp_dir(), creates_default_parent_directory_and_rejects_missing_custom_directory(), database_file_variants(), DatabaseConfig, DEFAULT_DB_HOST, deletes_database_and_sidecar_files_ignoring_missing_files(), ensure_parent_directory() (+13 more)

### Community 87 - "Cash Fluence"

Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 88 - "compilerOptions"

Cohesion: 0.04
Nodes (40): compilerOptions, allowImportingTsExtensions, jsx, lib, paths, extends, include, compilerOptions (+32 more)

### Community 89 - "with"

Cohesion: 0.22
Nodes (9): with, args, cache, node-version-file, prerelease, releaseBody, releaseDraft, releaseName (+1 more)

### Community 90 - "desktop/src/categories/pages/categories.page.spec.tsx"

Cohesion: 0.22
Nodes (9): categories, mockCoreServices, mocks, renderCategories(), mockCoreServices, mockGetFirstYear, mockGetLastYear, renderDateFilter() (+1 more)

### Community 91 - "core/package.json"

Cohesion: 0.08
Nodes (34): dependencies, dayjs@^1.11.18, zod@^4.1.12, devDependencies, jsdom@^31.3.0, react@19.3.0, react-dom@19.3.0, @tanstack/react-query@^5.90.5 (+26 more)

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"

Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 93 - "navigation-and-fab.spec.tsx"

Cohesion: 0.22
Nodes (8): TransactionModalProvider(), renderWithProviders(), activeQueryClients, ActiveTab, createStatefulCoreServices(), mockPush, renderShell(), StatefulServicesHarness

### Community 94 - "ExpoSqliteAdapter"

Cohesion: 0.05
Nodes (8): ExpoSqliteAdapter, run(), toSqliteNamedParameters(), NodeSqliteDatabaseAdapter, toNodeParams(), NodeSqliteTestAdapter, toNodeParams(), SqlMigrationDatabase

### Community 95 - "useDashboardData"

Cohesion: 0.44
Nodes (8): DashboardDataProbe(), accumulateBuckets(), calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), getTransactionNetAmount(), useDashboardData()

### Community 100 - "desktop/src/services/core-services-impl.ts"

Cohesion: 0.28
Nodes (4): TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger

### Community 103 - "filter-transactions.helper.ts"

Cohesion: 0.38
Nodes (5): filterTransactions(), normalize(), sampleTransactions, TransactionFilterCriteria, TransactionPaymentStatusFilter

### Community 104 - "database-card.component.spec.tsx"

Cohesion: 0.33
Nodes (5): @testing-library/user-event@^14.6.15, databaseInfo, mocks, renderDatabaseCard(), @testing-library/user-event

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "CoreServicesProvider"

Cohesion: 0.06
Nodes (21): info, mocks, mockCoreServices, mocks, renderAppVersionCard(), databaseInfo, mocks, renderBackupSettingsCard() (+13 more)

### Community 107 - "devDependencies"

Cohesion: 0.09
Nodes (23): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0 (+15 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 112 - "react-native-gifted-charts"

Cohesion: 0.14
Nodes (8): expo-font@~58.0.12, @react-native-community/datetimepicker@9.2.1, react-native-gifted-charts@^1.4.83, react-native-worklets@0.13.3, expo-font, @react-native-community/datetimepicker, react-native-gifted-charts, react-native-worklets

### Community 115 - "MobileBackupService"

Cohesion: 0.25
Nodes (4): BackupSettingsCardProps, MobileBackupService, toIsoString(), toNullableIsoString()

### Community 118 - "eslint.config.mjs"

Cohesion: 0.17
Nodes (10): expoConfigDir, mobileExpoConfigs, require, tsResolverPath, eslint@^10.17.0, @eslint/js@^10.0.1, eslint-plugin-react-refresh@^0.5.8, eslint (+2 more)

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 122 - "lib.rs"

Cohesion: 0.14
Nodes (10): app_config_dir(), config_file_path(), default_database_path(), default_db_host(), read_configured_path(), resolve_database_path(), resolves_custom_database_path_from_config_file(), resolves_default_database_path_without_config() (+2 more)

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 126 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

### Community 140 - "react-native"

Cohesion: 0.11
Nodes (17): SettingsScreen(), RecurrencesScreen(), TransactionsScreen(), DatePickerFieldProps, SelectSheet(), RecurrencesPage(), mockCategories, mockRecurrences (+9 more)

## Knowledge Gaps

- **35 isolated node(s):** `cash-fluence`, `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES`, `PLANNINGS` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 816 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **38 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `react-native` connect `react-native` to `transaction-modal.context.tsx`, `formatCurrency`, `dependencies`, `transaction-form-modal.component.tsx`, `src/index.ts`, `category-form-modal.component.tsx`, `ref_react`, `Button`, `mobile/src/categories/components/category-card.component.tsx`, `mobile/src/contexts/theme.context.tsx`, `devDependencies`, `mobile/src/test/setup.ts`, `app/_layout.tsx`, `navigation-and-fab.spec.tsx`, `(tabs)/_layout.tsx`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `DASHBOARD`, `TRANSACTIONS` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Transaction` be split into smaller, more focused modules?**
  _Cohesion score 0.14482758620689656 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `formatCurrency`, `transaction-form.component.tsx`, `transaction-form-modal.component.tsx`, `Button`, `TransactionType`, `DatabaseExecutor`, `ref_dayjs`, `pending-transactions-table.component.tsx`, `transaction-modal.context.tsx`, `Planning`, `category-expense-calculation.helper.ts`, `desktop/src/transactions/components/transaction-card.component.tsx`, `create-core-services.helper.ts`, `Button`, `mobile/src/dashboard/pages/dashboard.page.spec.tsx`, `core/src/transactions/entities/transaction-repository.ts`, `src/index.ts`, `ref_react`, `Category`, `desktop/src/categories/pages/categories.page.spec.tsx`, `navigation-and-fab.spec.tsx`, `useDashboardData`, `filter-transactions.helper.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `formatCurrency` be split into smaller, more focused modules?**
  _Cohesion score 0.12033898305084746 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `transaction-form.component.tsx`, `Button`, `Button`, `desktop/src/transactions/components/transaction-card.component.tsx`, `dropdown-menu.component.tsx`, `field.component.tsx`, `pending-transactions-table.component.tsx`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07885763000852515 - nodes in this community are weakly interconnected._
