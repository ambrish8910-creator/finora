# Sprint 03 — Budgets and wallets

## Scope and data model

- Monthly budgets are unique by month and category. Usage counts only expenses in the selected category and month. Near limit starts at 80%; overspending starts above 100%.
- Wallets have a name, type and signed opening balance. Recorded balance = opening balance + recorded income − recorded expenses + incoming transfers − outgoing transfers. Credit card wallets can have negative balances. All recorded dates contribute to wallet balances; this is not a historical balance as of a date.
- Transfers are separate records, never income or expenses. Transfers require different wallets and sufficient current recorded funds. Deleting a transfer reverses its effect. Later edits to underlying records may produce negative balances; this is a local tracking ledger, not a bank authorization system.
- A wallet cannot be deleted while referenced by a transaction or transfer, or when it is the last wallet.
- Existing transactions migrate into a zero-opening-balance Main wallet. The new `finora.ledger.v3` browser storage key is written on the first data change; the legacy `finora.transactions.v1` key is left intact. Use the same browser origin and port as v0.2. Corrupt saved data blocks writes for the session. No cloud backup, encryption, or multi-tab synchronization.
- Overview's net recorded balance remains income minus expenses across all recorded transactions; the Wallets page includes opening balances. Native React Context, hash routing, SVG and LocalStorage are retained. No new runtime dependencies.

## Acceptance checks

1. Before first change, verify existing transactions and totals match v0.2.
2. Create a Food budget for the current month, test a duplicate, change the limit, switch month and verify usage. Add an expense to the category; verify utilization changes. Delete the budget and verify transactions are preserved.
3. Add a Cash wallet with zero opening balance. Record income into it and verify balance and the wallet filter in Transactions. Edit a transaction's assigned wallet and verify balances on both wallets.
4. Transfer ₹100 from Main wallet to Cash when sufficient funds exist. Main decreases by ₹100, Cash increases by ₹100; combined wallet balance and overview income/expense remain unchanged. Reject same-wallet and excessive transfers. Delete the test transfer and verify reversal.
5. Confirm referenced wallet deletion is disabled. Delete an unused wallet. Refresh the browser and check that data and theme persist.
6. Validate at 390px and 768px widths, including forms, navigation and table scrolling. Repeat all v0.2 manual regression tests.
7. Run `npm run test`, `npm run typecheck`, `npm run build`, `npm audit`, and `git diff --check`. Expected test count: 19. Do not commit or tag until validation succeeds.
