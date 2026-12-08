import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Model the header difference observed in Chromium's preview-server trace.
// The real browser test still exercises CacheStorage and offline reload.
function setup(){
  const origin='http://localhost:4173';
  const files=['index.html','assets/index-test.js','assets/index-test.css'];
  const entries=new Map<string,{body:string;origin:string|null}>();
  const listeners=new Map<string,(event:any)=>void>();
  let networkAttempts=0;
  const cache={
    async addAll(requests:Request[]){for(const req of requests)entries.set(req.url,{body:req.url,origin:req.headers.get('Origin')});},
    async match(input:Request|string,options?:{ignoreVary?:boolean}){
      const url=typeof input==='string'?input:input.url;
      const saved=entries.get(url);
      if(!saved)return undefined;
      const requestOrigin=typeof input==='string'?null:input.headers.get('Origin');
      if(!options?.ignoreVary&&requestOrigin!==saved.origin)return undefined;
      return saved.body;
    }
  };
  const source=readFileSync('scripts/sw.template.js','utf8').replace('__CACHE_VERSION__',JSON.stringify('finora-shell-test')).replace('__PRECACHE_FILES__',JSON.stringify(files));
  runInNewContext(source,{URL,Request,self:{registration:{scope:origin+'/'},addEventListener:(name:string,fn:(event:any)=>void)=>listeners.set(name,fn)},caches:{open:async()=>cache},fetch:async()=>{networkAttempts++;throw new Error('offline');}});
  async function install(){let done:Promise<unknown>|undefined;listeners.get('install')!({waitUntil:(p:Promise<unknown>)=>{done=p;}});await done;}
  function dispatch(url:string,method='GET',mode='cors'){
    let response:Promise<string>|undefined;
    const request={url,method,mode,headers:new Headers({Origin:origin})};
    listeners.get('fetch')!({request,respondWith:(p:Promise<string>)=>{response=p;}});
    return response;
  }
  return {origin,install,dispatch,networkAttempts:()=>networkAttempts};
}

test('offline worker serves public precached modules and styles despite Vary: Origin',async()=>{
  const worker=setup();await worker.install();
  for(const file of ['assets/index-test.js','assets/index-test.css']){
    const url=worker.origin+'/'+file;
    assert.equal(await worker.dispatch(url),url);
  }
  assert.equal(await worker.dispatch(worker.origin+'/','GET','navigate'),worker.origin+'/index.html');
  assert.equal(worker.networkAttempts(),0);
});

test('offline worker does not intercept private, cross-origin, query-modified or non-GET requests',async()=>{
  const worker=setup();await worker.install();
  for(const url of [worker.origin+'/private.json',worker.origin+'/assets/index-test.js?other=1','https://elsewhere.example/assets/index-test.js'])assert.equal(worker.dispatch(url),undefined);
  assert.equal(worker.dispatch(worker.origin+'/assets/index-test.js','POST'),undefined);
  assert.equal(worker.networkAttempts(),0);
});
