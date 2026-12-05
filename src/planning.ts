import {validDate,isTransaction,forMonth} from './finance.ts';
import type {Transaction} from './finance.ts';
export const DEFAULT_WALLET='default-wallet';
export const walletTypes=['Bank','Cash','Credit card','Other'] as const;
export type Wallet={id:string;name:string;type:typeof walletTypes[number];opening:number};
export type Transfer={id:string;from:string;to:string;paise:number;date:string};
export type Budget={id:string;month:string;category:string;limit:number};
export type Ledger={items:Transaction[];wallets:Wallet[];transfers:Transfer[];budgets:Budget[]};
const id=(v:unknown):v is string=>typeof v==='string'&&v.length>0;
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0&&v<=99999999999;
export function validMonth(v:string){return /^\d{4}-\d{2}$/.test(v)&&v>='1900-01'&&validDate(`${v}-01`);}
export function migrate(items:Transaction[]):Ledger{return {items:items.map(t=>({...t,walletId:DEFAULT_WALLET})),wallets:[{id:DEFAULT_WALLET,name:'Main wallet',type:'Bank',opening:0}],transfers:[],budgets:[]};}
export function walletBalance(ledger:Ledger,walletId:string){return (ledger.wallets.find(w=>w.id===walletId)?.opening??0)+ledger.items.reduce((s,t)=>s+(t.walletId===walletId?(t.kind==='income'?t.paise:-t.paise):0),0)+ledger.transfers.reduce((s,t)=>s+(t.to===walletId?t.paise:t.from===walletId?-t.paise:0),0);}
export function budgetUsage(items:Transaction[],budget:Budget){const spent=forMonth(items,budget.month).filter(t=>t.kind==='expense'&&t.category===budget.category).reduce((s,t)=>s+t.paise,0);return {spent,remaining:budget.limit-spent,percent:spent/budget.limit*100};}
export function canDeleteWallet(l:Ledger,walletId:string){return l.wallets.length>1&&l.wallets.some(w=>w.id===walletId)&&!l.items.some(t=>t.walletId===walletId)&&!l.transfers.some(t=>t.from===walletId||t.to===walletId);}
export function transferError(l:Ledger,t:Transfer):string {if(!positive(t.paise)||!validDate(t.date))return 'Enter a valid date and positive amount.';if(t.from===t.to||!l.wallets.some(w=>w.id===t.from)||!l.wallets.some(w=>w.id===t.to))return 'Choose two different wallets.';if(walletBalance(l,t.from)<t.paise)return 'The source wallet has insufficient recorded funds.';return '';}
export function isLedger(v:unknown):v is Ledger {if(!v||typeof v!=='object')return false;const l=v as Ledger;if(!Array.isArray(l.wallets)||!l.wallets.length||!Array.isArray(l.items)||!Array.isArray(l.transfers)||!Array.isArray(l.budgets))return false;
if(!l.wallets.every(w=>w&&id(w.id)&&typeof w.name==='string'&&w.name.trim().length>0&&w.name.length<=60&&walletTypes.includes(w.type)&&Number.isSafeInteger(w.opening)&&Math.abs(w.opening)<=99999999999))return false;
const ids=new Set(l.wallets.map(w=>w.id));if(ids.size!==l.wallets.length)return false;
if(!l.items.every(t=>isTransaction(t)&&typeof t.walletId==='string'&&ids.has(t.walletId))||!l.transfers.every(t=>t&&id(t.id)&&ids.has(t.from)&&ids.has(t.to)&&t.from!==t.to&&positive(t.paise)&&typeof t.date==='string'&&validDate(t.date))||!l.budgets.every(b=>b&&id(b.id)&&typeof b.category==='string'&&b.category.trim().length>0&&typeof b.month==='string'&&validMonth(b.month)&&positive(b.limit)))return false;
return [l.items,l.transfers,l.budgets].every(list=>new Set(list.map(x=>x.id)).size===list.length)&&new Set(l.budgets.map(b=>JSON.stringify([b.month,b.category]))).size===l.budgets.length;}
