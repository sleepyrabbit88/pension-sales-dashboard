# Codebase Concerns

**Analysis Date:** 2026-07-20

## Tech Debt

**Beta Framework Dependencies:**
- Issue: `next-auth@5.0.0-beta.30` is a pre-release version not recommended for production
- Files: `package.json`, `auth.ts`
- Impact: Breaking changes possible in final release; unexpect API changes; potential security patches only in stable versions
- Fix approach: Monitor next-auth release cycle. Plan migration to stable v5 once GA available. Create migration guide noting any API changes in auth callbacks or session strategy.

**Outdated Major Dependencies:**
- Issue: Multiple packages behind latest majors: `@types/node` (20.x vs 26.x), `lucide-react` (0.563 vs 1.25), `recharts` (3.7 vs 3.9), `shadcn` (3.8 vs 4.13), `eslint` (9.x vs 10.x)
- Files: `package.json`
- Impact: Missing performance improvements, security patches, and new features. Potential compatibility issues with ecosystem
- Fix approach: Test major version bumps incrementally. Start with minor updates: `lucide-react`, `recharts`, `shadcn`. Coordinate eslint bump with eslint-config-next.

**Google Sheets API Version Lag:**
- Issue: Using `googleapis@171.4.0` while `173.0.0` available (2 versions behind)
- Files: `package.json`, `lib/sheets.ts`
- Impact: Missing critical bug fixes and performance improvements in API client
- Fix approach: Bump to latest googleapis version; verify no breaking changes in v4 sheets API wrapper.

## Known Bugs

**Silent Data Fallback Masking:**
- Symptoms: When Google Sheets fetch fails, app displays mock data without user indication
- Files: `lib/data.ts` (lines 97-100), dashboard components
- Trigger: Network error, API key misconfiguration, quota exceeded, sheet doesn't exist, range mismatch
- Workaround: Check server logs for "Google Sheets 데이터 가져오기 실패" message. No visual UI feedback to user that data is stale/mocked.

**No Error Boundary for Dashboard Crashes:**
- Symptoms: Data parsing errors in sheet parsers could crash the entire dashboard with no graceful fallback
- Files: `lib/data.ts` (parseKpiFromSheet, parseMonthlyRevenueFromSheet, etc. - lines 16-56) - no error handling per parser
- Trigger: Malformed sheet data (e.g., non-numeric value in amount field, missing required columns)
- Workaround: Manual error checking. Ensure Google Sheets data structure matches expected format exactly.

**Missing Loading UI:**
- Symptoms: Dashboard page loads without any loading indicator; users see empty page until data arrives
- Files: `app/(dashboard)/dashboard/page.tsx`, dashboard components
- Trigger: Slow network, large data set, cold start
- Workaround: None. Users experience blank page.

## Security Considerations

**Development Credentials Provider No-Password Login:**
- Risk: `auth.ts` lines 31-54 - credentials provider allows any email to login without password verification when Google OAuth not configured
- Impact: In development/staging, any person with email access can log in; NOT suitable if deployed with this enabled
- Current mitigation: Documented as "development mode" in login page UI. Requires conscious choice to skip Google OAuth setup.
- Recommendations: (1) Add `NODE_ENV === 'development'` check to restrict dev provider to development only. (2) Log warning if dev provider active in non-dev environment. (3) Require ALLOWED_EMAILS whitelist even in dev mode.

**Environment Variable Validation Gap:**
- Risk: Critical env vars (`AUTH_SECRET`, `GOOGLE_PRIVATE_KEY`, etc.) read directly without validation
- Impact: Silent failures or runtime crashes if vars missing or malformed (e.g., private key without proper escaping)
- Current mitigation: None - relies on manual .env.local configuration
- Recommendations: Create validation function in `auth.ts` and `lib/sheets.ts` that checks required vars at startup and throws clear error with remediation steps.

