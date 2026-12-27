# Graph Report - cash-fluence-app (2026-12-27)

## Corpus Check

- 544 files · ~118,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: (none) 8, .icns 2, .ico 2)

## Summary

- 2936 nodes · 8570 edges · 146 communities (106 shown, 40 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 158 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness

- Built from commit: `0d403a31`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Button
- core/src/database/helpers/where-clause-builder.helper.ts
- desktop/src/transactions/components/transaction-form.component.tsx
- react
- src/transactions/components/transaction-form.component.tsx
- steps
- src/settings/services/database-settings-service-impl.ts
- sidebar.component.tsx
- desktop/src/dashboard/components/pending-transactions-table.component.tsx
- cn
- pending-transactions-table.component.tsx
- SelectOptionsWithoutTable
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- tauri.conf.json
- vibe-coding-advisor/SKILL.md
- dependencies
- theme.context.tsx
- story.mjs
- compilerOptions
- components.json
- package.json
- desktop/src/components/layouts/app-layout/app-layout.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- ref_react
- multi-select.component.tsx
- migrationkind
- src/hooks/use-dashboard-data.hook.ts
- compilerOptions
- vite.config.ts
- database.rs
- scripts
- default.json
- app-layout.component.tsx
- publish.yml
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- TransactionType
- Signs of slop
- SelectOptionsWithoutTable
- Audit Workflow
- transaction-repository.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- desktop/src/transactions/components/transaction-card.component.tsx
- database-card.component.tsx
- sql_transaction.rs
- Tauri Logo
- Vite Logo
- SQLite Database
- React Logo
- App Icon
- SKILL.md
- Category
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- desktop/src/dashboard/pages/dashboard.page.spec.tsx
- lock-repository.ts
- desktop/src/components/ui/dropdown-menu.component.tsx
- Button
- desktop/src/settings/services/database-settings-service-impl.ts
- desktop/package.json
- core/src/transactions/entities/transaction-repository.ts
- src/index.ts
- publish-tauri
- @testing-library/user-event
- useCoreServices
- where-clause-builder.helper.ts
- ref_dayjs
- src/database/adapters/sqlite.adapter.ts
- desktop/src-tauri/src/database.rs
- DatabaseAdapter
- Cash Fluence
- compilerOptions
- with
- SqliteAdapter
- core/package.json
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- tailwindcss@^4.1.17
- TransactionsService
- desktop/src/components/ui/chart.component.tsx
- Tables
- ResizeObserverMock
- @radix-ui/react-label
- react/hooks/use-dashboard-data.hook.ts
- .createExecutor
- DatabaseExecutor
- field.component.tsx
- balance-chart.component.tsx
- @tauri-apps/plugin-process
- desktop/src-tauri/tauri.conf.json
- create-core-services.helper.ts
- devDependencies
- desktop/src/App.tsx
- src/transactions/components/transaction-card.component.tsx
- desktop/components.json
- core/src/helpers/category-expense-calculation.helper.ts
- core-services-impl.ts
- desktop/src/recurrences/components/recurrence-card.component.tsx
- src/database/helpers/where-clause-builder.helper.ts
- DatabaseSettingsServiceImpl
- services/logger.service.ts
- create_temp_dir
- eslint.config.mjs
- WhereClauseBuilder
- create_temp_dir
- scripts
- core/src/categories/entities/category.model.ts
- desktop/src-tauri/capabilities/default.json
- desktop/src/database/adapters/sqlite.adapter.spec.ts
- lint-staged
- cmdk
- date-fns
- @radix-ui/react-collapsible
- @radix-ui/react-separator
- SidebarContextProps
- desktop/src/database/adapters/sqlite.adapter.ts
- react/hooks/use-delayed-loading.hook.ts
- eslint
- cash-fluence
- cash-fluence
- next-themes
- @radix-ui/react-dropdown-menu
- @radix-ui/react-progress
- @radix-ui/react-tooltip

## God Nodes (most connected - your core abstractions)

1. `cn()` - 140 edges
2. `cn()` - 140 edges
3. `Transaction` - 58 edges
4. `Button()` - 53 edges
5. `Button()` - 53 edges
6. `Transaction` - 45 edges
7. `lucide-react` - 44 edges
8. `useCoreServices()` - 39 edges
9. `Tables` - 37 edges
10. `TransactionType` - 34 edges

## Surprising Connections (you probably didn't know these)

- `renderCategories()` --calls--> `Categories()` [EXTRACTED]
  apps/desktop/src/categories/pages/categories.page.spec.tsx → apps/desktop/src/categories/pages/categories.page.tsx
- `CommandShortcut()` --calls--> `cn()` [EXTRACTED]
  apps/desktop/src/components/ui/command.component.tsx → apps/desktop/src/utils/cn.util.ts
- `DropdownMenuCheckboxItem()` --calls--> `cn()` [EXTRACTED]
  apps/desktop/src/components/ui/dropdown-menu.component.tsx → apps/desktop/src/utils/cn.util.ts
- `DropdownMenuRadioItem()` --calls--> `cn()` [EXTRACTED]
  apps/desktop/src/components/ui/dropdown-menu.component.tsx → apps/desktop/src/utils/cn.util.ts
- `DropdownMenuLabel()` --calls--> `cn()` [EXTRACTED]
  apps/desktop/src/components/ui/dropdown-menu.component.tsx → apps/desktop/src/utils/cn.util.ts

## Import Cycles

- 2-file cycle: `packages/core/src/recurrences/services/recurrence-processor.service.ts -> packages/core/src/services/core-services.interface.ts -> packages/core/src/recurrences/services/recurrence-processor.service.ts`

## Communities (146 total, 40 thin omitted)

### Community 0 - "Button"

Cohesion: 0.09
Nodes (34): buildSpentByCategoryMap(), Categories(), renderCategories(), AppLayout(), Button(), buttonVariants, Calendar(), CalendarDayButton() (+26 more)

### Community 1 - "core/src/database/helpers/where-clause-builder.helper.ts"

Cohesion: 0.10
Nodes (15): DataMapper, QueryBuilder, assertSqlIdentifier(), COMPARISON_OPERATORS, CompiledCondition, ParameterState, WhereClauseBuilder, BuiltQuery (+7 more)

### Community 2 - "desktop/src/transactions/components/transaction-form.component.tsx"

Cohesion: 0.07
Nodes (47): CategoryForm(), CategoryFormProps, formSchema, SchemaInput, SchemaOutput, Collapsible(), CollapsibleContent(), CommandDialog() (+39 more)

### Community 3 - "react"

Cohesion: 0.12
Nodes (20): categoryService, UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS (+12 more)

### Community 4 - "src/transactions/components/transaction-form.component.tsx"

Cohesion: 0.08
Nodes (54): @hookform/resolvers, react-hook-form, CategoryForm(), formSchema, SchemaInput, SchemaOutput, Collapsible(), CollapsibleContent() (+46 more)

### Community 5 - "steps"

Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "src/settings/services/database-settings-service-impl.ts"

Cohesion: 0.06
Nodes (20): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), DatabaseGateErrorProps, DatabaseInfo (+12 more)

