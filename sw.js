// Bộ nhớ đệm để ứng dụng chạy offline. Đổi phiên bản khi cập nhật dữ liệu.
const CACHE = 'hoc-hsk-k48e1bc0f';
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "app/style.css", "noidung.z.dat", "fonts/be-vietnam-pro-latin-400-normal.woff2", "fonts/be-vietnam-pro-latin-600-normal.woff2", "fonts/be-vietnam-pro-latin-800-normal.woff2", "fonts/be-vietnam-pro-latin-ext-400-normal.woff2", "fonts/be-vietnam-pro-latin-ext-600-normal.woff2", "fonts/be-vietnam-pro-latin-ext-800-normal.woff2", "fonts/be-vietnam-pro-vietnamese-400-normal.woff2", "fonts/be-vietnam-pro-vietnamese-600-normal.woff2", "fonts/be-vietnam-pro-vietnamese-800-normal.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const url = e.request.url, stat = /\/(nets|hinh)\//.test(url);
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request, stat ? {} : {cache: 'no-cache'}).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; });
    if (stat) return hit || net.catch(() => hit);
    // Trang, mã và dữ liệu: ưu tiên bản mới trên mạng (chờ tối đa 4 giây), mất mạng thì dùng bản đã lưu.
    const slow = new Promise(ok => setTimeout(() => ok(hit), 4000));
    return Promise.race([net.catch(() => hit), hit ? slow : new Promise(() => {})]).then(r => r || net);
  }));
});