**Private Key String Handling:**
- Risk: `lib/sheets.ts` line 19 relies on manual `\\n` → newline conversion by user; common source of JWT auth failures
- Impact: If user pastes private key incorrectly (missing newlines or escaping), auth silently fails
- Current mitigation: Documented in README and auth.ts comments
- Recommendations: (1) Accept both `\\n` escaped and literal newlines. (2) Validate private key format at startup. (3) Provide diagnostic output on JWT auth failure.

**Google Profile Image Remote URL No Size Limit:**
- Risk: `next.config.ts` allows `lh3.googleusercontent.com` remote images but no `sizes` or `maxWidth` specified
- Impact: Potential bandwidth waste if large Google profile images loaded; no optimization
- Current mitigation: Shadcn Avatar component restricts image to 8x8px in `header.tsx` line 36
- Recommendations: Add `sizes` attribute to Image component; explicitly set max width in next.config.ts

**Hardcoded Sheet Ranges:**
- Risk: Sheet ranges hardcoded in `lib/data.ts` lines 76-81 (e.g., "KPI!A1:B5")
- Impact: If sheet structure changes, requires code modification and redeploy. No dynamic range configuration.
- Current mitigation: Documented in README as customization point
- Recommendations: Move sheet configuration to environment variables or config file, allowing runtime changes without code deploy.

## Performance Bottlenecks

**Synchronous Data Fetching Blocks Page Render:**
- Problem: `app/(dashboard)/dashboard/page.tsx` uses `await getDashboardData()` - full page render blocks on slowest sheet fetch
- Files: `app/(dashboard)/dashboard/page.tsx` line 11, `lib/data.ts` line 68
- Cause: Sequential server-side data flow; no streaming or progressive render
- Improvement path: (1) Use React Suspense + streaming for progressive card render. (2) Add timeout to sheet fetch (e.g., 3s) with graceful fallback. (3) Implement per-component lazy loading.

**No API Response Caching:**
- Problem: Each page load refetches all 4 sheets from Google API
- Files: `lib/data.ts`, `lib/sheets.ts`
- Cause: No in-memory cache, Redis, or HTTP cache headers
- Improvement path: (1) Add Next.js `unstable_cache()` with 1-5 min TTL. (2) Implement stale-while-revalidate pattern. (3) Add On-Demand ISR revalidation trigger.

**Promise.all Blocks on Slowest Sheet:**
- Problem: `lib/data.ts` line 76 uses `Promise.all()` - if one sheet is slow (e.g., 5s), all sheets block even if others return in 500ms
- Files: `lib/data.ts` lines 76-81
- Cause: No timeout or race logic; no partial data handling
- Improvement path: Use `Promise.allSettled()` to allow partial success. Add per-fetch timeout (e.g., 2s). Stream partial data to client.

**No Database Abstraction:**
- Problem: Direct Google Sheets API calls; no query optimization or connection pooling
- Files: `lib/sheets.ts`
- Cause: Google Sheets API not designed for dashboard queries (row-based reads, no indexes)
- Improvement path: For production, migrate to actual database with proper indexing. Use Sheets only as data entry tool, sync to DB nightly.

## Fragile Areas

**Sheet Data Parsing Assumptions:**
- Files: `lib/data.ts` lines 16-56 (parseKpiFromSheet, parseMonthlyRevenueFromSheet, parseCategoryFromSheet, parseOrdersFromSheet)
- Why fragile: Parsers assume (1) exact column positions (e.g., row[0] = month), (2) no empty rows, (3) numeric strings convert to numbers without error, (4) header row always present
- Safe modification: (1) Add validation for row length before accessing columns. (2) Add try-catch around Number() conversions. (3) Implement header detection to support row shifts.
- Test coverage: Zero - no unit tests for parsers. A single malformed row crashes dashboard.

