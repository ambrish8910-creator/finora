import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
// Run after Vite: include actual content-hashed bundles, not guessed asset names.
const root='dist';
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]))).flat();}
const files=(await walk(root)).map(p=>p.replaceAll('\\','/').slice(root.length+1)).filter(p=>p==='index.html'||p==='manifest.webmanifest'||p.startsWith('assets/')||p.startsWith('icons/')).sort();
if(!files.includes('index.html')||!files.some(p=>p.startsWith('assets/')&&p.endsWith('.js')))throw new Error('Missing Vite build output');
const template=await readFile('scripts/sw.template.js','utf8');const hash=createHash('sha256').update(template);
for(const file of files)hash.update(file).update(await readFile(join(root,file)));
const version=hash.digest('hex').slice(0,16);
const worker=template.replace('__CACHE_VERSION__',JSON.stringify(`finora-shell-${version}`)).replace('__PRECACHE_FILES__',JSON.stringify(files));
await writeFile(join(root,'sw.js'),worker);console.log(`Offline shell: ${files.length} assets, ${version}`);
