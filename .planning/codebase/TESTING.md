# Testing Patterns

**Analysis Date:** 2026-07-20

## Current State

**Status:** No testing framework configured
- No Jest, Vitest, Cypress, or Playwright in dependencies
- No test files found (`.test.ts`, `.spec.ts`)
- ESLint handles static analysis only

**Impact:** 
- Data fetching logic (`lib/sheets.ts`, `lib/data.ts`) untested
- Authentication flows (`auth.ts`) untested
- Component rendering untested
- No regression protection for critical paths (data parsing, error handling)

## Recommended Test Framework Setup

**Recommended Stack:**
- **Unit/Integration:** Vitest (faster, ESM-native, better for Next.js)
- **E2E:** Playwright (supports authentication, API mocking, real browser)
- **Component:** React Testing Library (or Vitest + @testing-library/react)

**Why Vitest:**
- Instant HMR and fast execution
- Native ESM support (aligns with Next.js 16)
- Jest-compatible API (easy migration if needed)
- Built-in coverage reporting

## Test File Organization

**Recommended Location:**
- Co-located tests: `lib/sheets.test.ts`, `lib/data.test.ts`, `auth.test.ts`
- Component tests: `components/dashboard/kpi-cards.test.tsx`
- E2E tests: `e2e/login.spec.ts`, `e2e/dashboard.spec.ts`

**Naming Convention:**
- Unit/integration: `[module].test.ts` or `[module].spec.ts`
- Component: `[Component].test.tsx`
- E2E: `[feature].spec.ts`

## Test Structure (Recommended Pattern)

**Unit Test Example for `lib/sheets.ts`:**
```typescript
import { describe, it, expect, beforeEach, vi } from "vitest";
import { isGoogleSheetsConfigured, fetchSheetData } from "@/lib/sheets";

describe("Google Sheets Utilities", () => {
  beforeEach(() => {
    // Reset environment variables before each test
    vi.unstubAllEnvs();
  });

  describe("isGoogleSheetsConfigured()", () => {
    it("returns true when all env vars are set", () => {
      vi.stubEnv("GOOGLE_SHEETS_ID", "test-id");
      vi.stubEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL", "test@example.com");
      vi.stubEnv("GOOGLE_PRIVATE_KEY", "test-key");

      expect(isGoogleSheetsConfigured()).toBe(true);
    });

    it("returns false when env vars are missing", () => {
      expect(isGoogleSheetsConfigured()).toBe(false);
    });
  });

  describe("fetchSheetData()", () => {
    it("returns null when Google Sheets not configured", async () => {
      const result = await fetchSheetData("KPI!A1:B5");
      expect(result).toBeNull();
    });

    it("parses sheet data correctly when configured", async () => {
      // Mock googleapis client
      // Assert correct API call with range parameter
    });

    it("handles API errors gracefully", async () => {
      // Mock API error
      // Assert null return on failure
    });
  });
});
```

**Data Layer Test Example for `lib/data.ts`:**
```typescript
import { describe, it, expect, vi } from "vitest";
import { getDashboardData } from "@/lib/data";
import { mockDashboardData } from "@/lib/mock-data";

describe("Dashboard Data Layer", () => {
  it("returns mock data when Google Sheets not configured", async () => {
    const result = await getDashboardData();
    expect(result).toEqual(mockDashboardData);
  });

  it("merges real and mock data when some sheets fail", async () => {
    // Mock: KPI sheet succeeds, revenue sheet fails
    // Assert: kpi is real, monthlyRevenue is mock
  });

  it("parses KPI sheet correctly", () => {
    const rows = [
      ["지표", "값"],
      ["총 매출", "124500000"],
      ["주문 수", "1847"],
    ];
    // Assert correct parsing of KPI values
  });

  it("parses category sheet with color codes", () => {
    const rows = [
      ["카테고리", "비율", "색상"],
      ["전자제품", "35", "var(--chart-1)"],
    ];
    // Assert CategoryDistribution structure
  });

  it("handles missing sheet data with fallbacks", () => {
    const rows = [["header"]]; // Missing data rows
    // Assert defaults are applied
  });
});
```

**Component Test Example for `components/dashboard/kpi-cards.tsx`:**
```typescript
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import type { KpiData } from "@/types/dashboard";

describe("KpiCards Component", () => {
  const mockKpiData: KpiData = {
    totalRevenue: 124500000,
    orderCount: 1847,
    averageOrderValue: 67400,
    growthRate: 12.5,
  };

  it("renders 4 KPI cards", () => {
    render(<KpiCards data={mockKpiData} />);
    const cards = screen.getAllByRole("heading", { level: 3 });
    expect(cards).toHaveLength(4);
  });

  it("formats revenue in 만원 units", () => {
    render(<KpiCards data={mockKpiData} />);
    // Assert "₩12,450만" is rendered
    expect(screen.getByText(/₩12,450만/)).toBeInTheDocument();
  });

  it("displays growth rate with + sign for positive", () => {
    render(<KpiCards data={mockKpiData} />);
    expect(screen.getByText("+12.5%")).toBeInTheDocument();
  });

  it("displays negative growth rate correctly", () => {
    const negativeGrowth = { ...mockKpiData, growthRate: -5 };
    render(<KpiCards data={negativeGrowth} />);
    expect(screen.getByText("-5%")).toBeInTheDocument();
  });
});
```

## Mocking Strategy

**What to Mock:**
- External APIs (Google Sheets API) — Use `vi.mock("googleapis")` or MSW (Mock Service Worker)
- Environment variables — Use `vi.stubEnv()` (Vitest) or similar
- Date/Time — Use `vi.useFakeTimers()` if testing time-dependent logic
- Authentication — Mock `next-auth/react` hooks for component tests

