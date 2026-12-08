/** Compare both storage keys before writing, including legacy workspaces. */
export const ledgerKey='finora.ledger.v3';
export const legacyKey='finora.transactions.v1';
export type StorageSnapshot={ledger:string|null;legacy:string|null};
type StoragePort=Pick<Storage,'getItem'|'setItem'>;
export function readSnapshot(storage:StoragePort):StorageSnapshot{return {ledger:storage.getItem(ledgerKey),legacy:storage.getItem(legacyKey)};}
export function sameSnapshot(a:StorageSnapshot,b:StorageSnapshot):boolean{return a.ledger===b.ledger&&a.legacy===b.legacy;}
export type WriteResult={ok:true;snapshot:StorageSnapshot}|{ok:false;reason:'conflict'|'unavailable'};
export function guardedWrite(storage:StoragePort,expected:StorageSnapshot|null,value:string):WriteResult{
  try{const current=readSnapshot(storage);if(!expected||!sameSnapshot(current,expected))return {ok:false,reason:'conflict'};storage.setItem(ledgerKey,value);return {ok:true,snapshot:{...current,ledger:value}};}catch{return {ok:false,reason:'unavailable'};}
}
