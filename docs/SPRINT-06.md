# Sprint 06 — Financial Calendar and What-if Simulator

Base: v0.5.0. Version: v0.6.0. No new dependencies or persistence changes.

## Calendar
- Month navigation, Today, direct month picker, Monday-first grid, event-type filters, day details and monthly agenda.
- Recorded transactions and transfers are distinct from scheduled renewals and goal deadlines. Totals are unfiltered monthly recorded income, recorded expenses and scheduled/projected renewal amounts. A renewal is not an expense. A goal deadline displays remaining target, not money movement.
- Monthly or yearly renewals after the next scheduled date are projections based on the current billing schedule; no historical renewal log is reconstructed. The original next due date is authoritative for its month. Future dates preserve the billing anchor, clamped to the last day of short months.

## Simulator
- Editable starting savings (default zero), monthly income and expenses (initially previous complete calendar month across wallets), horizon 1–36 months and whole-percent income change and expense reduction from −100% to +100%.
- Baseline and scenario use constant monthly net cash flow, with percentage-adjusted amounts rounded to integer paise before multiplication. Negative projected savings are allowed and indicate a hypothetical shortfall. No investment returns, inflation, taxes, interest or automatic linkage to budgets/renewals. Inputs are temporary and never modify the ledger.
- If the prior month has no records the baseline is zero, explicitly showing the count of transactions; the user must enter assumptions. Reset restores the latest previous-month baseline and defaults.

## Acceptance checks
1. Calendar: switch across December/January, leap February and back to Today. Select dates containing transactions; verify daily details and monthly totals. Filter event type and verify agenda updates; totals remain unfiltered.
2. Create a monthly subscription due on January 31, inspect February and March in the calendar; expected dates February 28 (or 29 in a leap year) and March 31. Check the next-due date and projected labels; no actual expense is created. Check a yearly leap-day subscription similarly.
3. Check goal deadlines, wallet transfers and that calendar totals exclude both. Navigate away and back; records remain intact.
4. Simulator: starting savings ₹10,000, income ₹50,000, expense ₹30,000, 12 months, income +10%, expense reduction 20%. Expected baseline ₹2,50,000; scenario ₹3,82,000; difference ₹1,32,000. Inspect month 0 and month 12. Test zero, negative net cash flow, invalid input and reset.
5. Confirm simulation does not change transaction count, wallet balances or budgets. Verify both themes, keyboard focus, 320px, 390px and 768px layouts. Refresh and confirm existing saved financial records remain available.
6. Run npm test (45 tests expected), npm run typecheck, npm run build, npm audit, git diff --check, and git diff --cached --check before committing.

## Verification boundary
Domain unit tests and strict domain type checks were executed in the authoring environment; full React/Vite build and browser testing require the installed project dependencies and must be confirmed locally. Responsive CSS is implemented, but visual verification is pending. This release is a portfolio demo, not financial advice or a bank-connected product.
