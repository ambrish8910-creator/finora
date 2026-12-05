import {validDate} from './finance.ts';
import {isLedger} from './planning.ts';
import type {Ledger} from './planning.ts';
export type Contribution = {id:string;date:string;paise:number};
export type Goal = {id:string;name:string;target:number;deadline:string;contributions:Contribution[]};
export const cycles=['Monthly','Yearly'] as const;
export type Subscription = {id:string;name:string;paise:number;cycle:typeof cycles[number];nextDue:string;anchorDay:number;lastPaid?:string};
export type ExtendedLedger=Ledger&{goals:Goal[];subscriptions:Subscription[]};
const validId=(s:unknown):s is string=>typeof s==='string'&&s.length>0;
const nameOk=(s:unknown):s is string=>typeof s==='string'&&s.trim().length>0&&s.length<=60;
const positive=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0&&n<=99999999999;
const dateOk=(d:unknown):d is string=>typeof d==='string'&&d>='1900-01-01'&&validDate(d);
const unique=(xs:{id:string}[])=>new Set(xs.map(x=>x.id)).size===xs.length;
export function extendLedger(l:Ledger):ExtendedLedger{return {...l,goals:[],subscriptions:[]};}
export function isGoal(g:unknown):g is Goal{if(!g||typeof g!=='object')return false;const x=g as Goal;return validId(x.id)&&nameOk(x.name)&&positive(x.target)&&dateOk(x.deadline)&&Array.isArray(x.contributions)&&x.contributions.every(c=>c&&validId(c.id)&&dateOk(c.date)&&positive(c.paise))&&unique(x.contributions)&&Number.isSafeInteger(x.contributions.reduce((s,c)=>s+c.paise,0));}
export function isSubscription(s:unknown):s is Subscription{if(!s||typeof s!=='object')return false;const x=s as Subscription;return validId(x.id)&&nameOk(x.name)&&positive(x.paise)&&cycles.includes(x.cycle)&&dateOk(x.nextDue)&&Number.isInteger(x.anchorDay)&&x.anchorDay>=1&&x.anchorDay<=31&&(x.lastPaid===undefined||dateOk(x.lastPaid));}
export function isExtendedLedger(v:unknown):v is ExtendedLedger{if(!isLedger(v))return false;const x=v as ExtendedLedger;return Array.isArray(x.goals)&&x.goals.every(isGoal)&&unique(x.goals)&&Array.isArray(x.subscriptions)&&x.subscriptions.every(isSubscription)&&unique(x.subscriptions);}
export function upgradeLedger(v:unknown):ExtendedLedger|null{if(isExtendedLedger(v))return v;if(isLedger(v)&&!('goals' in v)&&!('subscriptions' in v))return extendLedger(v);return null;}
export function goalProgress(g:Goal,today:string){const saved=g.contributions.reduce((s,c)=>s+c.paise,0);const remaining=Math.max(0,g.target-saved);const months=(Number(g.deadline.slice(0,4))-Number(today.slice(0,4)))*12+Number(g.deadline.slice(5,7))-Number(today.slice(5,7))+1;return {saved,remaining,percent:saved/g.target*100,monthly:remaining===0?0:g.deadline<=today?null:Math.ceil(remaining/Math.max(1,months)),status:remaining===0?'Complete':g.deadline<today?'Overdue':g.deadline===today?'Due today':'In progress'};}
export function daysUntil(date:string,today:string){return Math.round((Date.parse(`${date}T00:00:00Z`)-Date.parse(`${today}T00:00:00Z`))/86400000);}
export function nextRenewal(s:Subscription):string|null{const y=Number(s.nextDue.slice(0,4)),m=Number(s.nextDue.slice(5,7));const index=y*12+m-1+(s.cycle==='Monthly'?1:12);const year=Math.floor(index/12),month=index%12+1;if(year>9999)return null;const last=new Date(Date.UTC(year,month,0)).getUTCDate();return `${String(year).padStart(4,'0')}-${String(month).padStart(2,'0')}-${String(Math.min(last,s.anchorDay)).padStart(2,'0')}`;}
export function renewalLabel(s:Subscription,today:string){const d=daysUntil(s.nextDue,today);return d<0?`${-d} day${d===-1?'':'s'} overdue`:d===0?'Due today':`Due in ${d} day${d===1?'':'s'}`;}
export function subscriptionCosts(list:Subscription[]){const annual=list.reduce((a,s)=>a+s.paise*(s.cycle==='Monthly'?12:1),0);return {annual,monthly:Math.round(annual/12)};}