### Community 7 - "sidebar.component.tsx"

Cohesion: 0.07
Nodes (49): AppSidebar(), mocks, CardFooter(), FieldSeparator(), Input(), Progress(), ProgressProps, Separator() (+41 more)

### Community 8 - "desktop/src/dashboard/components/pending-transactions-table.component.tsx"

Cohesion: 0.10
Nodes (42): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), Skeleton(), Spinner() (+34 more)

### Community 9 - "cn"

Cohesion: 0.08
Nodes (49): AppSidebar(), mocks, CardFooter(), FieldSeparator(), Separator(), Sheet(), SheetContent(), SheetDescription() (+41 more)

### Community 10 - "pending-transactions-table.component.tsx"

Cohesion: 0.09
Nodes (51): Card(), CardAction(), CardContent(), CardDescription(), CardHeader(), CardTitle(), CardListProps, Skeleton() (+43 more)

### Community 11 - "SelectOptionsWithoutTable"

Cohesion: 0.10
Nodes (12): CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate (+4 more)

### Community 12 - "ai-interface-reviewer/SKILL.md"

Cohesion: 0.15
Nodes (12): Chapter S.1.1: Voice and Conversational Interfaces, Chapter S.1.3: AI and Intelligent Interfaces, Chapter S.1.4: Enterprise and Governance, Chapter S.1.5: Agentic Interfaces, Completion Criteria, Edge Cases, Example 1: Copilot with Weak Override, Example 2: Agentic Workflow Risk (+4 more)

