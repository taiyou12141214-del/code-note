import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

function startWorker(scope, { failOn, redirectPage = false } = {}) {
    const handlers = new Map();
    const cachesByName = new Map();
    let claimed = false;
    let networkCalls = 0;
    const caches = {
        keys: async () => [...cachesByName.keys()],
        delete: async name => cachesByName.delete(name),
        open: async name => {
            if (!cachesByName.has(name)) cachesByName.set(name, new Map());
            const items = cachesByName.get(name);
            return {
                addAll: async requests => {
                    if (requests.some(request => new URL(request.url).pathname.endsWith(failOn))) {
                        throw new Error('asset unavailable');
                    }
                    for (const request of requests) {
                        assert.equal(request.cache, 'reload');
                        const response = new Response(request.url, { headers: { 'Content-Type': 'text/html' } });
                        items.set(request.url, () => {
                            const cached = response.clone();
                            if (redirectPage && request.url === scope) {
                                Object.defineProperty(cached, 'redirected', { value: true });
                            }
                            return cached;
                        });
                    }
                },
                match: async request => items.get(typeof request === 'string' ? request : request.url)?.(),
            };
        },
    };
    const self = {
        registration: { scope },
        clients: { claim: async () => { claimed = true; } },
        addEventListener: (event, handler) => handlers.set(event, handler),
    };
    vm.runInNewContext(source, {
        self, caches, Request, Response, URL,
        fetch: async () => {
            networkCalls++;
            throw new Error('offline');
        },
    });
    return {
        caches,
        get claimed() { return claimed; },
        get networkCalls() { return networkCalls; },
        runLifecycle(event) {
            let result;
            handlers.get(event)({ waitUntil: response => { result = response; } });
            return result;
        },
        request(url, { mode = 'cors', method = 'GET' } = {}) {
            let result;
            const request = { url: new URL(url, scope).href, method, mode };
            handlers.get('fetch')({ request, respondWith: response => { result = response; } });
            return result;
        },
    };
}

test('GitHub Pages のサブパスで画面と問題をオフライン表示する', async () => {
    const scope = 'https://example.github.io/CodeNote/';
    const worker = startWorker(scope);
    await worker.runLifecycle('install');

    const responses = await Promise.all([
        worker.request('./?view=home', { mode: 'navigate' }),
        worker.request('./index.html', { mode: 'navigate' }),
        worker.request('./app.js'),
        worker.request('./engine.js'),
        worker.request('./styles.css'),
        worker.request('./data/questions.js'),
        worker.request('./data/glossary.js'),
        worker.request('./images/penguin.webp'),
    ]);
    const bodies = await Promise.all(responses.map(response => response.text()));
    assert.deepEqual(bodies, [
        '', '', 'app.js', 'engine.js', 'styles.css',
        'data/questions.js', 'data/glossary.js', 'images/penguin.webp',
    ].map(path => scope + path));
    assert.equal(worker.networkCalls, 0);
    assert.equal(worker.request('https://other.example/data/questions.js'), undefined);
    assert.equal(worker.request('../unrelated.html', { mode: 'navigate' }), undefined);
    assert.equal(worker.request('./index.html', { method: 'POST' }), undefined);
});

test('Safariの画面表示に転送履歴付きのキャッシュをそのまま返さない', async () => {
    const scope = 'https://example.com/CodeNote/';
    const worker = startWorker(scope, { redirectPage: true });
    await worker.runLifecycle('install');
    const response = await worker.request('./index.html', { mode: 'navigate' });
    assert.equal(response.redirected, false);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Content-Type'), 'text/html');
    assert.equal(await response.text(), scope);
    assert.equal(worker.networkCalls, 0);
});

test('更新時は同じ配信先の旧キャッシュだけを削除する', async () => {
    const origin = 'https://example.github.io/';
    const scope = origin + 'CodeNote/';
    const worker = startWorker(scope);
    await worker.caches.open(`codenote:${scope}:v0.9.0`);
    await worker.caches.open(`codenote:${origin}OtherApp/:v0.9.0`);
    await worker.caches.open('external-cache');
    await worker.runLifecycle('install');
    await worker.runLifecycle('activate');
    assert.deepEqual(await worker.caches.keys(), [
        `codenote:${origin}OtherApp/:v0.9.0`, 'external-cache', `codenote:${scope}:v1.0.0-safari-fix`,
    ]);
    assert.equal(worker.claimed, true);
});

test('必須ファイルの取得に失敗した場合はインストールを中止する', async () => {
    const worker = startWorker('https://example.github.io/CodeNote/', { failOn: 'questions.js' });
    await assert.rejects(worker.runLifecycle('install'), /asset unavailable/);
    assert.equal(worker.claimed, false);
});

test('PWA の開始URLとアイコンがサブパスに対応する', async () => {
    const url = new URL('../manifest.webmanifest', import.meta.url);
    const manifest = JSON.parse(await readFile(url, 'utf8'));
    assert.equal(manifest.start_url, './');
    assert.equal(manifest.scope, './');
    assert.equal(manifest.display, 'standalone');
    for (const icon of manifest.icons) {
        const image = await readFile(new URL(icon.src, url));
        const dimensions = `${image.readUInt32BE(16)}x${image.readUInt32BE(20)}`;
        assert.equal(image.subarray(12, 16).toString(), 'IHDR');
        assert.equal(dimensions, icon.sizes);
    }
});
