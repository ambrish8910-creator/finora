import {createContext,useContext,useEffect,useRef,useState} from 'react';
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
import {ledgerKey,legacyKey,readSnapshot,sameSnapshot,guardedWrite} from '../storage';
import type {StorageSnapshot} from '../storage';
const themeKey='finora.theme.v1';
const conflictMessage='Financial records changed in another tab. This tab is now read-only. Close the editing tab, then reload to use the latest saved records.';
const writerMessage='Another Finora tab has editing access. Close that tab and reload this workspace before editing.';
const storageMessage='Browser storage is unavailable or full. The requested change was not saved. Export a backup and retry.';
function readData():{ledger:ExtendedLedger;warning:string;blocked:boolean;snapshot:StorageSnapshot|null} {
  let snapshot:StorageSnapshot|null=null;
  try{snapshot=readSnapshot(localStorage);const raw=snapshot.ledger;const legacy=snapshot.legacy;if(raw!==null){const upgraded=upgradeLedger(JSON.parse(raw));if(upgraded)return {ledger:upgraded,warning:'',blocked:false,snapshot};throw new Error('Invalid ledger');}if(legacy===null)return {ledger:extendLedger(migrate(demoTransactions())),warning:'',blocked:false,snapshot};const parsed:unknown=JSON.parse(legacy);if(Array.isArray(parsed)&&parsed.every(isTransaction)&&new Set(parsed.map(t=>t.id)).size===parsed.length)return {ledger:extendLedger(migrate(parsed)),warning:'',blocked:false,snapshot};throw new Error('Invalid legacy data');}catch{return {ledger:extendLedger(migrate([])),warning:'Saved data could not be read. Restore a valid backup or reset explicitly to recover; existing browser data will not be overwritten automatically.',blocked:true,snapshot};}
}
const systemThemeQuery='(prefers-color-scheme: dark)';
function readTheme():ThemePreference{try{return parseThemePreference(localStorage.getItem(themeKey));}catch{return 'light';}}
function readSystemDark(){return typeof window.matchMedia==='function'&&window.matchMedia(systemThemeQuery).matches;}
type Store=ExtendedLedger&{blocked:boolean;conflicted:boolean;writeAccess:'pending'|'ready'|'readonly';replaceLedger:(next:ExtendedLedger)=>string;importItems:(items:Transaction[])=>string;warning:string;dark:boolean;theme:ThemePreference;setTheme:(theme:ThemePreference)=>void;toggleTheme:()=>void;save:(t:Transaction)=>string;remove:(id:string)=>void;saveWallet:(w:Wallet)=>string;removeWallet:(id:string)=>string;saveBudget:(b:Budget)=>string;removeBudget:(id:string)=>void;addTransfer:(t:Transfer)=>string;removeTransfer:(id:string)=>void;saveGoal:(g:Goal)=>string;removeGoal:(id:string)=>void;saveSubscription:(s:Subscription)=>string;removeSubscription:(id:string)=>void;markPaid:(id:string)=>string;notice:string;dismiss:()=>void};
const Context=createContext<Store|null>(null);
export function FinanceProvider({children}:{children:ReactNode}) {
  const [initial]=useState(readData);const [ledger,setLedger]=useState(initial.ledger);const [warning,setWarning]=useState(initial.warning);const snapshot=useRef(initial.snapshot);const conflict=useRef(false);const conflictReason=useRef(conflictMessage);const [conflicted,setConflicted]=useState(false);const access=useRef<'pending'|'ready'|'readonly'>('pending');const [writeAccess,setWriteAccess]=useState<'pending'|'ready'|'readonly'>('pending');const [blocked,setBlocked]=useState(initial.blocked);const [theme,setTheme]=useState(readTheme);const [systemDark,setSystemDark]=useState(readSystemDark);const dark=resolveDark(theme,systemDark);const [notice,setNotice]=useState('');
  function markConflict(message=conflictMessage){conflictReason.current=message;conflict.current=true;access.current='readonly';setWriteAccess('readonly');setConflicted(true);setWarning(message);setNotice('');}
  useEffect(()=>{function check(e:StorageEvent){if(e.storageArea!==localStorage||!(e.key===ledgerKey||e.key===legacyKey||e.key===null))return;try{if(!snapshot.current||!sameSnapshot(snapshot.current,readSnapshot(localStorage)))markConflict();}catch{setWarning(storageMessage);}}window.addEventListener('storage',check);return()=>window.removeEventListener('storage',check);},[]);
  // Hold a single writer lock per origin where Web Locks are supported.
  // Delay the request to avoid a transient lock from StrictMode's probe effect.
  useEffect(()=>{let stopped=false;let release:(()=>void)|undefined;
    const ready=()=>{if(!stopped&&!conflict.current){access.current='ready';setWriteAccess('ready');}};
    const timer=window.setTimeout(()=>{if(stopped)return;if(!navigator.locks){ready();return;}
      void navigator.locks.request('finora-ledger-writer-v1',{mode:'exclusive',ifAvailable:true},async lock=>{if(stopped)return;if(!lock){markConflict(writerMessage);return;}ready();await new Promise<void>(resolve=>{release=resolve;});}).catch(()=>{if(!stopped)ready();});
    },0);
    return()=>{stopped=true;window.clearTimeout(timer);release?.();};
  },[]);
  useEffect(()=>{if(typeof window.matchMedia!=='function')return;const media=window.matchMedia(systemThemeQuery);const sync=()=>setSystemDark(media.matches);if(typeof media.addEventListener==='function'){media.addEventListener('change',sync);sync();return()=>media.removeEventListener('change',sync);}if(typeof media.addListener==='function'){media.addListener(sync);sync();return()=>media.removeListener(sync);}sync();},[]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';},[dark]);
  useEffect(()=>{try{localStorage.setItem(themeKey,theme);}catch{/* theme still works in memory */}},[theme]);
  useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),4200);return()=>window.clearTimeout(timer);},[notice,ledger]);
  function persist(next:ExtendedLedger,message:string,recovery=false):string{
    if(conflict.current)return conflictReason.current;
    if(access.current!=='ready'){const text='Workspace write access is initializing. Try again.';setWarning(text);return text;}
    if(blocked&&!recovery){const text='Restore a valid backup or reset the workspace before editing.';setWarning(text);return text;}
    if(!isExtendedLedger(next)){const text='Invalid financial data. No records were changed.';setWarning(text);return text;}
    if(!snapshot.current){setWarning(storageMessage);return storageMessage;}
    let result:ReturnType<typeof guardedWrite>;try{result=guardedWrite(localStorage,snapshot.current,JSON.stringify(next));}catch{setWarning(storageMessage);return storageMessage;}
    if(!result.ok){if(result.reason==='conflict'){markConflict();return conflictMessage;}setWarning(storageMessage);setNotice('');return storageMessage;}
    snapshot.current=result.snapshot;setLedger(next);setBlocked(false);setWarning('');setNotice(message);return '';
  }
  function update(next:ExtendedLedger,message:string){return persist(next,message);}
  function replaceLedger(next:ExtendedLedger){return persist(next,'Workspace data replaced.',true);}
  function importItems(items:Transaction[]){if(blocked)return 'Restore a valid backup or reset the workspace before importing.';try{return persist(importInto(ledger,items),`${items.length} transaction(s) imported.`);}catch(e){return e instanceof Error?e.message:'Import failed. No records were changed.';}}
  function save(t:Transaction){const exists=ledger.items.some(x=>x.id===t.id);const item={...t,walletId:t.walletId??ledger.wallets[0]!.id};return update({...ledger,items:exists?ledger.items.map(x=>x.id===t.id?item:x):[...ledger.items,item]},exists?'Transaction updated.':'Transaction added.');}
  function remove(id:string){update({...ledger,items:ledger.items.filter(x=>x.id!==id)},'Transaction deleted.');}
  function saveWallet(w:Wallet){if(ledger.wallets.some(x=>x.id!==w.id&&x.name.toLowerCase()===w.name.toLowerCase()))return 'A wallet with this name already exists.';const wallets=ledger.wallets.some(x=>x.id===w.id)?ledger.wallets.map(x=>x.id===w.id?w:x):[...ledger.wallets,w];const next={...ledger,wallets};if(!isLedger(next))return 'Check the wallet details.';return update(next,'Wallet saved.');}
  function removeWallet(id:string){if(!canDeleteWallet(ledger,id))return 'Keep at least one wallet. Wallets with transactions or transfers cannot be deleted.';return update({...ledger,wallets:ledger.wallets.filter(w=>w.id!==id)},'Wallet deleted.');}
  function saveBudget(b:Budget){if(ledger.budgets.some(x=>x.id!==b.id&&x.month===b.month&&x.category===b.category))return 'A budget already exists for this category and month.';const budgets=ledger.budgets.some(x=>x.id===b.id)?ledger.budgets.map(x=>x.id===b.id?b:x):[...ledger.budgets,b];const next={...ledger,budgets};if(!isLedger(next))return 'Check the budget details.';return update(next,'Budget saved.');}
  function removeBudget(id:string){update({...ledger,budgets:ledger.budgets.filter(b=>b.id!==id)},'Budget deleted.');}
  function addTransfer(t:Transfer){const error=transferError(ledger,t);if(error)return error;const next={...ledger,transfers:[...ledger.transfers,t]};if(!isLedger(next))return 'Check the transfer details.';return update(next,'Transfer recorded.');}
  function removeTransfer(id:string){update({...ledger,transfers:ledger.transfers.filter(t=>t.id!==id)},'Transfer deleted.');}
  function saveGoal(g:Goal){if(!isGoal(g))return 'Check the goal details.';const exists=ledger.goals.some(x=>x.id===g.id);return update({...ledger,goals:exists?ledger.goals.map(x=>x.id===g.id?g:x):[...ledger.goals,g]},'Savings goal updated.');}
  function removeGoal(id:string){update({...ledger,goals:ledger.goals.filter(g=>g.id!==id)},'Savings goal deleted.');}
  function saveSubscription(s:Subscription){if(!isSubscription(s))return 'Check the subscription details.';const exists=ledger.subscriptions.some(x=>x.id===s.id);return update({...ledger,subscriptions:exists?ledger.subscriptions.map(x=>x.id===s.id?s:x):[...ledger.subscriptions,s]},'Subscription saved.');}
  function removeSubscription(id:string){update({...ledger,subscriptions:ledger.subscriptions.filter(s=>s.id!==id)},'Subscription deleted.');}
  function markPaid(id:string){const s=ledger.subscriptions.find(x=>x.id===id);if(!s)return 'Subscription not found.';const nextDue=nextRenewal(s);if(!nextDue)return 'The next renewal is outside the supported date range.';return saveSubscription({...s,nextDue,lastPaid:dateKey()});}
  return <Context.Provider value={{...ledger,blocked,conflicted,writeAccess,replaceLedger,importItems,warning,dark,theme,setTheme,toggleTheme:()=>setTheme(oppositeTheme(dark)),save,remove,saveWallet,removeWallet,saveBudget,removeBudget,addTransfer,removeTransfer,saveGoal,removeGoal,saveSubscription,removeSubscription,markPaid,notice,dismiss:()=>setNotice('')}}>{children}</Context.Provider>;
}
export function useFinance(){const store=useContext(Context);if(!store)throw new Error('FinanceProvider missing');return store;}
