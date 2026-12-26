/* English & Math Adventure World - 서비스 워커
 * 네트워크 우선: 항상 네트워크에서 먼저 받아오고, 성공한 응답만 캐시에 복사해 둡니다.
 * 오프라인일 때만 캐시로 대신합니다. Supabase(영어·수학 튜터) 응답이나 오디오 재생은
 * 서비스 워커가 응답을 바꾸지 않으므로 기존 동작 그대로입니다.
 */
const CACHE_NAME = 'eaw-cache-v10';
const MAX_CACHE_BYTES = 1024 * 1024; // 1MB 넘는 파일(음성 mp3, 삽화)은 캐시하지 않습니다
const SHELL = ['index.html', 'styles.css', 'app.js', 'math-data.js', 'fonts/mvmath.woff'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      // 첫 방문만 하고 오프라인이 되어도 앱 첫 화면은 열리도록 최소 파일만 미리 받아 둡니다.
      try {
        const cache = await caches.open(CACHE_NAME);
        await Promise.all(
          SHELL.map(async (path) => {
            try {
              const response = await fetch(new Request(path, { cache: 'reload' }));
              if (response && response.ok) await cache.put(path, response);
            } catch (error) {
              /* 미리 받기 실패는 무시하고 넘어갑니다 */
            }
          })
        );
      } catch (error) {
        /* 캐시를 못 열어도 설치는 계속합니다 */
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // GET 이외(폼 전송, Supabase RPC 등)는 건드리지 않습니다.
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // 다른 출처(Supabase Edge Function, 외부 CDN 등)는 그대로 네트워크로 보냅니다.
  if (url.origin !== self.location.origin) return;

  // 범위를 벗어난 경로도 그대로 둡니다.
  const scopePath = self.registration.scope.replace(self.location.origin, '');
  if (!url.pathname.startsWith(scopePath)) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        const length = Number(response.headers.get('content-length') || 0);
        // 정상 응답만, 너무 큰 파일은 빼고 캐시에 복사해 둡니다.
        if (response && response.status === 200 && response.ok && (!length || length <= MAX_CACHE_BYTES)) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;

        // 페이지 이동이면 미리 받아 둔 첫 화면이라도 보여 줍니다.
        if (request.mode === 'navigate') {
          const shell =
            (await caches.match('index.html', { ignoreSearch: true })) ||
            (await caches.match(scopePath, { ignoreSearch: true }));
          if (shell) return shell;
        }

        return Response.error();
      }
    })()
  );
});
