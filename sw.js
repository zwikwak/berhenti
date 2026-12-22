// Service worker sederhana: supaya aplikasi bisa dibuka tanpa internet.
// Naikkan angka versi di NAMA_CACHE setiap kali mengubah file aplikasi.
const NAMA_CACHE = 'berhenti-v5';
const FILE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './pdf/jspdf.umd.min.js', './pdf/jspdf.plugin.autotable.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAMA_CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== NAMA_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  // Hanya file milik aplikasi ini. Kiriman ke Google Sheet tidak disentuh.
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(r, { ignoreSearch: true }).then(tersimpan => {
      const jaringan = fetch(r)
        .then(res => {
          if (res.ok) { const salinan = res.clone(); caches.open(NAMA_CACHE).then(c => c.put(r, salinan)); }
          return res;
        })
        .catch(() => tersimpan);
      return tersimpan || jaringan;
    })
  );
});
