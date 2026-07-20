# Codebase Structure

**Analysis Date:** 2026-07-20

## Directory Layout

```
sheet-dashboard-test/
├── app/                              # Next.js 16 App Router
│   ├── page.tsx                      # Root page (redirects to /dashboard)
│   ├── layout.tsx                    # Root layout with providers and fonts
│   ├── globals.css                   # Global styles + CSS variables (@theme)
│   ├── (auth)/                       # Route group for authentication pages
│   │   ├── layout.tsx                # Centered layout for auth pages
│   │   └── login/
│   │       └── page.tsx              # Login page (Google OAuth + dev credentials)
│   ├── (dashboard)/                  # Route group for protected dashboard pages
│   │   ├── layout.tsx                # Dashboard layout (sidebar + header + main)
│   │   └── dashboard/
│   │       └── page.tsx              # Main dashboard with KPI, charts, table
│   └── api/
│       └── auth/
│           └── [...]nextauth]/
│               └── route.ts          # NextAuth.js API handler
├── components/                       # React components
│   ├── dashboard/                    # Dashboard-specific components
│   │   ├── kpi-cards.tsx             # 4-card KPI summary (Server Component)
│   │   ├── revenue-chart.tsx         # Line chart for monthly trends (Client)
│   │   ├── category-chart.tsx        # Pie chart for category distribution (Client)
│   │   └── recent-orders-table.tsx   # Orders table with status badges (Server)
│   ├── layout/                       # Layout components
│   │   ├── sidebar.tsx               # Navigation sidebar with collapse (Client)
│   │   ├── header.tsx                # Top bar with title, theme, user menu (Client)
│   │   └── theme-toggle.tsx          # Dark/light mode button (Client)
│   ├── providers/                    # Context providers
│   │   ├── theme-provider.tsx        # next-themes wrapper (Client)
│   │   └── session-provider.tsx      # NextAuth SessionProvider wrapper (Client)
│   └── ui/                           # shadcn/ui primitives
│       ├── card.tsx                  # Card component
│       ├── button.tsx                # Button component
│       ├── table.tsx                 # Table component
│       ├── avatar.tsx                # Avatar component
│       └── dropdown-menu.tsx         # Dropdown menu component
├── lib/                              # Utility functions and data handling
│   ├── data.ts                       # Data integration layer (Google Sheets or mock)
│   ├── sheets.ts                     # Google Sheets API wrapper
│   ├── mock-data.ts                  # Default mock data for development
│   └── utils.ts                      # Utility function (cn() for className merging)
├── types/                            # TypeScript type definitions
│   └── dashboard.ts                  # Dashboard data interfaces (KPI, Revenue, Category, Order)
├── public/                           # Static assets
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── auth.ts                           # NextAuth.js v5 configuration (root)
├── proxy.ts                          # Route protection middleware (root)
├── next.config.ts                    # Next.js configuration
├── tsconfig.json                     # TypeScript configuration with @ alias
├── package.json                      # Dependencies and scripts
├── package-lock.json                 # Locked dependency versions
├── components.json                   # shadcn/ui component registry
├── .env.example                      # Environment variables template
├── .env.local                        # Environment variables (git-ignored)
├── .gitignore                        # Git ignore rules
├── README.md                         # Project documentation
└── .planning/                        # GSD planning directory
    └── codebase/                     # Codebase analysis documents
```

## Directory Purposes

**`app/`:**
- Purpose: Next.js 16 App Router—defines all routes via directory structure
- Contains: Page components (`page.tsx`), layout wrappers (`layout.tsx`), API routes, route groups in parentheses
- Key files: `page.tsx` (root redirect), `(auth)/login/page.tsx` (login UI), `(dashboard)/dashboard/page.tsx` (main dashboard), `layout.tsx` (root layout with providers)

**`components/`:**
- Purpose: Reusable React components organized by feature and type
- Contains: UI primitives (card, button, table), layout components (sidebar, header), dashboard-specific components (charts, cards, table), context providers
- Key subdirectories:
  - `dashboard/` - Chart, card, and table components that display dashboard data
  - `layout/` - Sidebar, header, and theme toggle for all pages
  - `ui/` - shadcn/ui component primitives
  - `providers/` - Context providers for theme and session

**`lib/`:**
- Purpose: Shared utility functions and data-handling logic (no React components)
- Contains: Google Sheets API wrapper, data integration with fallback logic, mock data, utility functions
- Key files:
  - `data.ts` - Main export `getDashboardData()` that switches between Google Sheets and mock
  - `sheets.ts` - `fetchSheetData(range)` function for API calls
  - `mock-data.ts` - Static mock data object
  - `utils.ts` - `cn()` function for Tailwind className merging

**`types/`:**
- Purpose: Centralized TypeScript type definitions for type safety
- Contains: All domain types used throughout the app (KpiData, MonthlyRevenue, CategoryDistribution, RecentOrder, DashboardData)
- Key files: `dashboard.ts` - All dashboard-related interfaces

