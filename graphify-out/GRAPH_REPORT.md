# Graph Report - cash-fluence-app  (2026-12-27)

## Corpus Check
- 274 files · ~71,296 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 6, .icns 1, .ico 1)

## Summary
- 1529 nodes · 4272 edges · 96 communities (69 shown, 27 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness
- Built from commit: `24da48f9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- use-dashboard-data.hook.ts
- sqlite.adapter.ts
- Planning
- react
- transaction-form.component.tsx
- with
- database-settings-service-impl.ts
- sidebar.component.tsx
- cn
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
- app-version-card.component.tsx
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
- database-gate.component.tsx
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
- recurrence-form.component.tsx
- lock-repository.ts
- app-sidebar.component.tsx
- sheet.component.tsx
- recurrence-processor.component.tsx
- @radix-ui/react-progress
- App.tsx
- DatabaseSettingsServiceImpl
- clsx
- vitest
- use-dashboard-data.hook.ts
- where-clause-builder.helper.ts
- @tauri-apps/plugin-updater
- Tables
- cmdk
- transaction-form.component.tsx
- @radix-ui/react-collapsible
- @radix-ui/react-separator
- @tauri-apps/plugin-opener@^2
- @radix-ui/react-switch
- @radix-ui/react-tooltip
- @tauri-apps/plugin-dialog
- tailwind-merge
- TransactionsService
- date-fns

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
- `CategoryFormProps` --references--> `Category`  [EXTRACTED]
  src/categories/components/category-form.component.tsx → src/categories/entities/category.model.ts
- `createRecurrence()` --calls--> `Recurrence`  [EXTRACTED]
  src/recurrences/services/recurrence-processor.service.spec.ts → src/recurrences/entities/recurrence.model.ts
- `BalanceSeriesInput` --references--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.ts → src/transactions/entities/transaction.model.ts
- `transaction()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `ExampleEntity` --references--> `TransactionType`  [EXTRACTED]
  src/database/helpers/query-builder.helper.spec.ts → src/transactions/constants/transaction-type.constants.ts

## Import Cycles
- None detected.

## Communities (96 total, 27 thin omitted)

### Community 0 - "use-dashboard-data.hook.ts"
Cohesion: 0.15
Nodes (21): Categories(), PeriodFilterContext, PeriodFilterContextData, usePeriodFilterContext(), GreaterThanOrEqual(), EMPTY_CATEGORIES, EMPTY_PLANNINGS, EMPTY_TRANSACTIONS (+13 more)

### Community 1 - "sqlite.adapter.ts"
Cohesion: 0.12
Nodes (13): DatabaseAdapter, DeleteOptions, SaveOptions, SelectOptions, SumOptions, UpdateOptions, UpsertOptions, DatabaseServiceImpl (+5 more)

### Community 2 - "Planning"
Cohesion: 0.21
Nodes (5): PlanningCardProps, PlanningFormProps, Planning, PlanningRepository, PlanningsService

### Community 3 - "react"
Cohesion: 0.08
Nodes (41): react, @tanstack/react-query, categoryRepository, categoryService, DateFilter(), Select(), SelectContent(), SelectItem() (+33 more)

### Community 4 - "transaction-form.component.tsx"
Cohesion: 0.13
Nodes (25): @hookform/resolvers, zod, CategoryForm(), CategoryFormProps, formSchema, SchemaInput, SchemaOutput, CommandDialog() (+17 more)

### Community 5 - "with"
Cohesion: 0.06
Nodes (33): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, args, platform, jobs, publish-tauri (+25 more)

### Community 6 - "database-settings-service-impl.ts"
Cohesion: 0.18
Nodes (6): DatabaseGateErrorProps, DatabaseInfo, DatabaseMoveDestination, DatabaseSettingsService, databaseInfo, mocks

### Community 7 - "sidebar.component.tsx"
Cohesion: 0.10
Nodes (20): Input(), SidebarContext, SidebarContextProps, SidebarFooter(), SidebarGroupAction(), SidebarHeader(), SidebarInput(), SidebarInset() (+12 more)

### Community 8 - "cn"
Cohesion: 0.13
Nodes (18): CardFooter(), DropdownMenuCheckboxItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut(), DropdownMenuSubContent(), DropdownMenuSubTrigger() (+10 more)

### Community 9 - "category-expense-calculation.helper.ts"
Cohesion: 0.22
Nodes (10): buildSpentByCategoryMap(), CategoryExpenseCardProps, CategoryExpenseRowProps, addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource (+2 more)

### Community 10 - "pending-transactions-table.component.tsx"
Cohesion: 0.06
Nodes (85): class-variance-authority, framer-motion, lucide-react, @radix-ui/react-slot, recharts, CategoryCard, Badge(), badgeVariants (+77 more)

### Community 11 - "SelectOptionsWithoutTable"
Cohesion: 0.13
Nodes (9): CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate (+1 more)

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
Cohesion: 0.07
Nodes (28): dependencies, class-variance-authority@^0.7.1, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-select@^2.2.6 (+20 more)

### Community 18 - "dropdown-menu.component.tsx"
Cohesion: 0.19
Nodes (12): DropdownMenu(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuTrigger(), ModeToggle(), initialState, Theme, ThemeProvider() (+4 more)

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
Nodes (18): next-themes@^0.4.6, @radix-ui/react-dialog@^1.1.15, @radix-ui/react-label@^2.1.8, @radix-ui/react-popover@^1.1.15, @radix-ui/react-toggle-group@^1.1.11, tailwindcss@^4.1.17, uuid@^13.0.0, name (+10 more)

### Community 23 - "field.component.tsx"
Cohesion: 0.17
Nodes (20): @radix-ui/react-select, react-hook-form, ControlledColorSelect(), ControlledColorSelectProps, ControlledSelectProps, Field(), FieldDescription(), FieldError() (+12 more)

### Community 24 - "interface-auditor/SKILL.md"
Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"
Cohesion: 0.08
Nodes (26): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, prettier@^3.6.2, @tauri-apps/cli@^2, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3 (+18 more)

### Community 26 - "app-version-card.component.tsx"
Cohesion: 0.28
Nodes (10): sonner, @tauri-apps/api, Progress(), ProgressProps, UpdateNotification(), UpdaterContext, UpdaterContextData, useUpdater() (+2 more)

### Community 27 - "multi-select.component.tsx"
Cohesion: 0.16
Nodes (20): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+12 more)

### Community 28 - "migrationkind"
Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "TransactionType"
Cohesion: 0.14
Nodes (11): BalanceCardProps, pending, renderDashboard(), BalanceSummary, BalanceValues, calculateBalanceSummary(), emptyValues(), categories (+3 more)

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
Cohesion: 0.16
Nodes (15): AppLayout(), AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS (+7 more)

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
Nodes (4): RecurrenceCardProps, RecurrenceFormProps, Recurrence, RecurrenceRepository

### Community 43 - "Signs of slop"
Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "dayjs"
Cohesion: 0.22
Nodes (10): dayjs, TransactionRunner, getDueOccurrences(), getNextExecutionDate(), getOccurrenceDueDate(), RecurrenceSchedule, RecurrenceProcessor, createRecurrence() (+2 more)

### Community 45 - "Audit Workflow"
Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "transaction-repository.ts"
Cohesion: 0.24
Nodes (11): @tauri-apps/plugin-sql, CategoryRepository, DatabaseService, RepositoryDelete, RepositoryGetMany, RepositoryGetOne, RepositorySave, RepositoryUpdate (+3 more)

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
Cohesion: 0.13
Nodes (15): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+7 more)

