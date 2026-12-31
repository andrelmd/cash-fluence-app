# Graph Report - cash-fluence-app (2026-12-28)

# Graph Report - cash-fluence-app (2026-12-28)

## Corpus Check

- 480 files · ~151,864 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 8, .icns 1, .ico 1)

## Summary

- 3135 nodes · 9038 edges · 168 communities (120 shown, 48 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 142 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `d5a3f7da`
- Built from commit: `d5a3f7da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- formatCurrency
- planning-form.component.tsx
- dependencies
- lan-sync-transport.interface.ts
- env
- where-clause-builder.helper.ts
- transaction-form-modal.component.tsx
- app-layout.component.tsx
- cn
- TransactionType
- pairing.service.ts
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- category-form-modal.component.tsx
- vibe-coding-advisor/SKILL.md
- desktop/package.json
- ref_dayjs
- story.mjs
- sonner-native
- balance-chart.helper.ts
- devDependencies
- mobile/src/test/setup.ts
- interface-auditor/SKILL.md
- eslint.config.mjs
- field.component.tsx
- SyncCoordinator
- migrationkind
- sql_transaction.rs
- pending-transactions-table.component.tsx
- vite.config.ts
- navigation-and-fab.spec.tsx
- scripts
- Planning
- sync-engine.service.ts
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
- app-layout.component.tsx
- metro.config.js
- QueryBuilder
- sync-coordinator.service.ts
- lan_sync/mod.rs
- LanSyncNativeModule.kt
- steps
- SQLite Database
- bump-version.mjs
- cash-fluence
- Recurrence
- SKILL.md
- verify-release-assets
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- mobile/src/dashboard/pages/dashboard.page.spec.tsx
- sync-migrations.mjs
- scripts
- transaction-form.component.tsx
- database-settings-service-impl.ts
- sync-coordinator.service.spec.ts
- dependencies
- core/src/transactions/entities/transaction-repository.ts
- src/index.ts
- publish-tauri
- snapshot.mjs
- ref_react
- Category
- @radix-ui/react-dropdown-menu
- packages_core_src_index_transactiontype
- @testing-library/react-native
- database.rs
- packages_core_src_index_transactiontype
- Cash Fluence
- compilerOptions
- with
- check-release-readiness.mjs
- core/package.json
- check-release-readiness.spec.mjs
- Installing & Updating Cash Fluence on Android via Obtainium
- ExpoSqliteAdapter
- DatabaseExecutor
- Button
- ResizeObserverMock
- @radix-ui/react-label
- DatabaseSettingsServiceImpl
- LanSyncNativeModule
- global.d.ts
- zod@^4.1.12
- mobile-backup.service.ts
- steps
- desktop/src-tauri/tauri.conf.json
- Color
- devDependencies
- react/index.ts
- daily-series-calculation.helper.ts
- desktop/components.json
- SyncPlatform
- MobileBackupService
- @radix-ui/react-collapsible
- toSqliteNamedParameters
- preflight
- @radix-ui/react-separator
- cmdk
- HlcClock
- scripts
- desktop/src/dashboard/pages/dashboard.page.spec.tsx
- desktop/src-tauri/capabilities/default.json
- mobile/src/database/components/database-gate.component.spec.tsx
- App.tsx
- desktop/src/dashboard/components/balance-chart.component.tsx
- @tauri-apps/plugin-process
- LanSyncNativeModule
- mobile/src/recurrences/pages/recurrences.page.tsx
- package.json
- category-expense-calculation.helper.ts
- AppPage
- NsdServiceInfo
- devDependencies
- createInMemoryRelationalHarness
- BackupImportSummary
- ref_node_fs
- ref_node_path
- mobile/src/sync/services/sync-coordinator-impl.ts
- lint-staged
- @radix-ui/react-progress
- @radix-ui/react-toggle-group
- pairing-modal.component.tsx
- sqlite.adapter.spec.ts
- DiscoveryListener
- @eslint/js
- eslint-plugin-react-hooks
- lan-sync-native/package.json
- expo-crypto
- @cash-fluence/core@\*
- next-themes
- qrcode@^1.5.4
- @radix-ui/react-popover
- @radix-ui/react-switch
- @radix-ui/react-tooltip
- @react-native-community/datetimepicker
- react-native-css@4.0.0-rc.1
- react-native-svg

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 99 edges
3. `TransactionType` - 74 edges
4. `DatabaseExecutor` - 66 edges
5. `react-native` - 59 edges
6. `Button()` - 57 edges
7. `Category` - 56 edges
8. `useCoreServices()` - 55 edges
9. `Tables` - 52 edges
10. `MutationResult` - 52 edges

## Surprising Connections (you probably didn't know these)

- `🔒 Dados e Privacidade` --references--> `SqlMigrationRunner` [INFERRED]
  README.pt-BR.md → packages/core/src/database/migrations/sql-migration-runner.helper.ts
- `handleResetToDefault()` --calls--> `getErrorMessage()` [EXTRACTED]
  apps/desktop/src/database/components/database-gate.component.tsx → packages/core/src/utils/error-message.util.ts
- `PersonSummaryCardProps` --references--> `Transaction` [EXTRACTED]
  apps/desktop/src/transactions/components/person-summary-card.component.tsx → packages/core/src/transactions/entities/transaction.model.ts
- `CategoryFormModalProps` --references--> `Category` [EXTRACTED]
  apps/mobile/src/categories/components/category-form-modal.component.tsx → packages/core/src/categories/entities/category.model.ts
- `optionalMonthlyLimitSchema` --calls--> `currencyMaskToNumber()` [EXTRACTED]
  apps/mobile/src/categories/schemas/category-form.schema.ts → packages/core/src/utils/currency-mask-to-number.util.ts

## Import Cycles

- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`
- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`

## Communities (168 total, 48 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.10
Nodes (17): TransactionFormProps, TransactionModalContextValue, StatefulServicesHarness, PersonSummaryCardProps, TransactionFormModalProps, LockEntity, ExampleEntity, OperatorEntity (+9 more)

### Community 1 - "formatCurrency"

Cohesion: 0.14
Nodes (34): SettingsScreen(), BadgeVariant, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardProps (+26 more)

### Community 2 - "planning-form.component.tsx"

Cohesion: 0.06
Nodes (53): Collapsible(), CollapsibleContent(), ColorButton(), colorButtonVariants, colorHover, ControlledColorSelect(), ControlledColorSelectProps, ControlledSelect() (+45 more)

### Community 3 - "dependencies"

Cohesion: 0.05
Nodes (41): dependencies, @cash-fluence/core@\*, dayjs@^1.11.18, expo-application@~58.1.2, expo-camera@^58.0.15, expo-constants@~58.0.16, expo-font@~58.0.12, expo-linking@~58.0.18 (+33 more)

### Community 4 - "lan-sync-transport.interface.ts"

Cohesion: 0.07
Nodes (19): clearGlobalLanSyncListeners(), TauriLanSyncAdapter, EventSubscription, LanSyncNativeModule, NativeLanSyncModuleShape, MobileLanSyncAdapter, SyncContextValue, DiscoveredPeer (+11 more)

### Community 5 - "env"

Cohesion: 0.15
Nodes (13): ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, EXPO_NO_TELEMETRY, GH_TOKEN, GITHUB_TOKEN, REPO (+5 more)

### Community 6 - "where-clause-builder.helper.ts"

Cohesion: 0.10
Nodes (21): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+13 more)

### Community 7 - "transaction-form-modal.component.tsx"

Cohesion: 0.06
Nodes (42): ControlledSelectProps, SelectFieldProps, CurrencyField(), handleChangeText(), CurrencyFieldProps, DatePickerField(), MultiSelectSheet(), MultiSelectSheetOption (+34 more)

### Community 8 - "app-layout.component.tsx"

Cohesion: 0.15
Nodes (23): Categories(), AppLayout(), CardList(), CardListProps, DateFilter(), SidebarProvider(), Toaster(), ThemeProvider() (+15 more)

### Community 9 - "cn"

Cohesion: 0.09
Nodes (45): AppSidebar(), mocks, CardFooter(), FieldSeparator(), Input(), Separator(), Sheet(), SheetContent() (+37 more)

### Community 10 - "TransactionType"

Cohesion: 0.07
Nodes (30): mockCategories, mockUpdateAsync, filterTransactions(), normalize(), sampleTransactions, TransactionFilterCriteria, TransactionPaymentStatusFilter, ExampleEntity (+22 more)

### Community 11 - "pairing.service.ts"

Cohesion: 0.11
Nodes (32): handleBarcodeScanned(), base64ToBytes(), bytesToBase64(), computePinProof(), constantTimeEqual(), decoder, decryptJson(), decryptJsonWithGroupSecret() (+24 more)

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

Cohesion: 0.26
Nodes (8): CategoryFormModalProps, CategoryFormInput, CategoryFormOutput, categoryFormSchema, optionalMonthlyLimitSchema, CATEGORY_COLOR_MAP, CategoryColorEntry, colors

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "desktop/package.json"

Cohesion: 0.10
Nodes (20): @radix-ui/react-dialog@^1.1.15, @radix-ui/react-tabs@^1.1.13, react-day-picker@^9.11.1, react-dom@19.3.0, react-hook-form@^7.66.0, tailwind-merge@^3.3.1, @tanstack/react-query@^5.90.5, @tauri-apps/plugin-opener@^2 (+12 more)

### Community 18 - "ref_dayjs"

Cohesion: 0.10
Nodes (25): BackupService, CategoryRow, PlanningRow, RecurrenceCategoryRow, RecurrenceRow, TransactionCategoryRow, TransactionRow, UnitOfWork (+17 more)

### Community 19 - "story.mjs"

Cohesion: 0.07
Nodes (25): args, chrome, file, frame, frames, [frameX, frameY, frameWidth], html, [input, out] (+17 more)

### Community 20 - "sonner-native"

Cohesion: 0.09
Nodes (42): CategoryCard, getDeleteErrorMessage(), getProgressTone(), mockDeleteAsync, Badge(), BadgeProps, CONTAINER_VARIANTS, TEXT_VARIANTS (+34 more)

### Community 21 - "balance-chart.helper.ts"

Cohesion: 0.21
Cohesion: 0.21
Nodes (12): BalanceChartProps, BalanceChartProps, BalanceChartDataPoint, ChartSeriesMode, computeYAxisBounds(), formatChartYLabel(), mapDailySeriesToChartData(), MappedBalanceChartData (+4 more)

### Community 22 - "devDependencies"

Cohesion: 0.10
Nodes (28): devDependencies, eslint-config-expo@~58.0.4, expo-doctor@^1.21.9, jest@^30.0.0, jest-expo@~58.0.18, tailwindcss@^4.1.17, @tailwindcss/postcss@^4.3.5, test-renderer@^1.0.0 (+20 more)

### Community 23 - "mobile/src/test/setup.ts"

Cohesion: 0.13
Nodes (7): react-native-gesture-handler@~3.3.0, createMockKvStorage(), MockFile, mockFileContents, mockKvStorage, mockKvStoreMap, react-native-gesture-handler

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "eslint.config.mjs"

Cohesion: 0.14
Nodes (12): expoConfigDir, mobileExpoConfigs, require, tsResolverPath, eslint@^10.17.0, eslint-config-prettier@^10.2.0, eslint-plugin-react-refresh@^0.5.8, typescript-eslint@^8.77.0 (+4 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.14
Nodes (23): buttonVariants, Calendar(), CalendarDayButton(), Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem() (+15 more)

### Community 27 - "SyncCoordinator"

Cohesion: 0.13
Nodes (5): SyncProviderProps, bytesToHex(), computeGroupHash(), extractErrorMessage(), SyncCoordinator

### Community 28 - "migrationkind"

Cohesion: 0.14
Nodes (6): execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (28): database_url(), begin_sql_transaction(), begin_transaction_with_url(), bind_json_values(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_sql_transaction(), commit_transaction(), commits_transaction_and_persists_changes() (+20 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.08
Nodes (59): CategoryCard, Badge(), badgeVariants, Card(), CardContent(), CardDescription(), CardHeader(), CardTitle() (+51 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "navigation-and-fab.spec.tsx"

Cohesion: 0.09
Nodes (33): TabsLayout(), TransactionsScreen(), AppHeader(), AppHeaderProps, QuickTransactionFab(), QuickTransactionFabProps, ModalStateObserver(), renderFab() (+25 more)

### Community 33 - "scripts"

Cohesion: 0.12
Nodes (16): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+8 more)

### Community 34 - "Planning"

Cohesion: 0.08
Nodes (16): PlanningCardProps, PlanningFormProps, PlanningCardProps, onSubmit(), PlanningFormModalProps, createStatefulCoreServices(), CategoryService, SelectOptionsWithoutTable (+8 more)

### Community 35 - "sync-engine.service.ts"

Cohesion: 0.11
Nodes (21): GreaterThan(), SyncEntityType, SyncTombstone, SyncTombstoneRepository, SyncTombstoneRow, SyncCategory, SyncChangeBatch, SyncPlanning (+13 more)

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

Cohesion: 0.22
Nodes (15): applyAndroidArchitectures(), applyReleaseSigningToBuildGradle(), buildReleaseSigningConfigBlock(), findBlockRange(), findMatchingBrace(), getLineIndentation(), skipCommentOrString(), GradleProjectFile (+7 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "lock-repository.ts"

Cohesion: 0.19
Nodes (4): chunkValues(), RepositoryUpsert, UpsertOptionsWithoutTable, Lock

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

Cohesion: 0.12
Nodes (15): handleConfirmImport(), handleExportBackup(), handleConfirmDelete(), handleConfirmDelete(), handleCheckUpdates(), handleConfirmImport(), handleExportBackup(), handlePickImportBackup() (+7 more)

### Community 52 - "src/index.ts"

Cohesion: 0.08
Nodes (14): mockOpenDatabaseAsync, MockSqliteHandle, SqliteQueryHandle, toSqliteNamedParameters(), DashboardDataProbe(), DashboardSnapshot, toNodeParams(), silentLogger (+6 more)

### Community 53 - "app-layout.component.tsx"

Cohesion: 0.09
Nodes (27): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+19 more)

### Community 54 - "metro.config.js"

Cohesion: 0.13
Nodes (12): config, { getDefaultConfig }, path, singletonPackages, { withNativewind }, workspaceRoot, expo@~58.1.5, nativewind@5.0.0-rc.2 (+4 more)

### Community 55 - "QueryBuilder"

Cohesion: 0.16
Nodes (5): DataMapper, QueryBuilder, assertSqlIdentifier(), WhereClauseBuilder, BuiltQuery

### Community 56 - "sync-coordinator.service.ts"

Cohesion: 0.09
Nodes (28): SYNC_AUTO_DEBOUNCE_MS, SYNC_ENTITY_TYPES, SYNC_EXCHANGE_ENDPOINT, SYNC_MAX_CLOCK_DRIFT_MS, SYNC_PAIR_ENDPOINT, SYNC_PAIRING_TTL_MS, SYNC_PROTOCOL_VERSION, SYNC_REQUEST_TIMEOUT_MS (+20 more)

### Community 57 - "lan_sync/mod.rs"

Cohesion: 0.10
Nodes (23): build_txt_properties(), DEFAULT_SYNC_PORT, DiscoveredPeerPayload, forward_to_frontend(), handle_exchange(), handle_pair(), IncomingRequestPayload, lan_sync_get_local_address() (+15 more)

### Community 59 - "steps"

Cohesion: 0.12
Nodes (16): EXPO_NO_TELEMETRY, jobs, verify, name, on, pull_request, env, name (+8 more)

### Community 61 - "bump-version.mjs"

Cohesion: 0.20
Nodes (17): applyEol(), bumpVersion(), createTargetSpecs(), DEFAULT_ROOT_DIR, detectEol(), main(), SCRIPT_DIR, skipJsonString() (+9 more)

### Community 63 - "Recurrence"

Cohesion: 0.16
Nodes (6): RecurrenceCardProps, RecurrenceFormProps, RecurrenceCardProps, RecurrenceFormModalProps, Recurrence, createRecurrence()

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

### Community 70 - "mobile/src/dashboard/pages/dashboard.page.spec.tsx"

Cohesion: 0.06
Nodes (31): categories, mockCoreServices, mocks, renderCategories(), mockCoreServices, pending, renderDashboard(), DatabaseGate() (+23 more)

### Community 71 - "sync-migrations.mjs"

Cohesion: 0.29
Nodes (9): formatMigrationEntry(), generateFileContent(), main(), measureVisualWidth(), OUTPUT_FILE, readSqlMigrations(), REPO_ROOT, SCRIPT_DIR (+1 more)

### Community 72 - "scripts"

Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 73 - "transaction-form.component.tsx"

Cohesion: 0.16
Nodes (9): DatabaseGateProps, DatabaseGateStatus, DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, BackupExportResult, databaseSettingsService, databaseInfo (+1 more)

### Community 74 - "sync-coordinator.service.spec.ts"

Cohesion: 0.09
Nodes (17): TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, desktopSyncCoordinator, pairingService, peerRepository, stateRepository (+9 more)

### Community 75 - "dependencies"

Cohesion: 0.07
Nodes (28): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.1.0, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0 (+20 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.19
Nodes (15): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+7 more)

### Community 77 - "src/index.ts"

Cohesion: 0.11
Nodes (22): RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, SYNC_DEVICE_STATE (+14 more)

### Community 78 - "publish-tauri"

Cohesion: 0.22
Nodes (9): args, platform, publish-tauri, include, needs, runs-on, strategy, fail-fast (+1 more)

### Community 79 - "snapshot.mjs"

Cohesion: 0.22
Nodes (4): args, chrome, onDisk, positionals

### Community 80 - "ref_react"

Cohesion: 0.19
Nodes (18): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, CoreServicesContext (+10 more)

### Community 81 - "Category"

Cohesion: 0.04
Nodes (50): CategoryCardProps, CategoryFormProps, CategoryExpenseCardProps, CategoryExpenseRowProps, PendingTransactionsTableProps, TransactionCardProps, CategoriesScreen(), PlanningsScreen() (+42 more)

### Community 84 - "@testing-library/react-native"

Cohesion: 0.06
Nodes (33): BalanceCardProps, DashboardScreen(), applyAppearanceColorScheme(), isValidTheme(), InvalidConsumer(), ThemeHarness(), ThemeContext, ThemeContextValue (+25 more)

### Community 85 - "database.rs"

Cohesion: 0.09
Nodes (44): app_config_dir(), build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), create_temp_dir(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path() (+36 more)

### Community 86 - "packages_core_src_index_transactiontype"

Cohesion: 0.11
Nodes (13): categories, mockCoreServices, mockUpdate, renderPendingList(), mockCategories, mockDeleteAsync, mockCategories, mockCreateTransactionAsync (+5 more)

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

Cohesion: 0.07
Nodes (40): dependencies, dayjs@^1.11.18, @noble/ciphers@^2.5.0, @noble/curves@^2.5.2, @noble/hashes@^2.5.1, zod@^4.1.12, devDependencies, jsdom@^31.3.0 (+32 more)

### Community 92 - "check-release-readiness.spec.mjs"

Cohesion: 0.26
Nodes (5): createTempRepo(), createValidFixture(), tempDirs, writeJsonFile(), writeTextFile()

### Community 93 - "Installing & Updating Cash Fluence on Android via Obtainium"

Cohesion: 0.20
Nodes (7): From a downloaded APK (`apksigner`), From the release keystore (`keytool`, maintainers), Installing & Updating Cash Fluence on Android via Obtainium, Obtainium Configuration, Package Identity & Signing Certificate Continuity, Unified Releases & Cross-Platform Backup Portability, Verifying the APK Signing Certificate Locally

### Community 95 - "DatabaseExecutor"

### Community 95 - "DatabaseExecutor"

Cohesion: 0.10
Nodes (8): DatabaseAdapter, DatabaseExecutor, DatabaseService, TransactionRunner, DatabaseServiceImpl, normalizeComparableDate(), DatabaseUnitOfWork, SyncMutationTracker

### Community 96 - "Button"

Cohesion: 0.09
Nodes (39): CategoryForm(), formSchema, SchemaInput, SchemaOutput, Button(), CommandDialog(), Dialog(), DialogClose() (+31 more)

### Community 100 - "where-clause-builder.helper.ts"

Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom

### Community 103 - "mobile-backup.service.ts"

Cohesion: 0.15
Nodes (9): expo-document-picker@~58.0.5, expo-file-system@~58.0.18, expo-sharing@~58.0.25, MobileBackupExportResult, MobileBackupPickResult, MobileBackupServiceDependencies, expo-document-picker, expo-file-system (+1 more)

### Community 104 - "steps"

Cohesion: 0.39
Nodes (9): steps, steps, steps, id, if, name, run, uses (+1 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "Color"

Cohesion: 0.13
Nodes (13): ColorButtonProps, ColorCircleProps, ColorCircleProps, BackupPayloadSchema, CategoryBackupSchema, collectUniqueIds(), PlanningBackupSchema, RecurrenceBackupSchema (+5 more)

### Community 107 - "devDependencies"

Cohesion: 0.08
Nodes (24): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15, tw-animate-css@^1.4.0 (+16 more)

### Community 108 - "react/index.ts"

Cohesion: 0.09
Nodes (22): queryClient, RootContent(), RootLayout(), DatabaseGate(), DatabaseGateProps, DatabaseGateStatus, mockClose, mockCoreServices (+14 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "SyncPlatform"

Cohesion: 0.23
Nodes (6): SyncPlatform, SyncPeer, normalizeIso(), SyncPeerRepository, SyncPeerRow, HostGroupInfo

### Community 112 - "MobileBackupService"

Cohesion: 0.25
Nodes (4): BackupSettingsCardProps, MobileBackupService, toIsoString(), toNullableIsoString()

### Community 115 - "preflight"

Cohesion: 0.50
Nodes (4): preflight, version, outputs, runs-on

### Community 120 - "HlcClock"

Cohesion: 0.27
Nodes (6): compareHlc(), formatHlc(), HlcClock, maxHlc(), ParsedHlc, parseHlc()

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 123 - "desktop/src/dashboard/pages/dashboard.page.spec.tsx"

Cohesion: 0.18
Nodes (6): BalanceCardProps, mockCoreServices, pending, renderDashboard(), BalanceCardProps, BalanceValues

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 125 - "mobile/src/database/components/database-gate.component.spec.tsx"

Cohesion: 0.22
Nodes (8): DatabaseGate(), DatabaseGateProps, DatabaseGateStatus, mockClose, mockCoreServices, mockInit, mockLoggerError, renderGate()

### Community 126 - "App.tsx"

Cohesion: 0.16
Nodes (11): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater(), RecurrenceProcessor() (+3 more)

### Community 127 - "desktop/src/dashboard/components/balance-chart.component.tsx"

Cohesion: 0.14
Nodes (22): CardAction(), ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent() (+14 more)

### Community 129 - "LanSyncNativeModule"

Cohesion: 0.18
Nodes (3): LanSyncNativeModule, ExpoModulesCore, Network

### Community 130 - "mobile/src/recurrences/pages/recurrences.page.tsx"

Cohesion: 0.27
Nodes (6): RecurrencesScreen(), SkeletonProps, RecurrencesPage(), mockCategories, mockRecurrences, mockUseFetchRecurrences

### Community 133 - "package.json"

Cohesion: 0.14
Nodes (13): @commitlint/config-conventional@^21.3.0, husky@^9.1.7, vitest@^5.1.2, vitest, name, overrides, lightningcss, private (+5 more)

### Community 138 - "recurrence-schedule.helper.ts"

Cohesion: 0.12
Nodes (15): filterCategories(), normalize(), categories, addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource (+7 more)

### Community 138 - "AppPage"

Cohesion: 0.23
Nodes (10): AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS, appPages (+2 more)

### Community 141 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, lint-staged@^17.7.1, prettier@^3.6.2, @types/node@^24.10.0, typescript@npm:@typescript/typescript6@^6.0.2, @typescript/native@npm:typescript@~7.1.2, @types/node (+5 more)

### Community 142 - "createInMemoryRelationalHarness"

Cohesion: 0.19
Nodes (5): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow()

### Community 143 - "BackupImportSummary"

Cohesion: 0.36
Nodes (3): BackupImportResult, BackupImportSummary, BackupPayload

### Community 144 - "ref_node_fs"

Cohesion: 0.29
Nodes (5): config, [major = 0, minor = 0, patch = 0], MobilePackageJson, packageJsonPath, pkg

### Community 147 - "mobile/src/sync/services/sync-coordinator-impl.ts"

Cohesion: 0.18
Nodes (10): coreServices, expoSqliteAdapter, mobileLogger, mobileSyncCoordinator, pairingService, peerRepository, stateRepository, syncEngine (+2 more)

### Community 148 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

### Community 151 - "pairing-modal.component.tsx"

Cohesion: 0.32
Nodes (4): PairingModal(), PairingModalProps, QrCodeNative(), QrCodeNativeProps

### Community 156 - "lan-sync-native/package.json"

Cohesion: 0.40
Nodes (4): main, name, private, version

### Community 157 - "expo-crypto"

Cohesion: 0.33
Nodes (4): expo-crypto@~58.0.9, qrcode@^1.5.4, qrcode, expo-crypto

## Knowledge Gaps

- **40 isolated node(s):** `cash-fluence`, `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES`, `PLANNINGS` (+35 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1005 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `jobs` connect `publish.yml` to `preflight`, `publish-tauri`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `DASHBOARD`, `TRANSACTIONS` to the rest of the system?**
  _40 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Transaction` be split into smaller, more focused modules?**
  _Cohesion score 0.0975609756097561 - nodes in this community are weakly interconnected._
- **Why does `TransactionType` connect `TransactionType` to `Transaction`, `formatCurrency`, `transaction-form.component.tsx`, `mobile/src/recurrences/pages/recurrences.page.tsx`, `transaction-form-modal.component.tsx`, `category-expense-calculation.helper.ts`, `ref_dayjs`, `sonner-native`, `pending-transactions-table.component.tsx`, `react-native`, `Planning`, `sync-engine.service.ts`, `src/index.ts`, `Recurrence`, `ref_vitest`, `src/index.ts`, `ref_react`, `Category`, `@testing-library/react-native`, `packages_core_src_index_transactiontype`, `Color`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `formatCurrency` be split into smaller, more focused modules?**
  _Cohesion score 0.14177978883861236 - nodes in this community are weakly interconnected._
- **Why does `DatabaseExecutor` connect `DatabaseExecutor` to `Transaction`, `Planning`, `sync-engine.service.ts`, `TransactionType`, `sync-coordinator.service.spec.ts`, `lock-repository.ts`, `src/index.ts`, `SqliteAdapter`, `BackupImportSummary`, `core/src/transactions/entities/transaction-repository.ts`, `SyncPlatform`, `toSqliteNamedParameters`, `ref_dayjs`, `src/index.ts`, `.createExecutor`, `ExpoSqliteAdapter`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05927405927405927 - nodes in this community are weakly interconnected._
