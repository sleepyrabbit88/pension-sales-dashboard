<!-- refreshed: 2026-07-20 -->
# Architecture

**Analysis Date:** 2026-07-20

## System Overview

```text
┌──────────────────────────────────────────────────────────────────┐
│                      Browser / Client                            │
├──────────────────────────────────────────────────────────────────┤
│  Next.js 16 Frontend (React 19, App Router)                      │
│  ┌────────────────┬──────────────────┬──────────────────────────┐
│  │  Auth Routes   │  Dashboard       │  Session & Theme         │
│  │  `/login`      │  `/dashboard`    │  Providers               │
│  │ `app/(auth)`   │ `app/(dashboard)`│ `components/providers/` │
│  └────────────────┴──────────────────┴──────────────────────────┘
│          │                  │                      │
│          ▼                  ▼                      ▼
│  ┌────────────────┬──────────────────┬──────────────────────────┐
│  │  proxy.ts      │  Dashboard Page  │  Client Components       │
│  │  (Auth Guard)  │  (Server Comp)   │  (Sidebar, Header,       │
│  │                │                  │   Charts, Tables)        │
│  └────────────────┴──────────────────┴──────────────────────────┘
│                      │
│                      ▼
│  ┌──────────────────────────────────────────────────────────────┐
│  │  Data Layer (`lib/data.ts`)                                  │
│  │  - Parallelizes 4 sheet fetches                              │
│  │  - Falls back per-sheet to mock data                         │
│  └──────────────────────────────────────────────────────────────┘
│                      │
├──────────────────────┼────────────────────────────────────────────┤
│                      │                                            │
│                      ▼                                            │
│  ┌──────────────────────────────────────────────────────────────┐
│  │                   Backend Services                           │
│  └──────────────────────────────────────────────────────────────┘
│          │                   │                    │
│          ▼                   ▼                    ▼
│  ┌────────────────┬──────────────────┬──────────────────────────┐
│  │  Google        │  NextAuth API    │  Google Sheets API       │
│  │  OAuth         │  `/api/auth/*`   │  Service Account Auth    │
│  │                │  (auth.ts)       │  (lib/sheets.ts)         │
│  └────────────────┴──────────────────┴──────────────────────────┘
│          │                                      │
└──────────────────────────────────────────────────┼─────────────────
                                                   ▼
                                        ┌──────────────────────────┐
                                        │   External Services      │
                                        ├──────────────────────────┤
                                        │ • Google OAuth           │
                                        │ • Google Sheets API v4   │
                                        └──────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Route Protection | Guards `/dashboard` routes; redirects unauthenticated users to `/login` | `proxy.ts` |
| Authentication | Configures NextAuth.js with Google OAuth or dev Credentials; implements email whitelist | `auth.ts` |
| Data Integration | Fetches from Google Sheets or returns mock data; parallel sheet fetching with per-sheet fallback | `lib/data.ts` |
| Sheets API Wrapper | JWT authentication and data fetching from Google Sheets | `lib/sheets.ts` |
| Mock Data | Default dashboard data for development/testing | `lib/mock-data.ts` |
| Dashboard Page | Server component that fetches data and renders layout | `app/(dashboard)/dashboard/page.tsx` |
| Login Page | Server component with Google OAuth or credentials UI | `app/(auth)/login/page.tsx` |
| KPI Cards | Display 4 summary metrics (revenue, order count, avg order value, growth) | `components/dashboard/kpi-cards.tsx` |
| Revenue Chart | Line chart for monthly revenue trends | `components/dashboard/revenue-chart.tsx` |
| Category Chart | Pie chart for product category distribution | `components/dashboard/category-chart.tsx` |
| Recent Orders Table | Table of latest 10 orders with status badges | `components/dashboard/recent-orders-table.tsx` |
| Sidebar | Navigation menu with collapse/expand on desktop, mobile overlay | `components/layout/sidebar.tsx` |
| Header | Top bar with page title, theme toggle, user menu | `components/layout/header.tsx` |
| Type Definitions | Centralized TypeScript interfaces for dashboard data | `types/dashboard.ts` |

## Pattern Overview

**Overall:** Next.js 16 full-stack application with Server/Client component split and layered data fetching

**Key Characteristics:**
- **Route-based authentication**: `proxy.ts` acts as route protection layer (Next.js 16 replaces middleware.ts)
- **Three-layer data model**: API wrapper → integration layer → mock fallback
- **Graceful degradation**: Individual sheet failures don't block entire dashboard
- **Server-first rendering**: Data fetching on server; interactive components hydrated on client
- **TypeScript-first**: All types centralized in `types/dashboard.ts`
- **Tailwind CSS v4**: All styling via CSS variables in `app/globals.css` (no tailwind.config.js)

## Layers

**Route Protection Layer:**
- Purpose: Guards protected routes and manages auth redirects
- Location: `proxy.ts` (root)
- Contains: Authentication checks, route matching, redirect logic
- Depends on: `auth.ts` (NextAuth config)
- Used by: All requests through Next.js server

**Authentication Layer:**
- Purpose: Configures NextAuth.js; handles Google OAuth, credentials provider, email whitelist
- Location: `auth.ts` (root)
- Contains: Provider setup, signIn/signOut handlers, session callbacks, email validation
- Depends on: `next-auth`, `next-auth/providers/google`, `next-auth/providers/credentials`
- Used by: `proxy.ts`, API routes (`app/api/auth/[...nextauth]/route.ts`), login page, header component

**UI Layer (Page & Layout):**
- Purpose: Server-rendered pages and layouts with specific routing contexts
- Location: `app/page.tsx`, `app/(auth)/login/page.tsx`, `app/(dashboard)/dashboard/page.tsx`, layout files
- Contains: Page-level routing, data fetching, layout templates (centered auth, sidebar dashboard)
- Depends on: `lib/data.ts`, authentication state, components
- Used by: Client browser requests

**Data Integration Layer:**
- Purpose: Unified interface for dashboard data; switches between Google Sheets and mock data
- Location: `lib/data.ts`
- Contains: Data parser functions, `getDashboardData()` export, per-sheet fallback logic
- Depends on: `lib/sheets.ts`, `lib/mock-data.ts`, `types/dashboard.ts`
- Used by: Dashboard page (`app/(dashboard)/dashboard/page.tsx`)

**API Wrapper Layer:**
- Purpose: Google Sheets API interaction; service account JWT authentication
- Location: `lib/sheets.ts`
- Contains: JWT client setup, `fetchSheetData(range)` function, config validation
- Depends on: `googleapis` package
- Used by: `lib/data.ts`

**Mock Data Layer:**
- Purpose: Fallback data structure for development and testing
- Location: `lib/mock-data.ts`
- Contains: Full `DashboardData` object with KPI, monthly revenue, category distribution, orders
- Depends on: `types/dashboard.ts`
- Used by: `lib/data.ts` (when sheets unavailable or on error)

**Component Layer:**
- Purpose: Render UI and handle client-side interactivity
- Location: `components/`
- Contains: Dashboard display components (cards, charts, tables), layout components (sidebar, header), UI primitives, providers
- Depends on: Types, React hooks, Recharts, shadcn/ui, lucide-react, next-auth/react
- Used by: Page components and other components

**Type Definitions:**
- Purpose: Centralized TypeScript interfaces for type safety
- Location: `types/dashboard.ts`
- Contains: `KpiData`, `MonthlyRevenue`, `CategoryDistribution`, `RecentOrder`, `DashboardData`
- Used by: All data-handling code, components, and pages

## Data Flow

### Primary Request Path (Dashboard Load)

1. **User navigates to `/dashboard`** → Browser request
2. **proxy.ts authentication check** (`proxy.ts:6-26`) → Validates `req.auth` from NextAuth session
3. **If unauthenticated:** Redirect to `/login`; **If authenticated:** Continue to page
4. **DashboardPage Server Component renders** (`app/(dashboard)/dashboard/page.tsx:9-12`) → Calls `getDashboardData()`
5. **getDashboardData() checks Google Sheets config** (`lib/data.ts:68-72`) → If unconfigured, returns mock data immediately
6. **If Google Sheets configured: Parallel fetch** (`lib/data.ts:76-81`) → Four `fetchSheetData()` calls in `Promise.all()`:
   - `fetchSheetData("KPI!A1:B5")` → KPI metrics
   - `fetchSheetData("매출!A1:B13")` → Monthly revenue
   - `fetchSheetData("카테고리!A1:C6")` → Category distribution
   - `fetchSheetData("주문!A1:F11")` → Recent orders
7. **Per-sheet parsing** (`lib/data.ts:84-96`) → If row fetch succeeds, parse; else use mock
8. **Return aggregated DashboardData** → Page receives structured object
9. **Page renders components with data** (`app/(dashboard)/dashboard/page.tsx:14-30`):
   - `<KpiCards data={data.kpi} />` → Server Component
   - `<RevenueChart data={data.monthlyRevenue} />` → Client Component (Recharts)
   - `<CategoryChart data={data.categoryDistribution} />` → Client Component (Recharts)
   - `<RecentOrdersTable data={data.recentOrders} />` → Server Component
10. **HTML sent to browser** → Client hydrates interactive components (Sidebar, Header, Charts)

### Authentication Flow

1. **User on `/login`** → `app/(auth)/login/page.tsx:26-129` renders
2. **Detects auth config** (`app/(auth)/login/page.tsx:12-14`) → If `AUTH_GOOGLE_ID` + `AUTH_GOOGLE_SECRET` set:
   - Show "Google로 로그인" button with OAuth form
   - Else: Show "개발 모드" email input for credentials provider
3. **On submit → form action** → `signIn("google", ...)` or `signIn("credentials", ...)`
4. **NextAuth processes request** → `/api/auth/signin` → `auth.ts` callbacks execute
5. **signIn callback** (`auth.ts:68-73`) → Validates email against `ALLOWED_EMAILS` list
   - If empty list: Allow all
   - Else: Only allow whitelisted emails
6. **session callback** (`auth.ts:75-80`) → Adds user.id from token to session object
7. **Success → JWT token created** → Session stored (JWT strategy)
8. **Redirect to `/dashboard`** (specified in `auth.ts:60`)
9. **proxy.ts receives request** → `req.auth` is now populated, passes through
10. **DashboardPage loads with authenticated user** → `useSession()` in Header shows user name/email

### Error Handling Path

1. **Google Sheets fetch fails** → `lib/sheets.ts:34-48` or `lib/data.ts:74-100`
2. **Catch block in getDashboardData()** (`lib/data.ts:97-100`) → Logs error, returns full mock data
3. **Per-sheet failure** → That sheet uses mock; others may succeed (graceful degradation)
4. **Auth error (AccessDenied)** → NextAuth redirects to `/login?error=AccessDenied`
5. **LoginPage maps error code** (`app/(auth)/login/page.tsx:17-22`) → Displays Korean message

**State Management:**
- **Session state**: Managed by NextAuth.js (JWT token stored in HTTP-only cookie)
- **Theme state**: Managed by next-themes (theme preference stored in localStorage, applied to `<html>` tag)
- **UI state**: Sidebar collapse (useState in `components/layout/sidebar.tsx`), mobile menu open/close
- **No global state management needed**: All data flows top-down from server component

## Key Abstractions

**getDashboardData():**
- Purpose: Unified entry point for dashboard data; handles environment switching
- Examples: `lib/data.ts:68-101`
- Pattern: Environment check → conditional data source → aggregation with fallback

**fetchSheetData():**
- Purpose: Single sheet fetch via Google Sheets API; encapsulates auth and range parsing
- Examples: `lib/sheets.ts:34-48`
- Pattern: Config validation → JWT auth → API call → error propagation

**Data Parsers (parseKpiFromSheet, parseMonthlyRevenueFromSheet, etc.):**
- Purpose: Transform raw API response (2D array) to typed structures
- Examples: `lib/data.ts:16-56`
- Pattern: Array slice (skip header) → row mapping → type casting

**Component Props as Contracts:**
- Purpose: Type-safe data passing with TypeScript interfaces
- Examples: `KpiCardsProps`, `RevenueChartProps`, etc.
- Pattern: Interface per component, typed children/props, no prop drilling

**shadcn/ui Primitives:**
- Purpose: Reusable button, card, table, dropdown, avatar components
- Examples: `components/ui/card.tsx`, `components/ui/button.tsx`, etc.
- Pattern: Headless component wrapping with Tailwind styling

## Entry Points

**Browser Entry: `/`**
- Location: `app/page.tsx`
- Triggers: User visits `http://localhost:3000/`
- Responsibilities: Redirects to `/dashboard` (via `next/navigation.redirect()`)

**Login Entry: `/login`**
- Location: `app/(auth)/login/page.tsx`
- Triggers: Unauthenticated user accesses protected route or visits directly
- Responsibilities: Renders login UI (Google OAuth or credentials), handles form submission, displays error messages

**Dashboard Entry: `/dashboard`**
- Location: `app/(dashboard)/dashboard/page.tsx`
- Triggers: Authenticated user navigates to protected route
- Responsibilities: Fetches data via `getDashboardData()`, renders dashboard layout with four sections

**API Auth: `/api/auth/*`**
- Location: `app/api/auth/[...nextauth]/route.ts`
- Triggers: NextAuth session requests, signin/signout actions
- Responsibilities: Routes all auth requests to NextAuth handlers from `auth.ts`

## Architectural Constraints

- **Threading:** Single-threaded event loop (Node.js). Google Sheets fetches use `Promise.all()` for parallelization (4 sheets fetched concurrently, not sequentially).
- **Global state:** `auth.ts` exports singletons: `handlers`, `signIn`, `signOut`, `auth` (NextAuth config). Session state per request (not shared across users).
- **Circular imports:** None detected. Dependency flow is acyclic: page → lib → types; components consume types and context.
- **Server vs Client boundary:** `"use client"` marks client components. Server components by default. Cannot use hooks in server components; cannot call server actions directly in server components without form submission.
- **CSS variables:** Tailwind v4 uses `app/globals.css` `@theme` for color definitions (no `tailwind.config.js`). CSS variables applied via `classList` on `<html>` tag by next-themes.
- **NextAuth v5 beta:** Uses `AUTH_` prefixed env vars; JWT strategy required for Credentials provider; `handlers` export for API routes.
- **Next.js 16 proxy.ts:** Replaces middleware.ts for route protection; must export default auth() wrapper function.
- **Recharts on client:** Charts require DOM manipulation; marked `"use client"`; CSS variables not supported in SVG context (use HSL values directly).

## Anti-Patterns

### Console.error in Production

**What happens:** `lib/data.ts:98` logs sheet fetch errors to console
**Why it's wrong:** Errors in user-visible console; doesn't propagate to monitoring/logging service
**Do this instead:** Implement structured logging (e.g., Winston, Pino) that sends to observability platform; reserve console.error for development only

### Magic Color Values in Charts

**What happens:** `components/dashboard/category-chart.tsx:17-23` hardcodes HSL color values instead of using CSS variables
**Why it's wrong:** Color updates require code changes; inconsistent with light/dark mode theme updates; not DRY
**Do this instead:** Extract colors to `lib/chart-colors.ts` constant; consider storing in CSS variables and reading with `getComputedStyle()`

### Per-Sheet Fallback Without Status Feedback

**What happens:** `lib/data.ts:83-96` silently uses mock data for failed sheets; user doesn't know if data is live or mock
**Why it's wrong:** User may make decisions based on incomplete/stale data; no transparency
**Do this instead:** Return metadata flag with DashboardData (e.g., `dataSource: "live" | "mock"`, `failedSheets: string[]`); display "Using demo data" banner

### Type Definition Sprawl

**What happens:** `types/dashboard.ts` is single file for all domain types
**Why it's wrong:** As feature set grows, file becomes large; unclear which types are related; import overhead
**Do this instead:** Organize by domain (e.g., `types/kpi.ts`, `types/orders.ts`); or use namespace (`DashboardTypes.KpiData`)

## Error Handling

**Strategy:** Try-catch with fallback to mock data at boundary; console logging for debugging

**Patterns:**
- **Google Sheets fetch failure** (`lib/data.ts:97-100`): Log error, return full mock data as failsafe
- **Per-sheet failure** (`lib/data.ts:84-96`): Ternary for each sheet; success case parses, failure case uses mock
- **Authentication failure** (`auth.ts:68-73`): Return false from signIn callback; NextAuth redirects to error page
- **Route protection failure** (`proxy.ts:16-18`): Redirect to `/login` if not authenticated
- **API configuration check** (`lib/sheets.ts:6-11`, `auth.ts:10-11`): Boolean validators return false/null if env vars missing

## Cross-Cutting Concerns

**Logging:** 
- Console.error for failures (`lib/data.ts:98`)
- No structured logging infrastructure
- No error tracking service configured

**Validation:**
- Email whitelist in signIn callback (`auth.ts:68-73`)
- No input validation on sheet data (assumes API returns well-formed rows)
- No schema validation (e.g., Zod)

**Authentication:**
- NextAuth.js v5 handles session management (JWT strategy)
- Google OAuth via provider config
- Credentials provider for dev mode
- Email whitelist via `ALLOWED_EMAILS` env var

**Styling & Theming:**
- next-themes for dark/light mode toggle (`components/providers/theme-provider.tsx`)
- Tailwind CSS v4 with CSS variables in `app/globals.css`
- `suppressHydrationWarning` on `<html>` required (next-themes adds class dynamically)

---

*Architecture analysis: 2026-07-20*