### Community 52 - "database-gate.component.tsx"
Cohesion: 0.19
Nodes (10): Spinner(), DatabaseGate(), handleResetToDefault(), DatabaseGateProps, DatabaseGateStatus, customInfo, defaultInfo, mocks (+2 more)

### Community 65 - "Category"
Cohesion: 0.16
Nodes (13): CategoryCardProps, Category, filterCategories(), normalize(), categories, ColorButton(), ColorButtonProps, colorButtonVariants (+5 more)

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

### Community 70 - "recurrence-form.component.tsx"
Cohesion: 0.23
Nodes (11): ShowIf(), ShowIfProps, useUpdateTransaction(), formSchema, RecurrenceForm(), handleOnClose(), handleOnOpenChange(), handleOnsubmit() (+3 more)

### Community 71 - "lock-repository.ts"
Cohesion: 0.28
Nodes (4): RepositoryUpsert, UpsertOptionsWithoutTable, Lock, LockRepository

### Community 72 - "app-sidebar.component.tsx"
Cohesion: 0.30
Nodes (10): AppSidebar(), SidebarContent(), SidebarGroup(), SidebarGroupContent(), SidebarGroupLabel(), SidebarMenu(), SidebarMenuButton(), sidebarMenuButtonVariants (+2 more)

### Community 73 - "sheet.component.tsx"
Cohesion: 0.26
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+1 more)

