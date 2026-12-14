// RLR · El Potaje · service worker de la app de pedidos — Ricardo López Reyero
// Sube VERSION cada vez que cambie la app.
const VERSION = 'potaje-pedir-v15';
const BASE = ['/pedir/', '/pedir/catalogo.js', '/pedir/manifest.webmanifest', '/pedir/icono-192.png', '/pedir/icono-512.png', '/pedir/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// La página: primero la red (para ver lo último), si no hay señal, la guardada. Lo demás: guardado y se refresca atrás.
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put('/pedir/', c)); return res; }).catch(() => caches.match('/pedir/')));
    return;
  }
  // el menú trae precios y agotados del día: siempre primero la red
  if (new URL(r.url).pathname === '/pedir/catalogo.js') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); return res; }).catch(() => caches.match(r)));
    return;
  }
  e.respondWith(caches.match(r).then(hit => { const red = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; }).catch(() => hit); return hit || red; }));
});

// Aviso «tu pedido está listo»: el push llega vacío y aquí se pide el texto al servidor con el endpoint de este teléfono
self.addEventListener('push', e => {
  e.waitUntil((async () => {
    let d = { t: 'Tu pedido de El Potaje está listo', b: 'Ya está empacado y listo para entregar. Estaciónate en la bahía y toca «Llegué».', url: '/pedir/', tag: 'potaje' };
    try { const s = await self.registration.pushManager.getSubscription(); const r = await fetch('/api/avisos/ultimo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: s && s.endpoint }) }); if (r.ok) { const x = await r.json(); if (x.t) d = { ...d, ...x }; } } catch (_) {}
    await self.registration.showNotification(d.t, { body: d.b, icon: '/pedir/icono-192.png', badge: '/pedir/icono-192.png', tag: d.tag, renotify: true, vibrate: [200, 100, 200], data: { url: d.url } });
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.includes('/pedir/')); return c ? c.focus() : self.clients.openWindow((e.notification.data && e.notification.data.url) || '/pedir/'); }));
});