**`public/`:**
- Purpose: Static assets served directly by Next.js
- Contains: SVG icons and images
- Generated by: Next.js; not processed by build tools

**Root Config Files:**
- `auth.ts` - NextAuth.js v5 configuration with Google OAuth and Credentials provider setup
- `proxy.ts` - Route protection wrapper (replaces middleware.ts in Next.js 16)
- `next.config.ts` - Next.js configuration (remote image patterns for Google profile pictures)
- `tsconfig.json` - TypeScript compiler options with `@/*` path alias
- `package.json` - npm dependencies and dev scripts
- `components.json` - shadcn/ui registry (lists installed components)
- `.env.example` - Template for environment variables
- `.env.local` - Actual environment variables (git-ignored, not committed)

## Key File Locations

**Entry Points:**
- `app/page.tsx` - Root route `/` — redirects to `/dashboard`
- `app/(auth)/login/page.tsx` - Login page `/login` — renders Google OAuth or credentials form
- `app/(dashboard)/dashboard/page.tsx` - Dashboard page `/dashboard` — fetches data and renders layout
- `app/api/auth/[...nextauth]/route.ts` - NextAuth API routes `/api/auth/*`

**Authentication & Authorization:**
- `auth.ts` - NextAuth config, providers, callbacks, email whitelist
- `proxy.ts` - Route guard that checks `req.auth` and redirects unauthenticated users

**Data Handling:**
- `lib/data.ts` - `getDashboardData()` (main entry point, handles fallback logic)
- `lib/sheets.ts` - `fetchSheetData(range)` (Google Sheets API wrapper)
- `lib/mock-data.ts` - `mockDashboardData` (default data object)

**Core Components:**
- `components/dashboard/kpi-cards.tsx` - 4 KPI summary cards
- `components/dashboard/revenue-chart.tsx` - Monthly revenue line chart
- `components/dashboard/category-chart.tsx` - Category distribution pie chart
- `components/dashboard/recent-orders-table.tsx` - Orders table
- `components/layout/sidebar.tsx` - Navigation sidebar
- `components/layout/header.tsx` - Top bar with title, theme toggle, user menu

**Layout Wrappers:**
- `app/layout.tsx` - Root layout with SessionProvider, ThemeProvider, fonts, globals.css
- `app/(auth)/layout.tsx` - Centered layout for login page
- `app/(dashboard)/layout.tsx` - Sidebar + header + main content layout

**Type Definitions:**
- `types/dashboard.ts` - All data types: KpiData, MonthlyRevenue, CategoryDistribution, RecentOrder, DashboardData

**Configuration & Styling:**
- `app/globals.css` - Global styles and CSS variable theme definitions (@theme)
- `tsconfig.json` - TypeScript compiler options, `@/*` path alias
- `next.config.ts` - Next.js config (remote image domains)
- `components.json` - shadcn/ui installed components registry

## Naming Conventions

**Files:**
- **Page files**: `page.tsx` (Next.js convention, each route needs one)
- **Layout files**: `layout.tsx` (Next.js convention, scoped to directory)
- **Component files**: `PascalCase.tsx` (e.g., `Sidebar.tsx`, `KpiCards.tsx`)
- **Utility files**: `lowercase.ts` (e.g., `utils.ts`, `sheets.ts`, `data.ts`)
- **Type files**: `lowercase.ts` (e.g., `dashboard.ts` in `types/` folder)
- **Config files**: `lowercase.config.ts` or `.env*` (e.g., `next.config.ts`, `.env.local`)

**Directories:**
- **Feature groups**: lowercase, plural when multiple items (e.g., `components/dashboard/`, `components/layout/`, `components/ui/`)
- **Route groups**: parentheses notation `(name)` (e.g., `(auth)`, `(dashboard)`)
- **Nested routes**: lowercase (e.g., `login/`, `dashboard/`)

**Functions & Variables:**
- **React components**: `PascalCase` (e.g., `export function KpiCards()`, `export function Sidebar()`)
- **Regular functions**: `camelCase` (e.g., `getDashboardData()`, `fetchSheetData()`, `parseKpiFromSheet()`)
- **Constants**: `UPPER_SNAKE_CASE` for public constants (e.g., `CHART_COLORS` in `category-chart.tsx`), `lowercase` or `camelCase` for private config objects
- **Types/Interfaces**: `PascalCase` (e.g., `KpiData`, `MonthlyRevenue`, `DashboardData`)
- **Props interfaces**: `ComponentNameProps` (e.g., `KpiCardsProps`, `RevenueChartProps`)

**CSS & Styling:**
- **Tailwind classes**: Use `cn()` utility from `lib/utils.ts` to merge conditional classes (e.g., `className={cn("p-4", isActive && "bg-blue-500")}`)
- **CSS variables**: oklch format in `app/globals.css` (e.g., `--color-primary`, `--chart-1`, `--sidebar-border`)
- **Dark mode**: Automatic via next-themes; define light and dark values in `@dark` selector in CSS

