// Keeps the app's own files for opening without a connection. Office data is never cached here
// (it stays in the phone's IndexedDB, inside the app), and Microsoft calls always go to the network.
const V = 'mutabi-1.0.2';
const FILES = ['./', 'index.html', 'app.js?v=1.0.2', 'app.css?v=1.0.2', 'manifest.webmanifest', 'icons/icon180.png', 'icons/icon192.png', 'icons/logo-gold.png', 'icons/icon128.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // the page itself: network first, so a new version arrives as soon as it is published
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
