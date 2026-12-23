# Lantern Digital · Portal leads

A small read-only Next.js app for Lantern Digital. It shows Excellent Publicity's **Inbound · Portal** leads from the CRM: a searchable, sortable table and a detail page per lead with its interaction log. Only the client contact's name is received: no email, mobile or other contact details (the CRM's API leaves them out). Budgets and estimated profit appear only on the Pipeline page.

## How it works

- Every CRM call happens on the server (`src/lib/crm.ts`), using `LANTERN_AUTH_KEY` as a bearer token against `CRM_API_URL/api/external/lantern/*`. The key never reaches the browser.
- Sign-in is one shared password (`APP_PASSWORD`). A correct password sets a signed, httpOnly cookie for 12 hours (`src/lib/session.ts`); `src/proxy.ts` sends anyone without it to `/login`.
- The table's state (search, status, created dates, sort, page, page size) lives in the URL, so links and Back keep the view. Dates are India days.

## Setup

```bash
cp .env.example .env.local   # fill in the four values
npm install
npm run dev                  # http://localhost:3000
```

| Variable | |
|---|---|
| `CRM_API_URL` | CRM base URL, no trailing slash |
| `LANTERN_AUTH_KEY` | Same value as the CRM's `LANTERN_AUTH_KEY` |
| `APP_PASSWORD` | The shared sign-in password |
| `SESSION_SECRET` | ≥32 chars (`openssl rand -hex 32`); changing it signs everyone out |

API contract: `docs/lantern-leads-api.md` in the CRM repo.
