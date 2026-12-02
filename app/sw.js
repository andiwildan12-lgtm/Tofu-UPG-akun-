// Menyimpan semua file game di tablet supaya bisa dimainkan tanpa internet.
const VERSION = 'tuttutbrum-v2';
const VOICES = ['halo', 'mau_kemana', 'kereta', 'merah', 'hijau', 'kucing', 'ayam', 'sapi', 'kambing', 'bebek',
  'palang', 'bis_datang', 'pintu', 'satu', 'dua', 'tiga', 'berangkat', 'klakson', 'sein', 'hujan',
  'kotor', 'busa', 'semprot', 'bersih', 'kemana', 'cilukba', 'ambulans', 'pemadam', 'motor',
  'pesawat', 'kapal', 'sepeda', 'petepete', 'tebak', 'betul', 'bobo', 'st_kereta', 'st_bis',
  'st_cuci', 'st_terowongan', 'st_kota'];
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/main.js', 'js/audio.js', 'js/art.js',
  'js/scenes/home.js', 'js/scenes/kereta.js', 'js/scenes/bis.js', 'js/scenes/cuci.js',
  'js/scenes/terowongan.js', 'js/scenes/kota.js', 'js/scenes/bobo.js',
  'fonts/baloo-2-latin-600-normal.woff2', 'fonts/baloo-2-latin-800-normal.woff2',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  ...VOICES.map((v) => `audio/${v}.mp3`),
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
