# Graph Report - cash-fluence-app  (2026-12-26)

## Corpus Check
- 249 files · ~65,220 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 6, .icns 1, .ico 1)

## Summary
- 1428 nodes · 3922 edges · 92 communities (63 shown, 29 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 76 edges (avg confidence: 0.85)
- Token cost: 26,137 input · 1,179 output

## Graph Freshness
- Built from commit: `21106ce5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- categories.tsx
- query-builder.ts
- @testing-library/react
- react
- app-layout.tsx
- with
- sidebar.tsx
- TransactionType
- date-filter.tsx
- Planning
- pending-transactions-table.tsx
- TSelectOptionsWithoutTable
- ai-interface-reviewer/SKILL.md
- flow-checker/SKILL.md
- uxui-evaluator/SKILL.md
- tauri.conf.json
- vibe-coding-advisor/SKILL.md
- dependencies
- multi-select.tsx
- story.mjs
- compilerOptions
- components.json
- package.json
- app-layout.tsx
- interface-auditor/SKILL.md
- devDependencies
- class-variance-authority
- dropdown-menu.tsx
- migrationkind
- dialog.tsx
- compilerOptions
- vite.config.ts
- database.rs
- scripts
- default.json
- SidebarContextProps
- Unslop
- Tokens
- skills/README.md
- Right to left
- Evaluation Workflow
- Recurrence
- Signs of slop
- @radix-ui/react-slot
- Audit Workflow
- category-repository.ts
- Smell Taxonomy
- Evaluation Workflow
- Generation Workflow
- Audit Workflow
- sheet.tsx
- cash-fluence
- Tauri Logo
- Vite Logo
- SQLite Database
- React Logo
- App Icon
- SKILL.md
- Button
- Effects
- Visuals
- interface
- Korean, Japanese and Chinese
- app-layout.tsx
- Category
- @radix-ui/react-dropdown-menu
- Tables
- TransactionsService
- Category
- categories.spec.tsx
- calendar.tsx
- next-themes
- @radix-ui/react-separator
- cmdk
- @radix-ui/react-collapsible
- @radix-ui/react-popover
- @radix-ui/react-switch
- @radix-ui/react-toggle-group
- transaction-form.tsx
- cn
- recurrence-form.tsx
- @tauri-apps/plugin-dialog
- @tauri-apps/plugin-opener@^2
- @tauri-apps/plugin-process
- uuid

## God Nodes (most connected - your core abstractions)
1. `cn()` - 140 edges
2. `react` - 78 edges
3. `Button()` - 53 edges
4. `Transaction` - 47 edges
5. `TransactionType` - 32 edges
6. `TSelectOptionsWithoutTable` - 29 edges
7. `TransactionsService` - 28 edges
8. `Card()` - 28 edges
9. `CardHeader()` - 28 edges
10. `CardTitle()` - 28 edges

## Surprising Connections (you probably didn't know these)
- `IColorButtonProps` --references--> `TColor`  [EXTRACTED]
  src/components/ui/color-button.tsx → src/types/color.ts
- `DropdownMenuCheckboxItem()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuLabel()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuRadioItem()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts
- `DropdownMenuSeparator()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- 2-file cycle: `src/database/types/entity-value.ts -> src/database/types/where-operator.ts -> src/database/types/entity-value.ts`

## Communities (92 total, 29 thin omitted)

### Community 0 - "categories.tsx"
Cohesion: 0.26
Nodes (10): buildSpentByCategoryMap(), Categories(), PeriodFilterContext, PeriodFilterContextData, usePeriodFilterContext(), calculateExpenseRealizedByCategory(), calculateProjectedVsRealized(), useDashboardData() (+2 more)

### Community 1 - "query-builder.ts"
Cohesion: 0.05
Nodes (29): info, mocks, SqliteAdapter, SqlOperators, BETWEEN, GREATER_THAN, GREATER_THAN_OR_EQUAL, LESS_THAN (+21 more)

### Community 2 - "@testing-library/react"
Cohesion: 0.13
Nodes (11): @testing-library/user-event@^14.6.15, @testing-library/react, @testing-library/user-event, vitest, customInfo, defaultInfo, mocks, mocks (+3 more)

### Community 3 - "react"
Cohesion: 0.12
Nodes (25): react, @tanstack/react-query, categoryRepository, categoryService, UseQueryKeys, CATEGORIES, FIRST_YEAR_TRANSACTION, LAST_YEAR_TRANSACTION (+17 more)

### Community 4 - "app-layout.tsx"
Cohesion: 0.06
Nodes (26): sonner, @tauri-apps/api, App(), queryClient, Progress(), UpdateChecker(), UpdateNotification(), UpdaterContext (+18 more)

### Community 5 - "with"
Cohesion: 0.06
Nodes (33): GITHUB_TOKEN, TAURI_SIGNING_PRIVATE_KEY, TAURI_SIGNING_PRIVATE_KEY_PASSWORD, VITE_DB_HOST, args, platform, jobs, publish-tauri (+25 more)

### Community 6 - "sidebar.tsx"
Cohesion: 0.13
Nodes (24): AppSidebar(), SidebarContent(), SidebarContext, SidebarFooter(), SidebarGroup(), SidebarGroupAction(), SidebarGroupContent(), SidebarGroupLabel() (+16 more)

### Community 7 - "TransactionType"
Cohesion: 0.19
Nodes (7): ITransactionSummaryCardProps, calculateDailyBalance(), sumTransactionsByType(), IUseFetchTransactionsOptions, TransactionType, EXPENSE, INCOME

### Community 8 - "date-filter.tsx"
Cohesion: 0.14
Nodes (26): @radix-ui/react-select, react-hook-form, ControlledColorSelect(), IColorSelectProps, IControlledSelect, DateFilter(), Field(), FieldError() (+18 more)

### Community 9 - "Planning"
Cohesion: 0.13
Nodes (3): IPlanningCardProps, IPlanningFormProps, Planning

### Community 10 - "pending-transactions-table.tsx"
Cohesion: 0.06
Nodes (72): dayjs, framer-motion, recharts, CategoryCard, Badge(), badgeVariants, Card(), CardContent() (+64 more)

### Community 11 - "TSelectOptionsWithoutTable"
Cohesion: 0.20
Nodes (9): TSelectOptionsWithoutTable, IEntityServiceDelete, IEntityServiceGetAll, IEntityServiceGetMany, IEntityServiceGetOne, IEntityServiceSave, IEntityServiceUpdate, PlanningsService (+1 more)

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
Nodes (26): dependencies, clsx@^2.1.1, date-fns@^4.1.0, dayjs@^1.11.18, framer-motion@^12.23.26, @hookform/resolvers@^5.2.2, lucide-react@^0.552.0, @radix-ui/react-dialog@^1.1.15 (+18 more)

### Community 18 - "multi-select.tsx"
Cohesion: 0.17
Nodes (20): lucide-react, Command(), CommandEmpty(), CommandGroup(), CommandInput(), CommandItem(), CommandList(), CommandSeparator() (+12 more)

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
Nodes (18): @radix-ui/react-progress@^1.1.8, @radix-ui/react-tabs@^1.1.13, @radix-ui/react-toggle@^1.1.10, @radix-ui/react-tooltip@^1.2.8, react-day-picker@^9.11.1, tailwindcss@^4.1.17, @tauri-apps/plugin-updater@^2.9.0, name (+10 more)

### Community 23 - "app-layout.tsx"
Cohesion: 0.16
Nodes (13): AppLayout(), initialState, Theme, ThemeProvider(), ThemeProviderContext, ThemeProviderProps, ThemeProviderState, CardList() (+5 more)

### Community 24 - "interface-auditor/SKILL.md"
Cohesion: 0.25
Nodes (7): Completion Criteria, Edge Cases, Example 1: Form with Abandonment Signals, Example 2: Navigation Audit, Examples, Severity Guidelines, What This Skill Does

### Community 25 - "devDependencies"
Cohesion: 0.09
Nodes (23): devDependencies, jsdom@^31.3.0, prettier@^3.6.2, @tauri-apps/cli@^2, @testing-library/dom@^10.4.2, @testing-library/jest-dom@^8.0.0, @testing-library/react@^16.3.3, tw-animate-css@^1.4.0 (+15 more)

### Community 26 - "class-variance-authority"
Cohesion: 0.39
Nodes (6): class-variance-authority@^0.7.1, class-variance-authority, ToggleGroupContext, ToggleGroupItem(), Toggle(), toggleVariants

### Community 27 - "dropdown-menu.tsx"
Cohesion: 0.16
Nodes (13): useTheme(), DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator() (+5 more)

### Community 28 - "migrationkind"
Cohesion: 0.21
Nodes (4): execute_migration(), execute_migration(), execute_migration(), execute_migration()

### Community 29 - "dialog.tsx"
Cohesion: 0.13
Nodes (25): @hookform/resolvers, zod, CategoryForm(), formSchema, SchemaInput, SchemaOutput, CommandDialog(), Dialog() (+17 more)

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
Nodes (4): IRecurrenceCardProps, IRecurrenceFormProps, Recurrence, RecurrenceRepository

### Community 43 - "Signs of slop"
Cohesion: 0.17
Nodes (12): Components, Copy, Icons, Landing pages and heroes, Motion, Right to left, Signs of slop, Spacing (+4 more)

### Community 45 - "Audit Workflow"
Cohesion: 0.29
Nodes (7): Audit Workflow, Step 1: Extract Signals from Description, Step 2: Map Signals to Smell Categories, Step 3: Fetch Smell Data (if API key is set), Step 4: Match Symptoms, Step 5: Assign Severity, Step 6: Output JSON

### Community 46 - "category-repository.ts"
Cohesion: 0.31
Nodes (10): @tauri-apps/plugin-sql, IRepositoryDelete, IRepositoryGetMany, IRepositoryGetOne, IRepositorySave, IRepositoryUpdate, TDeleteOptionsWithoutTable, TSaveOptionsWithoutTable (+2 more)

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

### Community 51 - "sheet.tsx"
Cohesion: 0.26
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+1 more)

### Community 65 - "Button"
Cohesion: 0.11
Nodes (27): Button(), ColorButton(), colorButtonVariants, colorHover, IColorButtonProps, ToggleGroup(), Tooltip(), TooltipContent() (+19 more)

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

### Community 70 - "app-layout.tsx"
Cohesion: 0.23
Nodes (10): AppPage, CATEGORIES, DASHBOARD, PLANNINGS, RECURRENCES, SETTINGS, TRANSACTIONS, appPages (+2 more)

### Community 71 - "Category"
Cohesion: 0.31
Nodes (6): ICategoryCardProps, ICategoryFormProps, Category, filterCategories(), normalize(), categories

### Community 73 - "Tables"
Cohesion: 0.12
Nodes (15): Tables, CATEGORIES, LOCKS, PLANNINGS, RECURRENCE_CATEGORIES, RECURRENCES, TRANSACTION_CATEGORIES, TRANSACTIONS (+7 more)

### Community 74 - "TransactionsService"
Cohesion: 0.15
Nodes (7): Between(), RecurrenceProcessor, ITrnasactionDeleteInstallmentsDialogProps, ITransactionFormProps, TransactionRepository, Transaction, TransactionsService

### Community 76 - "categories.spec.tsx"
Cohesion: 0.33
Nodes (4): categories, mocks, renderCategories(), PeriodFilterProvider()

### Community 77 - "calendar.tsx"
Cohesion: 0.83
Nodes (3): buttonVariants, Calendar(), CalendarDayButton()

### Community 85 - "transaction-form.tsx"
Cohesion: 0.15
Nodes (17): Collapsible(), CollapsibleContent(), Label(), ILabelledSwitchProps, LabelledSwitch(), IMultiSelectCategories, MultiSelectCategories(), Switch() (+9 more)

### Community 86 - "cn"
Cohesion: 0.14
Nodes (21): CardAction(), CardFooter(), CommandShortcut(), FieldDescription(), FieldGroup(), FieldLegend(), FieldSeparator(), FieldSet() (+13 more)

### Community 87 - "recurrence-form.tsx"
Cohesion: 0.17
Nodes (13): ControlledSelect(), IShowIfProps, ShowIf(), CalculatedValues, useUpdateTransaction(), formSchema, RecurrenceForm(), handleOnClose() (+5 more)

## Knowledge Gaps
- **36 isolated node(s):** `cash-fluence`, `BETWEEN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL`, `LESS_THAN` (+31 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 472 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **29 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `categories.tsx`, `app-layout.tsx`, `sidebar.tsx`, `date-filter.tsx`, `Planning`, `pending-transactions-table.tsx`, `dependencies`, `multi-select.tsx`, `package.json`, `app-layout.tsx`, `class-variance-authority`, `dropdown-menu.tsx`, `dialog.tsx`, `sheet.tsx`, `Button`, `calendar.tsx`, `transaction-form.tsx`, `cn`, `recurrence-form.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `cash-fluence`, `BETWEEN`, `GREATER_THAN` to the rest of the system?**
  _36 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `query-builder.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.052805280528052806 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `cn` to `Button`, `app-layout.tsx`, `sidebar.tsx`, `date-filter.tsx`, `pending-transactions-table.tsx`, `calendar.tsx`, `multi-select.tsx`, `sheet.tsx`, `transaction-form.tsx`, `app-layout.tsx`, `class-variance-authority`, `dropdown-menu.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `@testing-library/react` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._
- **Why does `dayjs` connect `pending-transactions-table.tsx` to `categories.tsx`, `query-builder.ts`, `Button`, `react`, `app-layout.tsx`, `TransactionType`, `date-filter.tsx`, `Tables`, `TSelectOptionsWithoutTable`, `categories.spec.tsx`, `dependencies`, `transaction-form.tsx`, `package.json`, `recurrence-form.tsx`, `dialog.tsx`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.12326530612244897 - nodes in this community are weakly interconnected._