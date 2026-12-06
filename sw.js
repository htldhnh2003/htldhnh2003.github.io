/* Hiếu Studio: lưu sẵn app để mở khi mất mạng. Mỗi lần ra bản mới phải đổi VERSION. */
const VERSION='hs-20261206.2';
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
// 4.0.0: nội dung nhắc được app khóa trước khi gửi lên máy chủ; khóa nằm trong IndexedDB của máy này
const khoa=()=>new Promise(ok=>{try{const r=indexedDB.open('hs-khoa',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onerror=()=>ok(null);
  r.onsuccess=()=>{try{const db=r.result,q=db.transaction('k').objectStore('k').get('nhac');q.onsuccess=()=>{db.close();ok(q.result||null)};q.onerror=()=>{db.close();ok(null)}}catch(x){ok(null)}}}catch(x){ok(null)}});
async function moKhoa(d){if(typeof d.e!=='string')return d;
  try{const u=Uint8Array.from(atob(d.e.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12),additionalData:new TextEncoder().encode(d.g)},await khoa(),u.slice(12));
    return{...JSON.parse(new TextDecoder().decode(p)),g:d.g}}catch(x){return{g:d.g,b:'Có lịch nhắc đến giờ. Mở app để xem.'}}}
self.addEventListener('push',e=>{let d={};try{d=e.data.json()||{}}catch(x){}
  e.waitUntil(moKhoa(d).then(m=>self.registration.showNotification(m.t||'Hiếu Studio',{body:m.b||'Có mục đến giờ',icon:'icon-192.png',tag:m.g||'hs-nhac'})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
