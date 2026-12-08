import type {ExtendedLedger} from './recurring.ts';

export type ThemePreference = 'light' | 'dark' | 'system';
export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}
export function parseThemePreference(value: unknown): ThemePreference {
  return isThemePreference(value) ? value : 'light';
}
export function resolveDark(preference: ThemePreference, systemDark: boolean): boolean {
  return preference === 'system' ? systemDark : preference === 'dark';
}
export function oppositeTheme(dark: boolean): ThemePreference {
  return dark ? 'light' : 'dark';
}
export function storageSummary(ledger: ExtendedLedger) {
  const {items, wallets, transfers, budgets, goals, subscriptions} = ledger;
  const records = {items, wallets, transfers, budgets, goals, subscriptions};
  return {
    transactions: items.length,
    wallets: wallets.length,
    transfers: transfers.length,
    budgets: budgets.length,
    goals: goals.length,
    subscriptions: subscriptions.length,
    bytes: new TextEncoder().encode(JSON.stringify(records)).length,
  };
}
