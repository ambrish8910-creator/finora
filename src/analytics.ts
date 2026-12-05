import type { Kind, Transaction } from './finance.ts';
import { validDate } from './finance.ts';
export function previousMonth(month: string): string {
  if (!validDate(`${month}-01`)) throw new Error('Invalid month');
  const [year, m] = month.split('-').map(Number) as [number, number];
  return `${String(m === 1 ? year - 1 : year).padStart(4,'0')}-${String(m === 1 ? 12 : m - 1).padStart(2,'0')}`;
}
export function dailyFlow(items: Transaction[], month: string) {
  if (!validDate(`${month}-01`)) throw new Error('Invalid month');
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth()+1,0);
  const days = Array.from({length:d.getUTCDate()}, (_,i) => ({day:i+1,income:0,expense:0}));
  for (const t of items) {
    if (!t.date.startsWith(`${month}-`)) continue;
    const point = days[Number(t.date.slice(8))-1];
    if (point) point[t.kind] += t.paise;
  }
  return days;
}
export type Sort = 'newest'|'oldest'|'highest'|'lowest';
export function filterTransactions(items: Transaction[], query: string, kind: 'all'|Kind, category: string, sort: Sort) {
  const q = query.trim().toLowerCase();
  return items.filter(t => (kind==='all'||t.kind===kind) && (category==='all'||t.category===category) && `${t.label} ${t.category}`.toLowerCase().includes(q)).sort((a,b) => {
    const date = b.date.localeCompare(a.date);
    return sort==='oldest' ? -date : sort==='highest' ? b.paise-a.paise||date : sort==='lowest' ? a.paise-b.paise||date : date;
  });
}
export function percentChange(current: number, previous: number): number|null { return previous > 0 ? (current-previous)/previous*100 : null; }
