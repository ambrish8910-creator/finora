# Sprint 05 — Analytics and smart insights

Version 0.5.0. Incremental overlay on v0.4.0. No new dependencies or storage changes.

## Reporting semantics
- Dates are inclusive local calendar dates; UTC date arithmetic avoids DST boundary issues. Presets stop at today's local date. Custom ranges allow up to 3,660 days, from 1900 onward.
- Comparisons use the immediately preceding equal number of calendar days, not necessarily the previous calendar month. A zero previous baseline yields no percentage. All calculations are scoped to the same selected wallet.
- Monthly and yearly chart buckets include gaps; amounts include only records within the actual selected date range. Select a bar group to view exact income, expense and net cash flow. The exact data table is available to keyboard and screen-reader users.
- Transfers, opening balances, savings goal contributions and subscription reminders do not affect recorded income or expense metrics.
- The financial health indicator is a fixed, illustrative heuristic: up to 60 points for net savings rate (zero at 0% or below, full points at 20% or above), up to 40 points for the fraction of active calendar months with positive net cash flow. No income means unavailable. Active months are those containing at least one transaction within the range, including partial months. This is not credit scoring, personalized advice or a comprehensive assessment of financial health.
- Smart insights are deterministic summaries of recorded cash flow, category concentration, category frequency and preceding-period spending. No external AI or financial services are used.

## Acceptance checks
1. Open Analytics; confirm the selected date range, totals and count match Transactions. Check all wallets and a single wallet, including a wallet with no transactions.
2. Switch between the three presets, then apply a valid custom range. Try a reversed range; Apply must be disabled and the previous report retained. Check an empty range.
3. Switch between monthly and yearly grouping; select a period and inspect the exact-data table. Monthly and yearly totals should reconcile. Test navigation back and forward.
4. Record income and expenses in a test wallet. Check category shares, counts, savings rate and score; a no-income selection must have no score. Verify a transfer leaves Analytics unchanged.
5. Check a preceding period with and without expenses; verify a zero baseline is shown as unavailable rather than infinity. Refresh and verify existing ledger data remains unchanged.
6. Test light and dark appearance, keyboard navigation, and 320, 390 and 768 px viewport widths. Charts and tables can scroll inside their own containers; page-level horizontal overflow should not occur.

## Validation
36 domain tests passed in the development environment (27 existing, 9 new), strict domain TypeScript check passed. Full React type checking, production build, dependency audit and browser acceptance require local execution because the required packages are not cached in this environment.
