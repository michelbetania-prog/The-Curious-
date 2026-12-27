self.addEventListener('install',e=>e.waitUntil(caches.open('curious2').then(c=>c.addAll(['/personaje.webp','/logo.svg','/offline.html']))))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request)||await caches.match('/offline.html')))})
