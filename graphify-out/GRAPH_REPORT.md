# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 430 files · ~131,790 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 2665 nodes · 7692 edges · 139 communities (103 shown, 36 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 128 edges (avg confidence: 0.84)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `807bbf9c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- formatCurrency
- transaction-form.component.tsx
- dependencies
- SqlTransactionState
- env
- where-clause-builder.helper.ts
- transaction-form-modal.component.tsx
- Button
- cn
- TransactionType
- desktop/src/categories/components/category-card.component.tsx
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- backup-payload.schema.ts
- vibe-coding-advisor/SKILL.md
- dependencies
- create-core-services.helper.ts
- story.mjs
- sonner-native
- balance-chart.helper.ts
- devDependencies
- mobile/src/test/setup.ts
- interface-auditor/SKILL.md
- package.json
- field.component.tsx
- Planning
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- navigation-and-fab.spec.tsx
- scripts
- Recurrence
- category-expense-calculation.helper.ts
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- with-release-signing.plugin.js
- Signs of slop
- lock-repository.ts
- Audit Workflow
- SqliteAdapter
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- getErrorMessage
- src/index.ts
- cn
- metro.config.js
- QueryBuilder
- current_database_path
- sql_transaction.rs
- date-fns
- steps
- SQLite Database
- bump-version.mjs
- cash-fluence
- TransactionFilterType
- SKILL.md
- verify-release-assets
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- ref_vitest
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
- @testing-library/react-native
- database.rs
- @radix-ui/react-tabs
- Cash Fluence
- compilerOptions
- with
- check-release-readiness.mjs
- core/package.json
- check-release-readiness.spec.mjs
- Installing & Updating Cash Fluence on Android via Obtainium
- ExpoSqliteAdapter
- useDashboardData
- mobile/src/categories/pages/categories.page.spec.tsx
- ResizeObserverMock
- @radix-ui/react-label
- DatabaseSettingsServiceImpl
- desktop/src/services/core-services-impl.ts
- global.d.ts
- zod@^4.1.12
- filter-transactions.helper.ts
- steps
- desktop/src-tauri/tauri.conf.json
- mobile-backup.service.ts
- devDependencies
- createNodeSqliteMigrationDatabase
- DatabaseSettingsService
- desktop/components.json
- dayjs@^1.11.18
- BackupImportSummary
- @radix-ui/react-collapsible
- @radix-ui/react-popover
- preflight
- @radix-ui/react-separator
- cmdk
- @radix-ui/react-toggle
- scripts
- lib.rs
- @radix-ui/react-switch
- desktop/src-tauri/capabilities/default.json
- tailwindcss@^4.1.17
- react@19.3.0
- react-day-picker
- @tauri-apps/plugin-process
- @tauri-apps/plugin-sql
- react-native-reanimated@4.7.1
- react-native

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

- `🔒 Dados e Privacidade` --references--> `SqlMigrationRunner` [INFERRED]
  README.pt-BR.md → packages/core/src/database/migrations/sql-migration-runner.helper.ts
- `ColorButtonProps` --references--> `Color` [EXTRACTED]
  apps/desktop/src/components/ui/color-button.component.tsx → packages/core/src/types/color.type.ts
- `handleResetToDefault()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/database/components/database-gate.component.tsx → packages/core/src/utils/error-message.util.ts
- `handleExportBackup()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/settings/components/database-card.component.tsx → packages/core/src/utils/error-message.util.ts
- `handleConfirmImport()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/settings/components/database-card.component.tsx → packages/core/src/utils/error-message.util.ts

## Import Cycles

- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`
- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (139 total, 36 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.14
Nodes (8): TransactionFormProps, TransactionModalContextValue, StatefulServicesHarness, TransactionFormModalProps, Between(), SumOptionsWithoutTable, Transaction, TransactionsService

### Community 1 - "formatCurrency"

Cohesion: 0.15
Nodes (37): SettingsScreen(), DashboardScreen(), BadgeVariant, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+29 more)

### Community 2 - "transaction-form.component.tsx"

Cohesion: 0.06
Nodes (63): CategoryForm(), SchemaInput, SchemaOutput, Collapsible(), CollapsibleContent(), CommandDialog(), ControlledColorSelect(), ControlledColorSelectProps (+55 more)

### Community 3 - "dependencies"

