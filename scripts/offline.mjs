import { readdir, readFile, writeFile, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
await copyFile('THIRD_PARTY_NOTICES.md', 'dist/third-party-notices.txt')
const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => (e.parentPath + '/' + e.name).replace(/^dist\//, ''))
  .sort()
const digest = createHash('sha256')
for (const file of files) digest.update(await readFile('dist/' + file))
const version = digest.digest('hex').slice(0, 14)
const sw = `const scope=self.registration.scope;
const prefix='petit-studio:'+scope+':';
const cacheName=prefix+'${version}';
const files=${JSON.stringify(files)}.map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName).map(key=>caches.delete(key)))),self.clients.claim()])));
self.addEventListener('message',event=>{if(event.data==='activate')self.skipWaiting()});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||!req.url.startsWith(scope))return;
if(req.mode==='navigate'){event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(new URL('index.html',scope).href))||fetch(req)));return}
if(files.includes(req.url))event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(req.url, {ignoreVary:true}))||fetch(req)))});
`
await writeFile('dist/sw.js', sw)
console.log('Precached ' + files.length + ' assets · ' + version)
