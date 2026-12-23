// Primero intenta la versión nueva; si la red tarda más de 4 segundos o falla, abre la última guardada.
const C = 'mesa-1', PIEZAS = ['./', 'peerjs.min.js', 'letras/alegreya-400.woff2', 'letras/alegreya-500i.woff2', 'letras/alegreyasans-500.woff2', 'letras/alegreyasans-700.woff2', 'letras/grenzegotisch-500.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => Promise.all(PIEZAS.map(p => c.add(p).catch(() => { }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('mesa-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const llave = /\/(index\.html)?$/.test(u.pathname) ? self.registration.scope : u.origin + u.pathname;
  const red = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(llave, k)); } return r; });
  const copia = caches.match(llave), tarde = new Promise(si => setTimeout(si, 4000)).then(() => copia).then(r => r || red);
  e.respondWith(Promise.race([red, tarde]).catch(() => copia.then(r => r || Response.error())));
  e.waitUntil(red.catch(() => { }));
});
