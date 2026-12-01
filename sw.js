/*
  サービスワーカー：アプリ本体（HTML・JS・CSS・アイコン）を端末に保存して、2回目以降の起動を速くする。
  - assets/ のファイルは名前にハッシュが付いていて中身が変わらないので、保存したものをそのまま使う
  - ページ（index.html）は保存したものをすぐ返し、裏で最新を取ってきて次回の起動に使う
  - Firebase との通信（別ドメイン）とログイン処理（/__/）には一切触らない
*/
// 中身の作りを変えたら番号を上げる（古い保存分は activate で消える）
const CACHE = 'soyokaze-todo-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

// 更新で消えた古いファイルを頼むと、Hosting は index.html（HTML）を 200 で返してくる。
// それを JS として保存すると、ずっと画面が真っ白になるので、HTML が返ってきたら「見つからない」扱いにする
const isHtml = (res) => (res.headers.get('content-type') || '').includes('text/html');

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit && !isHtml(hit)) return hit;
  const res = await fetch(req);
  if (isHtml(res)) return new Response('', { status: 404, statusText: 'Not Found' });
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(e, key) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(key);
  const update = fetch(e.request).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });
  if (hit) {
    e.waitUntil(update.catch(() => {}));
    return hit;
  }
  return update;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/__/')) return;
  if (req.mode === 'navigate') {
    // ?invite= や ?view= 付きで開かれても、同じページ（index.html）を返す
    e.respondWith(staleWhileRevalidate(e, new URL('./', self.registration.scope).href));
  } else if (url.pathname.includes('/assets/')) {
    e.respondWith(cacheFirst(req));
  } else {
    e.respondWith(staleWhileRevalidate(e, req));
  }
});
