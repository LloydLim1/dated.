const CACHE='dated-shell-v3';
const offlineAssets=['/fonts/tanker-regular.woff2','/fonts/satoshi-regular.woff2','/brand/dated-logo.svg','/icon.svg?v=3'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/offline.html',...offlineAssets])));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',event=>{
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).catch(()=>caches.match('/offline.html')));
  }else if(event.request.method==='GET' && offlineAssets.some(path=>event.request.url===self.location.origin+path)){
    event.respondWith(caches.match(event.request).then(response=>response||fetch(event.request)));
  }
});
