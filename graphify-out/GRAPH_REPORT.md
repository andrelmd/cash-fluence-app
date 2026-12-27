# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 293 files · ~78,665 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 7, .icns 1, .ico 1)

## Summary

- 1758 nodes · 4913 edges · 117 communities (87 shown, 30 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 94 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `0d403a31`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- ref_dayjs
- QueryBuilder
- recurrence-form.component.tsx
- transaction-form.component.tsx
- SqlTransactionState
- steps
- Button
- database-gate.component.tsx
- desktop/src/dashboard/components/pending-transactions-table.component.tsx
- cn
- current_database_path
- cn.util.ts
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- MutationResult
- vibe-coding-advisor/SKILL.md
- dependencies
- core-services.interface.ts
- story.mjs
- daily-series-calculation.helper.ts
- pending-transactions-table.component.tsx
- package.json
- app-layout.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- field.component.tsx
- color-button.component.tsx
- migrationkind
- SqlOperators
- data-mapper.helper.ts
- vite.config.ts
- transactions.service.ts
- scripts
- where-clause-builder.helper.ts
- WhereClauseBuilder
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- update-notification.component.tsx
- Signs of slop
- TransactionType
- Audit Workflow
- balance-summary-calculation.helper.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- transaction-card.component.tsx
- RecurrenceForm
- dayjs@^1.11.18
- @radix-ui/react-dialog
- @radix-ui/react-popover
- @radix-ui/react-toggle
- sql_transaction.rs
- react@^19.1.0
- tailwind-merge
- SQLite Database
- @tauri-apps/plugin-updater
- cash-fluence
- SKILL.md
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- desktop/src/dashboard/pages/dashboard.page.spec.tsx
- Button
- database-settings-service-impl.ts
- desktop/package.json
- core/src/transactions/entities/transaction-repository.ts
- src/index.ts
- publish-tauri
- useCoreServices
- Transaction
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
- use-dashboard-data.hook.ts
- .createExecutor
- DatabaseExecutor
- @tauri-apps/plugin-process
- desktop/src-tauri/tauri.conf.json
- recurrences.service.ts
- devDependencies
- desktop/src/App.tsx
- desktop/components.json
- core/src/helpers/category-expense-calculation.helper.ts
- eslint.config.mjs
- scripts
- desktop/src-tauri/src/lib.rs
- category.model.ts
- desktop/src-tauri/capabilities/default.json
- desktop/src/database/adapters/sqlite.adapter.spec.ts
- lint-staged
- cmdk
- date-fns
- @radix-ui/react-collapsible
- @radix-ui/react-separator
- SidebarContextProps
- eslint
- next-themes
- @radix-ui/react-progress

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `Transaction` - 60 edges
3. `Button()` - 53 edges
4. `useCoreServices()` - 49 edges
5. `TransactionType` - 36 edges
6. `DatabaseExecutor` - 35 edges
7. `Tables` - 34 edges
8. `MutationResult` - 34 edges
9. `TransactionsService` - 33 edges
10. `Category` - 30 edges

## Surprising Connections (you probably didn't know these)

- `PlanningCardProps` --references--> `Planning` [EXTRACTED]
  apps/desktop/src/plannings/components/planning-card.component.tsx → packages/core/src/plannings/entities/planning.model.ts
- `PlanningFormProps` --references--> `Planning` [EXTRACTED]
  apps/desktop/src/plannings/components/planning-form.component.tsx → packages/core/src/plannings/entities/planning.model.ts
- `App()` --calls--> `CoreServicesProvider()` [EXTRACTED]
  apps/desktop/src/App.tsx → packages/core/src/react/contexts/core-services.context.tsx
- `CategoryCardProps` --references--> `Category` [EXTRACTED]
  apps/desktop/src/categories/components/category-card.component.tsx → packages/core/src/categories/entities/category.model.ts
- `CategoryCard` --calls--> `useDeleteCategory()` [EXTRACTED]
  apps/desktop/src/categories/components/category-card.component.tsx → packages/core/src/react/hooks/use-delete-category.hook.ts

## Import Cycles

- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (117 total, 30 thin omitted)

### Community 0 - "ref_dayjs"

Cohesion: 0.14
Nodes (10): UnitOfWork, categories, expense(), getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule, RecurrenceProcessor (+2 more)

### Community 1 - "QueryBuilder"

Cohesion: 0.31
Nodes (3): QueryBuilder, assertSqlIdentifier(), BuiltQuery

### Community 2 - "recurrence-form.component.tsx"

Cohesion: 0.11
Nodes (28): CategoryForm(), formSchema, SchemaInput, SchemaOutput, ControlledSelect(), Dialog(), DialogClose(), DialogContent() (+20 more)

### Community 3 - "transaction-form.component.tsx"

Cohesion: 0.14
Nodes (18): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, ShowIf() (+10 more)

### Community 4 - "SqlTransactionState"

Cohesion: 0.19
Nodes (22): database_url(), begin_sql_transaction(), begin_transaction_with_url(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_sql_transaction(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir() (+14 more)

### Community 5 - "steps"

Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "Button"

Cohesion: 0.19
Nodes (17): Button(), buttonVariants, Calendar(), CalendarDayButton(), DateFilter(), Select(), SelectContent(), SelectItem() (+9 more)

### Community 7 - "database-gate.component.tsx"

Cohesion: 0.17
Nodes (11): DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, customInfo, defaultInfo, mockCoreServices, mocks (+3 more)

### Community 8 - "desktop/src/dashboard/components/pending-transactions-table.component.tsx"

Cohesion: 0.13
Nodes (35): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton(), Spinner() (+27 more)

### Community 9 - "cn"

Cohesion: 0.07
Nodes (50): AppSidebar(), CardFooter(), DropdownMenuCheckboxItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent() (+42 more)

### Community 10 - "current_database_path"

Cohesion: 0.27
Nodes (14): build_target_path(), check_move_destination(), current_database_path(), database_info(), DatabaseInfo, DatabaseMoveDestination, default_db_host(), delete_database() (+6 more)

### Community 11 - "cn.util.ts"

Cohesion: 0.23
Nodes (7): CardListProps, Toggle(), toggleVariants, ToggleGroup(), ToggleGroupContext, ToggleGroupItem(), class-variance-authority

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.07
Nodes (28): dependencies, @cash-fluence/core@\*, class-variance-authority@^0.7.1, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4 (+20 more)

### Community 18 - "core-services.interface.ts"

Cohesion: 0.29
Nodes (5): LockService, Logger, BackupTransactionalScope, CreateCoreServicesOptions, IdGenerator

### Community 19 - "story.mjs"

Cohesion: 0.05
Nodes (29): args, chrome, onDisk, positionals, args, chrome, file, frame (+21 more)

### Community 20 - "daily-series-calculation.helper.ts"

Cohesion: 0.29
Nodes (8): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount()

### Community 21 - "pending-transactions-table.component.tsx"

Cohesion: 0.36
Nodes (10): Table(), TableBody(), TableCaption(), TableCell(), TableFooter(), TableHead(), TableHeader(), TableRow() (+2 more)

### Community 22 - "package.json"

Cohesion: 0.17
Nodes (11): @commitlint/config-conventional@^21.3.0, lint-staged@^17.7.1, typescript@npm:@typescript/typescript6@^6.0.2, name, private, type, version, workspaces (+3 more)

### Community 23 - "app-layout.component.tsx"

Cohesion: 0.08
Nodes (32): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+24 more)

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, husky@^9.1.7, prettier@^3.6.2, @types/node@^24.10.0, @typescript/native@npm:typescript@~7.1.2, vitest@^5.1.2, @types/node (+5 more)

### Community 26 - "field.component.tsx"

Cohesion: 0.16
Nodes (20): ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, Field(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel() (+12 more)

### Community 27 - "color-button.component.tsx"

Cohesion: 0.24
Nodes (7): ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, ColorCircleProps, colors, Color

### Community 28 - "migrationkind"

Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "SqlOperators"

Cohesion: 0.20
Nodes (9): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+1 more)

### Community 30 - "data-mapper.helper.ts"

Cohesion: 0.27
Nodes (3): DataMapper, camelCaseToSnakeCase(), snakeCaseToCamelCase()

### Community 31 - "vite.config.ts"

Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "transactions.service.ts"

Cohesion: 0.35
Nodes (6): LockEntity, ExampleEntity, OperatorEntity, IsNull(), LessThan(), LessThanOrEqual()

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "where-clause-builder.helper.ts"

Cohesion: 0.29
Nodes (7): COMPARISON_OPERATORS, CompiledCondition, ParameterState, QueryParameter, QueryWhere, WhereCondition, WhereValue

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

### Community 42 - "update-notification.component.tsx"

Cohesion: 0.39
Nodes (5): Progress(), ProgressProps, UpdateNotification(), useUpdater(), formatBytes()

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "TransactionType"

Cohesion: 0.13
Nodes (10): RecurrenceCardProps, RecurrenceFormProps, ExampleEntity, UseFetchRecurrencesOptions, Recurrence, createRecurrence(), RecurrencesService, TransactionType (+2 more)

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "balance-summary-calculation.helper.ts"

Cohesion: 0.38
Nodes (5): BalanceSummary, calculateBalanceSummary(), emptyValues(), paid(), unpaid()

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

### Community 51 - "transaction-card.component.tsx"

Cohesion: 0.12
Nodes (23): CategoryCard, Badge(), badgeVariants, ColorCircle(), colorCircleVariants, colorVariants, Tooltip(), TooltipContent() (+15 more)

### Community 52 - "RecurrenceForm"

Cohesion: 0.53
Nodes (6): RecurrenceForm(), handleOnClose(), handleOnOpenChange(), handleOnsubmit(), resetForm(), useUpdateTransaction()

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (6): bind_json_values(), select_in_transaction(), sqlite_value_to_json(), TEST_DIR_COUNTER, TX_COUNTER, tx_select()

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
Nodes (19): @testing-library/user-event@^14.6.15, categories, mockCoreServices, mocks, renderCategories(), mockCoreServices, pending, renderDashboard() (+11 more)

### Community 73 - "Button"

Cohesion: 0.15
Nodes (22): Command(), CommandDialog(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator() (+14 more)

### Community 74 - "database-settings-service-impl.ts"

Cohesion: 0.07
Nodes (15): DatabaseGateErrorProps, DatabaseInfo, TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger, DatabaseMoveDestination, DatabaseSettingsService (+7 more)

### Community 75 - "desktop/package.json"

Cohesion: 0.11
Nodes (18): clsx@^2.1.1, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-tooltip@^1.2.8, @tauri-apps/api@^2, @tauri-apps/plugin-dialog@^2.9.0, @tauri-apps/plugin-sql@^2.3.0, zod@^4.1.12, zod (+10 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.23
Nodes (15): CategoryRepository, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable, SaveOptionsWithoutTable (+7 more)

### Community 77 - "src/index.ts"

Cohesion: 0.08
Nodes (23): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+15 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 80 - "useCoreServices"

Cohesion: 0.19
Nodes (20): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, CoreServicesContext (+12 more)

### Community 82 - "Transaction"

Cohesion: 0.20
Nodes (4): TransactionFormProps, Between(), Transaction, TransactionsService

### Community 85 - "database.rs"

Cohesion: 0.10
Nodes (23): CONFIG_FILE_NAME, config_file_path(), create_temp_dir(), creates_default_parent_directory_and_rejects_missing_custom_directory(), database_file_variants(), DatabaseConfig, DEFAULT_DB_HOST, deletes_database_and_sidecar_files_ignoring_missing_files() (+15 more)

### Community 87 - "Cash Fluence"

Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 88 - "compilerOptions"

Cohesion: 0.05
Nodes (34): compilerOptions, allowImportingTsExtensions, jsx, lib, paths, extends, include, compilerOptions (+26 more)

### Community 89 - "with"

Cohesion: 0.22
Nodes (9): with, args, cache, node-version-file, prerelease, releaseBody, releaseDraft, releaseName (+1 more)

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

### Community 99 - "use-dashboard-data.hook.ts"

Cohesion: 0.09
Nodes (31): Categories(), CategoryExpenseCardProps, CategoryExpenseRowProps, TransactionCardProps, buildSpentByCategoryMap(), GreaterThanOrEqual(), addToActivity(), buildSummary() (+23 more)

### Community 101 - "DatabaseExecutor"

Cohesion: 0.17
Nodes (6): DatabaseAdapter, DatabaseExecutor, DatabaseService, TransactionRunner, DatabaseServiceImpl, DatabaseUnitOfWork

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "recurrences.service.ts"

Cohesion: 0.19
Nodes (7): EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate, PlanningsService

### Community 107 - "devDependencies"

Cohesion: 0.10
Nodes (21): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+13 more)

### Community 108 - "desktop/src/App.tsx"

Cohesion: 0.14
Nodes (11): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), RecurrenceProcessor(), mockCoreServices (+3 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "core/src/helpers/category-expense-calculation.helper.ts"

Cohesion: 0.11
Nodes (6): CategoryCardProps, CategoryFormProps, PendingTransactionsTableProps, Category, CategoryService, Planning

### Community 118 - "eslint.config.mjs"

Cohesion: 0.18
Nodes (10): eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, typescript-eslint@^8.77.0, eslint-config-prettier, @eslint/js, eslint-plugin-react-hooks (+2 more)

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 122 - "desktop/src-tauri/src/lib.rs"

Cohesion: 0.22
Nodes (3): app_config_dir(), default_database_path(), run()

### Community 123 - "category.model.ts"

Cohesion: 0.53
Nodes (3): filterCategories(), normalize(), categories

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 126 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

## Knowledge Gaps

- **34 isolated node(s):** `cash-fluence`, `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES`, `PLANNINGS` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 560 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `cn` to `recurrence-form.component.tsx`, `transaction-form.component.tsx`, `Button`, `desktop/src/dashboard/components/pending-transactions-table.component.tsx`, `Button`, `update-notification.component.tsx`, `cn.util.ts`, `transaction-card.component.tsx`, `pending-transactions-table.component.tsx`, `app-layout.component.tsx`, `field.component.tsx`, `color-button.component.tsx`, `desktop/src/components/ui/chart.component.tsx`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `DASHBOARD`, `TRANSACTIONS` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ref_dayjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14408602150537633 - nodes in this community are weakly interconnected._
- **Why does `Transaction` connect `Transaction` to `ref_dayjs`, `recurrence-form.component.tsx`, `transaction-form.component.tsx`, `cn.util.ts`, `MutationResult`, `daily-series-calculation.helper.ts`, `pending-transactions-table.component.tsx`, `transactions.service.ts`, `TransactionType`, `balance-summary-calculation.helper.ts`, `transaction-card.component.tsx`, `RecurrenceForm`, `desktop/src/dashboard/pages/dashboard.page.spec.tsx`, `core/src/transactions/entities/transaction-repository.ts`, `src/index.ts`, `useCoreServices`, `use-dashboard-data.hook.ts`, `DatabaseExecutor`, `core/src/helpers/category-expense-calculation.helper.ts`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `recurrence-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11149825783972125 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `dependencies` to `date-fns`, `@radix-ui/react-collapsible`, `@radix-ui/react-label`, `@radix-ui/react-separator`, `@tauri-apps/plugin-process`, `desktop/package.json`, `next-themes`, `@radix-ui/react-progress`, `dayjs@^1.11.18`, `@radix-ui/react-dialog`, `@radix-ui/react-popover`, `@radix-ui/react-toggle`, `react@^19.1.0`, `tailwind-merge`, `vite.config.ts`, `@tauri-apps/plugin-updater`, `cmdk`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
