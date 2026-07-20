# External Integrations

**Analysis Date:** 2026-07-20

## APIs & External Services

**Google Sheets:**
- Google Sheets API v4 - Primary data source for dashboard metrics
  - SDK/Client: `googleapis` 171.4.0
  - Auth: Service account (JWT authentication)
  - Scope: `spreadsheets.readonly` (read-only access)
  - Configuration: `lib/sheets.ts`
  - Sheets accessed:
    - "KPI" — Key performance indicators (total revenue, order count, average order value, growth rate)
    - "매출" (Revenue) — Monthly revenue data
    - "카테고리" (Category) — Category distribution with color codes
    - "주문" (Orders) — Recent order details

**Google OAuth 2.0:**
- User authentication provider via NextAuth.js
  - SDK/Client: NextAuth.js Google provider
  - Auth: OAuth 2.0 (client ID + client secret)
  - Configuration: `auth.ts`
  - Fallback: Credentials provider (dev mode) when OAuth credentials not configured
  - Environment variables: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET`

**Google Profile Images:**
- Remote image hosting for user avatars
  - Source: `lh3.googleusercontent.com`
  - Configuration: `next.config.ts` (remotePatterns whitelist)

## Data Storage

**Primary:**
- Google Sheets (external data source, accessed via API)
  - Connection: Service account JWT authentication
  - Client: `googleapis`
  - Implementation: `lib/sheets.ts` (fetchSheetData)

**Fallback:**
- Local mock data (`lib/mock-data.ts`)
  - Triggered when: Google Sheets environment variables not configured or API fails
  - Purpose: Development without credentials, graceful degradation in production

**Cache:**
- None — Data fetched on each request (no Redis, Memcached, or HTTP caching layer)
- Service-side caching: None implemented

**File Storage:**
- None detected — Application is stateless, no file uploads or local file storage

## Authentication & Identity

**Auth Provider:**
- NextAuth.js 5.0.0-beta.30 with dual-mode configuration
  - Production: Google OAuth 2.0 (configured via `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`)
  - Development: Email credentials provider (no password required, fallback mode)

**Implementation Details:**
- Strategy: JWT session (required for Credentials provider)
- Email whitelist: Optional via `ALLOWED_EMAILS` environment variable
  - If empty: All authenticated users allowed
  - If populated: Only whitelisted emails permitted
- Custom login page: `/login` (configured in `pages.signIn`)
- Error page: `/login?error={code}` with Korean error messages
- Route protection: `proxy.ts` (Next.js 16 routing)
  - Protected routes: `/dashboard/*`
  - Unauthenticated users redirected to `/login`
  - Authenticated users on `/login` redirected to `/dashboard`

## Monitoring & Observability

**Error Tracking:**
- None detected — No Sentry, LogRocket, or similar service

**Logs:**
- Console logging only
  - Example: `console.error()` in `lib/data.ts` when Sheets API fails
  - Approach: Server-side logs for development/debugging

**Metrics & Analytics:**
- None detected — No Google Analytics, Mixpanel, or custom tracking

## CI/CD & Deployment

**Hosting:**
- Not specified — Application designed for Vercel (Next.js native) but deployable to any Node.js host

**CI Pipeline:**
- Not configured — No GitHub Actions, GitLab CI, or similar detected

**Build:**
- Next.js build: `npm run build`
- Start: `npm run start` (production server)
- Dev: `npm run dev` (localhost:3000)

## Environment Configuration

**Required Environment Variables:**

**Authentication:**
- `AUTH_GOOGLE_ID` - Google OAuth client ID
- `AUTH_GOOGLE_SECRET` - Google OAuth client secret
- `AUTH_SECRET` - NextAuth.js JWT signing secret
- `NEXTAUTH_URL` - Canonical URL for auth callbacks (production)

**Google Sheets:**
- `GOOGLE_SHEETS_ID` - Spreadsheet ID to read from
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` - Service account email (from Google Cloud JSON key)
- `GOOGLE_PRIVATE_KEY` - Private key in PEM format (newlines encoded as `\\n`)

**Optional:**
- `ALLOWED_EMAILS` - Comma-separated email whitelist (blank = allow all)

**Secrets Location:**
- Development: `.env.local` (not committed to git)
- Production: Deployment platform secrets (Vercel, Docker env, etc.)
- Template: `.env.example` (checked into git; no actual secrets)

## Webhooks & Callbacks

**Incoming:**
- None detected — Dashboard is read-only (no form submissions)

**Outgoing:**
- None detected — Application does not send webhooks or make API calls (except data reads from Sheets)

**OAuth Callback:**
- `/api/auth/callback/google` - Handled by NextAuth.js (automatic)

## Data Flow

1. User visits application → redirects to `/login` if unauthenticated
2. Authentication via Google OAuth or dev credentials
3. Session stored in JWT (stateless)
4. User accesses `/dashboard`
5. Server component `app/(dashboard)/page.tsx` calls `getDashboardData()`
6. `getDashboardData()` → checks if Google Sheets configured
   - Yes: `fetchSheetData()` → googleapis client → Google Sheets API
   - No: Returns mock data
7. Data parsed and rendered in React components
8. Charts (Recharts) and tables display data

---

*Integration audit: 2026-07-20*
