import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {demoTransactions,isTransaction} from '../finance';
import type {Transaction} from '../finance';
const storageKey='finora.transactions.v1';
const themeKey='finora.theme.v1';
function readData():{items:Transaction[];warning:string} {
  try { const raw=localStorage.getItem(storageKey); if(raw===null)return {items:demoTransactions(),warning:''}; const parsed:unknown=JSON.parse(raw); if(Array.isArray(parsed)&&parsed.every(isTransaction)&&new Set(parsed.map(t=>t.id)).size===parsed.length)return {items:parsed,warning:''}; return {items:[],warning:'Saved data could not be read. It will not be overwritten until you make a change.'}; } catch {return {items:[],warning:'Saved data is unavailable. Changes may not persist.'};}
}
function readTheme(){try{return localStorage.getItem(themeKey)==='dark';}catch{return false;}}
type Store={items:Transaction[];warning:string;dark:boolean;toggleTheme:()=>void;save:(t:Transaction)=>void;remove:(id:string)=>void;notice:string;dismiss:()=>void};
const Context=createContext<Store|null>(null);
export function FinanceProvider({children}:{children:ReactNode}) {
  const [initial]=useState(readData); const [items,setItems]=useState(initial.items); const [warning,setWarning]=useState(initial.warning); const [dirty,setDirty]=useState(false); const [dark,setDark]=useState(readTheme); const [notice,setNotice]=useState('');
  useEffect(()=>{if(!dirty)return;try{localStorage.setItem(storageKey,JSON.stringify(items));setWarning('');}catch{setWarning('Changes are in memory only: browser storage is unavailable or full.');}},[items,dirty]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem(themeKey,dark?'dark':'light');}catch{/* theme still works in memory */}},[dark]);
  useEffect(()=>{if(!notice)return;const timer=window.setTimeout(()=>setNotice(''),4200);return()=>window.clearTimeout(timer);},[notice,items]);
  function save(t:Transaction){const exists=items.some(x=>x.id===t.id);setItems(old=>old.some(x=>x.id===t.id)?old.map(x=>x.id===t.id?t:x):[...old,t]);setDirty(true);setNotice(exists?'Transaction updated.':'Transaction added.');}
  function remove(id:string){setItems(old=>old.filter(x=>x.id!==id));setDirty(true);setNotice('Transaction deleted.');}
  return <Context.Provider value={{items,warning,dark,toggleTheme:()=>setDark(v=>!v),save,remove,notice,dismiss:()=>setNotice('')}}>{children}</Context.Provider>;
}
export function useFinance(){const store=useContext(Context);if(!store)throw new Error('FinanceProvider missing');return store;}
