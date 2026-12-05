import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {demoTransactions,isTransaction} from '../finance';
import type {Transaction} from '../finance';
import {migrate,isLedger,canDeleteWallet,transferError} from '../planning';
import type {Ledger,Wallet,Budget,Transfer} from '../planning';
const storageKey='finora.ledger.v3', legacyKey='finora.transactions.v1', themeKey='finora.theme.v1';
function readData():{ledger:Ledger;warning:string;blocked:boolean} {
  try {const raw=localStorage.getItem(storageKey);if(raw!==null){const parsed:unknown=JSON.parse(raw);if(isLedger(parsed))return {ledger:parsed,warning:'',blocked:false};throw new Error('Invalid ledger');}const legacy=localStorage.getItem(legacyKey);if(legacy===null)return {ledger:migrate(demoTransactions()),warning:'',blocked:false};const parsed:unknown=JSON.parse(legacy);if(Array.isArray(parsed)&&parsed.every(isTransaction)&&new Set(parsed.map(t=>t.id)).size===parsed.length)return {ledger:migrate(parsed),warning:'',blocked:false};throw new Error('Invalid legacy data');}catch{return {ledger:migrate([]),warning:'Saved data could not be read. Changes will stay in memory to protect the original browser records.',blocked:true};}
}
function readTheme(){try{return localStorage.getItem(themeKey)==='dark';}catch{return false;}}
type Store=Ledger&{warning:string;dark:boolean;toggleTheme:()=>void;save:(t:Transaction)=>void;remove:(id:string)=>void;saveWallet:(w:Wallet)=>string;removeWallet:(id:string)=>string;saveBudget:(b:Budget)=>string;removeBudget:(id:string)=>void;addTransfer:(t:Transfer)=>string;removeTransfer:(id:string)=>void;notice:string;dismiss:()=>void};
const Context=createContext<Store|null>(null);
export function FinanceProvider({children}:{children:ReactNode}) {
  const [initial]=useState(readData);const [ledger,setLedger]=useState(initial.ledger);const [warning,setWarning]=useState(initial.warning);const [dirty,setDirty]=useState(false);const [dark,setDark]=useState(readTheme);const [notice,setNotice]=useState('');
  useEffect(()=>{if(!dirty||initial.blocked)return;try{localStorage.setItem(storageKey,JSON.stringify(ledger));setWarning('');}catch{setWarning('Changes are in memory only: browser storage is unavailable or full.');}},[ledger,dirty,initial.blocked]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem(themeKey,dark?'dark':'light');}catch{/* theme still works in memory */}},[dark]);
  useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),4200);return()=>window.clearTimeout(timer);},[notice,ledger]);
  function update(next:Ledger,message:string){setLedger(next);setDirty(true);setNotice(message);}
  function save(t:Transaction){const exists=ledger.items.some(x=>x.id===t.id);const item={...t,walletId:t.walletId??ledger.wallets[0]!.id};update({...ledger,items:exists?ledger.items.map(x=>x.id===t.id?item:x):[...ledger.items,item]},exists?'Transaction updated.':'Transaction added.');}
  function remove(id:string){update({...ledger,items:ledger.items.filter(x=>x.id!==id)},'Transaction deleted.');}
  function saveWallet(w:Wallet){if(ledger.wallets.some(x=>x.id!==w.id&&x.name.toLowerCase()===w.name.toLowerCase()))return 'A wallet with this name already exists.';const wallets=ledger.wallets.some(x=>x.id===w.id)?ledger.wallets.map(x=>x.id===w.id?w:x):[...ledger.wallets,w];const next={...ledger,wallets};if(!isLedger(next))return 'Check the wallet details.';update(next,'Wallet saved.');return '';}
  function removeWallet(id:string){if(!canDeleteWallet(ledger,id))return 'Keep at least one wallet. Wallets with transactions or transfers cannot be deleted.';update({...ledger,wallets:ledger.wallets.filter(w=>w.id!==id)},'Wallet deleted.');return '';}
  function saveBudget(b:Budget){if(ledger.budgets.some(x=>x.id!==b.id&&x.month===b.month&&x.category===b.category))return 'A budget already exists for this category and month.';const budgets=ledger.budgets.some(x=>x.id===b.id)?ledger.budgets.map(x=>x.id===b.id?b:x):[...ledger.budgets,b];const next={...ledger,budgets};if(!isLedger(next))return 'Check the budget details.';update(next,'Budget saved.');return '';}
  function removeBudget(id:string){update({...ledger,budgets:ledger.budgets.filter(b=>b.id!==id)},'Budget deleted.');}
  function addTransfer(t:Transfer){const error=transferError(ledger,t);if(error)return error;const next={...ledger,transfers:[...ledger.transfers,t]};if(!isLedger(next))return 'Check the transfer details.';update(next,'Transfer recorded.');return '';}
  function removeTransfer(id:string){update({...ledger,transfers:ledger.transfers.filter(t=>t.id!==id)},'Transfer deleted.');}
  return <Context.Provider value={{...ledger,warning,dark,toggleTheme:()=>setDark(v=>!v),save,remove,saveWallet,removeWallet,saveBudget,removeBudget,addTransfer,removeTransfer,notice,dismiss:()=>setNotice('')}}>{children}</Context.Provider>;
}
export function useFinance(){const store=useContext(Context);if(!store)throw new Error('FinanceProvider missing');return store;}
