# Graph Report - cash-fluence-app  (2026-12-27)

## Corpus Check
- 274 files · ~71,196 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 6, .icns 1, .ico 1)

## Summary
- 1527 nodes · 4268 edges · 97 communities (66 shown, 31 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness
- Built from commit: `53416e86`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Category
- DatabaseAdapter
- Planning
- react
- transaction-form.component.tsx
- with
- app-version-card.component.tsx
- sidebar.component.tsx
- where-clause-builder.helper.ts
- category-expense-calculation.helper.ts
- pending-transactions-table.component.tsx
- SelectOptionsWithoutTable
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- tauri.conf.json
- vibe-coding-advisor/SKILL.md
- dependencies
- dropdown-menu.component.tsx
- story.mjs
- compilerOptions
- components.json
- package.json
- field.component.tsx
- interface-auditor/SKILL.md
- devDependencies
- transaction-card.component.tsx
- multi-select.component.tsx
- migrationkind
- TransactionType
- compilerOptions
- vite.config.ts
- database.rs
- scripts
- default.json
- app-layout.component.tsx
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- Recurrence
- Signs of slop
- dayjs
- Audit Workflow
- transaction-repository.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- query-operators.helper.ts
- where-clause-builder.helper.ts
- cash-fluence
- Tauri Logo
- Vite Logo
- SQLite Database
- React Logo
- App Icon
- SKILL.md
- category.model.ts
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- SidebarContextProps
- @radix-ui/react-label
- @radix-ui/react-slot
- Tables
- TransactionsService
- @radix-ui/react-progress
- @radix-ui/react-toggle
- QueryBuilder
- @radix-ui/react-dropdown-menu
- vitest
- use-dashboard-data.hook.ts
- SqliteAdapter
- @tauri-apps/plugin-updater
- Tables
- @radix-ui/react-tabs
- transaction-form.component.tsx
- Button
- tailwindcss@^4.1.17
- @tauri-apps/plugin-opener@^2
- @tauri-apps/plugin-process
- data-mapper.helper.ts
- @tauri-apps/plugin-dialog
- uuid
- TransactionsService
- date-fns
- sqlite.adapter.spec.ts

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
- `paid()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/balance-summary-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `unpaid()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/balance-summary-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `BalanceSeriesInput` --references--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.ts → src/transactions/entities/transaction.model.ts
- `transaction()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `ExampleEntity` --references--> `TransactionType`  [EXTRACTED]
  src/database/helpers/query-builder.helper.spec.ts → src/transactions/constants/transaction-type.constants.ts

## Import Cycles
- None detected.

## Communities (97 total, 31 thin omitted)

### Community 0 - "Category"
Cohesion: 0.17
Nodes (5): CategoryCardProps, CategoryFormProps, Category, CategoryRepository, PendingTransactionsTableProps

### Community 1 - "DatabaseAdapter"
Cohesion: 0.11
Nodes (3): DatabaseAdapter, TransactionRunner, DatabaseServiceImpl

### Community 2 - "Planning"
Cohesion: 0.23
Nodes (5): PlanningCardProps, PlanningFormProps, Planning, PlanningRepository, PlanningsService

### Community 3 - "react"
Cohesion: 0.11
Nodes (27): react, @tanstack/react-query, categoryRepository, categoryService, UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION (+19 more)

### Community 4 - "transaction-form.component.tsx"
Cohesion: 0.12
Nodes (32): @hookform/resolvers, zod, CategoryForm(), formSchema, SchemaInput, SchemaOutput, ControlledSelect(), Dialog() (+24 more)

### Community 5 - "with"
Cohesion: 0.06
Nodes (33): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, args, platform, jobs, publish-tauri (+25 more)

### Community 6 - "app-version-card.component.tsx"
Cohesion: 0.05
Nodes (36): sonner, @tauri-apps/api, App(), queryClient, Progress(), ProgressProps, Spinner(), UpdateChecker() (+28 more)

### Community 7 - "sidebar.component.tsx"
Cohesion: 0.09
Nodes (44): AppSidebar(), mocks, FieldSeparator(), Separator(), Sheet(), SheetContent(), SheetDescription(), SheetFooter() (+36 more)

### Community 8 - "where-clause-builder.helper.ts"
Cohesion: 0.26
Nodes (3): DataMapper, WhereClauseBuilder, WhereOperator

### Community 9 - "category-expense-calculation.helper.ts"
Cohesion: 0.43
Nodes (6): addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource, createActivity()

### Community 10 - "pending-transactions-table.component.tsx"
Cohesion: 0.07
Nodes (66): recharts@^2.15.4, recharts, CategoryCard, Badge(), badgeVariants, Card(), CardAction(), CardContent() (+58 more)

### Community 11 - "SelectOptionsWithoutTable"
Cohesion: 0.21
Nodes (8): CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate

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
Cohesion: 0.08
Nodes (24): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+16 more)

### Community 16 - "vibe-coding-advisor/SKILL.md"
Cohesion: 0.22
Nodes (8): Completion Criteria, Component Type Registry, Edge Cases, Example 1: Data Table with Tech Stack, Example 2: No API Key, Generic Component, Examples, Prompt Quality Standards, What This Skill Does

### Community 17 - "dependencies"
Cohesion: 0.08
Nodes (26): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, cmdk@^1.1.1, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0 (+18 more)

### Community 18 - "dropdown-menu.component.tsx"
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
Nodes (18): next-themes@^0.4.6, @radix-ui/react-separator@^1.1.8, @radix-ui/react-switch@^1.2.6, @radix-ui/react-toggle-group@^1.1.11, @radix-ui/react-tooltip@^1.2.8, react-day-picker@^9.11.1, react-dom@^19.1.0, name (+10 more)

### Community 23 - "field.component.tsx"
Cohesion: 0.13
Nodes (21): react-hook-form, ControlledColorSelect(), ControlledColorSelectProps, ControlledDatePicker(), ControlledDatePickerProps, Field(), FieldContent(), FieldDescription() (+13 more)

### Community 24 - "interface-auditor/SKILL.md"
Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"
Cohesion: 0.08
Nodes (24): devDependencies, jsdom@^31.3.0, prettier@^3.6.2, @tauri-apps/cli@^2, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15 (+16 more)

### Community 26 - "transaction-card.component.tsx"
Cohesion: 0.23
Nodes (13): Tooltip(), TooltipContent(), TooltipProvider(), TooltipTrigger(), DatabaseCard(), handleChangeLocation(), handleConfirmDelete(), runOperation() (+5 more)

### Community 27 - "multi-select.component.tsx"
Cohesion: 0.22
Nodes (16): Command(), CommandDialog(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator() (+8 more)

### Community 28 - "migrationkind"
Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "TransactionType"
Cohesion: 0.16
Nodes (11): categories, mocks, BalanceSummary, calculateBalanceSummary(), emptyValues(), paid(), unpaid(), categories (+3 more)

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
Cohesion: 0.05
Nodes (58): framer-motion, lucide-react, @radix-ui/react-select, buildSpentByCategoryMap(), Categories(), renderCategories(), AppLayout(), AppPage (+50 more)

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
Cohesion: 0.17
Nodes (6): RecurrenceCardProps, RecurrenceFormProps, Recurrence, RecurrenceRepository, createRecurrence(), RecurrencesService

### Community 43 - "Signs of slop"
Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "dayjs"
Cohesion: 0.28
Nodes (9): dayjs, LessThanOrEqual(), getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule, RecurrenceProcessor, mocks (+1 more)

### Community 45 - "Audit Workflow"
Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "transaction-repository.ts"
Cohesion: 0.31
Nodes (9): @tauri-apps/plugin-sql, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate, DeleteOptionsWithoutTable, SaveOptionsWithoutTable (+1 more)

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

### Community 51 - "query-operators.helper.ts"
Cohesion: 0.12
Nodes (16): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+8 more)

### Community 52 - "where-clause-builder.helper.ts"
Cohesion: 0.19
Nodes (8): assertSqlIdentifier(), COMPARISON_OPERATORS, ParameterState, EntityValue, QueryWhere, OperatorValue, WhereCondition, WhereValue

### Community 65 - "category.model.ts"
Cohesion: 0.53
Nodes (3): filterCategories(), normalize(), categories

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

### Community 73 - "Tables"
Cohesion: 0.39
Nodes (8): DeleteOptions, SaveOptions, SelectOptions, SumOptions, UpdateOptions, UpsertOptions, OrderBy, Where

### Community 74 - "TransactionsService"
Cohesion: 0.23
Nodes (5): Between(), expense(), TransactionDeleteInstallmentsDialogProps, TransactionFormProps, Transaction

### Community 79 - "vitest"
Cohesion: 0.09
Nodes (15): @testing-library/react, @testing-library/user-event, vitest, BalanceCardProps, pending, renderDashboard(), customInfo, defaultInfo (+7 more)

### Community 80 - "use-dashboard-data.hook.ts"
Cohesion: 0.24
Nodes (14): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount() (+6 more)

### Community 81 - "SqliteAdapter"
Cohesion: 0.22
Nodes (3): SqliteAdapter, CompiledCondition, QueryParameter

### Community 84 - "Tables"
Cohesion: 0.12
Nodes (15): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+7 more)

### Community 86 - "transaction-form.component.tsx"
Cohesion: 0.13
Nodes (19): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, ShowIf() (+11 more)

### Community 87 - "Button"
Cohesion: 0.23
Nodes (12): class-variance-authority, Button(), buttonVariants, Calendar(), CalendarDayButton(), ColorButton(), colorButtonVariants, colorHover (+4 more)

### Community 94 - "TransactionsService"
Cohesion: 0.16
Nodes (3): SumOptionsWithoutTable, TransactionRepository, TransactionsService

## Knowledge Gaps
- **38 isolated node(s):** `EXPENSE`, `INCOME`, `CATEGORIES`, `FIRST_YEAR_TRANSACTION`, `LAST_YEAR_TRANSACTION` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 497 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `app-layout.component.tsx`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `sidebar.component.tsx`, `pending-transactions-table.component.tsx`, `use-dashboard-data.hook.ts`, `dependencies`, `dropdown-menu.component.tsx`, `field.component.tsx`, `package.json`, `Button`, `transaction-form.component.tsx`, `transaction-card.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **What connects `EXPENSE`, `INCOME`, `CATEGORIES` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DatabaseAdapter` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Why does `dayjs` connect `dayjs` to `app-layout.component.tsx`, `react`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `pending-transactions-table.component.tsx`, `SelectOptionsWithoutTable`, `Recurrence`, `vitest`, `use-dashboard-data.hook.ts`, `dependencies`, `query-operators.helper.ts`, `Tables`, `package.json`, `transaction-form.component.tsx`, `transaction-card.component.tsx`, `data-mapper.helper.ts`, `TransactionType`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.11390635918937805 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `sidebar.component.tsx` to `app-layout.component.tsx`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `pending-transactions-table.component.tsx`, `dropdown-menu.component.tsx`, `field.component.tsx`, `transaction-form.component.tsx`, `Button`, `transaction-card.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11717171717171718 - nodes in this community are weakly interconnected._