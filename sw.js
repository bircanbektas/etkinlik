/* Farkındalık ve Gelişim Grubu — çevrimdışı destek (service worker)
   Strateji: önce internetten en güncel sayfa; internet yoksa son kaydedilen kopya.
   Firebase / Google istekleri hiç önbelleğe alınmaz (kayıtlar hep canlı). */
const SURUM = 'fg-etkinlik-v1';
const DOSYALAR = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || new URL(istek.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(istek)
      .then((cevap) => {
        if (cevap.ok) { const kopya = cevap.clone(); caches.open(SURUM).then((c) => c.put(istek, kopya)); }
        return cevap;
      })
      .catch(() => caches.match(istek).then((k) => k || caches.match('./index.html')))
  );
});
