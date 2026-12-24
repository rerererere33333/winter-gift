const home=new URL('./',self.location.href).href,store='winter-gift-home-full99';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('winter-gift-home-1')])));
async function save(res){
 if(!res.ok||res.redirected||!(res.headers.get('content-type')||'').includes('text/html'))return;
 const html=await res.clone().text();
 if(!html.includes('content="full99"')||!html.trimEnd().endsWith('</html>'))return;
 const cache=await caches.open(store);
 await cache.put(home,res)
}
self.addEventListener('message',e=>{
 if(e.data!=='prime'||!e.source)return;
 const url=new URL(e.source.url);
 if(url.origin!==self.location.origin||![home,home+'index.html',home+'full.html'].includes(url.origin+url.pathname))return;
 url.hash='';
 e.waitUntil(fetch(url.href,{cache:'force-cache'}).then(save).catch(()=>{}))
});
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.mode!=='navigate'||req.method!=='GET'||![home,home+'index.html',home+'full.html'].includes(url.origin+url.pathname))return;
 const cached=caches.open(store).then(c=>c.match(home)).catch(()=>null)
 const network=fetch(req).then(res=>({res,copy:res.clone()})).catch(()=>null);
 e.waitUntil(network.then(pair=>pair&&save(pair.copy)).catch(()=>{}));
 e.respondWith((async()=>{
 const hit=await cached;
 if(hit)return hit;
 const pair=await network;
 return pair?pair.res:Response.error()
 })())
});
