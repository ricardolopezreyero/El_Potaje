// RLR · El Potaje · service worker de la app de pedidos — Ricardo López Reyero
// Sube VERSION cada vez que cambie la app.
const VERSION = 'potaje-pedir-v10';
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
  e.respondWith(caches.match(r).then(hit => { const red = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then(k => k.put(r, c)); } return res; }).catch(() => hit); return hit || red; }));
});