### Community 13 - "flow-checker/SKILL.md"

Cohesion: 0.20
Nodes (9): Checklist Structure, Completion Criteria, Edge Cases, Example 1: Onboarding Preflight, Example 2: Forms Postflight, Examples, Flow Taxonomy, Severity Reference (Postflight) (+1 more)

### Community 14 - "uxui-evaluator/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Edge Cases, Example 1: Dashboard with Overload Issues, Example 2: Minimal Input, Examples, Framework Structure, Severity Guidelines, What This Skill Does

### Community 15 - "tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"

Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"

Cohesion: 0.07
Nodes (30): dependencies, class-variance-authority@^0.7.1, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-select@^2.2.6, @radix-ui/react-slot@^1.2.4 (+22 more)

### Community 18 - "theme.context.tsx"

Cohesion: 0.11
Nodes (18): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+10 more)

### Community 19 - "story.mjs"

Cohesion: 0.05
Nodes (29): args, chrome, onDisk, positionals, args, chrome, file, frame (+21 more)

### Community 20 - "compilerOptions"

Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+11 more)

### Community 21 - "components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 22 - "package.json"

Cohesion: 0.17
Nodes (11): @commitlint/config-conventional@^21.3.0, lint-staged@^17.7.1, typescript@npm:@typescript/typescript6@^6.0.2, name, private, type, version, workspaces (+3 more)

### Community 23 - "desktop/src/components/layouts/app-layout/app-layout.component.tsx"

Cohesion: 0.07
Nodes (25): Categories(), AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS (+17 more)

### Community 24 - "interface-auditor/SKILL.md"

Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"

Cohesion: 0.15
Nodes (13): devDependencies, @commitlint/cli@^21.3.0, husky@^9.1.7, prettier@^3.6.2, @types/node@^24.10.0, @typescript/native@npm:typescript@~7.1.2, vitest@^5.1.2, @types/node (+5 more)

### Community 26 - "ref_react"

Cohesion: 0.10
Nodes (30): ControlledColorSelect(), ControlledColorSelectProps, ControlledSelect(), ControlledSelectProps, DateFilter(), Field(), FieldContent(), FieldDescription() (+22 more)

### Community 27 - "multi-select.component.tsx"

Cohesion: 0.16
Nodes (21): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+13 more)

### Community 28 - "migrationkind"

Cohesion: 0.11
Nodes (8): execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "src/hooks/use-dashboard-data.hook.ts"

Cohesion: 0.11
Nodes (25): GreaterThanOrEqual(), LessThanOrEqual(), calculateBalanceSummary(), emptyValues(), accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries() (+17 more)

### Community 30 - "compilerOptions"

Cohesion: 0.22
Nodes (8): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, paths, skipLibCheck, include

### Community 31 - "vite.config.ts"

Cohesion: 0.36
Nodes (4): @tailwindcss/vite@^4.1.17, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "database.rs"

Cohesion: 0.11
Nodes (29): build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path(), database_info(), database_url() (+21 more)

### Community 33 - "scripts"

Cohesion: 0.13
Nodes (15): scripts, build:desktop, bump:version, check:migrations, check:release, dev:desktop, format, format:check (+7 more)

