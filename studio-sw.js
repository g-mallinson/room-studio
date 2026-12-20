// The private catalogue has its own authenticated, ciphertext-only cache.
const root=self.registration.scope
const files=["./","manifest.webmanifest","apple-touch-icon.png","studio-192.png","studio-512.png"].map(path=>new URL(path,root).href)
const prefix='room-studio-launch:'+root
const cacheName=prefix+'a7af4b2d5a1d8a8ba83c4e2fbe90fa1a78d9ba05c62275a4202f90797f96b32b'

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
