import {validDate, summarize, spending} from './finance.ts';
import type {Transaction} from './finance.ts';
import {percentChange} from './analytics.ts';

export type DateRange = {start:string; end:string};
export type Granularity = 'month'|'year';
const DAY = 86400000;
const ms = (date:string) => Date.parse(`${date}T00:00:00Z`);
const iso = (time:number) => new Date(time).toISOString().slice(0,10);
export function rangeError(range:DateRange):string {
  if(!validDate(range.start)||!validDate(range.end)||range.start<'1900-01-01'||range.end<'1900-01-01') return 'Enter valid dates from 1900 onwards.';
  if(range.start>range.end) return 'Start date must be on or before the end date.';
  if((ms(range.end)-ms(range.start))/DAY+1>3660) return 'Choose a range of up to 3,660 days.';
  return '';
}
export function priorRange(range:DateRange):DateRange|null {
  if(rangeError(range)) return null;
  const length=ms(range.end)-ms(range.start)+DAY;
  const start=iso(ms(range.start)-length);
  if(start<'1900-01-01') return null;
  return {start,end:iso(ms(range.start)-DAY)};
}
export function selectRange(items:Transaction[],range:DateRange,wallet='all') {
  if(rangeError(range)) return [];
  return items.filter(t=>t.date>=range.start&&t.date<=range.end&&(wallet==='all'||t.walletId===wallet));
}
export function trend(items:Transaction[],range:DateRange,granularity:Granularity) {
  if(rangeError(range)) return [];
  const length=granularity==='year'?4:7;
  const first=new Date(`${range.start.slice(0,length)}${granularity==='year'?'-01-01':'-01'}T00:00:00Z`);
  const last=range.end.slice(0,length);
  const buckets=new Map<string,{period:string;income:number;expense:number;count:number;balance:number}>();
  while(first.toISOString().slice(0,length)<=last){
    const period=first.toISOString().slice(0,length);
    buckets.set(period,{period,income:0,expense:0,count:0,balance:0});
    if(first.getUTCFullYear()===9999&&(granularity==='year'||first.getUTCMonth()===11))break;
    first.setUTCMonth(first.getUTCMonth()+(granularity==='year'?12:1));
  }
  for(const item of selectRange(items,range)){
    const bucket=buckets.get(item.date.slice(0,length));
    if(bucket){bucket[item.kind]+=item.paise;bucket.count++;bucket.balance=bucket.income-bucket.expense;}
  }
  return [...buckets.values()];
}
export function healthScore(items:Transaction[],range:DateRange) {
  const selected=selectRange(items,range);const totals=summarize(selected);
  const active=trend(selected,range,'month').filter(p=>p.count>0);
  if(totals.income===0||!active.length) return null;
  const savingsPoints=Math.round(60*Math.max(0,Math.min(1,totals.balance/totals.income/.2)));
  const positiveMonths=active.filter(p=>p.balance>0).length;
  const consistencyPoints=Math.round(40*positiveMonths/active.length);
  return {score:savingsPoints+consistencyPoints,savingsPoints,consistencyPoints,positiveMonths,activeMonths:active.length};
}
export function report(items:Transaction[],range:DateRange,wallet='all') {
  const selected=selectRange(items,range,wallet);const totals=summarize(selected);
  const prior=priorRange(range);const previous=prior?selectRange(items,prior,wallet):[];
  const previousTotals=summarize(previous);
  const categories=spending(selected).map(c=>({...c,count:selected.filter(t=>t.kind==='expense'&&t.category===c.category).length,share:totals.expense?100*c.paise/totals.expense:0}));
  const frequent=[...categories].sort((a,b)=>b.count-a.count||b.paise-a.paise)[0]??null;
  return {selected,totals,prior,previousCount:previous.length,previousTotals,categories,frequent,health:healthScore(selected,range),incomeChange:percentChange(totals.income,previousTotals.income),expenseChange:percentChange(totals.expense,previousTotals.expense)};
}