Cohesion: 0.05
Nodes (41): dependencies, @cash-fluence/core@\*, dayjs@^1.11.18, expo-application@~58.1.2, expo-constants@~58.0.16, expo-crypto@~58.0.9, expo-font@~58.0.12, expo-linking@~58.0.18 (+33 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.34
Nodes (13): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir(), enforces_foreign_keys_inside_transaction() (+5 more)

### Community 5 - "env"

Cohesion: 0.15
Nodes (13): ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, EXPO_NO_TELEMETRY, GH_TOKEN, GITHUB_TOKEN, REPO (+5 more)

### Community 6 - "where-clause-builder.helper.ts"

Cohesion: 0.08
Nodes (25): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+17 more)

### Community 7 - "transaction-form-modal.component.tsx"

Cohesion: 0.06
Nodes (36): RecurrencesScreen(), categories, mockCoreServices, mockUpdate, renderPendingList(), RecurrenceCard(), mockCategories, mockDeleteAsync (+28 more)

### Community 8 - "Button"

Cohesion: 0.12
Nodes (25): Categories(), Button(), buttonVariants, Calendar(), CalendarDayButton(), CardList(), CardListProps, DateFilter() (+17 more)

### Community 9 - "cn"

Cohesion: 0.06
Nodes (53): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+45 more)

### Community 10 - "TransactionType"

Cohesion: 0.14
Nodes (11): ExampleEntity, LockEntity, BalanceSummary, calculateBalanceSummary(), emptyValues(), paid(), unpaid(), UseFetchRecurrencesOptions (+3 more)

### Community 11 - "desktop/src/categories/components/category-card.component.tsx"

Cohesion: 0.12
Nodes (22): CategoryCard, Badge(), badgeVariants, ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent() (+14 more)

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "backup-payload.schema.ts"

Cohesion: 0.08
Nodes (23): formSchema, ColorCircleProps, CategoryFormInput, CategoryFormOutput, categoryFormSchema, optionalMonthlyLimitSchema, ColorCircleProps, CATEGORY_COLOR_MAP (+15 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.08
Nodes (25): dependencies, @cash-fluence/core@\*, class-variance-authority@^0.7.1, clsx@^2.1.1, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, next-themes@^0.4.6 (+17 more)

### Community 18 - "create-core-services.helper.ts"

Cohesion: 0.09
Nodes (28): BackupPayload, BackupService, CategoryRow, PlanningRow, RecurrenceCategoryRow, RecurrenceRow, toIsoString(), toNullableIsoString() (+20 more)

### Community 19 - "story.mjs"

Cohesion: 0.07
Nodes (25): args, chrome, file, frame, frames, [frameX, frameY, frameWidth], html, [input, out] (+17 more)

### Community 20 - "sonner-native"

Cohesion: 0.10
Nodes (27): CategoryCard, getDeleteErrorMessage(), getProgressTone(), mockDeleteAsync, Badge(), BadgeProps, CONTAINER_VARIANTS, TEXT_VARIANTS (+19 more)

### Community 21 - "balance-chart.helper.ts"

Cohesion: 0.17
Nodes (12): BalanceChartProps, BalanceChartProps, BalanceChartDataPoint, ChartSeriesMode, computeYAxisBounds(), formatChartYLabel(), mapDailySeriesToChartData(), MappedBalanceChartData (+4 more)

### Community 22 - "devDependencies"

Cohesion: 0.09
Nodes (30): react-dom@19.3.0, react-native-worklets@0.13.3, devDependencies, eslint-config-expo@~58.0.4, expo-doctor@^1.21.9, jest@^30.0.0, jest-expo@~58.0.18, tailwindcss@^4.1.17 (+22 more)

### Community 23 - "mobile/src/test/setup.ts"

Cohesion: 0.13
Nodes (7): react-native-gesture-handler@~3.3.0, createMockKvStorage(), MockFile, mockFileContents, mockKvStorage, mockKvStoreMap, react-native-gesture-handler

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "package.json"

Cohesion: 0.06
Nodes (45): expoConfigDir, mobileExpoConfigs, require, tsResolverPath, devDependencies, @commitlint/cli@^21.3.0, @commitlint/config-conventional@^21.3.0, eslint@^10.17.0 (+37 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.16
Nodes (21): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+13 more)

### Community 27 - "Planning"

Cohesion: 0.18
Nodes (6): PlanningCardProps, PlanningFormProps, PlanningCardProps, PlanningFormModalProps, Planning, PlanningRepository

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.08
Nodes (54): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), ColorCircle(), colorCircleVariants (+46 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "navigation-and-fab.spec.tsx"

Cohesion: 0.09
Nodes (36): renderCategories(), queryClient, RootContent(), RootLayout(), TabsLayout(), AppHeader(), AppHeaderProps, mockCoreServices (+28 more)

### Community 33 - "scripts"

Cohesion: 0.12
Nodes (16): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+8 more)

