/* English Adventure World - 서비스 워커
 * 네트워크 우선: 항상 네트워크에서 먼저 받아오고, 성공한 응답만 캐시에 복사해 둡니다.
 * 오프라인일 때만 캐시로 대신합니다. Supabase(영어 튜터) 응답이나 오디오 재생은
 * 서비스 워커가 응답을 바꾸지 않으므로 기존 동작 그대로입니다.
 */
const CACHE_NAME = 'eaw-cache-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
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
  if (!url.pathname.startsWith(self.registration.scope.replace(self.location.origin, ''))) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        // 정상 응답만 캐시에 복사해 둡니다(206 Partial Responses 는 제외).
        if (response && response.ok && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      } catch (error) {
        const cached = await caches.match(request, { ignoreSearch: false });
        if (cached) return cached;

        // 페이지 이동이면 캐시된 첫 화면이라도 보여 줍니다.
        if (request.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }

        return Response.error();
      }
    })()
  );
});
