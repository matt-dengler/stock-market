const scope=self.registration.scope,key=scope+'deck-462',home=scope+'index.html'
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
async function latest(){
 const response=await fetch(home+'?md='+Date.now(),{cache:'no-store'})
 if(!response.ok||!response.headers.get('Content-Type')?.includes('text/html')||!(await response.clone().text()).includes('Market data · V'))throw Error('Page unavailable')
 try{await (await caches.open(key)).put(home,response.clone())}catch{}
 return response
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 await Promise.allSettled([latest(),...['180.png','192.png','512.png','app.webmanifest'].map(async path=>(await caches.open(key)).add(scope+path))])
})()))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||!r.url.startsWith(scope))return
 u.search='';u.hash=''
 if(r.mode==='navigate'&&[scope,home].includes(u.href)){
 const load=latest()
 event.waitUntil(load.catch(()=>{}))
 event.respondWith((async()=>{
 const fallback=async()=>await caches.match(home,{cacheName:key})||await caches.match(home)
 try{return await Promise.race([load,new Promise(resolve=>setTimeout(resolve,1800))])||await fallback()||await load}
 catch{return await fallback()||Response.error()}
 })())
 }else if(['180.png','192.png','512.png','app.webmanifest'].some(p=>scope+p===u.href)){
 event.respondWith(caches.match(r,{cacheName:key}).then(a=>a||fetch(r)))
 }
})