### Community 34 - "Recurrence"

Cohesion: 0.09
Nodes (16): RecurrenceCardProps, RecurrenceFormProps, RecurrenceCardProps, RecurrenceFormModalProps, CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll (+8 more)

### Community 35 - "category-expense-calculation.helper.ts"

Cohesion: 0.16
Nodes (13): CategoryExpenseCardProps, CategoryExpenseRowProps, CategoryExpenseCardProps, CategoryExpenseRowProps, addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity (+5 more)

### Community 36 - "publish.yml"

Cohesion: 0.13
Nodes (15): jobs, publish-android, verify-draft-assets, name, on, push, contents, needs (+7 more)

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

### Community 42 - "with-release-signing.plugin.js"

Cohesion: 0.19
Nodes (17): expo@~58.1.5, applyAndroidArchitectures(), applyReleaseSigningToBuildGradle(), buildReleaseSigningConfigBlock(), findBlockRange(), findMatchingBrace(), getLineIndentation(), skipCommentOrString() (+9 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "lock-repository.ts"

Cohesion: 0.24
Nodes (4): RepositoryUpsert, LessThan(), UpsertOptionsWithoutTable, Lock

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "SqliteAdapter"

Cohesion: 0.11
Nodes (3): SqliteAdapter, run(), SqlRunner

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

### Community 51 - "getErrorMessage"

Cohesion: 0.10
Nodes (22): handleConfirmDelete(), onSubmit(), handleConfirmDelete(), handleCheckUpdates(), handleConfirmImport(), handleExportBackup(), handlePickImportBackup(), TransactionCard() (+14 more)

### Community 52 - "src/index.ts"

Cohesion: 0.08
Nodes (12): info, mocks, mockOpenDatabaseAsync, MockSqliteHandle, DashboardDataProbe(), DashboardSnapshot, silentLogger, SqlMigration (+4 more)

### Community 53 - "cn"

Cohesion: 0.08
Nodes (39): CardFooter(), ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent() (+31 more)

### Community 54 - "metro.config.js"

Cohesion: 0.22
Nodes (8): config, { getDefaultConfig }, path, singletonPackages, { withNativewind }, workspaceRoot, nativewind@5.0.0-rc.2, nativewind

### Community 55 - "QueryBuilder"

Cohesion: 0.10
Nodes (9): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow(), QueryBuilder, assertSqlIdentifier(), WhereClauseBuilder (+1 more)

### Community 56 - "current_database_path"

Cohesion: 0.29
Nodes (13): build_target_path(), check_move_destination(), current_database_path(), database_info(), DatabaseInfo, DatabaseMoveDestination, delete_database(), ensure_database_directory() (+5 more)

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (4): next_tx_id(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER

### Community 59 - "steps"

Cohesion: 0.11
Nodes (18): EXPO_NO_TELEMETRY, jobs, verify, name, on, pull_request, push, branches (+10 more)

### Community 61 - "bump-version.mjs"

Cohesion: 0.20
Nodes (17): applyEol(), bumpVersion(), createTargetSpecs(), DEFAULT_ROOT_DIR, detectEol(), main(), SCRIPT_DIR, skipJsonString() (+9 more)

### Community 63 - "TransactionFilterType"

Cohesion: 0.12
Nodes (16): TransactionCardProps, mockCategory, mockPeriodDate, mockPeriodEndDate, mockPeriodStartDate, mockPlannings, mockTransactions, mockUseFetchPlanningsByPeriod (+8 more)

### Community 65 - "verify-release-assets"

Cohesion: 0.12
Nodes (16): GH_TOKEN, REPO, TAG_NAME, jobs, verify-release-assets, name, on, release (+8 more)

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

### Community 70 - "ref_vitest"

Cohesion: 0.09
Nodes (18): @testing-library/user-event@^14.6.15, categories, mockCoreServices, mocks, mockCoreServices, pending, renderDashboard(), customInfo (+10 more)

### Community 71 - "sync-migrations.mjs"

Cohesion: 0.25
Nodes (9): formatMigrationEntry(), generateFileContent(), main(), measureVisualWidth(), OUTPUT_FILE, readSqlMigrations(), REPO_ROOT, SCRIPT_DIR (+1 more)

### Community 72 - "scripts"

Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 73 - "database-settings-service-impl.ts"

Cohesion: 0.16
Nodes (9): DatabaseGateProps, DatabaseGateStatus, DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, BackupExportResult, databaseSettingsService, databaseInfo (+1 more)

### Community 74 - "desktop/src/services/core-services-impl.ts"

Cohesion: 0.23
Nodes (7): coreServices, expoSqliteAdapter, mobileLogger, ConsoleLoggerAdapter, LoggerAdapter, LogLevel, LoggerService

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): @radix-ui/react-dialog@^1.1.15, @radix-ui/react-toggle-group@^1.1.11, @radix-ui/react-tooltip@^1.2.8, react-dom@19.3.0, react-hook-form@^7.66.0, recharts@^2.15.4, tailwind-merge@^3.3.1, react-dom (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.21
Nodes (14): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+6 more)

### Community 77 - "src/index.ts"

Cohesion: 0.08
Nodes (27): SqliteQueryHandle, chunkValues(), RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES (+19 more)

### Community 78 - "publish-tauri"

Cohesion: 0.22
Nodes (9): args, platform, publish-tauri, include, needs, runs-on, strategy, fail-fast (+1 more)

### Community 79 - "snapshot.mjs"

Cohesion: 0.10
Nodes (11): args, chrome, onDisk, positionals, config, [major = 0, minor = 0, patch = 0], MobilePackageJson, packageJsonPath (+3 more)

### Community 80 - "ref_react"

Cohesion: 0.05
Nodes (60): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), DatabaseGate(), handleResetToDefault() (+52 more)

