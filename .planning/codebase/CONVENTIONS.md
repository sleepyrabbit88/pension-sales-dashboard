# Coding Conventions

**Analysis Date:** 2026-07-20

## Naming Patterns

**Files:**
- React components: PascalCase — `Header.tsx`, `KpiCards.tsx`, `RevenueChart.tsx`
- Utilities/services: camelCase — `sheets.ts`, `data.ts`, `utils.ts`, `mock-data.ts`
- Type definitions: camelCase file names — `dashboard.ts` contains PascalCase interfaces
- Layout/config files: camelCase or hyphens — `next.config.ts`, `proxy.ts`, `auth.ts`

**Functions:**
- camelCase with descriptive action verbs — `fetchSheetData()`, `getDashboardData()`, `isGoogleSheetsConfigured()`, `parseKpiFromSheet()`, `getAllowedEmails()`
- Getter pattern for boolean checks — `isGoogleOAuthConfigured()`, `isGoogleSheetsConfigured()`
- Parser functions prefixed with `parse` — `parseKpiFromSheet()`, `parseMonthlyRevenueFromSheet()`, `parseCategoryFromSheet()`, `parseOrdersFromSheet()`

**Types/Interfaces:**
- PascalCase — `KpiData`, `MonthlyRevenue`, `CategoryDistribution`, `RecentOrder`, `DashboardData`, `HeaderProps`, `KpiCardsProps`, `RevenueChartProps`, `CategoryChartProps`, `RecentOrdersTableProps`
- Prop interfaces suffixed with `Props` — `HeaderProps`, `KpiCardsProps`
- Union types for specific values — `status: "완료" | "처리중" | "취소"`

**Variables:**
- camelCase throughout — `totalRevenue`, `orderCount`, `averageOrderValue`, `growthRate`, `errorMessage`, `isLoggedIn`, `mobileOpen`, `collapsed`
- State hooks use camelCase — `const { data: session } = useSession()`
- Constants in code: camelCase — `geistSans`, `geistMono`

**Comments/Code:**
- Variable names and function names: English
- Comments, docstrings, UI text, error messages: Korean
- Example from `lib/data.ts`: `// 데이터 페칭 통합 레이어` (comment in Korean) with English function names like `getDashboardData()`

## Code Style

**Formatting:**
- No `.prettierrc` configured; ESLint handles formatting
- 2-space indentation (standard Next.js/Node.js)
- Semicolons required (ESLint default)
- TypeScript strict mode enabled (`strict: true` in `tsconfig.json`)

**Linting:**
- ESLint v9 with Next.js configuration
- Uses `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`
- Config: `eslint.config.mjs` (ESLint flat config format)
- Ignores: `.next/**`, `out/**`, `build/**`, `next-env.d.ts`
- Run with: `npm run lint`

**ESLint Rules:**
- Next.js core web vitals enabled
- TypeScript strict type checking
- React best practices enforced

## Import Organization

**Order:**
1. External libraries (React, Next.js, third-party) — `import { google } from "googleapis"`
2. Internal types (`type` imports) — `import type { DashboardData, ... } from "@/types/dashboard"`
3. Internal utilities/components — `import { fetchSheetData } from "./sheets"`
4. Styles (inline or CSS files) — No separate CSS imports; Tailwind classes in JSX

**Example from `lib/data.ts`:**
```typescript
import type {
  DashboardData,
  KpiData,
  MonthlyRevenue,
  CategoryDistribution,
  RecentOrder,
} from "@/types/dashboard";
import { fetchSheetData, isGoogleSheetsConfigured } from "./sheets";
import { mockDashboardData } from "./mock-data";
```

**Path Aliases:**
- `@/*` maps to repository root — `@/lib`, `@/types`, `@/components`
- Configured in `tsconfig.json`: `"paths": { "@/*": ["./*"] }`
- Always use absolute paths with `@/`, never relative `../` imports

## Error Handling

**Patterns:**

1. **Try-Catch with Graceful Fallback**
   - Location: `lib/data.ts:97–100`
   - Catches errors from async data fetching, logs with `console.error()`, returns mock data
   ```typescript
   try {
     const [kpiRows, revenueRows, ...] = await Promise.all([...]);
     return { ... };
   } catch (error) {
     console.error("Google Sheets 데이터 가져오기 실패, mock 데이터로 대체:", error);
     return mockDashboardData;
   }
   ```

2. **Null Checks with Optional Chaining**
   - Uses `??` operator for fallback defaults — `Number(dataRows[index]?.[1] ?? 0)`
   - Example: `row[0] ?? ""` defaults to empty string when row is missing

3. **Error Code → Message Mapping**
   - Location: `app/(auth)/login/page.tsx:17–22`
   - NextAuth error codes mapped to Korean messages
   ```typescript
   const errorMessages: Record<string, string> = {
     AccessDenied: "접근이 거부되었습니다...",
     Configuration: "서버 설정에 문제가 있습니다...",
     // ...
   };
   ```
   - Error displayed in red banner with context-specific guidance

4. **Type Casting for Union Types**
   - Location: `lib/data.ts:53`
   - Cast when narrowing union types: `status: (row[4] as RecentOrder["status"]) ?? "처리중"`

5. **Logging Strategy**
   - Use `console.error()` for failures with context
   - Format: `"[Action description] [Details]: [error]"`
   - Example: `"Google Sheets 데이터 가져오기 실패, mock 데이터로 대체:"`
   - No stack traces exposed in production logic (caught and handled)

