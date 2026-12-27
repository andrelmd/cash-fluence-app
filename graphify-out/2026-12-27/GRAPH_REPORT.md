# Graph Report - cash-fluence-app  (2026-12-27)

## Corpus Check
- 275 files · ~73,314 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .toml 1, .icns 1)

## Summary
- 1547 nodes · 4291 edges · 106 communities (73 shown, 33 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness
- Built from commit: `ae1b34b5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- use-dashboard-data.hook.ts
- DatabaseAdapter
- Planning
- react
- transaction-form.component.tsx
- steps
- database-settings-service-impl.ts
- sidebar.component.tsx
- app-version-card.component.tsx
- category-expense-calculation.helper.ts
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
- controlled-color-select.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- app-layout.component.tsx
- multi-select.component.tsx
- migrationkind
- TransactionType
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
- Recurrence
- Signs of slop
- Tables
- Audit Workflow
- transaction-repository.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- date-filter.component.tsx
- database-card.component.tsx
- cash-fluence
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
- App.tsx
- lock-repository.ts
- QueryBuilder
- cn
- SqliteAdapter
- WhereClauseBuilder
- sheet.component.tsx
- cn.util.ts
- publish-tauri
- @testing-library/react
- use-dashboard-data.hook.ts
- where-clause-builder.helper.ts
- @tauri-apps/plugin-updater
- Tables
- TransactionForm
- transaction-form.component.tsx
- Cash Fluence
- @radix-ui/react-separator
- with
- database-gate.component.tsx
- TransactionFilterType
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- env
- TransactionsService
- DatabaseSettingsServiceImpl
- sqlite.adapter.spec.ts
- ResizeObserverMock
- @radix-ui/react-label
- @radix-ui/react-popover
- @radix-ui/react-tabs
- @radix-ui/react-tooltip
- react-day-picker
- react-dom
- @tauri-apps/plugin-process
- uuid

## God Nodes (most connected - your core abstractions)
1. `cn()` - 140 edges
2. `react` - 77 edges
3. `Transaction` - 58 edges
4. `Button()` - 53 edges
5. `dayjs` - 38 edges
6. `Tables` - 37 edges
7. `TransactionType` - 34 edges
8. `TransactionsService` - 31 edges
9. `Recurrence` - 30 edges
10. `Category` - 29 edges

## Surprising Connections (you probably didn't know these)
- `createRecurrence()` --calls--> `Recurrence`  [EXTRACTED]
  src/recurrences/services/recurrence-processor.service.spec.ts → src/recurrences/entities/recurrence.model.ts
- `paid()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/balance-summary-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `unpaid()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/balance-summary-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `expense()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/category-expense-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `CompiledCondition` --references--> `QueryParameter`  [EXTRACTED]
  src/database/helpers/where-clause-builder.helper.ts → src/database/types/query-parameter.type.ts

## Import Cycles
- None detected.

## Communities (106 total, 33 thin omitted)

### Community 0 - "use-dashboard-data.hook.ts"
Cohesion: 0.14
Nodes (23): Categories(), categories, mocks, renderCategories(), AppLayout(), Button(), CardList(), CardListProps (+15 more)

### Community 2 - "Planning"
Cohesion: 0.16
Nodes (6): SelectOptionsWithoutTable, PlanningCardProps, PlanningFormProps, Planning, PlanningRepository, PlanningsService

### Community 3 - "react"
Cohesion: 0.10
Nodes (29): react, @tanstack/react-query, categoryRepository, categoryService, UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION (+21 more)

### Community 4 - "transaction-form.component.tsx"
Cohesion: 0.11
Nodes (38): @hookform/resolvers, zod, CategoryForm(), formSchema, SchemaInput, SchemaOutput, CommandDialog(), ControlledSelect() (+30 more)

### Community 5 - "steps"
Cohesion: 0.20
Nodes (10): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, steps, env, if, name (+2 more)

### Community 6 - "database-settings-service-impl.ts"
Cohesion: 0.13
Nodes (8): @tauri-apps/api, DatabaseGateErrorProps, DatabaseInfo, Logger, DatabaseMoveDestination, DatabaseSettingsService, databaseInfo, mocks

### Community 7 - "sidebar.component.tsx"
Cohesion: 0.09
Nodes (33): AppSidebar(), mocks, SidebarContent(), SidebarContext, SidebarFooter(), SidebarGroup(), SidebarGroupAction(), SidebarGroupContent() (+25 more)

### Community 8 - "app-version-card.component.tsx"
Cohesion: 0.26
Nodes (10): sonner, Progress(), ProgressProps, Spinner(), UpdateNotification(), UpdaterContext, UpdaterContextData, useUpdater() (+2 more)

### Community 9 - "category-expense-calculation.helper.ts"
Cohesion: 0.22
Nodes (10): buildSpentByCategoryMap(), CategoryExpenseCardProps, CategoryExpenseRowProps, addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource (+2 more)

### Community 10 - "pending-transactions-table.component.tsx"
Cohesion: 0.08
Nodes (61): class-variance-authority, framer-motion, lucide-react, @radix-ui/react-slot, recharts, CategoryCard, Badge(), badgeVariants (+53 more)

### Community 11 - "SelectOptionsWithoutTable"
Cohesion: 0.26
Nodes (8): CategoryService, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate, RecurrencesService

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
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.1.0, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0 (+18 more)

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
Cohesion: 0.11
Nodes (18): cmdk@^1.1.1, @radix-ui/react-collapsible@^1.1.12, @radix-ui/react-switch@^1.2.6, @radix-ui/react-toggle@^1.1.10, @radix-ui/react-toggle-group@^1.1.11, tailwind-merge@^3.3.1, @tauri-apps/plugin-dialog@^2.9.0, name (+10 more)

### Community 23 - "controlled-color-select.component.tsx"
Cohesion: 0.14
Nodes (16): CategoryCardProps, CategoryFormProps, Category, filterCategories(), normalize(), categories, ColorButton(), ColorButtonProps (+8 more)

### Community 24 - "interface-auditor/SKILL.md"
Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, prettier@^3.6.2, @tauri-apps/cli@^2.13.1, @testing-library/dom@^10.4.2, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+14 more)

