# Sprint 04 — Savings goals and subscriptions

## Upgrade
Stop Vite, overlay `finora-v0.4-update.zip` into the existing repository root, run `npm install`, and restart the server. No new runtime dependencies. Keep the existing `.git`, lockfile and browser origin. The ledger stored under `finora.ledger.v3` is extended with two arrays; missing arrays on a valid v3 record initialize empty. A malformed or partially upgraded record is not overwritten. Data is local, not encrypted or backed up. Avoid clearing browser storage. Git tracks source files, not browser data.

## Financial semantics
- Savings contributions represent amounts the user says they have set aside; they do not transfer or reserve funds, change actual balances, or count as income/expense. A user may track the same funds in more than one goal; totals represent recorded contributions, not actual cash. Monthly estimates divide remaining paise across calendar months inclusive, rounded up. Overfunding is allowed; overdue or due-today goals show remaining amount due now.
- Subscription costs are estimates for all tracked subscriptions: annual costs sum twelve monthly payments and one yearly payment per subscription; monthly equivalent rounds annual cost / 12 to the nearest paise. A renewal may be marked paid early or late with confirmation, advancing exactly one cycle. The original billing day is preserved through short months and leap years. Last marked paid is the date of the action, not a full payment history. Marking paid never creates a transaction or initiates payment. Record actual expenses separately. Alerts are in-app only, computed on render. Delete a subscription to stop tracking it.

## Acceptance checks
1. Confirm existing transactions, budgets, wallet balances, transfers and theme survive upgrade and refresh.
2. Create a goal with target INR 20,000 and a future date. Add INR 5,000; expect 25%, INR 15,000 remaining. Verify contribution history, removal, target editing, completed/overdue states and refresh persistence. Verify wallet and cash-flow totals do not change. Delete the goal and verify no transactions are affected.
3. Add a monthly subscription INR 199 and annual subscription INR 1,200. Expected monthly equivalent INR 299 and annual INR 3,588. Try due today, overdue and more than seven days out. Verify dashboard preview and date order.
4. Set a monthly renewal to January 31, 2027, then mark paid twice with confirmation; dates should become February 28 and March 31. Confirm canceling a confirmation leaves data unchanged. Check that balances and cash flow do not change, edit/delete a subscription and refresh.
5. Verify all six routes, light/dark modes, mobile widths 320/390 and tablet 768. Check no page-wide horizontal overflow, navigation and forms are usable. Prior mobile validation remains open.
6. Run npm test (27 expected), npm run typecheck, npm run build, npm audit and git diff --check. Do not tag until validation is complete.

## Validation in authoring environment
27 domain tests passed; strict domain TypeScript check and TS/TSX syntax transpilation passed. Full React typecheck, production build and real browser validation were not run here because project dependencies are not installed in this environment. Local validation required.