## Comments

**When to Comment:**
- Function/utility purpose: JSDoc style with `/** ... */`
- Complex logic blocks: Inline `//` comments explaining "why" not "what"
- Korean for clarity on domain-specific logic (e.g., data parsing, formatting rules)
- No comments for obvious code: `const totalRevenue = data.totalRevenue` doesn't need comment

**JSDoc/TSDoc Pattern:**
- Format: `/** description */` above function signature
- Includes `@param` and `@returns` tags with types
- Example from `lib/sheets.ts:24–32`:
  ```typescript
  /**
   * 스프레드시트에서 특정 범위의 데이터를 가져옵니다.
   *
   * @param range - 시트 범위 (예: "KPI!A1:B5", "매출!A1:B13")
   * @returns 2차원 문자열 배열 또는 null (환경변수 미설정 시)
   *
   * @example
   * const rows = await fetchSheetData("매출!A1:B13");
   * // rows = [["월", "매출"], ["1월", "8500000"], ...]
   */
  ```

**Inline Comments:**
- Explain non-obvious behavior, workarounds, or important rules
- Example from `app/layout.tsx:28`: `// suppressHydrationWarning: next-themes가 html에 class를 동적 추가하므로 필수`
- Example from `lib/sheets.ts:18`: `// .env 파일에서 \\n을 실제 줄바꿈 문자로 변환`

## Function Design

**Size:**
- Prefer small, single-responsibility functions
- Example: Parser functions like `parseKpiFromSheet()` handle only one sheet type
- Data fetching bundled with parsing (e.g., `getDashboardData()` orchestrates all data fetching)

**Parameters:**
- Use destructuring for objects — `({ title }: HeaderProps)`
- Single responsibility: functions receive what they need, no global context
- Type parameters for generics fully specified

**Return Values:**
- Explicit return types in function signatures
- Example: `async function fetchSheetData(range: string): Promise<string[][] | null>`
- Use union types for multiple outcomes — `string[][] | null` for success/null states
- Avoid returning undefined; use `null` for "no data" case

**Async Functions:**
- Always explicitly marked with `async` keyword
- Await all promises for clarity — no `Promise.all()` fire-and-forget
- Example from `lib/data.ts:68`: `export async function getDashboardData(): Promise<DashboardData>`

## Module Design

**Exports:**
- Named exports for utilities — `export function cn(...inputs: ClassValue[])`
- Default export for page components — `export default async function DashboardPage()`
- Type exports with `type` keyword — `export type { } from "@/types/dashboard"` (not used but pattern available)

**Barrel Files:**
- Used in `components/ui/` — Each shadcn component exported from its own file, not a barrel file
- No wildcard re-exports in this codebase (not a pattern used)

**File Organization:**
- One component per file (React components)
- One utility module per file (e.g., `sheets.ts` handles Google Sheets, `data.ts` handles data layer)
- Types centralized in `types/dashboard.ts` rather than co-located

**Circular Dependency Prevention:**
- Direction: UI components → lib utilities → types
- No reverse imports (lib never imports from components)
- Data flows one direction: sheets.ts → data.ts → components

## Styling Conventions

**Tailwind CSS v4:**
- Classes applied directly to JSX elements — `<div className="flex h-14 items-center..."`
- Responsive prefixes: `md:`, `lg:` — `hidden md:flex`
- Dark mode: Classes use `:dark` custom variant defined in `app/globals.css`

**CSS Variables (oklch color space):**
- Theme colors: `var(--color-primary)`, `var(--color-chart-1)` through `var(--color-chart-5)`
- Example from `components/layout/sidebar.tsx:58`: `"bg-sidebar transition-all duration-300"`
- Sidebar-specific: `var(--sidebar-*)` variables for section styling

**Utility Function:**
- `cn()` from `lib/utils.ts` for conditional class merging
- Uses `clsx` and `tailwind-merge` — `cn("base class", condition && "conditional")`
- Example: `cn("flex h-14 items-center...", collapsed ? "w-16" : "w-64")`

**Component Props Styling:**
- shadcn/ui components accept `className` prop for customization
- No inline style objects; CSS classes only

## React Component Patterns

**Server vs Client Components:**
- **Server Components** (default): Data pages, KPI cards, forms without interactivity — `app/(dashboard)/dashboard/page.tsx`
- **Client Components** (`"use client"`): Charts (Recharts requires DOM), interactive UI (useState), hooks (useSession, useTheme)
- Server components declared first in layout, client components wrapped inside providers

**Hooks Usage:**
- `useSession()` for auth state — `const { data: session } = useSession()`
- `useState()` for UI state (e.g., collapsed sidebar, mobile menu) — `const [collapsed, setCollapsed] = useState(false)`
- `useTheme()` for dark/light mode toggle (in `ThemeToggle` component)

**Props Pattern:**
- Define interface for props with `Props` suffix — `interface HeaderProps { title: string; }`
- Destructure props in function signature — `export function Header({ title }: HeaderProps)`
- Use `type` for prop interfaces — `type SomeProps = { ... }`

**Component Composition:**
- Small, focused components (KpiCards renders a grid of 4 cards with shared styling)
- Pass down data via props, no context API (simple data flow)
- Layout components wrap children with consistent structure

---

*Convention analysis: 2026-07-20*