### Community 81 - "Category"

Cohesion: 0.08
Nodes (20): CategoryCardProps, CategoryFormProps, PendingTransactionsTableProps, CategoryCardProps, onSubmit(), CategoryFormModalProps, mockUpdateAsync, PendingTransactionsListProps (+12 more)

### Community 84 - "@testing-library/react-native"

Cohesion: 0.07
Nodes (26): BalanceCardProps, applyAppearanceColorScheme(), isValidTheme(), InvalidConsumer(), ThemeHarness(), ThemeContext, ThemeContextValue, ThemeProvider() (+18 more)

### Community 85 - "database.rs"

Cohesion: 0.11
Nodes (21): CONFIG_FILE_NAME, create_temp_dir(), creates_default_parent_directory_and_rejects_missing_custom_directory(), database_file_variants(), DatabaseConfig, DEFAULT_DB_HOST, deletes_database_and_sidecar_files_ignoring_missing_files(), ensure_parent_directory() (+13 more)

### Community 87 - "Cash Fluence"

Cohesion: 0.13
Nodes (15): Cash Fluence, Como rodar, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 🛠️ Desenvolvimento (Como Compilar da Fonte), 📥 Download, Estrutura do projeto (+7 more)

### Community 88 - "compilerOptions"

Cohesion: 0.04
Nodes (40): compilerOptions, allowImportingTsExtensions, jsx, lib, paths, extends, include, compilerOptions (+32 more)

### Community 89 - "with"

Cohesion: 0.18
Nodes (11): with, args, key, path, prerelease, projectPath, releaseBody, releaseDraft (+3 more)

### Community 90 - "check-release-readiness.mjs"

Cohesion: 0.22
Nodes (15): checkReleaseReadiness(), DEFAULT_ROOT_DIR, extractCargoLockPackageVersion(), extractCargoTomlPackageVersion(), extractNamedObjectBlock(), readJsonFile(), readTextFile(), recordVersionTarget() (+7 more)

### Community 91 - "core/package.json"

Cohesion: 0.08
Nodes (34): dependencies, dayjs@^1.11.18, zod@^4.1.12, devDependencies, jsdom@^31.3.0, react@19.3.0, react-dom@19.3.0, @tanstack/react-query@^5.90.5 (+26 more)

### Community 92 - "check-release-readiness.spec.mjs"

Cohesion: 0.26
Nodes (5): createTempRepo(), createValidFixture(), tempDirs, writeJsonFile(), writeTextFile()

### Community 93 - "Installing & Updating Cash Fluence on Android via Obtainium"

Cohesion: 0.20
Nodes (7): From a downloaded APK (`apksigner`), From the release keystore (`keytool`, maintainers), Installing & Updating Cash Fluence on Android via Obtainium, Obtainium Configuration, Package Identity & Signing Certificate Continuity, Unified Releases & Cross-Platform Backup Portability, Verifying the APK Signing Certificate Locally

