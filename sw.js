const cache='khv-v2'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(async c=>{
 let r=await fetch('./',{cache:'reload'}),s=await r.clone().text()
 await c.addAll([...(s.includes('release.js')?['release.js','style.css']:[]),'city.bin','blocks.bin','land.bin','icon.png','app.webmanifest',...Array.from(s.matchAll(/"(.\/assets\/[^"]+)"/g),v=>v[1])])
 await c.put('./',r);await self.skipWaiting()
}))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||await caches.match('./')))}
