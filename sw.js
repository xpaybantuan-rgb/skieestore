"use strict";
const CACHE_NAME = "skieestore-static-v3-20261204-navigation-clean-2";
const STATIC_EXTENSIONS = /\.(?:html?|css|js|mjs|png|jpe?g|webp|svg|ico|woff2?|ttf|otf|webmanifest|xml|txt)$/i;
const BYPASS_PATH = /^(?:\/api(?:\/|$)|\/functions(?:\/|$)|\/payment(?:\/|$)|\/checkout(?:\/|$)|\/transaksi(?:\/|$)|\/qris(?:\/|$)|\/duitku(?:\/|$))/i;
const BYPASS_QUERY = /(?:qris|duitku|payment|checkout|transaction|transaksi|invoice|order_id|order_code)/i;

self.addEventListener("install", event => {
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("skieestore-static-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS_PATH.test(url.pathname) || BYPASS_QUERY.test(url.pathname + url.search)) return;
  const isPage = request.mode === "navigate" || request.destination === "document";
  const isStatic = STATIC_EXTENSIONS.test(url.pathname);
  if (!isPage && !isStatic) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type !== "opaque" && !/no-store/i.test(response.headers.get("cache-control") || "")) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (isPage) {
        const home = await cache.match("/");
        if (home) return home;
      }
      throw error;
    }
  })());
});