**Type Definitions:**
- **Data interfaces**: Centralized in `types/dashboard.ts` (e.g., `KpiData`, `MonthlyRevenue`)
- **Props interfaces**: Defined in same file as component, named `ComponentNameProps` (e.g., `KpiCardsProps`)
- **Enums for status**: Literal union types (e.g., `RecentOrder["status"]` is `"완료" | "처리중" | "취소"`)

## Where to Add New Code

**New Feature (e.g., new dashboard section):**
- **Component**: `components/dashboard/[feature-name].tsx` (client or server as needed)
- **Types**: Add interface to `types/dashboard.ts` (e.g., `NewFeatureData`)
- **Data fetching**: Add parser to `lib/data.ts`, add sheet range to `Promise.all()` fetch list
- **Sheet definition**: Add mock data to `lib/mock-data.ts` for that feature
- **Integration**: Import component and render in `app/(dashboard)/dashboard/page.tsx`

**New Page/Route:**
- **Within dashboard**: Create `app/(dashboard)/[route-name]/page.tsx`
- **New route group**: Create `app/([group-name])/` folder, add `layout.tsx` and nested `page.tsx`
- **Protected route**: Place in `app/(dashboard)/` route group (proxy.ts protects `/dashboard` prefix)
- **Public route**: Place in root `app/` (not inside route groups)

**New Layout Component (e.g., footer, sidebar enhancement):**
- **Location**: `components/layout/[component-name].tsx`
- **Usage**: Import in relevant `layout.tsx` file
- **Client vs Server**: Mark `"use client"` if uses hooks; leave as server if static

**New Utility Function:**
- **Data/API related**: Add to `lib/data.ts`, `lib/sheets.ts`, or new `lib/[feature].ts`
- **UI/styling related**: Add to `lib/utils.ts` or create `lib/ui-utils.ts`
- **General purpose**: Add to `lib/utils.ts` or appropriate domain file

**New shadcn/ui Component:**
- **Installation**: `npx shadcn-ui@latest add [component-name]`
- **Location**: `components/ui/[component-name].tsx` (auto-generated)
- **Usage**: Import and use in application components

**Environment Variables:**
- **Add to `.env.example`**: Document the variable (no values)
- **Add to `.env.local`**: Set actual value (git-ignored)
- **Access in code**: Use `process.env.VAR_NAME` in server components/functions
- **Validation**: Add check in config files (`auth.ts:10-11`, `sheets.ts:6-11`)

**Tests:**
- **No test files exist in current codebase**
- **Recommended location**: `app/**/__tests__/[component].test.tsx` or `lib/__tests__/[function].test.ts`
- **Framework**: Jest (assumed based on Next.js defaults); install if needed

## Special Directories

**`app/(auth)/` Route Group:**
- Purpose: Groups authentication pages with shared centered layout
- Generated: No
- Committed: Yes (part of source)
- Behavior: Requests to `/login` use this group's layout (`app/(auth)/layout.tsx`)
- Redirect logic: `proxy.ts` sends authenticated users away from `/login` to `/dashboard`

**`app/(dashboard)/` Route Group:**
- Purpose: Groups protected dashboard pages with shared sidebar + header layout
- Generated: No
- Committed: Yes (part of source)
- Behavior: Requests to `/dashboard/*` use this group's layout (`app/(dashboard)/layout.tsx`)
- Protection: `proxy.ts` guards this prefix; unauthenticated users redirected to `/login`

**`app/api/auth/[...nextauth]/` Dynamic Route:**
- Purpose: Catch-all route for NextAuth.js API endpoints
- Generated: No
- Committed: Yes (part of source)
- Behavior: All requests to `/api/auth/*` (signin, signout, session, etc.) routed to NextAuth handlers
- Configuration: `auth.ts` defines providers and callbacks; `route.ts` exports `{ GET, POST }` from NextAuth

**`.next/` Directory:**
- Purpose: Build output and server-side rendering cache
- Generated: Yes (by `npm run build`)
- Committed: No (in `.gitignore`)
- Contents: Compiled JavaScript, static HTML, middleware build, type definitions

**`node_modules/` Directory:**
- Purpose: Installed npm packages
- Generated: Yes (by `npm install`)
- Committed: No (in `.gitignore`)
- Update: Run `npm install` when `package.json` changes

**`public/` Directory:**
- Purpose: Static assets served as-is (no processing)
- Generated: No (user-created files)
- Committed: Yes (SVGs included in repo)
- Served from: Root path (e.g., `/public/file.svg` → `http://localhost:3000/file.svg`)

**`.planning/` Directory:**
- Purpose: GSD project planning and codebase analysis documents
- Generated: Yes (by GSD tools)
- Committed: Yes (tracked in git)
- Subdirs: `codebase/` (architecture, structure, conventions, concerns docs)

---

*Structure analysis: 2026-07-20*
