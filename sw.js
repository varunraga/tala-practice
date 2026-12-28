// Keeps the page and what it has played so far on the phone, so it opens without internet next time.
const CACHE = 'tala-practice-v1';
self.addEventListener('install', e=>{ self.skipWaiting(); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  const r = e.request, u = new URL(r.url);
  if(r.method!=='GET' || u.origin!==location.origin) return;
  if(r.mode==='navigate' || u.pathname.endsWith('/tala.html')){
    // the page: the newest when online, the kept copy when not
    e.respondWith(fetch(r).then(res=>{ const c = res.clone(); caches.open(CACHE).then(k=>k.put('tala.html', c)); return res; }).catch(()=>caches.match('tala.html', {ignoreSearch:true})));
    return;
  }
  // pictures and sounds never change under the same name: kept copy first
  e.respondWith(caches.match(r).then(m=>m || fetch(r).then(res=>{ if(res.ok){ const c = res.clone(); caches.open(CACHE).then(k=>k.put(r, c)); } return res; })));
});
