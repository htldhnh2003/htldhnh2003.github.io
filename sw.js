/* Hiếu Studio: lưu sẵn app để mở khi mất mạng. Mỗi lần ra bản mới phải đổi VERSION. */
const VERSION='hs-20261129.12';
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('hs-')&&n!==VERSION&&n!=='hs-fonts').map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open('hs-fonts').then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));return}
  // dữ liệu Google và mọi địa chỉ khác đi thẳng ra mạng, không lưu lại
  if(u.origin!==self.location.origin)return;
  const base=new URL('./',self.location).pathname;
  const name=u.pathname===base?'index.html':u.pathname.startsWith(base)?u.pathname.slice(base.length):'';
  if(!FILES.includes(name))return;
  e.respondWith(caches.open(VERSION).then(async c=>(await c.match(name))||fetch(r)))});
// 3.4.0: thông báo do máy chủ đẩy xuống, hiện cả khi app đã đóng
self.addEventListener('push',e=>{let d={};try{d=e.data.json()||{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'Hiếu Studio',{body:d.b||'Có mục đến giờ',icon:'icon-192.png',tag:d.g||'hs-nhac'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
