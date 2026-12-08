import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
test('offline build uses actual assets, excludes private files and changes cache version on content change',()=>{
  const root=mkdtempSync(join(tmpdir(),'finora-offline-'));
  try{mkdirSync(join(root,'dist','assets'),{recursive:true});mkdirSync(join(root,'scripts'));writeFileSync(join(root,'dist','index.html'),'<html>shell</html>');writeFileSync(join(root,'dist','assets','index-abcd.js'),'console.log(1)');writeFileSync(join(root,'dist','private.json'),'private');copyFileSync(resolve('scripts/sw.template.js'),join(root,'scripts','sw.template.js'));
    const build=()=>{execFileSync(process.execPath,[resolve('scripts/build-offline.mjs')],{cwd:root});return readFileSync(join(root,'dist','sw.js'),'utf8');};
    const first=build();assert.match(first,/assets\/index-abcd\.js/);assert.doesNotMatch(first,/private\.json|__CACHE_VERSION__|__PRECACHE_FILES__/);assert.equal(first,build());writeFileSync(join(root,'dist','assets','index-abcd.js'),'console.log(2)');assert.notEqual(first,build());
  }finally{rmSync(root,{recursive:true,force:true});}
});
