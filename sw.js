// FinanceManager のオフライン対応（v68）
// アプリの HTML と同じフォルダに置いてください。
// ・電波があるとき … いつも最新を取りに行き、取れたらその写しを保存（更新はこれまでどおり反映）
// ・電波がないとき … 最後に保存した写しで開く
// ※ データ（localStorage）はもともと iPhone の中にあるので、ここでは画面の HTML だけを保存します。
const CACHE = 'finance-manager-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then(hit => hit ||
        // ?sb=black などの付いた起動URLでも開けるように、HTML なら最後に保存したページを返す
        (req.mode === 'navigate'
          ? caches.open(CACHE).then(c => c.keys().then(ks => {
              const page = ks.find(k => /\.html($|\?)/.test(k.url) || k.url.endsWith('/'));
              return page ? c.match(page) : new Response('オフラインです', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
            }))
          : new Response('', { status: 504 })))
    )
  );
});
