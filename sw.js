// Lưu sẵn toàn bộ app để mở được khi mất mạng.
// Mỗi bản mới: đổi PHIEN_BAN (bộ kiểm bắt khớp với app.js) và thêm tệp mới vào TEP (bộ kiểm bắt thiếu).
const PHIEN_BAN = '0.9.1';
const KHO_DEM = 'phanxa-' + PHIEN_BAN;
const TEP = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './noi-dung.js',
  './man-hoi-dap.js',
  './man-cung-me.js',
  './man-danh-may.js',
  './man-on-tap.js',
  './man-sao-luu.js',
  './man-giao-trinh.js',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './du-lieu/giao-trinh.json',
  './js/cham-bai.js',
  './js/chon-giong.js',
  './js/cung-me.js',
  './js/danh-may.js',
  './js/do-tre.js',
  './js/duyet.js',
  './js/giao-trinh.js',
  './js/giong.js',
  './js/hoi-dap.js',
  './js/kho.js',
  './js/lich-hoc.js',
  './js/ma-tien-do.js',
  './js/micro.js',
  './js/nghe-mic.js',
  './js/on-tap.js',
  './js/phien-am-thanh.js',
  './js/tach-cau.js',
  './js/tien-do-gt.js',
  './js/trac-nghiem-tu.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(KHO_DEM).then(c => c.addAll(TEP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ds => Promise.all(ds.filter(k => k.startsWith('phanxa-') && k !== KHO_DEM).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Trang mở đầu: lấy trên mạng trước, mất mạng mới dùng bản lưu sẵn.
  // Nhờ vậy sửa trang trên GitHub là máy thấy ngay, không kẹt bản cũ (lỗi 29/10/2026).
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const ban = res.clone(); caches.open(KHO_DEM).then(c => c.put('./index.html', ban)); }
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(da =>
    da || fetch(req).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
