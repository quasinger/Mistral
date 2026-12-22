const CACHE='lernreise-v11';
const ASSETS=[
 './',
 './index.html',
 './styles.css',
 './manifest.webmanifest',
 './icon.svg',
 './icon-192.png',
 './icon-512.png',
 './icon-maskable-512.png',
 './avatar-princess.svg',
 './avatar-fairy.svg',
 './js/registry.js',
 './js/i18n.js',
 './js/profiles.js',
 './js/progress.js',
 './js/audio.js',
 './js/exercise-module.js',
 './js/math.js',
 './js/french-sentences.js',
 './js/french-sentences-cp.js',
 './js/french-reading.js',
 './js/phonics-content.js',
 './js/phonics-content-cp.js',
 './js/phonics.js',
 './js/grammar-content.js',
 './js/grammar.js',
 './js/numbers-content.js',
 './js/numbers-content-cp.js',
 './js/numbers.js',
 './js/number-line-content.js',
 './js/number-line-module.js',
 './js/number-line.js',
 './js/logic-content.js',
 './js/logic-content-cp.js',
 './js/logic-blocks.js',
 './js/logic-module.js',
 './js/logic.js',
 './js/quicklearn-module.js',
 './js/quicklearn.js',
 './js/offline.js',
 './js/app.js'
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('lernreise-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cached=await caches.match(event.request);
  if(cached)return cached;
  try{
   const response=await fetch(event.request);
   if(response.ok){
    const cache=await caches.open(CACHE);
    await cache.put(event.request,response.clone());
   }
   return response;
  }catch(error){
   if(event.request.mode==='navigate')return caches.match('./index.html');
   throw error;
  }
 })());
});