### Community 34 - "default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 35 - "app-layout.component.tsx"

Cohesion: 0.23
Nodes (10): AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS, appPages (+2 more)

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

### Community 42 - "TransactionType"

Cohesion: 0.07
Nodes (23): BalanceCardProps, pending, renderDashboard(), ExampleEntity, TransactionRunner, BalanceSummary, BalanceValues, paid() (+15 more)

### Community 43 - "Signs of slop"

Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "SelectOptionsWithoutTable"

Cohesion: 0.12
Nodes (11): SelectOptionsWithoutTable, EntityServiceGetMany, EntityServiceGetOne, Recurrence, RecurrenceRepository, getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate() (+3 more)

### Community 45 - "Audit Workflow"

Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "transaction-repository.ts"

Cohesion: 0.21
Nodes (13): @tauri-apps/plugin-sql, CategoryRepository, DatabaseService, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate (+5 more)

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

### Community 51 - "desktop/src/transactions/components/transaction-card.component.tsx"

Cohesion: 0.10
Nodes (21): CategoryCard, CategoryCardProps, Badge(), badgeVariants, ColorCircle(), ColorCircleProps, colorCircleVariants, colorVariants (+13 more)

### Community 52 - "database-card.component.tsx"

Cohesion: 0.17
Nodes (4): SqliteAdapter, QueryParameter, camelCaseToSnakeCase(), snakeCaseToCamelCase()

### Community 57 - "sql_transaction.rs"

Cohesion: 0.09
Nodes (27): begin_sql_transaction(), begin_transaction_with_url(), bind_json_values(), closes_connection_immediately_on_commit_and_rollback_allowing_move_and_delete(), commit_sql_transaction(), commit_transaction(), commits_transaction_and_persists_changes(), create_temp_db_dir() (+19 more)

### Community 65 - "Category"

Cohesion: 0.10
Nodes (17): CategoryCardProps, CategoryFormProps, Category, filterCategories(), normalize(), categories, categories, mocks (+9 more)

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

Cohesion: 0.08
Nodes (16): categories, mockCoreServices, mocks, renderCategories(), mockCoreServices, pending, renderDashboard(), DatabaseGate() (+8 more)

### Community 71 - "lock-repository.ts"

Cohesion: 0.15
Nodes (6): RepositoryUpsert, LessThan(), UpsertOptionsWithoutTable, Lock, LockRepository, LockService

### Community 72 - "desktop/src/components/ui/dropdown-menu.component.tsx"

Cohesion: 0.11
Nodes (18): DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+10 more)

### Community 73 - "Button"

Cohesion: 0.10
Nodes (32): Button(), buttonVariants, Calendar(), CalendarDayButton(), ColorButton(), ColorButtonProps, colorButtonVariants, colorHover (+24 more)

### Community 74 - "desktop/src/settings/services/database-settings-service-impl.ts"

Cohesion: 0.12
Nodes (9): DatabaseGateProps, DatabaseGateStatus, DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, DatabaseSettingsService, databaseSettingsService, databaseInfo (+1 more)

### Community 75 - "desktop/package.json"

Cohesion: 0.09
Nodes (22): @cash-fluence/core@\*, clsx@^2.1.1, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-popover@^1.1.15, @radix-ui/react-toggle-group@^1.1.11, react@^19.1.0, tailwind-merge@^3.3.1, @tauri-apps/plugin-dialog@^2.9.0 (+14 more)

### Community 76 - "core/src/transactions/entities/transaction-repository.ts"

Cohesion: 0.20
Nodes (14): CategoryRepository, MutationResult, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+6 more)

### Community 77 - "src/index.ts"

Cohesion: 0.08
Nodes (23): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+15 more)

### Community 78 - "publish-tauri"

Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 79 - "@testing-library/user-event"

Cohesion: 0.13
Nodes (10): @testing-library/user-event@^14.6.15, databaseInfo, mocks, @testing-library/user-event, customInfo, defaultInfo, mocks, mocks (+2 more)

