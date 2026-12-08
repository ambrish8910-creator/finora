import test from 'node:test';
import assert from 'node:assert/strict';
import {isThemePreference,parseThemePreference,resolveDark,oppositeTheme,storageSummary} from '../src/preferences.ts';
import {migrate,DEFAULT_WALLET} from '../src/planning.ts';
import {extendLedger} from '../src/recurring.ts';

test('theme preference preserves existing choices and safely defaults invalid values',()=>{
  for(const mode of ['light','dark','system']){assert.equal(isThemePreference(mode),true);assert.equal(parseThemePreference(mode),mode);}
  for(const mode of [null,undefined,'','auto',true,{}]){assert.equal(isThemePreference(mode),false);assert.equal(parseThemePreference(mode),'light');}
});
test('system theme follows both device states while manual themes override them',()=>{
  for(const dark of [false,true]){assert.equal(resolveDark('system',dark),dark);assert.equal(resolveDark('light',dark),false);assert.equal(resolveDark('dark',dark),true);}
});
test('sidebar toggle selects the opposite explicit mode',()=>{
  assert.equal(oppositeTheme(resolveDark('system',true)),'light');assert.equal(oppositeTheme(resolveDark('system',false)),'dark');
});
test('empty workspace storage counts include all collections and the default wallet',()=>{
  const l=extendLedger(migrate([]));assert.deepEqual(storageSummary(l),{transactions:0,wallets:1,transfers:0,budgets:0,goals:0,subscriptions:0,bytes:new TextEncoder().encode(JSON.stringify(l)).length});
});
test('storage summary counts each collection and computes UTF-8 size without mutating ledger',()=>{
  const l=extendLedger(migrate([{id:'t',date:'2026-12-01',kind:'expense',label:'Café ₹',category:'Food',paise:200,walletId:DEFAULT_WALLET}]));
  l.wallets.push({id:'cash',name:'Cash',type:'Cash',opening:50000});l.transfers.push({id:'move',from:'cash',to:DEFAULT_WALLET,paise:2500,date:'2026-12-01'});l.budgets.push({id:'b',category:'Food',month:'2026-12',limit:50000});l.goals.push({id:'g',name:'Laptop',target:20000,deadline:'2027-01-01',contributions:[]});l.subscriptions.push({id:'s',name:'Music',cycle:'Monthly',paise:100,nextDue:'2027-01-01',anchorDay:1});
  const before=JSON.stringify(l);const stats=storageSummary(l);assert.deepEqual(stats,{transactions:1,wallets:2,transfers:1,budgets:1,goals:1,subscriptions:1,bytes:new TextEncoder().encode(before).length});assert.equal(JSON.stringify(l),before);assert.ok(stats.bytes>before.length);
  l.goals=[];assert.equal(storageSummary(l).goals,0);
});
