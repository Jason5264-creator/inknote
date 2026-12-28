const V='inknote-v73';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./tpl/breast-bw.jpg','./tpl/breast-bw-plan.jpg','./tpl/breast-color.jpg','./tpl/breast-plan.jpg','./tpl/breast-surgery.jpg','./tpl/breast-us.jpg','./tpl/thyroid.jpg','./tpl/schedule.jpg','./tpl/thyroid-open.jpg','./tpl/thyroid-baba.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='inknote-share').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share-target')){e.respondWith((async()=>{try{const fd=await r.formData(),c=await caches.open('inknote-share');let i=0;
    for(const f of fd.getAll('files')){if(f&&typeof f!=='string')await c.put('./__share/'+(i++),new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||'')}}))}
    const tx=[fd.get('title'),fd.get('text'),fd.get('url')].filter(v=>typeof v==='string'&&v.trim()).join('\n');if(!i&&tx)await c.put('./__share/text',new Response(tx,{headers:{'x-name':'__text__'}}))}catch(err){}
    return Response.redirect(new URL('./?share=1',self.registration.scope).href,303)})());return}
  if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.hostname==='api.anthropic.com')return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(new Request(r,{cache:'no-cache'})).catch(()=>fetch(r)).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html')));return}
  if(u.origin===location.origin||/(^|\.)fonts\.(googleapis|gstatic)\.com$|^cdnjs\.cloudflare\.com$|^cdn\.jsdelivr\.net$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
