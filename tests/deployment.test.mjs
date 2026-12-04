import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base='https://example.github.io/motmix/';
const source=fs.readFileSync(new URL('../web/sw.js',import.meta.url),'utf8');
function worker(){
 const listeners={},store=new Map(),loaded=[];let offline=false;
 const caches={keys:async()=>[...store.keys()],delete:async key=>store.delete(key),open:async key=>{
  if(!store.has(key))store.set(key,new Map());const items=store.get(key);
  return {addAll:async urls=>{for(const url of urls){loaded.push(url);const relative=url.slice(base.length)||'index.html';assert.ok(fs.existsSync(new URL('../web/'+relative,import.meta.url)),relative);items.set(url,new Response(relative));}},put:async(request,response)=>items.set(typeof request==='string'?request:request.url,response),match:async request=>items.get(typeof request==='string'?request:request.url)?.clone()};
 },match:async request=>{const key=typeof request==='string'?request:request.url;for(const items of store.values())if(items.has(key))return items.get(key).clone();}};
 vm.runInNewContext(source,{URL,Response,caches,fetch:async()=>{if(offline)throw new Error('Offline');return new Response('online');},self:{location:base+'sw.js',addEventListener:(name,cb)=>listeners[name]=cb,skipWaiting:async()=>{},clients:{claim:async()=>{}}}});
 return {store,loaded,offline:()=>offline=true,run:async name=>{const pending=[];listeners[name]({waitUntil:p=>pending.push(p)});await Promise.all(pending);},request:async url=>{let response;const pending=[];listeners.fetch({request:{method:'GET',url,mode:'navigate'},respondWith:p=>response=p,waitUntil:p=>pending.push(p)});const result=await response;await Promise.all(pending);return result;}};
}
test('all install assets and manifest URLs work under a GitHub project subpath',async()=>{
 const w=worker();await w.run('install');assert.ok(w.loaded.length>=21);assert.ok(w.loaded.every(url=>url.startsWith(base)));
 const manifest=JSON.parse(fs.readFileSync(new URL('../web/manifest.webmanifest',import.meta.url)));
 for(const href of [manifest.start_url,manifest.scope,...manifest.icons.map(icon=>icon.src)])assert.ok(new URL(href,base).href.startsWith(base));
 for(const icon of manifest.icons)assert.ok(fs.existsSync(new URL('../web/'+icon.src,import.meta.url)));
});
test('updating one MotMix deployment preserves other repositories offline caches',async()=>{
 const w=worker();await w.run('install');const current=[...w.store.keys()][0];
 const previous=current+'-previous';w.store.set(previous,new Map());
 const other='motmix-v1-other-project';w.store.set(other,new Map());
 await w.run('activate');assert.ok(w.store.has(current));assert.ok(w.store.has(other),'Another repository cache must survive');assert.equal(w.store.has(previous),false);
});
test('offline app and dictionary requests resolve from the cached project subpath',async()=>{
 const w=worker();await w.run('install');await w.run('activate');w.offline();
 assert.equal(await (await w.request(base)).text(),'index.html');assert.equal(await (await w.request(base+'data/fr.json')).text(),'data/fr.json');
 for(const lang of ['fr','en'])assert.equal(await (await w.request(base+'data/'+lang+'-inflected.json')).text(),'data/'+lang+'-inflected.json');
 assert.equal(await w.request('https://example.github.io/unrelated/'),undefined);
});
