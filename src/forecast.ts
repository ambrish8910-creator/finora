import {validDate,forMonth,summarize} from './finance.ts';
import type {Transaction} from './finance.ts';
import {validMonth} from './planning.ts';
import {goalProgress} from './recurring.ts';
import type {ExtendedLedger,Subscription} from './recurring.ts';

export type EventKind='income'|'expense'|'transfer'|'renewal'|'goal';
export type CalendarEvent={id:string;date:string;kind:EventKind;label:string;detail:string;paise:number};
export function shiftMonth(month:string,offset:number):string|null {
  if(!validMonth(month)||!Number.isInteger(offset))return null;
  const index=Number(month.slice(0,4))*12+Number(month.slice(5,7))-1+offset;
  if(index<1900*12||index>=10000*12)return null;
  return `${Math.floor(index/12)}-${String(index%12+1).padStart(2,'0')}`;
}
export function monthDays(month:string){
  if(!validMonth(month))return {offset:0,dates:[] as string[]};
  const year=Number(month.slice(0,4)),m=Number(month.slice(5,7));
  const days=new Date(Date.UTC(year,m,0)).getUTCDate();
  return {offset:(new Date(Date.UTC(year,m-1,1)).getUTCDay()+6)%7,dates:Array.from({length:days},(_,i)=>`${month}-${String(i+1).padStart(2,'0')}`)};
}
export function renewalInMonth(s:Subscription,month:string):string|null{
  if(!validMonth(month)||month<s.nextDue.slice(0,7))return null;
  if(month===s.nextDue.slice(0,7))return s.nextDue;
  if(s.cycle==='Yearly'&&month.slice(5,7)!==s.nextDue.slice(5,7))return null;
  const last=monthDays(month).dates.length;
  return `${month}-${String(Math.min(last,s.anchorDay)).padStart(2,'0')}`;
}
export function calendarEvents(ledger:ExtendedLedger,month:string,today:string):CalendarEvent[]{
  if(!validMonth(month))return [];
  const wallet=(id:string|undefined)=>ledger.wallets.find(w=>w.id===id)?.name??'Wallet';
  const items:CalendarEvent[]=forMonth(ledger.items,month).map(t=>({id:`transaction:${t.id}`,date:t.date,kind:t.kind,label:t.label,detail:`${t.category} · ${wallet(t.walletId)}`,paise:t.paise}));
  for(const t of ledger.transfers)if(t.date.startsWith(`${month}-`))items.push({id:`transfer:${t.id}`,date:t.date,kind:'transfer',label:'Wallet transfer',detail:`${wallet(t.from)} → ${wallet(t.to)}`,paise:t.paise});
  for(const s of ledger.subscriptions){const date=renewalInMonth(s,month);if(date)items.push({id:`renewal:${s.id}`,date,kind:'renewal',label:s.name,detail:date===s.nextDue?(date<today?'Overdue renewal':'Next scheduled renewal'):'Projected renewal · assuming schedule continues',paise:s.paise});}
  for(const g of ledger.goals)if(g.deadline.startsWith(`${month}-`)){const progress=goalProgress(g,today);items.push({id:`goal:${g.id}`,date:g.deadline,kind:'goal',label:g.name,detail:`Goal deadline · ${progress.status} · remaining amount`,paise:progress.remaining});}
  return items.sort((a,b)=>a.date.localeCompare(b.date)||a.kind.localeCompare(b.kind)||a.id.localeCompare(b.id));
}
export function calendarTotals(events:CalendarEvent[]){return events.reduce((a,e)=>{if(e.kind==='income'||e.kind==='expense')a[e.kind]+=e.paise;else if(e.kind==='renewal')a.renewals+=e.paise;return a;},{income:0,expense:0,renewals:0});}
export function baseline(items:Transaction[],today:string){
  const month=validDate(today)?shiftMonth(today.slice(0,7),-1):null;
  const selected=month?forMonth(items,month):[];
  const totals=summarize(selected);
  return {month,count:selected.length,income:totals.income,expense:totals.expense};
}
export const MAX_AMOUNT=99999999999;
export type Scenario={income:number;expense:number;starting:number;months:number;incomeChange:number;expenseReduction:number};
export function scenarioError(s:Scenario){
  if(![s.income,s.expense,s.starting].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX_AMOUNT))return 'Enter nonnegative amounts up to ₹99,99,99,999.99.';
  if(!Number.isInteger(s.months)||s.months<1||s.months>36)return 'Choose a horizon of 1–36 months.';
  if(!Number.isInteger(s.incomeChange)||s.incomeChange< -100||s.incomeChange>100||!Number.isInteger(s.expenseReduction)||s.expenseReduction< -100||s.expenseReduction>100)return 'Changes must be whole percentages from −100 to 100.';
  return '';
}
export function projection(s:Scenario){
  if(scenarioError(s))return null;
  const adjustedIncome=Math.round(s.income*(100+s.incomeChange)/100);
  const adjustedExpense=Math.round(s.expense*(100-s.expenseReduction)/100);
  const baseNet=s.income-s.expense,scenarioNet=adjustedIncome-adjustedExpense;
  const points=Array.from({length:s.months+1},(_,month)=>({month,base:s.starting+baseNet*month,scenario:s.starting+scenarioNet*month}));
  return {adjustedIncome,adjustedExpense,baseNet,scenarioNet,baseEnd:s.starting+baseNet*s.months,scenarioEnd:s.starting+scenarioNet*s.months,improvement:(scenarioNet-baseNet)*s.months,points};
}
export function parseNonnegativePaise(value:string):number|null{
  const m=/^(\d{1,9})(?:\.(\d{1,2}))?$/.exec(value.trim());
  if(!m)return null;
  return Number(m[1])*100+Number((m[2]??'').padEnd(2,'0'));
}
