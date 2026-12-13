// Service Worker (Spec §8): speichert App und songs.json, nie YouTube.
// Seite und songs.json: erst Netz, sonst Cache. Gebaute Dateien (Name mit Hash): erst Cache.
const CACHE = 'music-timeline-v1';
const SHELL = ['./', './songs.json', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

/** Gebaute Dateien, auf die die Seite verweist (script src, link href). */
const assetsOf = html => [...html.matchAll(/(?:src|href)="(\.?\/?assets\/[^"]+)"/g)].map(m => new URL(m[1], self.registration.scope).href);

async function precache() {
  const cache = await caches.open(CACHE);
  await cache.addAll(SHELL);
  const html = await (await cache.match('./')).text();
  await cache.addAll(assetsOf(html));
}

/** Nach einem Update: gebaute Dateien entfernen, die die neue Seite nicht mehr braucht. */
async function prune(html) {
  const keep = new Set(assetsOf(html));
  const cache = await caches.open(CACHE);
  for (const req of await cache.keys()) {
    if (new URL(req.url).pathname.includes('/assets/') && !keep.has(req.url)) await cache.delete(req);
  }
}

self.addEventListener('install', e => e.waitUntil(precache().then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) {
      await cache.put(key, res.clone());
      if (key === './') await prune(await res.clone().text());
    }
    return res;
  } catch {
    return (await cache.match(key)) ?? Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) await cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // YouTube bleibt außen vor
  if (req.mode === 'navigate') e.respondWith(networkFirst(req, './'));
  else if (url.pathname.endsWith('/songs.json')) e.respondWith(networkFirst(req, './songs.json'));
  else e.respondWith(cacheFirst(req));
});
