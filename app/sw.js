// Menyimpan semua file game di tablet supaya bisa dimainkan tanpa internet.
const VERSION = 'tuttutbrum-v3';
const VOICES = ['halo', 'mau_kemana', 'kereta', 'merah', 'hijau', 'kucing', 'ayam', 'sapi', 'kambing', 'bebek',
  'palang', 'bis_datang', 'pintu', 'satu', 'dua', 'tiga', 'berangkat', 'klakson', 'sein', 'hujan',
  'kotor', 'busa', 'semprot', 'bersih', 'kemana', 'cilukba', 'ambulans', 'pemadam', 'motor',
  'pesawat', 'kapal', 'sepeda', 'petepete', 'tebak', 'betul', 'bobo', 'st_kereta', 'st_bis',
  'st_cuci', 'st_terowongan', 'st_kota',
  'puji1', 'puji2', 'puji3', 'puji4', 'puji5', 'puji6', 'puji7', 'puji8', 'puji9', 'puji10',
  'j_ayo', 'j_mulai', 'j_merah', 'j_sapi', 'j_sapi_pergi', 'j_stasiun', 'j_kapal', 'j_gelap', 'j_sampai', 'j_balon'];
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/main.js', 'js/audio.js', 'js/art.js',
  'js/scenes/home.js', 'js/scenes/kereta.js', 'js/scenes/bis.js', 'js/scenes/cuci.js',
  'js/scenes/terowongan.js', 'js/scenes/kota.js', 'js/scenes/bobo.js', 'js/scenes/jalan.js',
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