**Sheet Range Strings Hardcoded:**
- Files: `lib/data.ts` lines 77-80
- Why fragile: If user adds/removes columns or rows, exact ranges break. E.g., if KPI sheet adds explanatory column, "B5" may not capture all data.
- Safe modification: Create config file mapping logical names to ranges. Allow environment variable override.
- Test coverage: Zero - no integration tests validating sheet structure.

**Status Type Assertion:**
- Files: `lib/data.ts` line 53: `status: (row[4] as RecentOrder["status"]) ?? "처리중"`
- Why fragile: Casts to `"완료" | "처리중" | "취소"` without validation; if sheet contains typo (e.g., "완_료"), silently converts to literal string breaking type safety
- Safe modification: Create validation function that checks against allowed statuses; log warnings for unknown values
- Test coverage: Zero - no test cases for invalid status values

**Tailwind CSS v4 Migration Incomplete:**
- Files: `app/globals.css`, `components/` (all files using `@apply`)
- Why fragile: Tailwind v4 changed CSS variable format and `@apply` behavior. CSS variables use oklch but some fallback code may still reference hex colors.
- Safe modification: Audit all CSS for v4 compatibility. Test dark mode across all components. Consider extracting CSS variables to a separate computed values file.
- Test coverage: Manual testing only - no browser automation tests

## Scaling Limits

**Google Sheets API Quota:**
- Current capacity: 500 requests/100 seconds per project (standard quota)
- Limit: Dashboard fetches 4 sheets per page load. At 100 concurrent users, 400 req/load = hits limit in 12.5 seconds
- Scaling path: (1) Implement caching (see Performance section). (2) Use Sheets API read limits (quota increase requires Google approval). (3) Migrate to database for >50 concurrent users.

**Memory: No Pagination on Tables:**
- Current capacity: Recent orders table renders all rows returned from sheet (default ~10, but could be 100+)
- Limit: No pagination; if sheet has 1000+ orders, browser struggles rendering table
- Scaling path: Add pagination to `components/dashboard/recent-orders-table.tsx`. Implement server-side sorting/filtering.

**Concurrent Auth Sessions:**
- Current capacity: JWT session strategy (`auth.ts` line 64) supports unlimited concurrent sessions (no session store)
- Limit: If implementing logout-all-devices or session management, current setup doesn't track session IDs
- Scaling path: If needed, migrate to database-backed sessions. Add redis session store.

**Static Import of Mock Data:**
- Current capacity: `lib/mock-data.ts` embedded in bundle; 121 lines of sample data
- Limit: If dashboard data grows significantly, mock data size increases bundle size
- Scaling path: Move mock data to external file or database. Lazy-load mock data only in development.

## Dependencies at Risk

**next-auth v5 Beta Still Pre-Release:**
- Risk: API not finalized; migration from v4 breaking in multiple places (providers, callbacks, JWT handling)
- Impact: Upgrade path unclear. v4 users wait on v5 GA; v5 users may face breaking changes in beta-to-GA transition
- Migration plan: (1) Wait for stable v5 release. (2) Create compatibility layer in `auth.ts` to ease migration. (3) Test v4 fallback if v5 breaks.

**googleapis Package Maintenance:**
- Risk: Google updates Sheets API version regularly; googleapis npm package sometimes lags
- Impact: New API features unavailable; security patches delayed
- Migration plan: Monitor googleapis GitHub repo. Test new versions in staging. Have alternate API client library available (e.g., gaxios).

**Recharts React 19 Compatibility:**
- Risk: Recharts 3.7 not explicitly tested with React 19; later 3.9 may have React 19 optimizations
- Impact: Unexpected re-renders, hydration mismatches, chart animation bugs
- Migration plan: Test chart animations in React 19 environment. Upgrade recharts to 3.9 with regression tests.

**shadcn Components Pre-compiled:**
- Risk: shadcn 3.8 may not be optimized for Tailwind v4 CSS variable changes
- Impact: Dark mode colors may not transition correctly; component styles may not match design tokens
- Migration plan: Audit dark mode colors in all shadcn components. Regenerate components with shadcn v4 template.

