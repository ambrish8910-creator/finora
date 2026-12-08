import {isTransaction,parsePaise} from './finance.ts';
import type {Transaction} from './finance.ts';
import {isExtendedLedger,upgradeLedger} from './recurring.ts';
import type {ExtendedLedger} from './recurring.ts';
export const MAX_FILE_BYTES=2*1024*1024;
export const MAX_BACKUP_BYTES=16*1024*1024;
const headers=['date','kind','label','category','amount','walletId'] as const;
const unsafe=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]|^'/;
function protect(s:string){return unsafe.test(s)?`'${s}`:s;}
function unprotect(s:string){return s.startsWith("'")&&unsafe.test(s.slice(1))?s.slice(1):s;}
function cell(s:string){return `"${protect(s).replaceAll('"','""')}"`;}
export function csvExport(items:Transaction[]){return [headers.join(','),...items.map(t=>[t.date,t.kind,t.label,t.category,(t.paise/100).toFixed(2),t.walletId??''].map(cell).join(','))].join('\r\n')+'\r\n';}
export function csvTemplate(walletId:string){return headers.join(',')+'\r\n'+['2026-12-01','expense','Example groceries','Food','125.50',walletId].map(cell).join(',')+'\r\n';}
export function parseCsv(text:string):string[][]{
  if(new TextEncoder().encode(text).length>MAX_FILE_BYTES)throw new Error('File exceeds 2 MB.');
  const rows:string[][]=[];let row:string[]=[],value='',quoted=false,closed=false;
  const field=()=>{row.push(value);value='';closed=false;if(row.length>32)throw new Error('Too many columns.');};
  const end=()=>{field();if(row.some(x=>x!==''))rows.push(row);row=[];if(rows.length>10001)throw new Error('Import supports up to 10,000 records.');};
  const input=text.replace(/^\uFEFF/,'');
  for(let i=0;i<input.length;i++){const c=input[i]!;if(quoted){if(c==='"'){if(input[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}else value+=c;continue;}
    if(c===','){field();continue;}if(c==='\r'||c==='\n'){if(c==='\r'&&input[i+1]==='\n')i++;end();continue;}
    if(closed)throw new Error('Unexpected text after closing quote.');if(c==='"'){if(value!=='')throw new Error('Unexpected quote in CSV field.');quoted=true;}else value+=c;
  }if(quoted)throw new Error('Unclosed quoted CSV field.');if(row.length||value||closed)end();return rows;
}
const fingerprint=(t:Transaction)=>JSON.stringify([t.date,t.kind,t.label,t.category,t.paise,t.walletId]);
export function previewCsv(text:string,ledger:ExtendedLedger,makeId:()=>string):{items:Transaction[];duplicates:number}{
  const rows=parseCsv(text);const header=rows.shift();if(!header||header.length!==headers.length||!headers.every((h,i)=>header[i]===h))throw new Error('CSV headers must be date,kind,label,category,amount,walletId. Use the template.');
  const seen=new Set(ledger.items.map(fingerprint)),ids=new Set(ledger.items.map(t=>t.id)),wallets=new Set(ledger.wallets.map(w=>w.id));const items:Transaction[]=[];let duplicates=0;
  rows.forEach((row,i)=>{if(row.length!==headers.length)throw new Error(`Record ${i+1}: expected six columns.`);const [date,kind,label,category,amount,walletId]=row.map(unprotect);const paise=parsePaise(amount??'');const t={id:'preview',date,kind,label,category,paise,walletId};if(!isTransaction(t)||typeof walletId!=='string'||!wallets.has(walletId)||!category?.trim()||category.length>100)throw new Error(`Record ${i+1}: invalid date, type, description, category, amount or wallet ID.`);const key=fingerprint(t);if(seen.has(key)){duplicates++;return;}seen.add(key);const id=makeId();if(!id||ids.has(id))throw new Error('Could not create a unique transaction ID. Retry import.');ids.add(id);items.push({...t,id});});return {items,duplicates};
}
export function backupJson(ledger:ExtendedLedger){if(!isExtendedLedger(ledger))throw new Error('Invalid ledger.');const text=JSON.stringify({format:'finora-backup',version:1,ledger});if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw new Error('Backup exceeds 16 MB.');return text;}
export function readBackup(text:string):ExtendedLedger{if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw new Error('Backup exceeds 16 MB.');let value:unknown;try{value=JSON.parse(text);}catch{throw new Error('Invalid JSON file.');}if(!value||typeof value!=='object')throw new Error('Invalid backup.');const v=value as Record<string,unknown>;if(v.format==='finora-backup'){if(v.version!==1||!isExtendedLedger(v.ledger))throw new Error('Unsupported or invalid Finora backup.');return v.ledger;}const upgraded=upgradeLedger(value);if(!upgraded)throw new Error('Invalid Finora ledger.');return upgraded;}
export function importInto(ledger:ExtendedLedger,items:Transaction[]):ExtendedLedger{const seen=new Set(ledger.items.map(fingerprint));for(const t of items){const key=fingerprint(t);if(seen.has(key))throw new Error('Records changed since preview. Import the file again.');seen.add(key);}const next={...ledger,items:[...ledger.items,...items]};if(!isExtendedLedger(next))throw new Error('Import is no longer valid. Check wallet IDs and retry.');return next;}