**What NOT to Mock:**
- Data parsers (`parseKpiFromSheet()`, etc.) — Test real logic
- Type interfaces and data structures — Validate actual data flow
- UI component logic — Test actual React rendering (not mocked)
- Error handling paths — Test actual error catching and fallbacks

**Example: Mocking googleapis in `lib/sheets.test.ts`:**
```typescript
import { vi } from "vitest";

// Mock before import
vi.mock("googleapis", () => ({
  google: {
    auth: {
      JWT: vi.fn().mockImplementation(() => ({})),
    },
    sheets: vi.fn().mockReturnValue({
      spreadsheets: {
        values: {
          get: vi.fn().mockResolvedValue({
            data: { values: [["col1", "col2"], ["val1", "val2"]] },
          }),
        },
      },
    }),
  },
}));

import { fetchSheetData } from "@/lib/sheets";
// Now test with mocked googleapis
```

**Example: Mocking useSession in component test:**
```typescript
import { vi } from "vitest";

vi.mock("next-auth/react", () => ({
  useSession: vi.fn(() => ({
    data: {
      user: {
        name: "Test User",
        email: "test@example.com",
        image: null,
      },
    },
  })),
  signOut: vi.fn(),
}));

import { Header } from "@/components/layout/header";
// Now test with mocked session
```

## Fixtures and Test Data

**Location:** `__tests__/fixtures/` or alongside test files

**Pattern - Centralized Test Data:**
```typescript
// types/test-fixtures.ts
import type { DashboardData, KpiData } from "@/types/dashboard";

export const kpiDataFixture: KpiData = {
  totalRevenue: 124500000,
  orderCount: 1847,
  averageOrderValue: 67400,
  growthRate: 12.5,
};

export const dashboardDataFixture: DashboardData = {
  kpi: kpiDataFixture,
  monthlyRevenue: [
    { month: "1월", revenue: 8500000 },
    // ... 12 months
  ],
  categoryDistribution: [
    { name: "전자제품", value: 35, fill: "var(--chart-1)" },
  ],
  recentOrders: [
    {
      id: "ORD-001",
      customerName: "김철수",
      product: "무선 이어폰 Pro",
      amount: 189000,
      status: "완료",
      date: "2025-01-15",
    },
  ],
};

// Use in tests:
// import { dashboardDataFixture } from "@/types/test-fixtures";
// const data = dashboardDataFixture;
```

## Coverage

**Current:** No coverage tooling configured

**Recommended Targets:**
- `lib/sheets.ts`: 90%+ (critical data fetching)
- `lib/data.ts`: 90%+ (parsing logic, fallbacks)
- `auth.ts`: 85%+ (login flow, provider selection, email whitelist)
- Components: 70%+ (rendering, basic interactions)

**View Coverage (Vitest):**
```bash
npx vitest run --coverage
```

**Vitest Config Addition for Coverage:**
```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "__tests__/",
        "dist/",
      ],
    },
  },
});
```

## Test Types

**Unit Tests:**
- **Scope:** Individual functions (parser, utility, formatter)
- **Approach:** Test with various inputs, assert output structure
- **Location:** `lib/*.test.ts`
- **Example:** Test `parseKpiFromSheet()` with valid/invalid/empty data

**Integration Tests:**
- **Scope:** Data fetching with mocked APIs, error fallbacks
- **Approach:** Mock Google Sheets API, verify `getDashboardData()` handles success/failure
- **Location:** `lib/*.test.ts` (same as unit, marked as integration)
- **Example:** Test full data layer pipeline (fetch → parse → fallback)

**Component Tests:**
- **Scope:** React component rendering, user interactions
- **Approach:** Render with Testing Library, assert output, simulate clicks
- **Location:** `components/**/*.test.tsx`
- **Example:** Test KpiCards renders all 4 cards with correct formatting

**E2E Tests (Recommended Addition):**
- **Scope:** Full user flow (login → dashboard → data display)
- **Framework:** Playwright
- **Approach:** Real browser, API interception, screenshot comparison
- **Location:** `e2e/*.spec.ts`
- **Example:** Login with dev email → see dashboard KPI cards → verify chart renders

## Common Patterns

**Async Testing (Vitest):**
```typescript
it("fetches data successfully", async () => {
  const result = await getDashboardData();
  expect(result.kpi.totalRevenue).toBeGreaterThan(0);
});

// Or with explicit done callback (older style):
it("fetches data", (done) => {
  getDashboardData().then((result) => {
    expect(result).toBeDefined();
    done();
  });
});
```

**Error Testing:**
```typescript
it("throws on invalid sheet range", async () => {
  vi.doMock("googleapis", () => ({
    google: { sheets: () => ({
      spreadsheets: { values: { get: vi.fn().mockRejectedValue(new Error("404")) } }
    }) }
  }));

  const result = await getDashboardData();
  // Assert fallback behavior (mock data returned)
  expect(result).toEqual(mockDashboardData);
});

// Or with expect().rejects:
it("rejects on auth error", async () => {
  await expect(fetchSheetData("invalid")).rejects.toThrow();
});
```

**Snapshot Testing (Optional, Use Sparingly):**
```typescript
it("renders KPI cards correctly", () => {
  const { container } = render(<KpiCards data={mockKpiData} />);
  expect(container).toMatchSnapshot();
});
```

## Setup Instructions (When Implemented)

**Install Vitest:**
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

**Create `vitest.config.ts`:**
```typescript
import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: [],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./"),
    },
  },
});
```

**Update `package.json`:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

**First Test Command:**
```bash
npm test
```

---

*Testing analysis: 2026-07-20*
