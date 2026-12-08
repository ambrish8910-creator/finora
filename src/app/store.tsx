import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {demoTransactions,isTransaction} from '../finance';
import type {Transaction} from '../finance';
import {migrate,isLedger,canDeleteWallet,transferError} from '../planning';
import type {Wallet,Budget,Transfer} from '../planning';
import {extendLedger,upgradeLedger,isGoal,isSubscription,nextRenewal} from '../recurring';
import type {ExtendedLedger,Goal,Subscription} from '../recurring';
import {dateKey} from '../finance';
import {isExtendedLedger} from '../recurring';
import {importInto} from '../data';
import {parseThemePreference,resolveDark,oppositeTheme} from '../preferences';
import type {ThemePreference} from '../preferences';
const storageKey='finora.ledger.v3', legacyKey='finora.transactions.v1', themeKey='finora.theme.v1';
function readData():{ledger:ExtendedLedger;warning:string;blocked:boolean} {
  try {const raw=localStorage.getItem(storageKey);if(raw!==null){const parsed:unknown=JSON.parse(raw);const upgraded=upgradeLedger(parsed);if(upgraded)return {ledger:upgraded,warning:'',blocked:false};throw new Error('Invalid ledger');}const legacy=localStorage.getItem(legacyKey);if(legacy===null)return {ledger:extendLedger(migrate(demoTransactions())),warning:'',blocked:false};const parsed:unknown=JSON.parse(legacy);if(Array.isArray(parsed)&&parsed.every(isTransaction)&&new Set(parsed.map(t=>t.id)).size===parsed.length)return {ledger:extendLedger(migrate(parsed)),warning:'',blocked:false};throw new Error('Invalid legacy data');}catch{return {ledger:extendLedger(migrate([])),warning:'Saved data could not be read. Changes will stay in memory to protect the original browser records.',blocked:true};}
}
const systemThemeQuery='(prefers-color-scheme: dark)';
function readTheme():ThemePreference{try{return parseThemePreference(localStorage.getItem(themeKey));}catch{return 'light';}}
function readSystemDark(){return typeof window.matchMedia==='function'&&window.matchMedia(systemThemeQuery).matches;}
type Store=ExtendedLedger&{blocked:boolean;replaceLedger:(next:ExtendedLedger)=>string;importItems:(items:Transaction[])=>string;warning:string;dark:boolean;theme:ThemePreference;setTheme:(theme:ThemePreference)=>void;toggleTheme:()=>void;save:(t:Transaction)=>void;remove:(id:string)=>void;saveWallet:(w:Wallet)=>string;removeWallet:(id:string)=>string;saveBudget:(b:Budget)=>string;removeBudget:(id:string)=>void;addTransfer:(t:Transfer)=>string;removeTransfer:(id:string)=>void;saveGoal:(g:Goal)=>string;removeGoal:(id:string)=>void;saveSubscription:(s:Subscription)=>string;removeSubscription:(id:string)=>void;markPaid:(id:string)=>string;notice:string;dismiss:()=>void};
const Context=createContext<Store|null>(null);
export function FinanceProvider({children}:{children:ReactNode}) {
  const [initial]=useState(readData);const [ledger,setLedger]=useState(initial.ledger);const [warning,setWarning]=useState(initial.warning);const [dirty,setDirty]=useState(false);const [blocked,setBlocked]=useState(initial.blocked);const [theme,setTheme]=useState(readTheme);const [systemDark,setSystemDark]=useState(readSystemDark);const dark=resolveDark(theme,systemDark);const [notice,setNotice]=useState('');
  useEffect(()=>{if(!dirty||blocked)return;try{localStorage.setItem(storageKey,JSON.stringify(ledger));setWarning('');}catch{setWarning('Changes are in memory only: browser storage is unavailable or full.');}},[ledger,dirty,blocked]);
  useEffect(()=>{if(typeof window.matchMedia!=='function')return;const media=window.matchMedia(systemThemeQuery);const sync=()=>setSystemDark(media.matches);if(typeof media.addEventListener==='function'){media.addEventListener('change',sync);sync();return()=>media.removeEventListener('change',sync);}if(typeof media.addListener==='function'){media.addListener(sync);sync();return()=>media.removeListener(sync);}sync();},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';},[dark]);
  useEffect(()=>{try{localStorage.setItem(themeKey,theme);}catch{/* theme still works in memory */}},[theme]);
  useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),4200);return()=>window.clearTimeout(timer);},[notice,ledger]);
  function update(next:ExtendedLedger,message:string){setLedger(next);setDirty(true);setNotice(message);}
  function replaceLedger(next:ExtendedLedger){if(!isExtendedLedger(next))return 'Invalid replacement data.';try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{return 'Could not write browser storage. Existing records have not been replaced.';}setLedger(next);setDirty(false);setBlocked(false);setWarning('');setNotice('Workspace data replaced.');return '';}
  function importItems(items:Transaction[]){if(blocked)return 'Restore a valid backup or reset the workspace before importing.';try{const next=importInto(ledger,items);localStorage.setItem(storageKey,JSON.stringify(next));setLedger(next);setDirty(false);setWarning('');setNotice(`${items.length} transaction(s) imported.`);return '';}catch(e){return e instanceof Error?e.message:'Import failed. No records were changed.';}}
  function save(t:Transaction){const exists=ledger.items.some(x=>x.id===t.id);const item={...t,walletId:t.walletId??ledger.wallets[0]!.id};update({...ledger,items:exists?ledger.items.map(x=>x.id===t.id?item:x):[...ledger.items,item]},exists?'Transaction updated.':'Transaction added.');}
  function remove(id:string){update({...ledger,items:ledger.items.filter(x=>x.id!==id)},'Transaction deleted.');}
  function saveWallet(w:Wallet){if(ledger.wallets.some(x=>x.id!==w.id&&x.name.toLowerCase()===w.name.toLowerCase()))return 'A wallet with this name already exists.';const wallets=ledger.wallets.some(x=>x.id===w.id)?ledger.wallets.map(x=>x.id===w.id?w:x):[...ledger.wallets,w];const next={...ledger,wallets};if(!isLedger(next))return 'Check the wallet details.';update(next,'Wallet saved.');return '';}
  function removeWallet(id:string){if(!canDeleteWallet(ledger,id))return 'Keep at least one wallet. Wallets with transactions or transfers cannot be deleted.';update({...ledger,wallets:ledger.wallets.filter(w=>w.id!==id)},'Wallet deleted.');return '';}
  function saveBudget(b:Budget){if(ledger.budgets.some(x=>x.id!==b.id&&x.month===b.month&&x.category===b.category))return 'A budget already exists for this category and month.';const budgets=ledger.budgets.some(x=>x.id===b.id)?ledger.budgets.map(x=>x.id===b.id?b:x):[...ledger.budgets,b];const next={...ledger,budgets};if(!isLedger(next))return 'Check the budget details.';update(next,'Budget saved.');return '';}
  function removeBudget(id:string){update({...ledger,budgets:ledger.budgets.filter(b=>b.id!==id)},'Budget deleted.');}
  function addTransfer(t:Transfer){const error=transferError(ledger,t);if(error)return error;const next={...ledger,transfers:[...ledger.transfers,t]};if(!isLedger(next))return 'Check the transfer details.';update(next,'Transfer recorded.');return '';}
  function removeTransfer(id:string){update({...ledger,transfers:ledger.transfers.filter(t=>t.id!==id)},'Transfer deleted.');}
  function saveGoal(g:Goal){if(!isGoal(g))return 'Check the goal details.';const exists=ledger.goals.some(x=>x.id===g.id);update({...ledger,goals:exists?ledger.goals.map(x=>x.id===g.id?g:x):[...ledger.goals,g]},'Savings goal updated.');return '';}
  function removeGoal(id:string){update({...ledger,goals:ledger.goals.filter(g=>g.id!==id)},'Savings goal deleted.');}
  function saveSubscription(s:Subscription){if(!isSubscription(s))return 'Check the subscription details.';const exists=ledger.subscriptions.some(x=>x.id===s.id);update({...ledger,subscriptions:exists?ledger.subscriptions.map(x=>x.id===s.id?s:x):[...ledger.subscriptions,s]},'Subscription saved.');return '';}
  function removeSubscription(id:string){update({...ledger,subscriptions:ledger.subscriptions.filter(s=>s.id!==id)},'Subscription deleted.');}
  function markPaid(id:string){const s=ledger.subscriptions.find(x=>x.id===id);if(!s)return 'Subscription not found.';const nextDue=nextRenewal(s);if(!nextDue)return 'The next renewal is outside the supported date range.';return saveSubscription({...s,nextDue,lastPaid:dateKey()});}
  return <Context.Provider value={{...ledger,blocked,replaceLedger,importItems,warning,dark,theme,setTheme,toggleTheme:()=>setTheme(oppositeTheme(dark)),save,remove,saveWallet,removeWallet,saveBudget,removeBudget,addTransfer,removeTransfer,saveGoal,removeGoal,saveSubscription,removeSubscription,markPaid,notice,dismiss:()=>setNotice('')}}>{children}</Context.Provider>;
}
export function useFinance(){const store=useContext(Context);if(!store)throw new Error('FinanceProvider missing');return store;}
