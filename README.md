# Finora v0.8.0

Your money, in focus. Local-first personal finance portfolio application.

## Run locally

Use Node.js 22.12+ and npm. Run `npm install`, then `npm run dev`. Open the localhost URL Vite prints. Use `npm test`, `npm run typecheck`, `npm run build`, and `npm audit` to validate changes. `npm run preview` previews the production build.

## What's new in v0.8

- Synchronous validated ledger writes, stale-tab checks and a single editing tab when Web Locks are available. Failed writes do not pretend to have saved.
- Responsive layout and focus improvements, recovery boundary and offline connection notice.
- Installable PWA manifest and production-only, content-versioned static app-shell caching. Offline support requires a successful initial online visit and a supported browser. Financial records stay in LocalStorage, not the service worker cache.
- Playwright regression suite (Chromium, Firefox and WebKit). Run `npm install`, `npm run build`, `npx playwright install chromium firefox webkit`, then `npm run test:e2e`. These browsers use isolated test contexts and do not access your normal browser records.
- `npm run preview` normally uses port 4173; this is a separate storage origin from the Vite development port 5173. Use synthetic records for release checks, or explicitly transfer a backup if needed.
- No financial storage schema changes. Playwright is a development-only dependency. See `docs/SPRINT-08.md` for validation gates, test steps and limitations.

## What's new in v0.7

- Settings workspace with CSV transaction export, import preview, template and exact duplicate detection.
- Full JSON financial-ledger backup and validated replacement; explicit confirmation for restore, reset and synthetic demo reload.
- Theme preferences, estimated ledger size, searchable navigation and transaction editing via Ctrl/Cmd+K.
- No new runtime dependencies or storage schema changes. See `docs/SPRINT-07.md`.

## v0.6 features

- Financial calendar with Monday-first monthly navigation, event filters, selected-day details and a monthly agenda.
- Recorded income, expenses and transfers, subscription renewal schedules and goal deadlines appear separately; projected renewals are explicitly labeled and do not affect balances.
- What-if simulator with editable monthly cash flow, starting savings, income/expense changes, 1–36 month projections, chart inspection and exact data table.
- No new runtime dependencies or storage schema changes; scenarios are temporary. See `docs/SPRINT-06.md`.

## v0.5 features

- Analytics workspace with month-to-date, last-90-days, year-to-date and custom date ranges, wallet filters and equal-duration preceding-period comparisons.
- Interactive monthly/yearly income and expense chart, exact values, spending categories and deterministic insights.
- Transparent illustrative financial health indicator based on recorded savings rate and positive active months; no credit assessment or advice.
- No new runtime dependencies or storage migration. See `docs/SPRINT-05.md`.

## v0.4 features

- Savings goals, manual dated contributions, progress and monthly target estimates.
- Monthly and annual subscription tracking, renewal alerts and mark-paid actions that advance the schedule.
- Dashboard previews of active goals and upcoming or overdue renewals.
- Goals and subscriptions are tracking-only: no balance adjustments, automatic payments or generated expenses. Record actual expenses in Transactions. See `docs/SPRINT-04.md`.

## v0.3 features

- Monthly category budgets with utilization and overspending indicators.
- Wallet management, opening balances, wallet-linked transactions and independent transfers.
- Legacy data migration into a default wallet; see `docs/SPRINT-03.md` for acceptance checks and limitations.

## v0.2 features

- Redesigned responsive dashboard and transaction workspace, custom SVG area and donut charts, day selector and spending category selection.
- Transaction add/edit/delete modal, search, type and category filters, sorting, pagination and notifications.
- Hash-based navigation with browser back/forward, persisted appearance and original `finora.transactions.v1` storage compatibility.
- Modular React components and a shared Context store; no new runtime dependencies.

Data is stored locally in the current browser origin, is not encrypted or automatically backed up, and can be lost if storage is cleared. Do not enter sensitive financial or account details. The application has no bank connections or payment processing. Demo figures are synthetic. Month comparisons are shown only when a nonzero prior baseline exists.

## Upgrade from v0.6

Overlay the update ZIP into the existing repository root (not into a new subfolder). Keep `.git` and `package-lock.json`; `npm install` synchronizes the version metadata in the lockfile. Use the same browser and local URL to retain data. See `docs/SPRINT-07.md` for acceptance checks and limitations.

## Architecture

`src/app` houses the shell, route handling and shared state. `src/components` contains reusable presentation components. `src/features` contains dashboard and transaction UI. `src/finance.ts`, `src/analytics.ts` `src/planning.ts` and `src/recurring.ts` and `src/insights.ts` and `src/forecast.ts` and `src/data.ts` contain testable domain functions. Amounts use integer paise.
