// The private catalogue has its own authenticated, ciphertext-only cache.
const root=self.registration.scope
const files=["./","manifest.webmanifest","apple-touch-icon.png","studio-192.png","studio-512.png"].map(path=>new URL(path,root).href)
const prefix='room-studio-launch:'+root
const cacheName=prefix+'53cbbfcc5a319cc081d07e8ace69a7fd2c6b85f16098eb0df0a0f81e291d23bb'

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const request=event.request
  if(request.method!=='GET')return
  const url=new URL(request.url)
  url.hash=''
  const path=url.href===root+'index.html'?root:url.href
  if(!files.includes(path))return
  event.respondWith(fetch(request).catch(async error=>{
    const saved=await caches.match(path,{cacheName})
    if(saved)return saved
    throw error
  }))
})