### Community 80 - "useCoreServices"

Cohesion: 0.14
Nodes (29): UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS, RECURRENCES, TRANSACTIONS, CoreServicesContext (+21 more)

### Community 81 - "where-clause-builder.helper.ts"

Cohesion: 0.29
Nodes (3): QueryBuilder, assertSqlIdentifier(), BuiltQuery

### Community 82 - "ref_dayjs"

Cohesion: 0.07
Nodes (23): ExampleEntity, LockEntity, ExampleEntity, OperatorEntity, Between(), IsNull(), LessThan(), LessThanOrEqual() (+15 more)

### Community 84 - "src/database/adapters/sqlite.adapter.ts"

Cohesion: 0.39
Nodes (8): DeleteOptions, SaveOptions, SelectOptions, SumOptions, UpdateOptions, UpsertOptions, OrderBy, Where

### Community 85 - "desktop/src-tauri/src/database.rs"

Cohesion: 0.11
Nodes (29): build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path(), database_info(), database_url() (+21 more)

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

### Community 94 - "TransactionsService"

Cohesion: 0.15
Nodes (7): Between(), SumOptionsWithoutTable, TransactionDeleteInstallmentsDialogProps, TransactionFormProps, Transaction, TransactionRepository, TransactionsService

### Community 95 - "desktop/src/components/ui/chart.component.tsx"

Cohesion: 0.23
Nodes (12): ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent(), getPayloadConfigFromPayload() (+4 more)

### Community 96 - "Tables"

Cohesion: 0.10
Nodes (20): categoryRepository, info, mocks, Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES (+12 more)

### Community 97 - "ResizeObserverMock"

Cohesion: 0.17
Nodes (4): @testing-library/jest-dom@^8.0.0, ResizeObserverMock, @testing-library/jest-dom, ResizeObserverMock

### Community 99 - "react/hooks/use-dashboard-data.hook.ts"

Cohesion: 0.07
Nodes (34): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+26 more)

### Community 101 - "DatabaseExecutor"

Cohesion: 0.09
Nodes (8): DatabaseAdapter, DatabaseExecutor, DatabaseService, TransactionRunner, UnitOfWork, DatabaseServiceImpl, DatabaseUnitOfWork, BackupTransactionalScope

### Community 102 - "field.component.tsx"

Cohesion: 0.10
Nodes (30): ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, Field() (+22 more)

### Community 103 - "balance-chart.component.tsx"

Cohesion: 0.22
Nodes (12): recharts, ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartStyle(), ChartTooltipContent() (+4 more)

### Community 105 - "desktop/src-tauri/tauri.conf.json"

Cohesion: 0.07
Nodes (26): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+18 more)

### Community 106 - "create-core-services.helper.ts"

Cohesion: 0.11
Nodes (14): CategoryService, EntityServiceDelete, EntityServiceGetAll, EntityServiceSave, EntityServiceUpdate, LockRepository, LockService, Logger (+6 more)

### Community 107 - "devDependencies"

Cohesion: 0.09
Nodes (23): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+15 more)

### Community 108 - "desktop/src/App.tsx"

Cohesion: 0.17
Nodes (12): App(), queryClient, UpdateChecker(), UpdaterContext, UpdaterContextData, UpdaterProvider(), useUpdater(), RecurrenceProcessor() (+4 more)

### Community 109 - "src/transactions/components/transaction-card.component.tsx"

Cohesion: 0.14
Nodes (21): CategoryCard, Badge(), badgeVariants, ColorCircle(), ColorCircleProps, colorCircleVariants, colorVariants, Tooltip() (+13 more)

### Community 110 - "desktop/components.json"

Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 111 - "core/src/helpers/category-expense-calculation.helper.ts"

Cohesion: 0.08
Nodes (13): Category, buildSpentByCategoryMap(), colors, addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource (+5 more)

### Community 112 - "core-services-impl.ts"

