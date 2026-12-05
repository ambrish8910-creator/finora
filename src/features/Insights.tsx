import {useMemo,useState} from 'react';
import {useFinance} from '../app/store';
import {dateKey,money} from '../finance';
import {rangeError,report,trend} from '../insights';
import type {DateRange,Granularity} from '../insights';
import {Panel} from '../components/Panel';
import {Icon} from '../components/Icon';

const today=()=>dateKey();
function preset(name:string):DateRange {
  const end=today();
  if(name==='year')return {start:`${end.slice(0,4)}-01-01`,end};
  if(name==='90'){const start=new Date(`${end}T00:00:00Z`);start.setUTCDate(start.getUTCDate()-89);return {start:start.toISOString().slice(0,10),end};}
  return {start:`${end.slice(0,7)}-01`,end};
}
function change(value:number|null){return value===null?'No comparable nonzero baseline':`${value>0?'+':''}${value.toFixed(1)}% vs preceding period`;}
function periodLabel(value:string){if(value.length===4)return value;return new Intl.DateTimeFormat('en-IN',{month:'short',year:'2-digit',timeZone:'UTC'}).format(new Date(`${value}-01T00:00:00Z`));}
export function Insights(){
  const store=useFinance();
  const [range,setRange]=useState<DateRange>(()=>preset('month'));
  const [draft,setDraft]=useState(range);const [mode,setMode]=useState('month');const [wallet,setWallet]=useState('all');
  const [granularity,setGranularity]=useState<Granularity>('month');const [chosen,setChosen]=useState('');
  const selectedWallet=wallet==='all'||store.wallets.some(w=>w.id===wallet)?wallet:'all';
  const result=useMemo(()=>report(store.items,range,selectedWallet),[store.items,range,selectedWallet]);
  const points=useMemo(()=>trend(result.selected,range,granularity),[result.selected,range,granularity]);
  const active=points.find(p=>p.period===chosen)??points.slice().reverse().find(p=>p.count>0)??points[points.length-1];
  const max=Math.max(1,...points.map(p=>Math.max(p.income,p.expense)));
  const error=rangeError(draft);const total=result.totals;const top=result.categories[0];const score=result.health;
  function choosePreset(value:string){setMode(value);if(value!=='custom'){const next=preset(value);setDraft(next);setRange(next);setChosen('');}}
  return <div className="insights-page">
    <Panel title="Reporting controls" subtitle="Explore recorded income and expenses across any wallet.">
      <form className="insight-filters" onSubmit={e=>{e.preventDefault();if(!error){setRange({...draft});setChosen('');}}}>
        <label>Period<select value={mode} onChange={e=>choosePreset(e.target.value)}><option value="month">Month to date</option><option value="90">Last 90 days</option><option value="year">Year to date</option><option value="custom">Custom range</option></select></label>
        <label>From<input type="date" min="1900-01-01" max="9999-12-31" value={draft.start} required onChange={e=>{setMode('custom');setDraft({...draft,start:e.target.value});}}/></label>
        <label>To<input type="date" min="1900-01-01" max="9999-12-31" value={draft.end} required onChange={e=>{setMode('custom');setDraft({...draft,end:e.target.value});}}/></label>
        <label>Wallet<select value={selectedWallet} onChange={e=>{setWallet(e.target.value);setChosen('');}}><option value="all">All wallets</option>{store.wallets.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        <button className="primary" disabled={!!error}>Apply range</button>
        {error&&<p className="warning insight-filter-error" role="alert">{error}</p>}
      </form>
      <p className="insight-caption">Showing {range.start} to {range.end} · {result.selected.length} recorded transactions. {result.prior?`Comparison: ${result.prior.start} to ${result.prior.end} (equal-length preceding period).`:'No supported preceding period.'}</p>
    </Panel>
    <section className="metrics insight-metrics" aria-label="Analytics summary">
      {[
        ['Net cash flow',money(total.balance),'Income minus expenses'],
        ['Income',money(total.income),change(result.incomeChange)],
        ['Expenses',money(total.expense),change(result.expenseChange)],
        ['Savings rate',total.savingsRate===null?'—':`${total.savingsRate.toFixed(1)}%`,'Net cash flow / income'],
      ].map(([label,value,detail],i)=><article className={`metric${i===0?' hero':''}`} key={label}><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon name={i===0?'wallet':i===1?'down':i===2?'up':'target'} size={19}/></span></div><strong>{value}</strong><small>{detail}</small></article>)}
    </section>
    <Panel title="Income & expense trends" subtitle="Select a period to inspect its recorded cash flow." action={<label className="insight-granularity">Group by <select value={granularity} onChange={e=>{setGranularity(e.target.value as Granularity);setChosen('');}}><option value="month">Month</option><option value="year">Year</option></select></label>}>
      <div className="legend insight-legend"><span><i className="dot income-dot"/>Income</span><span><i className="dot expense-dot"/>Expenses</span></div>
      {result.selected.length===0?<div className="empty-state"><Icon name="overview" size={32}/><strong>No transactions in this range</strong><p>Change the dates or wallet to explore recorded activity.</p></div>:<>
        <div className="insight-chart-scroll"><div className="insight-bars" style={{minWidth:Math.max(0,points.length*62)}}>{points.map(p=><button type="button" className={`insight-bar${active?.period===p.period?' selected':''}`} key={p.period} aria-pressed={active?.period===p.period} aria-label={`${p.period}: income ${money(p.income)}, expenses ${money(p.expense)}, net ${money(p.balance)}`} onClick={()=>setChosen(p.period)}><span className="insight-bar-pair"><i className="bar-income" style={{height:`${p.income/max*100}%`}}/><i className="bar-expense" style={{height:`${p.expense/max*100}%`}}/></span><small>{periodLabel(p.period)}</small></button>)}</div></div>
        {active&&<div className="insight-period-detail" aria-live="polite"><div><small>Selected period</small><strong>{active.period}</strong></div><div><small>Income</small><strong>{money(active.income)}</strong></div><div><small>Expenses</small><strong>{money(active.expense)}</strong></div><div><small>Net savings / cash flow</small><strong>{money(active.balance)}</strong></div></div>}
        <details className="contribution-history"><summary>View exact trend data</summary><div className="table-scroll"><table><thead><tr><th>Period</th><th>Income</th><th>Expenses</th><th>Net</th></tr></thead><tbody>{points.map(p=><tr key={p.period}><td>{p.period}</td><td>{money(p.income)}</td><td>{money(p.expense)}</td><td>{money(p.balance)}</td></tr>)}</tbody></table></div></details>
      </>}
    </Panel>
    <div className="insight-columns">
      <Panel title="Spending by category" subtitle="Share of expenses in the selected range.">{result.categories.length===0?<div className="empty-state"><Icon name="target" size={28}/><strong>No recorded expenses</strong></div>:<div className="insight-category-list">{result.categories.map(c=><div key={c.category}><div className="planning-row-head"><div><strong>{c.category}</strong><small>{c.count} transaction{c.count===1?'':'s'} · {c.share.toFixed(1)}%</small></div><strong>{money(c.paise)}</strong></div><div className="budget-track"><div style={{width:`${c.share}%`}}/></div></div>)}</div>}</Panel>
      <Panel title="Financial health score" subtitle="Illustrative cash-flow indicator, not a credit score.">{score===null?<div className="empty-state"><Icon name="target" size={32}/><strong>Not enough recorded income</strong><p>Record income to calculate the indicator.</p></div>:<><div className="insight-score"><div className="score-ring" style={{background:`conic-gradient(var(--accent) ${score.score}%,var(--track) 0)`}}><div><strong>{score.score}</strong><small>/ 100</small></div></div><div><strong>{score.score>=80?'Strong recorded cash flow':score.score>=50?'Mixed recorded cash flow':'Limited recorded cash flow'}</strong><p>Based only on transactions in this range.</p></div></div><div className="planning-list"><div className="planning-row"><div className="planning-row-head"><strong>Savings rate</strong><span>{score.savingsPoints}/60</span></div><small className="insight-caption">Full points at 20% or more net cash flow relative to income.</small></div><div className="planning-row"><div className="planning-row-head"><strong>Positive active months</strong><span>{score.consistencyPoints}/40</span></div><small className="insight-caption">{score.positiveMonths} of {score.activeMonths} months with activity ended positive (within selected dates).</small></div></div></>}<p className="insight-caption">A fixed demonstration heuristic; ignores assets, liabilities, unrecorded spending and personal circumstances. Partial months use only selected dates.</p></Panel>
    </div>
    <Panel title="Smart insights" subtitle="Calculated locally from your recorded activity, without an AI service.">
      <div className="insight-cards">
        <article><Icon name="wallet"/><h3>Cash-flow position</h3><p>{!result.selected.length?'No recorded activity for this selection.':total.balance>=0?`Recorded income exceeds or equals expenses, leaving ${money(total.balance)} net cash flow.`:`Recorded expenses exceed income by ${money(-total.balance)}.`}</p></article>
        <article><Icon name="target"/><h3>Largest expense category</h3><p>{top?`${top.category} accounts for ${top.share.toFixed(1)}% of expenses (${money(top.paise)}).`:'No expense category is available.'}</p></article>
        <article><Icon name="transactions"/><h3>Most frequent expense</h3><p>{result.frequent?`${result.frequent.category} has ${result.frequent.count} expense record${result.frequent.count===1?'':'s'}, the highest frequency among recorded categories.`:'No expense records to compare.'}</p></article>
        <article><Icon name="calendar"/><h3>Spending comparison</h3><p>{result.expenseChange===null?'No nonzero preceding-period expense baseline for a meaningful comparison.':result.expenseChange===0?'Recorded spending is unchanged compared with the preceding equal-length period.':`Recorded spending is ${Math.abs(result.expenseChange).toFixed(1)}% ${result.expenseChange>0?'higher':'lower'} than the preceding equal-length period.`}</p></article>
      </div>
      <p className="insight-caption">Transfers and opening balances are excluded from cash flow. Goal contributions and subscription reminders are not treated as expenses.</p>
    </Panel>
  </div>;
}