### Community 94 - "ExpoSqliteAdapter"

Cohesion: 0.06
Nodes (7): ExpoSqliteAdapter, run(), toSqliteNamedParameters(), NodeSqliteDatabaseAdapter, toNodeParams(), NodeSqliteTestAdapter, toNodeParams()

### Community 95 - "useDashboardData"

Cohesion: 0.42
Nodes (8): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount()

### Community 96 - "mobile/src/categories/pages/categories.page.spec.tsx"

Cohesion: 0.20
Nodes (9): mockCategories, mockPeriodDate, mockPeriodEndDate, mockPeriodStartDate, mockPlannings, mockTransactions, mockUseFetchCategories, mockUseFetchPlanningsByPeriod (+1 more)

### Community 97 - "ResizeObserverMock"

Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom

### Community 100 - "desktop/src/services/core-services-impl.ts"

Cohesion: 0.22
Nodes (6): @tauri-apps/api@^2, TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, @tauri-apps/api

### Community 103 - "filter-transactions.helper.ts"

Cohesion: 0.38
Nodes (5): filterTransactions(), normalize(), sampleTransactions, TransactionFilterCriteria, TransactionPaymentStatusFilter

### Community 104 - "steps"

Cohesion: 0.39
Nodes (9): steps, steps, steps, id, if, name, run, uses (+1 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "mobile-backup.service.ts"

Cohesion: 0.11
Nodes (11): expo-document-picker@~58.0.5, expo-file-system@~58.0.18, expo-sharing@~58.0.25, BackupSettingsCardProps, MobileBackupExportResult, MobileBackupPickResult, MobileBackupService, MobileBackupServiceDependencies (+3 more)

### Community 107 - "devDependencies"

Cohesion: 0.10
Nodes (21): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+13 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 115 - "preflight"

Cohesion: 0.50
Nodes (4): preflight, version, outputs, runs-on

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 122 - "lib.rs"

Cohesion: 0.14
Nodes (10): app_config_dir(), config_file_path(), default_database_path(), default_db_host(), read_configured_path(), resolve_database_path(), resolves_custom_database_path_from_config_file(), resolves_default_database_path_without_config() (+2 more)

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 140 - "react-native"

Cohesion: 0.08
Nodes (46): CategoriesScreen(), PlanningsScreen(), TransactionsScreen(), buildDefaultValues(), CategoryFormModal(), CategoriesPage(), Button(), ButtonProps (+38 more)

## Knowledge Gaps

- **35 isolated node(s):** `cash-fluence`, `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES`, `PLANNINGS` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 872 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `publish.yml` to `preflight`, `publish-tauri`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `DASHBOARD`, `TRANSACTIONS` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Transaction` be split into smaller, more focused modules?**
  _Cohesion score 0.13763440860215054 - nodes in this community are weakly interconnected._
- **Why does `TransactionType` connect `TransactionType` to `Transaction`, `formatCurrency`, `transaction-form.component.tsx`, `transaction-form-modal.component.tsx`, `react-native`, `backup-payload.schema.ts`, `create-core-services.helper.ts`, `pending-transactions-table.component.tsx`, `navigation-and-fab.spec.tsx`, `Recurrence`, `category-expense-calculation.helper.ts`, `getErrorMessage`, `src/index.ts`, `TransactionFilterType`, `ref_vitest`, `src/index.ts`, `ref_react`, `Category`, `@testing-library/react-native`, `useDashboardData`, `mobile/src/categories/pages/categories.page.spec.tsx`, `filter-transactions.helper.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06194483403459561 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `formatCurrency`, `transaction-form.component.tsx`, `transaction-form-modal.component.tsx`, `Button`, `TransactionType`, `react-native`, `create-core-services.helper.ts`, `pending-transactions-table.component.tsx`, `navigation-and-fab.spec.tsx`, `Recurrence`, `category-expense-calculation.helper.ts`, `getErrorMessage`, `src/index.ts`, `TransactionFilterType`, `ref_vitest`, `core/src/transactions/entities/transaction-repository.ts`, `ref_react`, `Category`, `@testing-library/react-native`, `useDashboardData`, `mobile/src/categories/pages/categories.page.spec.tsx`, `filter-transactions.helper.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04878048780487805 - nodes in this community are weakly interconnected._