### Community 26 - "app-layout.component.tsx"
Cohesion: 0.26
Nodes (15): @radix-ui/react-select, ControlledSelectProps, DateFilter(), Select(), SelectContent(), SelectItem(), SelectScrollDownButton(), SelectScrollUpButton() (+7 more)

### Community 27 - "multi-select.component.tsx"
Cohesion: 0.20
Nodes (17): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+9 more)

### Community 28 - "migrationkind"
Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "TransactionType"
Cohesion: 0.10
Nodes (16): BalanceCardProps, pending, renderDashboard(), ExampleEntity, BalanceSummary, BalanceValues, calculateBalanceSummary(), emptyValues() (+8 more)

### Community 30 - "compilerOptions"
Cohesion: 0.22
Nodes (8): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, paths, skipLibCheck, include

### Community 31 - "vite.config.ts"
Cohesion: 0.25
Nodes (6): @tailwindcss/vite@^4.1.17, vite@^7.0.4, @vitejs/plugin-react@^4.6.0, @tailwindcss/vite, vite, @vitejs/plugin-react

### Community 32 - "database.rs"
Cohesion: 0.07
Nodes (41): app_config_dir(), build_target_path(), check_move_destination(), CONFIG_FILE_NAME, config_file_path(), create_temp_dir(), creates_default_parent_directory_and_rejects_missing_custom_directory(), current_database_path() (+33 more)

### Community 33 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, prettier, preview, tauri, test, test:watch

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

### Community 42 - "Recurrence"
Cohesion: 0.16
Nodes (4): RecurrenceCardProps, RecurrenceFormProps, Recurrence, RecurrenceRepository

### Community 43 - "Signs of slop"
Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "Tables"
Cohesion: 0.20
Nodes (11): dayjs, TransactionRunner, LessThanOrEqual(), getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule, RecurrenceProcessor (+3 more)

### Community 45 - "Audit Workflow"
Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "transaction-repository.ts"
Cohesion: 0.30
Nodes (10): @tauri-apps/plugin-sql, DatabaseService, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable (+2 more)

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

### Community 51 - "date-filter.component.tsx"
Cohesion: 0.09
Nodes (21): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+13 more)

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

### Community 70 - "App.tsx"
Cohesion: 0.22
Nodes (7): App(), queryClient, UpdateChecker(), UpdaterProvider(), RecurrenceProcessor(), RECURRENCE_PROCESSOR_LOCK_KEY, recurrenceProcessor

### Community 71 - "lock-repository.ts"
Cohesion: 0.15
Nodes (9): RepositoryUpsert, LessThan(), UpsertOptionsWithoutTable, Lock, lockRepository, LockRepository, lockService, LockService (+1 more)

### Community 72 - "QueryBuilder"
Cohesion: 0.16
Nodes (6): DataMapper, ExampleEntity, OperatorEntity, WhereClauseBuilder, camelCaseToSnakeCase(), snakeCaseToCamelCase()

