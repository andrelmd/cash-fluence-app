# Graph Report - cash-fluence-app  (2026-12-27)

## Corpus Check
- 275 files · ~73,286 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 5, .toml 1, .icns 1)

## Summary
- 1544 nodes · 4288 edges · 101 communities (76 shown, 25 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness
- Built from commit: `611a67c0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- use-dashboard-data.hook.ts
- DatabaseAdapter
- Planning
- react
- transaction-form.component.tsx
- steps
- app-version-card.component.tsx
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
- recurrence-form.component.tsx
- lock-repository.ts
- QueryBuilder
- sheet.component.tsx
- SqliteAdapter
- WhereClauseBuilder
- Category
- cn.util.ts
- field.component.tsx
- @testing-library/react
- use-dashboard-data.hook.ts
- where-clause-builder.helper.ts
- @tauri-apps/plugin-updater
- tables.constants.ts
- with
- transaction-form.component.tsx
- Cash Fluence
- @radix-ui/react-separator
- setup.ts
- @radix-ui/react-switch
- include
- 🛠️ Desenvolvimento (Como Compilar da Fonte)
- env
- TransactionsService
- date-fns
- sqlite.adapter.spec.ts
- SidebarContextProps
- @radix-ui/react-dialog
- @radix-ui/react-label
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
- `BalanceSeriesInput` --references--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.ts → src/transactions/entities/transaction.model.ts
- `transaction()` --calls--> `Transaction`  [EXTRACTED]
  src/helpers/daily-series-calculation.helper.spec.ts → src/transactions/entities/transaction.model.ts
- `UseFetchRecurrencesOptions` --references--> `TransactionType`  [EXTRACTED]
  src/hooks/use-fetch-recurrences.hook.ts → src/transactions/constants/transaction-type.constants.ts
- `FieldDescription()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/field.component.tsx → src/utils/cn.util.ts

## Import Cycles
- None detected.

## Communities (101 total, 25 thin omitted)

### Community 0 - "use-dashboard-data.hook.ts"
Cohesion: 0.17
Nodes (17): usePeriodFilterContext(), GreaterThanOrEqual(), LessThanOrEqual(), EMPTY_CATEGORIES, EMPTY_PLANNINGS, EMPTY_TRANSACTIONS, useDashboardData(), useFetchOpeningBalance() (+9 more)

### Community 2 - "Planning"
Cohesion: 0.21
Nodes (4): PlanningCardProps, PlanningFormProps, Planning, PlanningRepository

### Community 3 - "react"
Cohesion: 0.17
Nodes (15): react, @tanstack/react-query, categoryService, UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION, PLANNINGS (+7 more)

### Community 4 - "transaction-form.component.tsx"
Cohesion: 0.15
Nodes (14): CategoryForm(), formSchema, SchemaInput, SchemaOutput, ControlledSelect(), DialogClose(), useUpdateCategory(), useUpdatePlanning() (+6 more)

### Community 5 - "steps"
Cohesion: 0.22
Nodes (9): publish-tauri, contents, permissions, runs-on, steps, if, name, run (+1 more)

### Community 6 - "app-version-card.component.tsx"
Cohesion: 0.06
Nodes (34): sonner, @tauri-apps/api, App(), queryClient, Progress(), ProgressProps, Spinner(), UpdateChecker() (+26 more)

### Community 7 - "sidebar.component.tsx"
Cohesion: 0.11
Nodes (30): AppSidebar(), mocks, SidebarContent(), SidebarContext, SidebarFooter(), SidebarGroup(), SidebarGroupAction(), SidebarGroupContent() (+22 more)

### Community 8 - "cn"
Cohesion: 0.12
Nodes (23): CardFooter(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator() (+15 more)

### Community 9 - "category-expense-calculation.helper.ts"
Cohesion: 0.43
Nodes (6): addToActivity(), buildSummary(), calculateCategoryExpenses(), CategoryActivity, CategoryBudgetSource, createActivity()

### Community 10 - "pending-transactions-table.component.tsx"
Cohesion: 0.07
Nodes (73): class-variance-authority, framer-motion, lucide-react, recharts, CategoryCard, Badge(), badgeVariants, Card() (+65 more)

### Community 11 - "SelectOptionsWithoutTable"
Cohesion: 0.14
Nodes (10): CategoryService, SelectOptionsWithoutTable, EntityServiceDelete, EntityServiceGetAll, EntityServiceGetMany, EntityServiceGetOne, EntityServiceSave, EntityServiceUpdate (+2 more)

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
Cohesion: 0.06
Nodes (32): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-collapsible@^1.1.12 (+24 more)

### Community 18 - "theme.context.tsx"
Cohesion: 0.29
Nodes (5): initialState, Theme, ThemeProviderContext, ThemeProviderProps, ThemeProviderState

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
Cohesion: 0.08
Nodes (24): cmdk@^1.1.1, next-themes@^0.4.6, @radix-ui/react-dropdown-menu@^2.1.16, @radix-ui/react-progress@^1.1.8, @radix-ui/react-slot@^1.2.4, @radix-ui/react-tabs@^1.1.13, @radix-ui/react-toggle-group@^1.1.11, @radix-ui/react-tooltip@^1.2.8 (+16 more)

### Community 23 - "controlled-color-select.component.tsx"
Cohesion: 0.35
Nodes (8): react-hook-form, ControlledColorSelect(), ControlledColorSelectProps, Field(), FieldError(), FieldLabel(), TextField(), TextFieldProps

### Community 24 - "interface-auditor/SKILL.md"
Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"
Cohesion: 0.09
Nodes (22): devDependencies, baseline-browser-mapping@^2.11.46, jsdom@^31.3.0, prettier@^3.6.2, @tauri-apps/cli@^2, @testing-library/dom@^10.4.2, tw-animate-css@^1.4.0, @types/node@^24.10.0 (+14 more)

### Community 26 - "app-layout.component.tsx"
Cohesion: 0.15
Nodes (17): buildSpentByCategoryMap(), Categories(), renderCategories(), AppLayout(), CardList(), CardListProps, Toaster(), PeriodFilterContext (+9 more)

### Community 27 - "multi-select.component.tsx"
Cohesion: 0.16
Nodes (20): Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator(), CommandShortcut() (+12 more)

### Community 28 - "migrationkind"
Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "TransactionType"
Cohesion: 0.14
Nodes (14): dayjs, vitest, categories, mocks, pending, ExampleEntity, LockEntity, BalanceSummary (+6 more)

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
Cohesion: 0.21
Nodes (4): RecurrenceCardProps, RecurrenceFormProps, Recurrence, RecurrenceRepository

### Community 43 - "Signs of slop"
Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 44 - "Tables"
Cohesion: 0.25
Nodes (16): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+8 more)

### Community 45 - "Audit Workflow"
Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "transaction-repository.ts"
Cohesion: 0.22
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

### Community 51 - "date-filter.component.tsx"
Cohesion: 0.19
Nodes (19): @radix-ui/react-select@^2.2.6, @radix-ui/react-select, ControlledSelectProps, DateFilter(), Select(), SelectContent(), SelectItem(), SelectLabel() (+11 more)

### Community 52 - "database-card.component.tsx"
Cohesion: 0.21
Nodes (17): CommandDialog(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogPortal() (+9 more)

### Community 65 - "Category"
Cohesion: 0.23
Nodes (8): Button(), ColorButton(), ColorButtonProps, colorButtonVariants, colorHover, ColorCircleProps, colors, Color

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
Cohesion: 0.18
Nodes (14): @hookform/resolvers, zod, ShowIf(), ShowIfProps, useUpdateRecurrence(), useUpdateTransaction(), formSchema, RecurrenceForm() (+6 more)

### Community 71 - "lock-repository.ts"
Cohesion: 0.19
Nodes (7): RepositoryUpsert, LessThan(), UpsertOptionsWithoutTable, Lock, LockRepository, LockService, mocks

### Community 72 - "QueryBuilder"
Cohesion: 0.29
Nodes (3): QueryBuilder, assertSqlIdentifier(), BuiltQuery

### Community 73 - "sheet.component.tsx"
Cohesion: 0.26
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+1 more)

### Community 76 - "Category"
Cohesion: 0.24
Nodes (7): CategoryCardProps, CategoryFormProps, Category, filterCategories(), normalize(), categories, PendingTransactionsTableProps

### Community 77 - "cn.util.ts"
Cohesion: 0.29
Nodes (7): buttonVariants, Calendar(), CalendarDayButton(), Toggle(), toggleVariants, ToggleGroupContext, ToggleGroupItem()

### Community 78 - "field.component.tsx"
Cohesion: 0.22
Nodes (9): FieldDescription(), FieldGroup(), FieldLegend(), FieldSeparator(), FieldSet(), FieldTitle(), fieldVariants, Separator() (+1 more)

### Community 79 - "@testing-library/react"
Cohesion: 0.16
Nodes (10): @testing-library/react@^16.3.3, @testing-library/user-event@^14.6.15, @testing-library/react, @testing-library/user-event, customInfo, defaultInfo, mocks, mocks (+2 more)

### Community 80 - "use-dashboard-data.hook.ts"
Cohesion: 0.42
Nodes (8): accumulateBuckets(), BalanceSeriesInput, calculateBalanceSeries(), calculateResultSeries(), createEmptyBuckets(), getDayIndexInMonth(), transaction(), getTransactionNetAmount()

### Community 81 - "where-clause-builder.helper.ts"
Cohesion: 0.09
Nodes (24): SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, IS_NULL, LESS_THAN, LESS_THAN_OR_EQUAL, LIKE (+16 more)

### Community 84 - "tables.constants.ts"
Cohesion: 0.21
Nodes (8): categoryRepository, databaseService, sqliteAdapter, lockRepository, lockService, planningRepository, recurrenceRepository, transactionRepository

### Community 85 - "with"
Cohesion: 0.25
Nodes (8): with, args, node-version, prerelease, releaseBody, releaseDraft, releaseName, tagName

### Community 86 - "transaction-form.component.tsx"
Cohesion: 0.16
Nodes (16): Collapsible(), CollapsibleContent(), Label(), LabelledSwitch(), LabelledSwitchProps, MultiSelectCategories(), MultiSelectCategoriesProps, Switch() (+8 more)

### Community 87 - "Cash Fluence"
Cohesion: 0.25
Nodes (8): Cash Fluence, 🤝 Contribuição, 🔒 Dados e Privacidade, 🤖 Declaração de uso de IA, 📥 Download, ✨ Funcionalidades, 📜 Licença, 🧱 Tecnologias

### Community 89 - "setup.ts"
Cohesion: 0.29
Nodes (3): @testing-library/jest-dom@^8.0.0, @testing-library/jest-dom, ResizeObserverMock

### Community 91 - "include"
Cohesion: 0.33
Nodes (6): args, platform, include, strategy, fail-fast, matrix

### Community 92 - "🛠️ Desenvolvimento (Como Compilar da Fonte)"
Cohesion: 0.33
Nodes (6): Como rodar, 🛠️ Desenvolvimento (Como Compilar da Fonte), Estrutura do projeto, Pré-requisitos, Scripts disponíveis, Testes

### Community 93 - "env"
Cohesion: 0.40
Nodes (5): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, env

### Community 94 - "TransactionsService"
Cohesion: 0.08
Nodes (20): TransactionRunner, Between(), SumOptionsWithoutTable, paid(), unpaid(), expense(), getDueOccurrences(), getNextExecutionDate() (+12 more)

## Knowledge Gaps
- **38 isolated node(s):** `ALL`, `CREATE_DATE`, `DUE_DATE`, `PAYMENT_DATE`, `EXPENSE` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 508 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `use-dashboard-data.hook.ts`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `sidebar.component.tsx`, `cn`, `pending-transactions-table.component.tsx`, `dependencies`, `theme.context.tsx`, `package.json`, `controlled-color-select.component.tsx`, `app-layout.component.tsx`, `multi-select.component.tsx`, `date-filter.component.tsx`, `database-card.component.tsx`, `Category`, `recurrence-form.component.tsx`, `sheet.component.tsx`, `cn.util.ts`, `field.component.tsx`, `transaction-form.component.tsx`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._
- **What connects `ALL`, `CREATE_DATE`, `DUE_DATE` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `DatabaseAdapter` be split into smaller, more focused modules?**
  _Cohesion score 0.12987012987012986 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `Category`, `app-version-card.component.tsx`, `sidebar.component.tsx`, `sheet.component.tsx`, `pending-transactions-table.component.tsx`, `cn.util.ts`, `field.component.tsx`, `date-filter.component.tsx`, `database-card.component.tsx`, `transaction-form.component.tsx`, `controlled-color-select.component.tsx`, `app-layout.component.tsx`, `multi-select.component.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `app-version-card.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.055087719298245616 - nodes in this community are weakly interconnected._
- **Why does `dayjs` connect `TransactionType` to `use-dashboard-data.hook.ts`, `react`, `transaction-form.component.tsx`, `app-version-card.component.tsx`, `lock-repository.ts`, `recurrence-form.component.tsx`, `pending-transactions-table.component.tsx`, `WhereClauseBuilder`, `SelectOptionsWithoutTable`, `use-dashboard-data.hook.ts`, `dependencies`, `where-clause-builder.helper.ts`, `date-filter.component.tsx`, `package.json`, `transaction-form.component.tsx`, `app-layout.component.tsx`, `TransactionsService`?**
  _High betweenness centrality (0.060) - this node is a cross-community bridge._
- **Should `sidebar.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1111111111111111 - nodes in this community are weakly interconnected._