Cohesion: 0.18
Nodes (4): TauriLoggerAdapter, coreServices, sqliteAdapter, tauriLogger

### Community 113 - "desktop/src/recurrences/components/recurrence-card.component.tsx"

Cohesion: 0.23
Nodes (4): amountVariants, iconContainerVariants, RecurrenceCard(), RecurrenceCardProps

### Community 114 - "src/database/helpers/where-clause-builder.helper.ts"

Cohesion: 0.11
Nodes (17): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+9 more)

### Community 116 - "services/logger.service.ts"

Cohesion: 0.33
Nodes (4): ConsoleLoggerAdapter, LoggerAdapter, LogLevel, LoggerService

### Community 117 - "create_temp_dir"

Cohesion: 0.31
Nodes (10): create_temp_dir(), database_file_variants(), deletes_database_and_sidecar_files_ignoring_missing_files(), move_database_files(), move_file(), moves_database_and_sidecar_files(), refuses_to_overwrite_destination_unless_allowed(), remove_database_files() (+2 more)

### Community 118 - "eslint.config.mjs"

Cohesion: 0.18
Nodes (10): eslint-config-prettier@^10.2.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1, eslint-plugin-react-refresh@^0.5.8, typescript-eslint@^8.77.0, eslint-config-prettier, @eslint/js, eslint-plugin-react-hooks (+2 more)

### Community 119 - "WhereClauseBuilder"

Cohesion: 0.21
Nodes (5): DataMapper, ExampleEntity, OperatorEntity, WhereClauseBuilder, WhereOperator

### Community 120 - "create_temp_dir"

Cohesion: 0.31
Nodes (10): create_temp_dir(), database_file_variants(), deletes_database_and_sidecar_files_ignoring_missing_files(), move_database_files(), move_file(), moves_database_and_sidecar_files(), refuses_to_overwrite_destination_unless_allowed(), remove_database_files() (+2 more)

### Community 121 - "scripts"

Cohesion: 0.29
Nodes (7): scripts, build, dev, preview, tauri, test, test:watch

### Community 123 - "core/src/categories/entities/category.model.ts"

Cohesion: 0.23
Nodes (6): filterCategories(), normalize(), categories, CoreServicesProvider(), ProbeComponent(), useFetchCategories()

### Community 124 - "desktop/src-tauri/capabilities/default.json"

Cohesion: 0.33
Nodes (5): description, identifier, permissions, $schema, windows

### Community 126 - "lint-staged"

Cohesion: 0.67
Nodes (3): lint-staged, _.{json,css,md}, _.{ts,tsx,js,mjs}

## Knowledge Gaps

- **71 isolated node(s):** `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES`, `PLANNINGS`, `RECURRENCES` (+66 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 886 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `Transaction` connect `ref_dayjs` to `react/hooks/use-dashboard-data.hook.ts`, `create-core-services.helper.ts`, `SelectOptionsWithoutTable`, `core/src/transactions/entities/transaction-repository.ts`, `core/src/helpers/category-expense-calculation.helper.ts`, `useCoreServices`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **What connects `DASHBOARD`, `TRANSACTIONS`, `CATEGORIES` to the rest of the system?**
  _71 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Button` be split into smaller, more focused modules?**
  _Cohesion score 0.08892921960072596 - nodes in this community are weakly interconnected._
- **Why does `SqlOperators` connect `src/database/helpers/where-clause-builder.helper.ts` to `ref_dayjs`, `src/hooks/use-dashboard-data.hook.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `core/src/database/helpers/where-clause-builder.helper.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10122448979591837 - nodes in this community are weakly interconnected._
- **Why does `Planning` connect `SelectOptionsWithoutTable` to `Button`, `Category`, `react`, `src/transactions/components/transaction-form.component.tsx`, `transaction-repository.ts`, `src/hooks/use-dashboard-data.hook.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `desktop/src/transactions/components/transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06729264475743349 - nodes in this community are weakly interconnected._
