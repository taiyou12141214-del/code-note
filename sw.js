const scope = self.registration.scope;
const prefix = `codenote:${scope}:`;
const cacheName = `${prefix}v1.0.0-safari-fix`;
const page = new URL('./index.html', scope);
const assets = [
    './', './styles.css', './app.js', './engine.js',
    './data/questions.js', './data/glossary.js', './images/penguin.webp',
    './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
    './icons/maskable-512.png', './icons/apple-180.png',
].map(path => new URL(path, scope).href);
const assetSet = new Set(assets);

// ページ、問題データ、画像をまとめて保存し、どれか一つでも取得に失敗した場合は
// インストールを中止します。更新時は次に開くセッションから新しい版を使います。
self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => {
        const requests = assets.map(url => new Request(url, { cache: 'reload' }));
        return cache.addAll(requests);
    }));
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names
            .filter(name => name.startsWith(prefix) && name !== cacheName)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET') return;

    // GitHub Pages のリポジトリ配下でも、アプリと同じ場所のファイルを参照します。
    const url = new URL(request.url);
    const isAppNavigation = request.mode === 'navigate' &&
        (url.href.split(/[?#]/, 1)[0] === scope || url.origin === page.origin && url.pathname === page.pathname);
    if (!isAppNavigation && !assetSet.has(request.url)) return;

    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        const match = await cache.match(isAppNavigation ? scope : request);
        if (!match) return fetch(request);
        if (isAppNavigation && match.redirected) {
            // Safari は転送履歴つきのキャッシュをページの応答として拒否する。
            // HTMLの内容だけで通常の応答を作り直す。
            return new Response(match.body, {
                status: match.status,
                statusText: match.statusText,
                headers: match.headers,
            });
        }
        return match;
    })());
});
