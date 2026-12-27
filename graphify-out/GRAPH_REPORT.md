# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 297 files · ~85,876 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 1849 nodes · 5053 edges · 115 communities (87 shown, 28 thin omitted)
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
- use-fetch-transactions.hook.ts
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
- create-core-services.helper.ts
- story.mjs
- Button
- transaction-card.component.tsx
- package.json
- app-layout.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- text-field.component.tsx
- backup.service.ts
- migrationkind
- SqlTransactionState
- pending-transactions-table.component.tsx
- vite.config.ts
- core-services-impl.ts
- scripts
- Category
- create_temp_dir
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- database.service.ts
- Signs of slop
- lock-repository.ts
- Audit Workflow
- sqlite.adapter.spec.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- pending-transactions-table.component.tsx
- recurrence-form.component.tsx
- dayjs@^1.11.18
- @radix-ui/react-dialog
- RecurrenceForm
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
- Planning
- eslint.config.mjs
- scripts
- desktop/src-tauri/capabilities/default.json
- lint-staged
- cmdk
- @radix-ui/react-separator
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

- `CategoryFormProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-form.component.tsx → packages/core/src/categories/entities/category.model.ts
- `RecurrenceFormProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-form.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `CategoryCardProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-card.component.tsx → packages/core/src/categories/entities/category.model.ts
- `RecurrenceCardProps` --references--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-card.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts
- `handleOnsubmit()` --calls--> `Recurrence` [EXTRACTED]
  apps/desktop/src/recurrences/components/recurrence-form.component.tsx → packages/core/src/recurrences/entities/recurrence.model.ts

## Import Cycles

- 2-file cycle: `packages/core/src/backup/services/backup.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/backup/services/backup.service.ts`
- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (115 total, 28 thin omitted)

### Community 0 - "Transaction"

Cohesion: 0.11
Nodes (10): TransactionFormProps, Between(), paid(), unpaid(), expense(), transaction(), Transaction, TransactionRepository (+2 more)

### Community 1 - "where-clause-builder.helper.ts"

Cohesion: 0.05
Nodes (32): createInMemoryRelationalHarness(), assertForeignKeysOnDelete(), assertForeignKeysOnInsert(), createExecutorFor(), toRawPersistenceRow(), SqlOperators, BETWEEN, GREATER_THAN (+24 more)

### Community 2 - "recurrence-form.component.tsx"

Cohesion: 0.11
Nodes (24): CategoryForm(), CategoryFormProps, SchemaInput, SchemaOutput, CommandDialog(), Dialog(), DialogClose(), DialogContent() (+16 more)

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

Cohesion: 0.17
Nodes (17): ControlledSelect(), ControlledSelectProps, DateFilter(), Select(), SelectContent(), SelectItem(), SelectLabel(), SelectScrollDownButton() (+9 more)

### Community 7 - "use-fetch-transactions.hook.ts"

Cohesion: 0.23
Nodes (10): TransactionCardProps, GreaterThanOrEqual(), LessThanOrEqual(), useFetchTransactions(), UseFetchTransactionsOptions, TransactionFilterType, ALL, CREATE_DATE (+2 more)

### Community 8 - "use-dashboard-data.hook.ts"

Cohesion: 0.13
Nodes (21): calculateBalanceSummary(), emptyValues(), accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth() (+13 more)

### Community 9 - "cn"

Cohesion: 0.07
Nodes (50): AppSidebar(), mocks, CardFooter(), FieldContent(), FieldDescription(), FieldGroup(), FieldLegend(), FieldSeparator() (+42 more)

### Community 10 - "ref_dayjs"

Cohesion: 0.14
Nodes (12): ExampleEntity, LockEntity, BalanceSummary, categories, getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule (+4 more)

### Community 11 - "Recurrence"

Cohesion: 0.19
Nodes (3): RecurrenceCardProps, Recurrence, createRecurrence()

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

### Community 18 - "create-core-services.helper.ts"

Cohesion: 0.22
Nodes (10): LessThan(), LockRepository, LockService, Logger, RecurrenceProcessor, BackupTransactionalScope, CoreServices, CreateCoreServicesOptions (+2 more)

### Community 19 - "story.mjs"

Cohesion: 0.05
Nodes (29): args, chrome, onDisk, positionals, args, chrome, file, frame (+21 more)

### Community 20 - "Button"

Cohesion: 0.10
Nodes (21): Categories(), Button(), buttonVariants, Calendar(), CalendarDayButton(), CardList(), CardListProps, Input() (+13 more)

### Community 21 - "transaction-card.component.tsx"

Cohesion: 0.20
Nodes (12): Tooltip(), TooltipContent(), TooltipProvider(), TooltipTrigger(), DatabaseCard(), handleChangeLocation(), handleConfirmDelete(), runOperation() (+4 more)

### Community 22 - "package.json"

Cohesion: 0.17
Nodes (11): @commitlint/config-conventional@^21.3.0, lint-staged@^17.7.1, typescript@npm:@typescript/typescript6@^6.0.2, name, private, type, version, workspaces (+3 more)

### Community 23 - "app-layout.component.tsx"

Cohesion: 0.15
Nodes (17): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+9 more)

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, husky@^9.1.7, prettier@^3.6.2, @types/node@^24.10.0, @typescript/native@npm:typescript@~7.1.2, vitest@^5.1.2, @types/node (+5 more)

### Community 26 - "text-field.component.tsx"

Cohesion: 0.25
Nodes (10): ControlledColorSelect(), ControlledColorSelectProps, ControlledDatePicker(), Field(), FieldError(), FieldLabel(), fieldVariants, TextField() (+2 more)

### Community 27 - "backup.service.ts"

Cohesion: 0.10
Nodes (20): BackupImportSummary, BackupPayload, BackupPayloadSchema, CategoryBackupSchema, collectUniqueIds(), PlanningBackupSchema, RecurrenceBackupSchema, RecurrenceCategoryBackupSchema (+12 more)

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlTransactionState"

Cohesion: 0.19
Nodes (11): bind_json_values(), commit_sql_transaction(), execute_in_transaction(), get_transaction_handle(), remove_transaction_handle(), rollback_sql_transaction(), select_in_transaction(), SqlTransactionState (+3 more)

### Community 30 - "pending-transactions-table.component.tsx"

Cohesion: 0.14
Nodes (26): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton(), Spinner() (+18 more)

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "core-services-impl.ts"

Cohesion: 0.18
Nodes (8): TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, ConsoleLoggerAdapter, LoggerAdapter, LogLevel, LoggerService

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "Category"

Cohesion: 0.14
Nodes (6): CategoryCardProps, PendingTransactionsTableProps, Category, filterCategories(), normalize(), categories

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

### Community 42 - "database.service.ts"

Cohesion: 0.24
Nodes (3): DatabaseAdapter, DatabaseService, DatabaseServiceImpl

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "lock-repository.ts"

Cohesion: 0.39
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

### Community 51 - "pending-transactions-table.component.tsx"

Cohesion: 0.14
Nodes (22): CategoryCard, Badge(), badgeVariants, ColorCircle(), colorCircleVariants, colorVariants, Progress(), ProgressProps (+14 more)

### Community 52 - "recurrence-form.component.tsx"

Cohesion: 0.17
Nodes (8): formSchema, ShowIf(), ShowIfProps, formSchema, RecurrenceFormProps, SchemaInput, SchemaOutput, currencyMaskToNumber()

### Community 55 - "RecurrenceForm"

Cohesion: 0.70
Nodes (5): RecurrenceForm(), handleOnClose(), handleOnOpenChange(), handleOnsubmit(), resetForm()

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

Cohesion: 0.06
Nodes (22): @testing-library/user-event@^14.6.15, categories, mockCoreServices, mocks, renderCategories(), BalanceCardProps, mockCoreServices, pending (+14 more)

### Community 73 - "Button"

Cohesion: 0.18
Nodes (19): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+11 more)

### Community 74 - "database-settings-service-impl.ts"

Cohesion: 0.06
Nodes (20): DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, customInfo, defaultInfo, mockCoreServices, mocks (+12 more)

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-tooltip@^1.2.8, @tauri-apps/api@^2, @tauri-apps/plugin-dialog@^2.9.0, @tauri-apps/plugin-sql@^2.3.0, zod@^4.1.12, zod (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.24
Nodes (15): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+7 more)

### Community 77 - "src/index.ts"

Cohesion: 0.10
Nodes (19): RawRow, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES (+11 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 80 - "ref_react"

Cohesion: 0.17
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

Cohesion: 0.13
Nodes (3): SqliteAdapter, run(), SqlRunner

### Community 91 - "core/package.json"

Cohesion: 0.08
Nodes (34): dependencies, dayjs@^1.11.18, zod@^4.1.12, devDependencies, jsdom@^31.3.0, react@^19.1.0, react-dom@^19.1.0, @tanstack/react-query@^5.90.5 (+26 more)

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"

Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 95 - "desktop/src/components/ui/chart.component.tsx"

Cohesion: 0.22
Nodes (12): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent(), getPayloadConfigFromPayload() (+4 more)

### Community 97 - "ResizeObserverMock"

Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom

### Community 99 - "category-expense-calculation.helper.ts"

Cohesion: 0.13
Nodes (17): ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, ColorCircleProps, CategoryExpenseCardProps, CategoryExpenseRowProps, CategoryRow (+9 more)

### Community 101 - "DatabaseExecutor"

Cohesion: 0.31
Nodes (4): DatabaseExecutor, TransactionRunner, UnitOfWork, DatabaseUnitOfWork

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "src/index.ts"

Cohesion: 0.16
Nodes (9): CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate (+1 more)

### Community 107 - "devDependencies"

Cohesion: 0.10
Nodes (21): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+13 more)

### Community 108 - "App.tsx"

Cohesion: 0.15
Nodes (13): App(), queryClient, UpdateChecker(), UpdateNotification(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater() (+5 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "Planning"

Cohesion: 0.24
Nodes (4): PlanningCardProps, PlanningFormProps, Planning, PlanningsService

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

- **34 isolated node(s):** `BETWEEN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL`, `IS_NULL`, `LESS_THAN` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 602 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `recurrence-form.component.tsx`, `category-expense-calculation.helper.ts`, `transaction-form.component.tsx`, `Button`, `Button`, `dropdown-menu.component.tsx`, `pending-transactions-table.component.tsx`, `Button`, `transaction-card.component.tsx`, `app-layout.component.tsx`, `text-field.component.tsx`, `pending-transactions-table.component.tsx`, `desktop/src/components/ui/chart.component.tsx`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **What connects `BETWEEN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Transaction` be split into smaller, more focused modules?**
  _Cohesion score 0.1106612685560054 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `Category`, `recurrence-form.component.tsx`, `transaction-form.component.tsx`, `category-expense-calculation.helper.ts`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`, `use-fetch-transactions.hook.ts`, `use-dashboard-data.hook.ts`, `ref_dayjs`, `src/index.ts`, `core/src/transactions/entities/transaction-repository.ts`, `ref_react`, `create-core-services.helper.ts`, `pending-transactions-table.component.tsx`, `recurrence-form.component.tsx`, `transaction-card.component.tsx`, `Button`, `RecurrenceForm`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `where-clause-builder.helper.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `TransactionType` connect `ref_dayjs` to `Transaction`, `transaction-form.component.tsx`, `category-expense-calculation.helper.ts`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`, `use-fetch-transactions.hook.ts`, `src/index.ts`, `Recurrence`, `src/index.ts`, `ref_react`, `pending-transactions-table.component.tsx`, `Button`, `transaction-card.component.tsx`, `recurrence-form.component.tsx`, `is-income.util.ts`, `backup.service.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `recurrence-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11470985155195682 - nodes in this community are weakly interconnected._
