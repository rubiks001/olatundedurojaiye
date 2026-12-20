/*
 * Shows /offline.html when a page can't be reached. Nothing else is cached, so visitors always get the live site.
 * Change VERSION whenever offline.html or rubiks-motion.js changes, so saved copies are replaced.
 */
const VERSION = "rubiks-offline-1";
const FILES = ["/offline.html", "/rubiks-motion.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("rubiks-offline-") && k !== VERSION) await caches.delete(k);
    await self.registration.navigationPreload?.enable(); // so starting this worker never slows a page down
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  const saved = async (path) => (await caches.match(path)) ?? Response.error();
  if (request.mode === "navigate") {
    e.respondWith((async () => {
      try { return (await e.preloadResponse) ?? (await fetch(request)); } catch { return saved("/offline.html"); }
    })());
  } else if (url.pathname === "/rubiks-motion.js") {
    e.respondWith(fetch(request).catch(() => saved("/rubiks-motion.js")));
  }
});
