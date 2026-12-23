const key=self.registration.scope+'deck-3'

self.addEventListener('install',e=>e.waitUntil(
  caches.open(key)
    .then(c=>c.addAll([
      './',
      './index.html',
      './180.png',
      './192.png',
      './512.png',
      './app.webmanifest'
    ]))
    .then(()=>self.skipWaiting())
))

self.addEventListener('activate',e=>e.waitUntil(
  self.clients.claim()
))

self.addEventListener('fetch',e=>{
  if(e.request.method==='GET' &&
     e.request.url.startsWith(self.registration.scope)){
    e.respondWith(
      fetch(e.request).catch(async()=>
        await (await caches.open(key)).match(
          e.request,{ignoreSearch:true}
        ) || Response.error()
      )
    )
  }
})
