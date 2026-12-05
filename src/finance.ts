export type Kind = 'income' | 'expense';
export type Transaction = { id: string; label: string; category: string; date: string; kind: Kind; paise: number; walletId?: string };
export const categories = ['Salary', 'Freelance', 'Food', 'Transport', 'Shopping', 'Bills', 'Other'] as const;
export function money(paise: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(paise / 100);
}
export function dateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0, 10) === value;
}
export function parsePaise(value: string): number | null {
  const match = /^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const result = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return result > 0 && Number.isSafeInteger(result) ? result : null;
}
export function summarize(items: Transaction[]) {
  const income = items.filter(t => t.kind === 'income').reduce((sum, t) => sum + t.paise, 0);
  const expense = items.filter(t => t.kind === 'expense').reduce((sum, t) => sum + t.paise, 0);
  return { income, expense, balance: income - expense, savingsRate: income === 0 ? null : (income - expense) / income * 100 };
}
export function forMonth(items: Transaction[], month: string): Transaction[] {
  return items.filter(t => t.date.startsWith(`${month}-`));
}
export function spending(items: Transaction[]) {
  const totals = new Map<string, number>();
  for (const t of items) if (t.kind === 'expense') totals.set(t.category, (totals.get(t.category) ?? 0) + t.paise);
  return [...totals.entries()].map(([category, paise]) => ({ category, paise })).sort((a, b) => b.paise - a.paise);
}
export function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return typeof t.id === 'string' && t.id.length > 0 && typeof t.label === 'string' && t.label.trim().length > 0 && t.label.length <= 100 && typeof t.category === 'string' && t.category.length > 0 && typeof t.date === 'string' && validDate(t.date) && (t.kind === 'income' || t.kind === 'expense') && typeof t.paise === 'number' && Number.isSafeInteger(t.paise) && t.paise > 0 && t.paise <= 99999999999;
}
export function demoTransactions(now = new Date()): Transaction[] {
  const month = dateKey(now).slice(0, 7);
  const rows: [string, string, Kind, number, number][] = [
    ['Monthly salary', 'Salary', 'income', 42000, 1], ['Design project', 'Freelance', 'income', 6500, 3],
    ['Apartment rent', 'Bills', 'expense', 12000, 2], ['Groceries', 'Food', 'expense', 2450, 3],
    ['Metro & fuel', 'Transport', 'expense', 1200, 4], ['Coffee & lunch', 'Food', 'expense', 850, 5],
    ['New headphones', 'Shopping', 'expense', 3299, 6], ['Internet plan', 'Bills', 'expense', 799, 7]
  ];
  return rows.map(([label, category, kind, rupees, day], i) => ({ id: `demo-${i}`, label, category, kind, paise: rupees * 100, date: `${month}-${String(Math.min(day, now.getDate())).padStart(2, '0')}` }));
}
