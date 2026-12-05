import { StrictMode, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, dateKey, demoTransactions, forMonth, isTransaction, money, parsePaise, spending, summarize, validDate } from './finance';
import type { Kind, Transaction } from './finance';
import './styles.css';

const storageKey = 'finora.transactions.v1';
function readData(): { items: Transaction[]; warning: string } {
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return { items: demoTransactions(), warning: '' };
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isTransaction) && new Set(parsed.map(t => t.id)).size === parsed.length) return { items: parsed, warning: '' };
    return { items: [], warning: 'Saved data could not be read. Existing storage will not be overwritten until you make a change.' };
  } catch { return { items: [], warning: 'Saved data is unavailable. Changes may not persist in this browser.' }; }
}
function App() {
  const [initial] = useState(readData);
  const [items, setItems] = useState(initial.items);
  const [warning, setWarning] = useState(initial.warning);
  const [dark, setDark] = useState(false);
  const [month, setMonth] = useState(dateKey().slice(0, 7));
  const [view, setView] = useState<'overview' | 'transactions'>('overview');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState('');
  const [kind, setKind] = useState<Kind>('expense');
  const [storageDirty, setStorageDirty] = useState(false);
  useEffect(() => { if (!storageDirty) return; try { localStorage.setItem(storageKey, JSON.stringify(items)); setWarning(''); } catch { setWarning('Changes are in memory only: browser storage is unavailable or full.'); } }, [items, storageDirty]);
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  const monthly = forMonth(items, month);
  const totals = summarize(monthly);
  const all = summarize(items);
  const breakdown = spending(monthly);
  const visible = (view === 'overview' ? monthly : items).filter(t => (filter === 'all' || filter === t.kind) && `${t.label} ${t.category}`.toLowerCase().includes(search.toLowerCase())).sort((a,b) => b.date.localeCompare(a.date));
  function change(next: Transaction[]) { setItems(next); setStorageDirty(true); }
  function openForm(t?: Transaction) { setEditing(t ?? null); setKind(t?.kind ?? 'expense'); setFormError(''); setShowForm(true); }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const paise = parsePaise(String(data.get('amount') ?? ''));
    const label = String(data.get('label') ?? '').trim();
    const date = String(data.get('date') ?? '');
    const category = String(data.get('category') ?? '');
    if (paise === null || !label || label.length > 100 || !validDate(date) || !categories.some(c => c === category)) { setFormError('Enter a name, valid date, category and positive amount (up to two decimal places).'); return; }
    const transaction: Transaction = { id: editing?.id ?? crypto.randomUUID(), label, category, date, kind, paise };
    change(editing ? items.map(t => t.id === editing.id ? transaction : t) : [...items, transaction]);
    setShowForm(false); setMonth(date.slice(0, 7));
  }
  function navigate(next: typeof view) { setView(next); setFilter('all'); setSearch(''); }
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`));
  return <div className="shell">
    <aside className="sidebar">
      <a className="brand" href="#overview" onClick={() => navigate('overview')}><span className="mark" aria-hidden="true">◈</span> finora<span className="brand-dot">.</span></a>
      <div className="workspace">PERSONAL WORKSPACE</div>
      <nav aria-label="Main navigation">
        <button className={view === 'overview' ? 'nav active' : 'nav'} aria-current={view === 'overview' ? 'page' : undefined} onClick={() => navigate('overview')}><span aria-hidden="true">◫</span> Overview</button>
        <button className={view === 'transactions' ? 'nav active' : 'nav'} aria-current={view === 'transactions' ? 'page' : undefined} onClick={() => navigate('transactions')}><span aria-hidden="true">⇄</span> Transactions</button>
      </nav>
      <div className="sidebar-bottom"><span className="badge">LOCAL WORKSPACE</span><p>Demo data. No bank connection.</p><button className="theme" onClick={() => setDark(v => !v)}>{dark ? '☀ Light mode' : '☾ Dark mode'}</button></div>
    </aside>
    <main id="overview">
      <header className="top"><div className="crumb">Workspace <span>/</span> {view === 'overview' ? 'Overview' : 'Transactions'}</div><button className="primary" onClick={() => openForm()}>+ New transaction</button></header>
      {warning && <p className="warning" role="alert">{warning}</p>}
      <section className="intro"><div><p className="eyebrow">YOUR MONEY, IN FOCUS</p><h1>{view === 'overview' ? 'Financial overview' : 'Transactions'}</h1><p>{view === 'overview' ? 'Understand where your money goes and make room for what matters.' : 'Keep track of every rupee, all in one place.'}</p></div>{view === 'overview' && <label className="month">Period <input type="month" value={month} onChange={e => { if (/^\d{4}-\d{2}$/.test(e.target.value) && validDate(`${e.target.value}-01`)) setMonth(e.target.value); }} /></label>}</section>
      {showForm && <section className="panel form-panel" aria-labelledby="form-title"><div className="panel-head"><h2 id="form-title">{editing ? 'Edit transaction' : 'New transaction'}</h2><button className="secondary" onClick={() => setShowForm(false)}>Cancel</button></div><form onSubmit={submit} key={editing?.id ?? 'new'}><div className="form-grid"><label>Name<input name="label" required maxLength={100} defaultValue={editing?.label} /></label><label>Type<select value={kind} onChange={e => setKind(e.target.value as Kind)}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Amount (INR)<input name="amount" inputMode="decimal" required defaultValue={editing ? (editing.paise / 100).toFixed(2) : ''} /></label><label>Category<select name="category" defaultValue={editing?.category ?? 'Other'}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><label>Date<input name="date" type="date" required defaultValue={editing?.date ?? dateKey()} /></label></div>{formError && <p role="alert" className="warning">{formError}</p>}<button className="primary" type="submit">Save transaction</button></form></section>}
      {view === 'overview' && <><section className="metrics" aria-label="Financial summary"><article className="metric hero"><span>Net recorded balance</span><strong>{money(all.balance)}</strong><small>All recorded transactions</small></article><article className="metric"><span>Income</span><strong>{money(totals.income)}</strong><small className="positive">↗ {monthLabel}</small></article><article className="metric"><span>Expenses</span><strong>{money(totals.expense)}</strong><small>{monthLabel}</small></article><article className="metric"><span>Savings rate</span><strong>{totals.savingsRate === null ? '—' : `${totals.savingsRate.toFixed(1)}%`}</strong><small>Net income / income</small></article></section>
      <section className="charts"><article className="panel"><div className="panel-head"><div><h2>Cash flow</h2><p>{monthLabel} · income vs expenses</p></div></div><div className="bars">{([{ name: 'Income', value: totals.income }, { name: 'Expenses', value: totals.expense }]).map(({name,value}, i) => <div className="bar-row" key={name}><div className="bar-label"><span>{name}</span><strong>{money(value)}</strong></div><div className="track"><div className={i === 0 ? 'fill' : 'fill expense'} style={{width: `${value / Math.max(totals.income, totals.expense, 1) * 100}%`}} /></div></div>)}</div><div className="net"><span>Net cash flow</span><strong>{money(totals.balance)}</strong></div></article><article className="panel"><div className="panel-head"><div><h2>Spending breakdown</h2><p>Where your money went</p></div></div>{breakdown.length ? breakdown.map(b => <div className="category" key={b.category}><div className="bar-label"><span>{b.category}</span><strong>{money(b.paise)}</strong></div><div className="track small"><div className="fill" style={{width: `${b.paise / totals.expense * 100}%`}} /></div></div>) : <p className="empty">No expenses recorded for this period.</p>}</article></section></>}
      <section className="panel transactions"><div className="panel-head"><div><h2>{view === 'overview' ? 'Recent transactions' : 'All transactions'}</h2><p>{view === 'overview' ? monthLabel : 'All recorded dates'}</p></div>{view === 'overview' && <button className="secondary" onClick={() => navigate('transactions')}>View all →</button>}</div><div className="filters"><input aria-label="Search transactions" placeholder="Search transactions…" value={search} onChange={e => setSearch(e.target.value)} /><select aria-label="Filter by type" value={filter} onChange={e => setFilter(e.target.value as typeof filter)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expense</option></select></div><div className="table-scroll"><table><thead><tr><th>Description</th><th>Category</th><th>Date</th><th className="amount">Amount</th><th>Actions</th></tr></thead><tbody>{(view === 'overview' ? visible.slice(0, 5) : visible).map(t => <tr key={t.id}><td><span className={`transaction-icon ${t.kind}`} aria-hidden="true">{t.kind === 'income' ? '↙' : '↗'}</span><strong>{t.label}</strong></td><td>{t.category}</td><td>{t.date}</td><td className={`amount ${t.kind === 'income' ? 'positive' : ''}`}>{t.kind === 'income' ? '+' : '−'}{money(t.paise)}</td><td><button className="text-button" aria-label={`Edit ${t.label}`} onClick={() => openForm(t)}>Edit</button><button className="text-button delete" aria-label={`Delete ${t.label}`} onClick={() => { if (window.confirm(`Delete ${t.label}?`)) change(items.filter(x => x.id !== t.id)); }}>Delete</button></td></tr>)}</tbody></table>{!visible.length && <p className="empty">No matching transactions.</p>}</div></section>
      <footer>Finora · v0.1 · Local-first portfolio prototype · Not connected to a bank</footer>
    </main>
  </div>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Root element missing');
createRoot(root).render(<StrictMode><App /></StrictMode>);
