# Lantern Digital CRM — context

Read-only Next.js 16 (App Router, Cache Components) portal that shows Excellent Publicity CRM data for **Inbound · Portal** leads. No writes, no database of its own.

## Data flow
- All data comes from the CRM's external API `/api/external/lantern/*` (spec: `lantern-leads-api.md`).
- `src/lib/crm.ts` is the only client: server-only, sends `Authorization: Bearer LANTERN_AUTH_KEY` to `CRM_API_URL`, unwraps `{ data }`, maps errors to `CrmError` messages.
- Server page components fetch, client components render. The key never reaches the browser.
- CRM failures: pages catch `CrmError` and render `CrmUnavailable` (message + Refresh = `router.refresh()`). Anything uncaught hits `src/app/(app)/error.tsx` (same screen, shell kept); `src/app/global-error.tsx` is the root fallback.
- Login and session: `src/app/login`, `src/lib/session.ts`, enforced by `src/proxy.ts`.

## Routes (`src/app/(app)/`)
- `/dashboard`: one period filter (FY quarter / year / all time, IST, `src/lib/period.ts`) → `createdFrom/createdTo`. KPI tiles (3 per row; one is Pipeline estimated profit, linking to `/pipeline`), then charts. Cards link to lists with the period passed as `?from=&to=`.
- `/leads`, `/leads/[id]`: portal leads. Shows contact person **name only** (the API never sends email/mobile).
- `/deals`, `/deals/[id]`: deals converted from portal leads. No amounts.
- `/sub-deals`: every sub-deal line. No amounts.
- `/pipeline`: open sub-deals with budget and **estimated profit** (`marginPercent` of budget, read from the API). Summary totals and per-stage boxes (click to filter) cover all filtered rows. This is the only place money appears. Label it "Estimated profit", never revenue.

## Conventions
- List state lives in the URL: `src/lib/listQuery.ts` (parse, map to CRM params, build hrefs) + `useListNavigation`. Days are IST, `to` is inclusive in the URL and turned into an exclusive bound for the CRM.
- Tables: fixed widths + `table-fixed`, long text through `<Truncate>`, server-side sort via `SortableHeader`/`SortMenu`.
- Money: `formatInr` (₹1.5 L / ₹1.72 Cr) and `formatInrFull` in `src/lib/format.ts`.
- Charts: `src/components/dashboard/charts.tsx` (recharts, colours only via `--chart-*` CSS vars).
- Sidebar items and header titles come from `src/components/layout/nav.ts`; `/pipeline` is a hidden page (no sidebar item, Dashboard stays active).

## Env
`CRM_API_URL`, `LANTERN_AUTH_KEY` (CRM access, server-only), `APP_PASSWORD` (shared login), `SESSION_SECRET` (cookie signing).

## Commands
`npm run build`, `npx tsc --noEmit`, `npx eslint <paths>`.
