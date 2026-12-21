self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share'))return e.respondWith((async()=>{
    const form=await r.formData(),box=await caches.open('inbox');let n=0;
    for(const f of form.getAll('files'))await box.put('./inbox/'+Date.now()+'-'+n++,new Response(f,{headers:{'x-name':encodeURIComponent(f.name),'content-type':f.type}}));
    return Response.redirect('./?shared',303);
  })());
  if(r.method!=='GET')return;
  e.respondWith((async()=>{
    const c=await caches.open('app');
    try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}
    catch(x){return(await c.match(r,{ignoreSearch:true}))||Response.error()}
  })());
});
