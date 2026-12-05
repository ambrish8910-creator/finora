# Sprint 02 — v0.2.0 candidate

## Scope

Dashboard redesign, custom chart interactions, responsive navigation, persisted light/dark appearance, modular architecture, transaction CRUD, search/filter/sort/pagination, notifications and empty states. Budgets, wallets, savings goals and other future modules are not yet implemented. No inactive placeholder navigation.

To avoid introducing dependencies that cannot be installed in the authoring environment, this slice uses React Context, hash navigation and original SVG charts/icons instead of Zustand, React Router, Recharts and Lucide. Revisit the library choices if later complexity warrants them.

## Authoring validation

All 12 Node domain tests passed (6 existing, 6 new). Strict standalone domain TypeScript validation passed. npm registry DNS is unavailable in the authoring environment; full React typecheck, production build, dependency audit and real-browser testing are pending local validation. This candidate is not a verified release yet.

## Local acceptance checklist

1. From the existing repo root: `npm install`, `npm test`, `npm run typecheck`, `npm run build`, `npm audit`.
2. Start `npm run dev`; use the same browser and origin as v0.1. Check pre-existing transactions remain intact.
3. Add income and expense, edit a record, cancel a form using Escape, delete a test record, reload and verify persistence.
4. Select a reporting month, move the chart slider with keyboard arrows, hover on the chart, select and deselect a spending category. Check empty month behavior.
5. Navigate to Transactions, test search, category/type filters, sort and pagination (if over 10 records). Check browser back/forward.
6. Toggle appearance and reload. Review desktop and narrow mobile layout, visible keyboard focus and table scrolling. Check browser console for errors.
7. Only after checks pass, commit and tag v0.2.0.
