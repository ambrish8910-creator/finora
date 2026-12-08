# Finora — Your money, in focus.

A local-first personal finance portfolio application built with React, TypeScript and Vite. Track everyday finances in INR without an account, bank connection or backend.

## Features

| Workspace | Capabilities |
|---|---|
| Overview | Income, expenses, net recorded balance and interactive charts |
| Transactions | Create, edit, delete, search, filter and sort |
| Budgets | Monthly category limits and overspending indicators |
| Wallets | Opening balances, wallet-linked records and transfers |
| Savings goals | Manual contributions, progress and target estimates |
| Subscriptions | Monthly/yearly renewal tracking and reminders |
| Analytics | Date and wallet filters, trends and deterministic insights |
| Calendar | Recorded activity, renewal schedules and goal deadlines |
| Simulator | Temporary 1–36 month cash-flow scenarios |
| Settings | Themes, CSV import/export, JSON backup/restore and reset |

Includes keyboard navigation, Ctrl/Cmd+K search, responsive layouts and an installable offline app shell.

## Getting started

Requires Node.js 22.12 or later (Node 22 recommended) and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For a production preview:

```sh
npm run build
npm run preview
```

## Quality checks

```sh
npm test
npm run typecheck
npm run build
npm audit
npx playwright install chromium firefox webkit
npm run test:e2e
```

Stop any existing preview server before E2E testing. The suite starts its own server on port 4173. Offline tests are currently Chromium-only.

### v0.8.0 baseline (local validation, December 8, 2026)

69 unit tests and 19 executed E2E tests passed; two offline tests intentionally skipped. 36 manual functional checks passed. Local Lighthouse performance: desktop 100, mobile 93; accessibility and best practices 100 on the initial reports; SEO 91. Mobile total blocking time was 300 ms, above the 200 ms target. These are local results, not production guarantees.

## Architecture and deployment

See [architecture](docs/ARCHITECTURE.md), [privacy](docs/PRIVACY.md), [deployment checklist](docs/DEPLOYMENT.md) and [product scope](docs/PRODUCT.md). The static build is in `dist/`, including the generated service worker. GitHub Actions configuration runs checks on pushes and pull requests.

## Screenshots

The screenshots below show the application in its local production preview and installed desktop PWA. The live deployment link will be added after deployment.

![Finora dashboard in dark mode](docs/screenshots/dashboard-dark.png)

| Workspace | Screenshot |
|---|---|
| Overview | [Light mode](docs/screenshots/dashboard-light.png) · [Dark mode](docs/screenshots/dashboard-dark.png) |
| Transactions | [Transaction history](docs/screenshots/transactions.png) |
| Budgets | [Budget planner](docs/screenshots/budgets.png) |
| Savings goals | [Goal management](docs/screenshots/savings-goals.png) |
| Analytics | [Reporting controls](docs/screenshots/analytics.png) |
| Calendar | [Desktop](docs/screenshots/calendar.png) · [Simulated mobile viewport](docs/screenshots/mobile-calendar.png) |
| Simulator | [Cash-flow projection](docs/screenshots/simulator.png) |
| Installed PWA | [Standalone desktop window](docs/screenshots/pwa.png) |

## Data and limitations

Financial records are stored in unencrypted browser LocalStorage, scoped to the browser profile and origin. Export regular JSON backups. Clearing browser data can remove records. There is no account, cloud sync, payment processing or bank connection. Offline use requires an initial successful online load. Goals and subscription reminders do not move money automatically. Insights and projections are illustrative, not financial advice. Use synthetic data in public demonstrations.

## License

Finora is released under the [MIT License](LICENSE). Copyright (c) 2026 Ambrish M.
