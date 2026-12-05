import {useEffect,useState} from 'react';
export type View='overview'|'transactions';
function read():View {return window.location.hash.replace(/^#\/?/,'')==='transactions'?'transactions':'overview';}
export function useRoute(){const [view,setView]=useState<View>(read);useEffect(()=>{const update=()=>setView(read());window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);return view;}