### Community 74 - "recurrence-processor.component.tsx"
Cohesion: 0.21
Nodes (5): lockRepository, lockService, LockService, RECURRENCE_PROCESSOR_LOCK_KEY, recurrenceProcessor

### Community 76 - "App.tsx"
Cohesion: 0.33
Nodes (5): App(), queryClient, UpdateChecker(), UpdaterProvider(), RecurrenceProcessor()

### Community 79 - "vitest"
Cohesion: 0.12
Nodes (12): @testing-library/react, @testing-library/user-event, vitest, categories, mocks, renderCategories(), PeriodFilterProvider(), mocks (+4 more)

### Community 80 - "use-dashboard-data.hook.ts"
Cohesion: 0.42
Nodes (8): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount()

### Community 81 - "where-clause-builder.helper.ts"
Cohesion: 0.06
Nodes (20): info, mocks, SqliteAdapter, DataMapper, QueryBuilder, assertSqlIdentifier(), COMPARISON_OPERATORS, CompiledCondition (+12 more)

### Community 84 - "Tables"
Cohesion: 0.20
Nodes (10): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+2 more)

### Community 86 - "transaction-form.component.tsx"
Cohesion: 0.16
Nodes (16): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, Switch() (+8 more)

### Community 94 - "TransactionsService"
Cohesion: 0.13
Nodes (9): Between(), paid(), unpaid(), expense(), TransactionDeleteInstallmentsDialogProps, TransactionFormProps, Transaction, TransactionRepository (+1 more)

## Knowledge Gaps
- **38 isolated node(s):** `ALL`, `CREATE_DATE`, `DUE_DATE`, `PAYMENT_DATE`, `EXPENSE` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 497 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **27 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `use-dashboard-data.hook.ts`, `app-layout.component.tsx`, `transaction-form.component.tsx`, `recurrence-form.component.tsx`, `sidebar.component.tsx`, `cn`, `sheet.component.tsx`, `pending-transactions-table.component.tsx`, `recurrence-processor.component.tsx`, `App.tsx`, `dependencies`, `dropdown-menu.component.tsx`, `database-gate.component.tsx`, `package.json`, `field.component.tsx`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **What connects `ALL`, `CREATE_DATE`, `DUE_DATE` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `sqlite.adapter.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.12395929694727105 - nodes in this community are weakly interconnected._
- **Why does `dayjs` connect `dayjs` to `use-dashboard-data.hook.ts`, `react`, `transaction-form.component.tsx`, `recurrence-form.component.tsx`, `lock-repository.ts`, `pending-transactions-table.component.tsx`, `SelectOptionsWithoutTable`, `App.tsx`, `vitest`, `use-dashboard-data.hook.ts`, `dependencies`, `where-clause-builder.helper.ts`, `query-operators.helper.ts`, `package.json`, `transaction-form.component.tsx`, `TransactionType`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.07724505327245053 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `Category`, `react`, `transaction-form.component.tsx`, `app-layout.component.tsx`, `sidebar.component.tsx`, `app-sidebar.component.tsx`, `sheet.component.tsx`, `pending-transactions-table.component.tsx`, `dropdown-menu.component.tsx`, `database-gate.component.tsx`, `transaction-form.component.tsx`, `field.component.tsx`, `app-version-card.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `transaction-form.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.13213213213213212 - nodes in this community are weakly interconnected._