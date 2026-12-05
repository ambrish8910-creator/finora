# Finora — Product specification v0.1

**Goal:** Deliver a polished, frontend-only finance workspace for a portfolio before December 18, 2026. The application uses synthetic demo data or user-entered data. It does not connect to banks, process payments, or offer personalized financial advice. INR is the initial currency.

## Release scope

P0 (release-critical): Overview, transaction CRUD, search and filters, budgets, savings goals, spending analytics, durable browser persistence, responsive layouts, accessible controls, theme, tests and deployment instructions. P1 (as time allows): wallets, recurring subscriptions, calendar, CSV import/export, keyboard command palette, insights, what-if simulation and offline installability. P1 can be deferred rather than shipping broken functionality. Priorities are proposed for owner review.

## Architecture

React, TypeScript, Vite. Separate finance domain logic from UI and persistence. Store amounts as integer paise; format at the UI boundary. Use ISO local calendar dates and explicit month periods. The first slice uses localStorage with validated records; planned migration to IndexedDB when schemas expand. No secrets, no server, no analytics collection. Browser storage is not encrypted or backed up and is not suitable for sensitive information on shared devices. Future currency support must preserve currency identity rather than relabel amounts.

## Design direction

Quiet, premium finance workspace: forest-green navigation, warm off-white canvas, emerald accents, strong numerical hierarchy, tabular figures, spacious cards, subtle transitions, dark mode and responsive navigation. The initial UI is authored directly in code for owner feedback; no Google Stitch design has been produced yet. No dummy navigation for unimplemented modules.

## Acceptance gates

- P0 functionality works with zero demo-data dependency after initialization; changes persist after reload.
- Numeric calculations have unit tests including edge cases; validation rejects invalid amounts and dates.
- Keyboard-accessible navigation and forms; visible focus; check mobile and desktop in a real browser.
- Typecheck, production build, functional browser tests and manual review pass before release.
- README explains setup, architecture, local storage limitations and deployment; no real financial claims.

## Current slice

Overview and basic transactions (create/edit/delete/search/type filter), monthly summaries, simple cash flow and category bars, browser persistence and theme toggle. No real bank integration. The frontend preview is not the finished design or full release. Planned libraries may be introduced when needed, not before.
