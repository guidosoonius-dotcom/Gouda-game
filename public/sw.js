/* Koerier aan de Gouwe: offline shell for walking through Gouda with a weak signal.
 * - pages: network first, the last good copy when there is no network;
 * - files that never change under their address (built files, and files of the 3D scenes with a stamp,
 *   `?v=`, see src/lib/asset.ts): from the cache, and no more data spent on them;
 * - other images, models and icons: from the cache at once, refreshed in the background;
 * - what is not here yet is asked for three times before the game hears that it failed. */
const CACHE = "koerier-v2";
const SHELL = ["/", "/icons/icon-192.png"];
const STATIC = /^\/(_next\/static|models|img|icons)\//;
const WAITS = [600, 1800];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

/** Fetches, and tries again after a pause when the signal drops. */
async function patient(req) {
  for (let i = 0; ; i++) {
    try {
      return await fetch(req);
    } catch (e) {
      if (i === WAITS.length) throw e;
      await new Promise((r) => setTimeout(r, WAITS[i]));
    }
  }
}

async function file(req, url) {
  const cache = await caches.open(CACHE);
  const stamped = url.searchParams.has("v");
  const hit = await cache.match(req);
  if (hit && (stamped || url.pathname.startsWith("/_next/static/"))) return hit;
  const fresh = (hit ? fetch(req) : patient(req)).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      // a new stamp: the copy of the last release goes
      const room = stamped ? cache.delete(req, { ignoreSearch: true }) : Promise.resolve();
      room.then(() => cache.put(req, copy)).catch(() => {});
    }
    return res;
  });
  if (!hit) return fresh;
  fresh.catch(() => {});
  return hit;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  if (STATIC.test(url.pathname)) e.respondWith(file(req, url));
});
