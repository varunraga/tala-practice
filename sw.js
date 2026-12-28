// Keeps the page and what it has played so far on the phone, so it opens without internet next time.
const CACHE = 'tala-practice-v1';
self.addEventListener('install', e=>{ self.skipWaiting(); });
self.addEventListener('activate', e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e=>{
  const r = e.request, u = new URL(r.url);
  if(r.method!=='GET' || u.origin!==location.origin) return;
  if(r.mode==='navigate' || /\.html$/.test(u.pathname)){
    // the page: the newest when online, the kept copy when not
    // each ready-made tala has its own page, so the kept copy is stored under that page's own address
    e.respondWith(fetch(r).then(res=>{ if(res.ok){ const c = res.clone(); caches.open(CACHE).then(k=>k.put(u.pathname, c)); } return res; }).catch(()=>caches.open(CACHE).then(k=>k.match(u.pathname)).then(m=>m || caches.match('tala.html', {ignoreSearch:true}))));
    return;
  }
  // pictures and sounds never change under the same name: kept copy first
  e.respondWith(caches.match(r).then(m=>m || fetch(r).then(res=>{ if(res.ok){ const c = res.clone(); caches.open(CACHE).then(k=>k.put(r, c)); } return res; })));
});
