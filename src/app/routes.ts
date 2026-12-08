import {useEffect,useState} from 'react';
export type View='overview'|'transactions'|'budgets'|'wallets'|'goals'|'subscriptions'|'analytics'|'calendar'|'simulator'|'settings';
function read():View {const v=window.location.hash.replace(/^#\/?/,'');return v==='transactions'||v==='budgets'||v==='wallets'||v==='goals'||v==='subscriptions'||v==='analytics'||v==='calendar'||v==='simulator'||v==='settings'?v:'overview';}
export function useRoute(){const [view,setView]=useState<View>(read);useEffect(()=>{const update=()=>setView(read());window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);return view;}
