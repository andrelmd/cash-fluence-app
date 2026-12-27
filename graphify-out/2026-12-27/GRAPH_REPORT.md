# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 297 files · ~84,130 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 1848 nodes · 5047 edges · 115 communities (88 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 98 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `f6ffd39b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Transaction
- where-clause-builder.helper.ts
- recurrence-form.component.tsx
- transaction-form.component.tsx
- SqlTransactionState
- steps
- Button
- query-operators.helper.ts
- use-dashboard-data.hook.ts
- cn
- ref_dayjs
- Recurrence
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- dropdown-menu.component.tsx
- vibe-coding-advisor/SKILL.md
- dependencies
- lock-repository.ts
- story.mjs
- Button
- transaction-card.component.tsx
- package.json
- app-layout.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- field.component.tsx
- backup.service.ts
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- database-gate.component.tsx
- scripts
- Category
- create_temp_dir
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- class-variance-authority
- Signs of slop
- daily-series-calculation.helper.ts
- Audit Workflow
- recurrence-processor.component.spec.tsx
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- pending-transactions-table.component.tsx
- recurrence-form.component.tsx
- dayjs@^1.11.18
- @radix-ui/react-dialog
- dashboard.page.spec.tsx
- category.model.ts
- sql_transaction.rs
- date-fns
- next-themes
- SQLite Database
- @radix-ui/react-progress
- cash-fluence
- @radix-ui/react-collapsible
- SKILL.md
- @radix-ui/react-popover
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- desktop/src/dashboard/pages/dashboard.page.spec.tsx
- tailwind-merge
- @radix-ui/react-toggle
- Button
- database-settings-service-impl.ts
- desktop/package.json
- core/src/transactions/entities/transaction-repository.ts
- src/index.ts
- publish-tauri
- react@^19.1.0
- ref_react
- @tauri-apps/plugin-process
- @tauri-apps/plugin-updater
- database.rs
- Cash Fluence
- compilerOptions
- with
- SqliteAdapter
- core/package.json
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- desktop/src/components/ui/chart.component.tsx
- ResizeObserverMock
- @radix-ui/react-label
- category-expense-calculation.helper.ts
- DatabaseExecutor
- desktop/src-tauri/tauri.conf.json
- src/index.ts
- devDependencies
- App.tsx
- desktop/components.json
- MutationResult
- eslint.config.mjs
- scripts
- desktop/src-tauri/capabilities/default.json
- lint-staged
- cmdk
- @radix-ui/react-separator
- SidebarContextProps
- eslint

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 60 edges
3. `Button()` - 53 edges
4. `DatabaseExecutor` - 42 edges
5. `TransactionType` - 42 edges
6. `useCoreServices()` - 41 edges
7. `Tables` - 38 edges
8. `MutationResult` - 35 edges
9. `TransactionsService` - 33 edges
10. `Category` - 30 edges

## Surprising Connections (you probably didn't know these)

- `RecurrenceCardProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-card.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `RecurrenceFormProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-form.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `ColorButtonProps` --references--> `Color` [EXTRACTED]
  apps/desktop/src/components/ui/color-button.component.tsx → packages/core/src/types/color.type.ts
- `CategoryCardProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-card.component.tsx → packages/core/src/categories/entities/category.model.ts
- `CategoryFormProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-form.component.tsx → packages/core/src/categories/entities/category.model.ts

## Import Cycles

- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`
- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (115 total, 27 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.21
Nodes (4): TransactionFormProps, Between(), Transaction, TransactionsService

### Community 1 - "where-clause-builder.helper.ts"

Cohesion: 0.06
Nodes (29): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow(), SqlOperators, BETWEEN, GREATER_THAN (+21 more)

### Community 2 - "recurrence-form.component.tsx"

Cohesion: 0.10
Nodes (31): CategoryForm(), formSchema, SchemaInput, SchemaOutput, CommandDialog(), ControlledSelect(), Dialog(), DialogClose() (+23 more)

### Community 3 - "transaction-form.component.tsx"

Cohesion: 0.16
Nodes (16): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, Switch() (+8 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.34
Nodes (13): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir(), enforces_foreign_keys_inside_transaction() (+5 more)

### Community 5 - "steps"

Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "Button"

Cohesion: 0.25
Nodes (10): DateFilter(), Select(), SelectContent(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator() (+2 more)

### Community 7 - "query-operators.helper.ts"

Cohesion: 0.24
Nodes (8): ExampleEntity, LockEntity, ExampleEntity, OperatorEntity, GreaterThanOrEqual(), IsNull(), LessThanOrEqual(), useFetchTransactions()

### Community 8 - "use-dashboard-data.hook.ts"

Cohesion: 0.12
Nodes (20): TransactionCardProps, BalanceSummary, calculateBalanceSummary(), emptyValues(), PeriodFilterContext, PeriodFilterContextData, usePeriodFilterContext(), EMPTY_CATEGORIES (+12 more)

### Community 9 - "cn"

Cohesion: 0.09
Nodes (45): AppSidebar(), mocks, CardFooter(), FieldSeparator(), Input(), Separator(), Sheet(), SheetContent() (+37 more)

### Community 10 - "ref_dayjs"

Cohesion: 0.12
Nodes (15): RecurrenceRow, TransactionRow, paid(), unpaid(), categories, expense(), transaction(), UseFetchRecurrencesOptions (+7 more)

### Community 11 - "Recurrence"

Cohesion: 0.14
Nodes (8): UnitOfWork, Recurrence, RecurrenceRepository, RecurrenceProcessor, createRecurrence(), today, RecurrencesService, RecurrenceTransactionalScope

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "dropdown-menu.component.tsx"

Cohesion: 0.11
Nodes (18): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+10 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.07
Nodes (28): dependencies, @cash-fluence/core@\*, class-variance-authority@^0.7.1, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4 (+20 more)

### Community 18 - "lock-repository.ts"

Cohesion: 0.15
Nodes (8): RepositoryUpsert, LessThan(), SumOptionsWithoutTable, UpsertOptionsWithoutTable, Lock, LockRepository, LockService, Logger

### Community 19 - "story.mjs"

Cohesion: 0.05
Nodes (29): args, chrome, onDisk, positionals, args, chrome, file, frame (+21 more)

### Community 20 - "Button"

Cohesion: 0.09
Nodes (24): Categories(), AppLayout(), Button(), buttonVariants, Calendar(), CalendarDayButton(), CardList(), CardListProps (+16 more)

### Community 21 - "transaction-card.component.tsx"

Cohesion: 0.20
Nodes (12): Tooltip(), TooltipContent(), TooltipProvider(), TooltipTrigger(), DatabaseCard(), handleChangeLocation(), handleConfirmDelete(), runOperation() (+4 more)

### Community 22 - "package.json"

Cohesion: 0.17
Nodes (11): @commitlint/config-conventional@^21.3.0, lint-staged@^17.7.1, typescript@npm:@typescript/typescript6@^6.0.2, name, private, type, version, workspaces (+3 more)

### Community 23 - "app-layout.component.tsx"

Cohesion: 0.21
Nodes (11): AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS, appPages (+3 more)

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, husky@^9.1.7, prettier@^3.6.2, @types/node@^24.10.0, @typescript/native@npm:typescript@~7.1.2, vitest@^5.1.2, @types/node (+5 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.16
Nodes (20): ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, Field(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel() (+12 more)

### Community 27 - "backup.service.ts"

Cohesion: 0.20
Nodes (9): BackupImportSummary, BackupPayload, BackupService, chunkValues(), PlanningRow, RecurrenceCategoryRow, toIsoString(), toNullableIsoString() (+1 more)

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.13
Nodes (35): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton(), Table() (+27 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "database-gate.component.tsx"

Cohesion: 0.17
Nodes (11): DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, customInfo, defaultInfo, mockCoreServices, mocks (+3 more)

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "Category"

Cohesion: 0.10
Nodes (19): CategoryCardProps, CategoryFormProps, ColorCircleProps, PendingTransactionsTableProps, BackupPayloadSchema, CategoryBackupSchema, collectUniqueIds(), PlanningBackupSchema (+11 more)

### Community 35 - "create_temp_dir"

Cohesion: 0.22
Nodes (14): create_temp_dir(), database_file_variants(), deletes_database_and_sidecar_files_ignoring_missing_files(), move_database_files(), move_file(), moves_database_and_sidecar_files(), read_backup_file(), refuses_to_overwrite_destination_unless_allowed() (+6 more)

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

### Community 42 - "class-variance-authority"

Cohesion: 0.22
Nodes (10): ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, Toggle(), toggleVariants, ToggleGroup(), ToggleGroupContext (+2 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "daily-series-calculation.helper.ts"

Cohesion: 0.35
Nodes (7): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), getTransactionNetAmount()

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "recurrence-processor.component.spec.tsx"

Cohesion: 0.24
Nodes (5): RecurrenceProcessor(), mockCoreServices, mocks, renderProcessor(), RECURRENCE_PROCESSOR_LOCK_KEY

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

### Community 51 - "pending-transactions-table.component.tsx"

Cohesion: 0.18
Nodes (10): CategoryCard, Badge(), badgeVariants, ColorCircle(), colorCircleVariants, colorVariants, Progress(), ProgressProps (+2 more)

### Community 52 - "recurrence-form.component.tsx"

Cohesion: 0.22
Nodes (6): ShowIf(), ShowIfProps, formSchema, RecurrenceFormProps, SchemaInput, SchemaOutput

### Community 55 - "dashboard.page.spec.tsx"

Cohesion: 0.22
Nodes (5): BalanceCardProps, mockCoreServices, pending, renderDashboard(), BalanceValues

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (4): next_tx_id(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER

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

### Community 70 - "desktop/src/dashboard/pages/dashboard.page.spec.tsx"

Cohesion: 0.10
Nodes (14): @testing-library/user-event@^14.6.15, categories, mockCoreServices, mocks, renderCategories(), mockCoreServices, mocks, renderAppVersionCard() (+6 more)

### Community 73 - "Button"

Cohesion: 0.16
Nodes (20): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+12 more)

### Community 74 - "database-settings-service-impl.ts"

Cohesion: 0.06
Nodes (17): DatabaseGateErrorProps, DatabaseInfo, TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, DatabaseMoveDestination, BackupExportResult (+9 more)

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-tooltip@^1.2.8, @tauri-apps/api@^2, @tauri-apps/plugin-dialog@^2.9.0, @tauri-apps/plugin-sql@^2.3.0, zod@^4.1.12, zod (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.19
Nodes (14): CategoryRepository, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable, SaveOptionsWithoutTable (+6 more)

### Community 77 - "src/index.ts"

Cohesion: 0.15
Nodes (19): RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES (+11 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 80 - "ref_react"

Cohesion: 0.16
Nodes (25): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, CoreServicesContext (+17 more)

### Community 85 - "database.rs"

Cohesion: 0.10
Nodes (28): build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path(), database_info(), DatabaseConfig (+20 more)

### Community 87 - "Cash Fluence"

Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 88 - "compilerOptions"

Cohesion: 0.05
Nodes (34): compilerOptions, allowImportingTsExtensions, jsx, lib, paths, extends, include, compilerOptions (+26 more)

### Community 89 - "with"

Cohesion: 0.22
Nodes (9): with, args, cache, node-version-file, prerelease, releaseBody, releaseDraft, releaseName (+1 more)

### Community 90 - "SqliteAdapter"

Cohesion: 0.10
Nodes (5): info, mocks, SqliteAdapter, run(), SqlRunner

### Community 91 - "core/package.json"

Cohesion: 0.08
Nodes (34): dependencies, dayjs@^1.11.18, zod@^4.1.12, devDependencies, jsdom@^31.3.0, react@^19.1.0, react-dom@^19.1.0, @tanstack/react-query@^5.90.5 (+26 more)

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"

Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 95 - "desktop/src/components/ui/chart.component.tsx"

Cohesion: 0.22
Nodes (13): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent(), getPayloadConfigFromPayload() (+5 more)

### Community 97 - "ResizeObserverMock"

Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom

### Community 99 - "category-expense-calculation.helper.ts"

Cohesion: 0.22
Nodes (10): CategoryExpenseCardProps, CategoryExpenseRowProps, buildSpentByCategoryMap(), addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource (+2 more)

### Community 101 - "DatabaseExecutor"

Cohesion: 0.12
Nodes (10): CategoryService, DatabaseAdapter, DatabaseExecutor, DatabaseService, TransactionRunner, DatabaseServiceImpl, DatabaseUnitOfWork, BackupTransactionalScope (+2 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "src/index.ts"

Cohesion: 0.16
Nodes (9): EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate, PlanningsService, CreateCoreServicesOptions (+1 more)

### Community 107 - "devDependencies"

Cohesion: 0.10
Nodes (21): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+13 more)

### Community 108 - "App.tsx"

Cohesion: 0.19
Nodes (10): App(), queryClient, UpdateChecker(), UpdateNotification(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater() (+2 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "MutationResult"

Cohesion: 0.10
Nodes (4): PlanningCardProps, PlanningFormProps, MutationResult, Planning

### Community 118 - "eslint.config.mjs"

Cohesion: 0.18
Nodes (10): eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, typescript-eslint@^8.77.0, eslint-config-prettier, @eslint/js, eslint-plugin-react-hooks (+2 more)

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

- **34 isolated node(s):** `EXPENSE`, `INCOME`, `CATEGORIES`, `DASHBOARD`, `PLANNINGS` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 602 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `recurrence-form.component.tsx`, `transaction-form.component.tsx`, `Button`, `Button`, `class-variance-authority`, `dropdown-menu.component.tsx`, `pending-transactions-table.component.tsx`, `Button`, `transaction-card.component.tsx`, `field.component.tsx`, `pending-transactions-table.component.tsx`, `desktop/src/components/ui/chart.component.tsx`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `EXPENSE`, `INCOME`, `CATEGORIES` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `where-clause-builder.helper.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05775638652350981 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `recurrence-form.component.tsx`, `transaction-form.component.tsx`, `use-dashboard-data.hook.ts`, `ref_dayjs`, `Recurrence`, `lock-repository.ts`, `Button`, `transaction-card.component.tsx`, `pending-transactions-table.component.tsx`, `Category`, `daily-series-calculation.helper.ts`, `recurrence-form.component.tsx`, `dashboard.page.spec.tsx`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`, `core/src/transactions/entities/transaction-repository.ts`, `ref_react`, `category-expense-calculation.helper.ts`, `DatabaseExecutor`, `src/index.ts`, `MutationResult`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `recurrence-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09898242368177614 - nodes in this community are weakly interconnected._
- **Why does `DatabaseExecutor` connect `DatabaseExecutor` to `src/index.ts`, `Recurrence`, `core/src/transactions/entities/transaction-repository.ts`, `src/index.ts`, `MutationResult`, `lock-repository.ts`, `SqliteAdapter`, `backup.service.ts`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `use-dashboard-data.hook.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11594202898550725 - nodes in this community are weakly interconnected._
