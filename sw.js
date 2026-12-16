// Тренування — service worker: застосунок працює без інтернету, оновлюється, коли мережа є.
const V='v2';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','fonts/fonts.css','fonts/inter-cyr.woff2','fonts/inter-lat.woff2','fonts/oswald-cyr.woff2','fonts/oswald-lat.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('core-'+V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('core-')&&k!=='core-'+V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // сторінка: спершу мережа (щоб бачити оновлення), без мережі або при помилці — з кешу
 // інші сторінки сайту (напр. privacy.html) — звичайно з мережі, не під ключем index.html (аудит безпеки)
 const app=u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname);
 if(r.mode==='navigate'&&!app)return;
 if(app&&(r.mode==='navigate'||u.pathname.endsWith('/index.html'))){
  // якщо сайт відповів помилкою (наприклад, його вимкнули) — показати збережену версію, а не помилку
  e.respondWith(fetch(r).then(res=>{if(!res.ok)return caches.match('index.html').then(h=>h||res);const c=res.clone();caches.open('core-'+V).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html')));return}
 // відео: з кешу, а якщо немає — завантажити й зберегти (запити з Range віддаємо з мережі)
 if(u.origin===location.origin&&u.pathname.includes('/video/')){
  if(r.headers.get('range'))return;
  e.respondWith(caches.open('media').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res}))));return}
 // шрифти та інше: кеш, оновлюється у фоні
 e.respondWith(caches.open('rt').then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})));
});
