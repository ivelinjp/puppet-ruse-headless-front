/* Network-first navigations: never cache programme, tickets or personal data. */
const scopeUrl = new URL(self.registration.scope);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== scopeUrl.origin || !url.pathname.startsWith(scopeUrl.pathname)) return;
  event.respondWith(fetch(request, { cache: 'no-store' }).catch(() => new Response(
    '<!doctype html><html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Няма връзка</title><style>body{margin:0;padding:2rem;background:#f7f7fb;color:#0b0049;font:1rem/1.6 system-ui,sans-serif}main{max-width:32rem;margin:3rem auto}a{color:#5c0079}</style></head><body><main><h1>Няма връзка с интернет</h1><p>Свържете се с интернет, за да видите актуалната програма и билетите.</p><p><a href="' + scopeUrl.pathname + '">Опитайте отново</a></p></main></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  )));
});
