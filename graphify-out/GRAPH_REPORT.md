# Graph Report - cash-fluence-app (2026-12-28)

## Corpus Check

- 433 files · ~132,527 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 2678 nodes · 7707 edges · 160 communities (123 shown, 37 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 128 edges (avg confidence: 0.84)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `d5a3f7da`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- formatCurrency
- planning-form.component.tsx
- dependencies
- SqlTransactionState
- env
- query-operators.helper.ts
- transaction-form-modal.component.tsx
- Button
- cn
- ref_dayjs
- desktop/src/transactions/components/transaction-card.component.tsx
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- category-form.schema.ts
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
- TransactionFilterType
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- navigation-and-fab.spec.tsx
- scripts
- transactions.service.ts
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
- app-layout.component.tsx
- metro.config.js
- QueryBuilder
- field.component.tsx
- sql_transaction.rs
- date-fns
- steps
- SQLite Database
- bump-version.mjs
- cash-fluence
- use-dashboard-data.hook.ts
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
- ref_react
- Cash Fluence
- compilerOptions
- with
- check-release-readiness.mjs
- core/package.json
- check-release-readiness.spec.mjs
- Installing & Updating Cash Fluence on Android via Obtainium
- ExpoSqliteAdapter
- DatabaseExecutor
- DatabaseCard
- desktop/src/categories/pages/categories.page.spec.tsx
- @radix-ui/react-label
- recurrence-form.component.tsx
- where-clause-builder.helper.ts
- global.d.ts
- cn.util.ts
- filter-transactions.helper.ts
- steps
- desktop/src-tauri/tauri.conf.json
- backup.service.ts
- devDependencies
- react/index.ts
- daily-series-calculation.helper.ts
- desktop/components.json
- pending-transactions-table.component.tsx
- .createExecutor
- @radix-ui/react-collapsible
- toSqliteNamedParameters
- preflight
- @radix-ui/react-separator
- DataMapper
- @radix-ui/react-toggle
- scripts
- desktop/src/dashboard/pages/dashboard.page.spec.tsx
- desktop/src-tauri/capabilities/default.json
- mobile/src/database/components/database-gate.component.spec.tsx
- App.tsx
- chart.component.tsx
- mobile/src/categories/pages/categories.page.spec.tsx
- create_temp_dir
- transactions.page.spec.tsx
- package.json
- WhereClauseBuilder
- recurrence-schedule.helper.ts
- planning-form-modal.component.tsx
- devDependencies
- createInMemoryRelationalHarness
- desktop/src/database/components/database-gate.component.spec.tsx
- ref_node_fs
- ref_node_path
- createNodeSqliteMigrationDatabase
- lint-staged
- @hookform/resolvers@^5.2.2
- next-themes
- @radix-ui/react-popover
- @radix-ui/react-switch
- react@19.3.0
- @eslint/js
- eslint-plugin-react-hooks
- react-day-picker
- tailwind-merge
- @tanstack/react-query@^5.90.5

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 90 edges
3. `TransactionType` - 67 edges
4. `Category` - 55 edges
5. `useCoreServices()` - 55 edges
6. `react-native` - 55 edges
7. `DatabaseExecutor` - 54 edges
8. `Button()` - 53 edges
9. `MutationResult` - 50 edges
10. `Tables` - 43 edges

## Surprising Connections (you probably didn't know these)

- `🔒 Dados e Privacidade` --references--> `SqlMigrationRunner` [INFERRED]
  README.pt-BR.md → packages/core/src/database/migrations/sql-migration-runner.helper.ts
- `CategoryFormProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-form.component.tsx → packages/core/src/categories/entities/category.model.ts
- `TransactionFormProps` --references--> `Transaction` [EXTRACTED]
  apps/desktop/src/transactions/components/transaction-form.component.tsx → packages/core/src/transactions/entities/transaction.model.ts
- `MobileBackupServiceDependencies` --references--> `BackupService` [EXTRACTED]
  apps/mobile/src/settings/services/mobile-backup.service.ts → packages/core/src/backup/services/backup.service.ts
- `ColorButtonProps` --references--> `Color` [EXTRACTED]
  apps/desktop/src/components/ui/color-button.component.tsx → packages/core/src/types/color.type.ts

## Import Cycles

- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`
- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`

## Communities (160 total, 37 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.16
Nodes (9): TransactionModalContextValue, StatefulServicesHarness, TransactionFormModalProps, Between(), paid(), unpaid(), expense(), Transaction (+1 more)

### Community 1 - "formatCurrency"

Cohesion: 0.13
Nodes (36): DashboardScreen(), TransactionsScreen(), BadgeVariant, Card(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+28 more)

### Community 2 - "planning-form.component.tsx"

Cohesion: 0.14
Nodes (21): CategoryForm(), CategoryFormProps, SchemaInput, SchemaOutput, ControlledSelect(), Dialog(), DialogClose(), DialogContent() (+13 more)

### Community 3 - "dependencies"

Cohesion: 0.05
Nodes (54): dependencies, @cash-fluence/core@\*, dayjs@^1.11.18, expo-application@~58.1.2, expo-constants@~58.0.16, expo-crypto@~58.0.9, expo-document-picker@~58.0.5, expo-file-system@~58.0.18 (+46 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.34
Nodes (13): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir(), enforces_foreign_keys_inside_transaction() (+5 more)

### Community 5 - "env"

Cohesion: 0.15
Nodes (13): ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD, ANDROID_KEYSTORE_BASE64, ANDROID_KEYSTORE_PASSWORD, EXPO_NO_TELEMETRY, GH_TOKEN, GITHUB_TOKEN, REPO (+5 more)

### Community 6 - "query-operators.helper.ts"

Cohesion: 0.13
Nodes (14): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+6 more)

### Community 7 - "transaction-form-modal.component.tsx"

Cohesion: 0.12
Nodes (20): RecurrencesScreen(), DateFilter(), DatePickerField(), DatePickerFieldProps, MultiSelectSheetOption, SelectSheet(), buildDefaultValues(), RECURRENCE_TYPE_OPTIONS (+12 more)

### Community 8 - "Button"

Cohesion: 0.11
Nodes (28): Button(), buttonVariants, Calendar(), CalendarDayButton(), CardList(), CardListProps, DateFilter(), Select() (+20 more)

### Community 9 - "cn"

Cohesion: 0.06
Nodes (51): AppSidebar(), mocks, CardFooter(), DropdownMenuCheckboxItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+43 more)

### Community 10 - "ref_dayjs"

Cohesion: 0.14
Nodes (12): RecurrenceRow, TransactionRow, ExampleEntity, LockEntity, BalanceSummary, calculateBalanceSummary(), emptyValues(), categories (+4 more)

### Community 11 - "desktop/src/transactions/components/transaction-card.component.tsx"

Cohesion: 0.18
Nodes (16): Badge(), badgeVariants, ColorCircle(), colorCircleVariants, colorVariants, SidebarMenuButton(), Tooltip(), TooltipContent() (+8 more)

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "category-form.schema.ts"

Cohesion: 0.16
Nodes (9): formSchema, CategoryFormInput, CategoryFormOutput, categoryFormSchema, optionalMonthlyLimitSchema, PlanningFormInput, PlanningFormOutput, planningFormSchema (+1 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "desktop/package.json"

Cohesion: 0.10
Nodes (20): clsx@^2.1.1, cmdk@^1.1.1, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-progress@^1.1.8, @radix-ui/react-toggle-group@^1.1.11, @radix-ui/react-tooltip@^1.2.8, react-dom@19.3.0, @tauri-apps/plugin-dialog@^2.9.0 (+12 more)

### Community 18 - "ref_dayjs"

Cohesion: 0.16
Nodes (7): RecurrenceCardProps, RecurrenceFormProps, RecurrenceCardProps, RecurrenceFormModalProps, Recurrence, createRecurrence(), RecurrencesService

### Community 19 - "story.mjs"

Cohesion: 0.07
Nodes (25): args, chrome, file, frame, frames, [frameX, frameY, frameWidth], html, [input, out] (+17 more)

### Community 20 - "sonner-native"

Cohesion: 0.09
Nodes (38): CategoryCard, getDeleteErrorMessage(), getProgressTone(), Badge(), BadgeProps, CONTAINER_VARIANTS, TEXT_VARIANTS, Button() (+30 more)

### Community 21 - "balance-chart.helper.ts"

Cohesion: 0.21
Nodes (12): BalanceChartProps, BalanceChartProps, BalanceChartDataPoint, ChartSeriesMode, computeYAxisBounds(), formatChartYLabel(), mapDailySeriesToChartData(), MappedBalanceChartData (+4 more)

### Community 22 - "devDependencies"

Cohesion: 0.09
Nodes (22): devDependencies, eslint-config-expo@~58.0.4, expo-doctor@^1.21.9, jest@^30.0.0, jest-expo@~58.0.18, tailwindcss@^4.1.17, @tailwindcss/postcss@^4.3.5, test-renderer@^1.0.0 (+14 more)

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

Cohesion: 0.15
Nodes (22): Command(), CommandDialog(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator() (+14 more)

### Community 27 - "TransactionFilterType"

Cohesion: 0.10
Nodes (19): TransactionCardProps, mockCategory, mockPeriodDate, mockPeriodEndDate, mockPeriodStartDate, mockPlannings, mockTransactions, mockUseFetchPlanningsByPeriod (+11 more)

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.20
Nodes (23): CategoryCard, Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton() (+15 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "navigation-and-fab.spec.tsx"

Cohesion: 0.09
Nodes (34): renderCategories(), queryClient, RootContent(), RootLayout(), TabsLayout(), PlanningsScreen(), AppHeader(), AppHeaderProps (+26 more)

### Community 33 - "scripts"

Cohesion: 0.12
Nodes (16): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+8 more)

### Community 34 - "transactions.service.ts"

Cohesion: 0.11
Nodes (14): PlanningCardProps, PlanningFormProps, PlanningCardProps, onSubmit(), PlanningFormModalProps, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany (+6 more)

### Community 35 - "category-expense-calculation.helper.ts"

Cohesion: 0.13
Nodes (14): ColorCircleProps, CategoryExpenseCardProps, CategoryExpenseRowProps, ColorCircleProps, CategoryExpenseCardProps, CategoryExpenseRowProps, CategoryRow, addToActivity() (+6 more)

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

Cohesion: 0.31
Nodes (3): RepositoryUpsert, UpsertOptionsWithoutTable, Lock

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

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
Nodes (18): handleResetToDefault(), handleConfirmImport(), handleExportBackup(), onSubmit(), handleConfirmDelete(), handleConfirmDelete(), handleCheckUpdates(), BackupSettingsCard() (+10 more)

### Community 52 - "src/index.ts"

Cohesion: 0.08
Nodes (13): info, mocks, mockOpenDatabaseAsync, MockSqliteHandle, DashboardDataProbe(), DashboardSnapshot, silentLogger, SqlMigration (+5 more)

### Community 53 - "app-layout.component.tsx"

Cohesion: 0.09
Nodes (27): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+19 more)

### Community 54 - "metro.config.js"

Cohesion: 0.22
Nodes (8): config, { getDefaultConfig }, path, singletonPackages, { withNativewind }, workspaceRoot, nativewind@5.0.0-rc.2, nativewind

### Community 55 - "QueryBuilder"

Cohesion: 0.29
Nodes (3): QueryBuilder, assertSqlIdentifier(), BuiltQuery

### Community 56 - "field.component.tsx"

Cohesion: 0.15
Nodes (20): ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, Field(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel() (+12 more)

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (4): next_tx_id(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER

### Community 59 - "steps"

Cohesion: 0.12
Nodes (16): EXPO_NO_TELEMETRY, jobs, verify, name, on, pull_request, env, name (+8 more)

### Community 61 - "bump-version.mjs"

Cohesion: 0.20
Nodes (17): applyEol(), bumpVersion(), createTargetSpecs(), DEFAULT_ROOT_DIR, detectEol(), main(), SCRIPT_DIR, skipJsonString() (+9 more)

### Community 63 - "use-dashboard-data.hook.ts"

Cohesion: 0.19
Nodes (7): PeriodFilterContext, PeriodFilterContextData, EMPTY_CATEGORIES, EMPTY_PLANNINGS, EMPTY_TRANSACTIONS, useFetchOpeningBalance(), useFetchUnpaidTransactions()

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

Cohesion: 0.08
Nodes (13): mockCoreServices, mockPush, renderAppHeader(), mockCoreServices, mockGetFirstYear, mockGetLastYear, renderDateFilter(), categories (+5 more)

### Community 71 - "sync-migrations.mjs"

Cohesion: 0.29
Nodes (9): formatMigrationEntry(), generateFileContent(), main(), measureVisualWidth(), OUTPUT_FILE, readSqlMigrations(), REPO_ROOT, SCRIPT_DIR (+1 more)

### Community 72 - "scripts"

Cohesion: 0.40
Nodes (5): scripts, android, start, test, typecheck

### Community 73 - "transaction-form.component.tsx"

Cohesion: 0.15
Nodes (17): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, Switch() (+9 more)

### Community 74 - "database-settings-service-impl.ts"

Cohesion: 0.07
Nodes (13): TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, DatabaseMoveDestination, BackupExportResult, BackupImportResult, DatabaseSettingsService (+5 more)

### Community 75 - "dependencies"

Cohesion: 0.07
Nodes (29): dependencies, @cash-fluence/core@\*, class-variance-authority@^0.7.1, dayjs@^1.11.18, framer-motion@^12.23.26, lucide-react@^0.552.0, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4 (+21 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.14
Nodes (16): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+8 more)

### Community 77 - "src/index.ts"

Cohesion: 0.11
Nodes (21): SqliteQueryHandle, RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES (+13 more)

### Community 78 - "publish-tauri"

Cohesion: 0.22
Nodes (9): args, platform, publish-tauri, include, needs, runs-on, strategy, fail-fast (+1 more)

### Community 79 - "snapshot.mjs"

Cohesion: 0.22
Nodes (4): args, chrome, onDisk, positionals

### Community 80 - "ref_react"

Cohesion: 0.18
Nodes (15): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, useDeleteCategory() (+7 more)

### Community 81 - "Category"

Cohesion: 0.07
Nodes (23): CategoryCardProps, PendingTransactionsTableProps, CategoryCardProps, mockDeleteAsync, CategoryFormModalProps, mockUpdateAsync, InvalidConsumer(), ModalHarness() (+15 more)

### Community 83 - "packages_core_src_index_transactiontype"

Cohesion: 0.09
Nodes (17): mockCategories, mockDeleteAsync, RecurrenceFormInput, RecurrenceFormOutput, recurrenceFormSchema, recurrenceTypeSchema, baseInput, installmentOne (+9 more)

### Community 84 - "@testing-library/react-native"

Cohesion: 0.12
Nodes (23): SettingsScreen(), applyAppearanceColorScheme(), isValidTheme(), InvalidConsumer(), ThemeHarness(), ThemeContext, ThemeContextValue, ThemeProvider() (+15 more)

### Community 85 - "database.rs"

Cohesion: 0.10
Nodes (28): build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path(), database_info(), DatabaseConfig (+20 more)

### Community 86 - "ref_react"

Cohesion: 0.21
Nodes (9): CoreServicesContext, CoreServicesProviderProps, ProbeComponent(), useCoreServices(), useFetchOneCategory(), UseFetchPlanningsByPeriodOptions, useFetchPlannings(), useFetchRecurrences() (+1 more)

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

### Community 95 - "DatabaseExecutor"

Cohesion: 0.08
Nodes (21): databaseInfo, mocks, BackupService, chunkValues(), CategoryService, DatabaseAdapter, DatabaseExecutor, DatabaseService (+13 more)

### Community 96 - "DatabaseCard"

Cohesion: 0.33
Nodes (8): DatabaseCard(), handleChangeLocation(), handleConfirmDelete(), runOperation(), startMove(), databaseInfo, mocks, renderDatabaseCard()

### Community 97 - "desktop/src/categories/pages/categories.page.spec.tsx"

Cohesion: 0.17
Nodes (4): categories, mockCoreServices, mocks, ResizeObserverMock

### Community 99 - "recurrence-form.component.tsx"

Cohesion: 0.19
Nodes (12): ShowIf(), ShowIfProps, formSchema, RecurrenceForm(), handleOnClose(), handleOnOpenChange(), handleOnsubmit(), resetForm() (+4 more)

### Community 100 - "where-clause-builder.helper.ts"

Cohesion: 0.22
Nodes (7): COMPARISON_OPERATORS, CompiledCondition, ParameterState, QueryParameter, QueryWhere, WhereCondition, WhereValue

### Community 102 - "cn.util.ts"

Cohesion: 0.24
Nodes (9): ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, Toggle(), toggleVariants, ToggleGroupContext, ToggleGroupItem() (+1 more)

### Community 103 - "filter-transactions.helper.ts"

Cohesion: 0.38
Nodes (5): filterTransactions(), normalize(), sampleTransactions, TransactionFilterCriteria, TransactionPaymentStatusFilter

### Community 104 - "steps"

Cohesion: 0.39
Nodes (9): steps, steps, steps, id, if, name, run, uses (+1 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "backup.service.ts"

Cohesion: 0.07
Nodes (23): BackupSettingsCardProps, MobileBackupExportResult, MobileBackupPickResult, MobileBackupService, MobileBackupServiceDependencies, BackupImportSummary, BackupPayload, BackupPayloadSchema (+15 more)

### Community 107 - "devDependencies"

Cohesion: 0.09
Nodes (23): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0 (+15 more)

### Community 108 - "react/index.ts"

Cohesion: 0.13
Nodes (12): RecurrenceProcessor(), mockCoreServices, mocks, renderProcessor(), AppStateListener, mockAcquireLock, mockCoreServices, mockLoggerError (+4 more)

### Community 109 - "daily-series-calculation.helper.ts"

Cohesion: 0.29
Nodes (8): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount()

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "pending-transactions-table.component.tsx"

Cohesion: 0.36
Nodes (10): Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead(), TableHeader(), TableRow() (+2 more)

### Community 114 - "toSqliteNamedParameters"

Cohesion: 0.09
Nodes (5): toSqliteNamedParameters(), NodeSqliteDatabaseAdapter, toNodeParams(), NodeSqliteTestAdapter, toNodeParams()

### Community 115 - "preflight"

Cohesion: 0.50
Nodes (4): preflight, version, outputs, runs-on

### Community 118 - "DataMapper"

Cohesion: 0.26
Nodes (3): DataMapper, camelCaseToSnakeCase(), snakeCaseToCamelCase()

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

Cohesion: 0.11
Nodes (17): App(), queryClient, Progress(), ProgressProps, Spinner(), UpdateChecker(), UpdateNotification(), UpdaterContext (+9 more)

### Community 127 - "chart.component.tsx"

Cohesion: 0.20
Nodes (14): recharts@^2.15.4, ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent() (+6 more)

### Community 128 - "mobile/src/categories/pages/categories.page.spec.tsx"

Cohesion: 0.20
Nodes (9): mockCategories, mockPeriodDate, mockPeriodEndDate, mockPeriodStartDate, mockPlannings, mockTransactions, mockUseFetchCategories, mockUseFetchPlanningsByPeriod (+1 more)

### Community 129 - "create_temp_dir"

Cohesion: 0.22
Nodes (14): create_temp_dir(), database_file_variants(), deletes_database_and_sidecar_files_ignoring_missing_files(), move_database_files(), move_file(), moves_database_and_sidecar_files(), read_backup_file(), refuses_to_overwrite_destination_unless_allowed() (+6 more)

### Community 130 - "transactions.page.spec.tsx"

Cohesion: 0.22
Nodes (8): mockCategories, mockOpenEditTransaction, mockPeriodDate, mockPeriodEndDate, mockPeriodStartDate, mockUseFetchOpeningBalance, mockUseFetchTransactions, sampleTransactions

### Community 133 - "package.json"

Cohesion: 0.14
Nodes (13): @commitlint/config-conventional@^21.3.0, husky@^9.1.7, vitest@^5.1.2, vitest, name, overrides, lightningcss, private (+5 more)

### Community 138 - "recurrence-schedule.helper.ts"

Cohesion: 0.60
Nodes (4): getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule

### Community 140 - "planning-form-modal.component.tsx"

Cohesion: 0.14
Nodes (25): Categories(), CategoriesScreen(), buildDefaultValues(), CategoryFormModal(), CategoriesPage(), CurrencyField(), CurrencyFieldProps, TextField() (+17 more)

### Community 141 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, lint-staged@^17.7.1, prettier@^3.6.2, @types/node@^24.10.0, typescript@npm:@typescript/typescript6@^6.0.2, @typescript/native@npm:typescript@~7.1.2, @types/node (+5 more)

### Community 142 - "createInMemoryRelationalHarness"

Cohesion: 0.19
Nodes (5): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow()

### Community 143 - "desktop/src/database/components/database-gate.component.spec.tsx"

Cohesion: 0.15
Nodes (10): @testing-library/user-event@^14.6.15, customInfo, defaultInfo, mockCoreServices, mocks, renderGate(), mockCoreServices, mocks (+2 more)

### Community 144 - "ref_node_fs"

Cohesion: 0.29
Nodes (5): config, [major = 0, minor = 0, patch = 0], MobilePackageJson, packageJsonPath, pkg

### Community 148 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

## Knowledge Gaps

- **35 isolated node(s):** `EXPENSE`, `INCOME`, `CATEGORIES`, `DASHBOARD`, `PLANNINGS` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 882 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `TransactionType` connect `ref_dayjs` to `mobile/src/categories/pages/categories.page.spec.tsx`, `formatCurrency`, `transactions.page.spec.tsx`, `Transaction`, `transaction-form-modal.component.tsx`, `Button`, `desktop/src/transactions/components/transaction-card.component.tsx`, `ref_dayjs`, `sonner-native`, `TransactionFilterType`, `navigation-and-fab.spec.tsx`, `transactions.service.ts`, `category-expense-calculation.helper.ts`, `src/index.ts`, `use-dashboard-data.hook.ts`, `transaction-form.component.tsx`, `src/index.ts`, `Category`, `packages_core_src_index_transactiontype`, `ref_react`, `DatabaseExecutor`, `desktop/src/categories/pages/categories.page.spec.tsx`, `recurrence-form.component.tsx`, `filter-transactions.helper.ts`, `backup.service.ts`, `daily-series-calculation.helper.ts`, `pending-transactions-table.component.tsx`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `EXPENSE`, `INCOME`, `CATEGORIES` to the rest of the system?**
  _35 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `formatCurrency` be split into smaller, more focused modules?**
  _Cohesion score 0.13350340136054423 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `mobile/src/categories/pages/categories.page.spec.tsx`, `formatCurrency`, `planning-form.component.tsx`, `transactions.page.spec.tsx`, `query-operators.helper.ts`, `transaction-form-modal.component.tsx`, `Button`, `ref_dayjs`, `desktop/src/transactions/components/transaction-card.component.tsx`, `sonner-native`, `TransactionFilterType`, `navigation-and-fab.spec.tsx`, `transactions.service.ts`, `category-expense-calculation.helper.ts`, `getErrorMessage`, `src/index.ts`, `use-dashboard-data.hook.ts`, `transaction-form.component.tsx`, `core/src/transactions/entities/transaction-repository.ts`, `ref_react`, `Category`, `packages_core_src_index_transactiontype`, `DatabaseExecutor`, `desktop/src/categories/pages/categories.page.spec.tsx`, `recurrence-form.component.tsx`, `filter-transactions.helper.ts`, `daily-series-calculation.helper.ts`, `pending-transactions-table.component.tsx`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `planning-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13911290322580644 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `planning-form.component.tsx`, `App.tsx`, `cn.util.ts`, `Button`, `transaction-form.component.tsx`, `desktop/src/transactions/components/transaction-card.component.tsx`, `pending-transactions-table.component.tsx`, `app-layout.component.tsx`, `field.component.tsx`, `field.component.tsx`, `pending-transactions-table.component.tsx`, `chart.component.tsx`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.04915824915824916 - nodes in this community are weakly interconnected._