## Missing Critical Features

**No Error Boundary:**
- Problem: No error.tsx, global-error.tsx, or React Error Boundary
- Blocks: If any component crashes (rendering, data parsing, event handler), entire page fails
- Suggestion: Add global error boundary in `app/layout.tsx`. Implement error.tsx for dashboard route. Show user-friendly error UI with retry.

**No Loading States:**
- Problem: No visual indication that data is fetching or failed
- Blocks: Users can't tell if page is slow or broken
- Suggestion: Add `loading.tsx` skeleton screens in `app/(dashboard)/dashboard/`. Implement spinner UI during sheet fetch.

**No Input Validation on Environment Variables:**
- Problem: Missing env vars cause runtime crashes instead of clear startup errors
- Blocks: Deployment debugging difficult; bad configs slip through
- Suggestion: Create `lib/env.ts` that validates all required vars at app startup with clear error messages.

**No Monitoring/Observability:**
- Problem: Only `console.error()` for failures; no error tracking, no metrics
- Blocks: Production issues invisible; can't track user-facing errors or performance
- Suggestion: Integrate Sentry, LogRocket, or similar. Add performance metrics (API latency, sheet parse time).

**No Integration Tests:**
- Problem: Zero tests for data layer
- Blocks: Sheet schema changes, API failures, parsing errors not caught before deploy
- Suggestion: Add Jest/Vitest setup. Test sheet parsers with mock data. Test auth flow with mocked NextAuth.

**No Sheet Structure Validation:**
- Problem: App assumes exact sheet structure; no validation that ranges are correct
- Blocks: User misconfigures sheet → dashboard silently shows wrong/mock data
- Suggestion: Add startup validation that fetches one cell from each range to confirm sheet exists and is accessible.

## Test Coverage Gaps

**No Unit Tests for Data Parsers:**
- What's not tested: `parseKpiFromSheet()`, `parseMonthlyRevenueFromSheet()`, `parseCategoryFromSheet()`, `parseOrdersFromSheet()`
- Files: `lib/data.ts` lines 16-56
- Risk: (1) Adding new fields breaks parser silently. (2) Malformed data (empty cells, wrong types) not caught. (3) Refactoring parsers creates regressions.
- Priority: High - data transformation is core business logic

**No Auth Integration Tests:**
- What's not tested: Google OAuth flow, credentials fallback, email whitelist validation, session creation
- Files: `auth.ts`
- Risk: (1) Auth bypass bugs not caught. (2) Token expiration not handled correctly. (3) Session callback breaks on schema change.
- Priority: High - security critical

**No API Integration Tests:**
- What's not tested: Google Sheets API calls, error handling (quota exceeded, 403, timeout), private key validation
- Files: `lib/sheets.ts`
- Risk: (1) API failures cause unforeseen dashboard crashes. (2) Error scenarios not tested. (3) Sheet access perms not validated.
- Priority: High - external dependency

**No Component Snapshot Tests:**
- What's not tested: Dashboard component renders correctly with sample data, dark mode styles apply
- Files: `components/dashboard/*`, `components/layout/*`
- Risk: UI regressions (broken charts, misaligned grids, color issues) not caught
- Priority: Medium - visual regression possible

**No E2E Tests:**
- What's not tested: Full user flows (login → dashboard → logout), browser compatibility, mobile responsive layout
- Files: All
- Risk: (1) Cross-browser compatibility issues. (2) Mobile layout breaks. (3) Auth flow fails in real browser.
- Priority: Medium - pre-production validation

**No Mock Data Consistency Tests:**
- What's not tested: Mock data matches real data schema, all required fields present
- Files: `lib/mock-data.ts`
- Risk: If real data changes schema, mock data doesn't follow, creating inconsistency
- Priority: Low - documentation issue more than code issue

---

*Concerns audit: 2026-07-20*