### Community 73 - "cn"
Cohesion: 0.10
Nodes (27): buttonVariants, Calendar(), CalendarDayButton(), CardFooter(), FieldDescription(), FieldGroup(), FieldLegend(), FieldSeparator() (+19 more)

### Community 76 - "sheet.component.tsx"
Cohesion: 0.26
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+1 more)

### Community 78 - "publish-tauri"
Cohesion: 0.20
Nodes (10): args, platform, publish-tauri, include, contents, permissions, runs-on, strategy (+2 more)

### Community 79 - "@testing-library/react"
Cohesion: 0.13
Nodes (14): @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15, @testing-library/jest-dom, @testing-library/react, @testing-library/user-event, vitest, customInfo (+6 more)

### Community 80 - "use-dashboard-data.hook.ts"
Cohesion: 0.27
Nodes (13): accumulateBuckets(), calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), getTransactionNetAmount(), EMPTY_CATEGORIES, EMPTY_PLANNINGS (+5 more)

### Community 81 - "where-clause-builder.helper.ts"
Cohesion: 0.29
Nodes (3): QueryBuilder, assertSqlIdentifier(), BuiltQuery

### Community 84 - "Tables"
Cohesion: 0.23
Nodes (16): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+8 more)

### Community 85 - "TransactionForm"
Cohesion: 0.29
Nodes (7): Collapsible(), CollapsibleContent(), TransactionForm(), handleOnClose(), handleOnOpenChange(), handleOnsubmit(), resetForm()

### Community 86 - "transaction-form.component.tsx"
Cohesion: 0.16
Nodes (20): react-hook-form, ControlledDatePicker(), ControlledDatePickerProps, Field(), FieldContent(), FieldError(), FieldLabel(), fieldVariants (+12 more)

### Community 87 - "Cash Fluence"
Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 89 - "with"
Cohesion: 0.22
Nodes (9): with, args, cache, node-version-file, prerelease, releaseBody, releaseDraft, releaseName (+1 more)

### Community 90 - "database-gate.component.tsx"
Cohesion: 0.31
Nodes (6): DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, databaseSettingsService, getErrorMessage()

### Community 91 - "TransactionFilterType"
Cohesion: 0.25
Nodes (7): UseFetchTransactionsOptions, TransactionCardProps, TransactionFilterType, ALL, CREATE_DATE, DUE_DATE, PAYMENT_DATE

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"
Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 94 - "TransactionsService"
Cohesion: 0.12
Nodes (10): PendingTransactionsTableProps, Between(), SumOptionsWithoutTable, BalanceSeriesInput, transaction(), TransactionDeleteInstallmentsDialogProps, TransactionFormProps, Transaction (+2 more)

## Knowledge Gaps
- **38 isolated node(s):** `cash-fluence`, `EXPENSE`, `INCOME`, `CATEGORIES`, `FIRST_YEAR_TRANSACTION` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `use-dashboard-data.hook.ts`, `transaction-form.component.tsx`, `database-gate.component.tsx`, `database-settings-service-impl.ts`, `sidebar.component.tsx`, `app-version-card.component.tsx`, `cn`, `pending-transactions-table.component.tsx`, `App.tsx`, `sheet.component.tsx`, `use-dashboard-data.hook.ts`, `dependencies`, `theme.context.tsx`, `package.json`, `transaction-form.component.tsx`, `app-layout.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `EXPENSE`, `INCOME` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `use-dashboard-data.hook.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14126984126984127 - nodes in this community are weakly interconnected._
- **Why does `dayjs` connect `Tables` to `use-dashboard-data.hook.ts`, `react`, `transaction-form.component.tsx`, `App.tsx`, `lock-repository.ts`, `QueryBuilder`, `pending-transactions-table.component.tsx`, `SelectOptionsWithoutTable`, `use-dashboard-data.hook.ts`, `dependencies`, `date-filter.component.tsx`, `package.json`, `transaction-form.component.tsx`, `app-layout.component.tsx`, `TransactionType`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `DatabaseAdapter` be split into smaller, more focused modules?**
  _Cohesion score 0.12987012987012986 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `@testing-library/react` to `use-dashboard-data.hook.ts`, `sqlite.adapter.spec.ts`, `app-layout.component.tsx`, `database-settings-service-impl.ts`, `sidebar.component.tsx`, `QueryBuilder`, `category-expense-calculation.helper.ts`, `pending-transactions-table.component.tsx`, `lock-repository.ts`, `Tables`, `SelectOptionsWithoutTable`, `use-dashboard-data.hook.ts`, `date-filter.component.tsx`, `package.json`, `controlled-color-select.component.tsx`, `devDependencies`, `TransactionType`, `vite.config.ts`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.10109289617486339 - nodes in this community are weakly interconnected._