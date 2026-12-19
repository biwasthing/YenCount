const CACHE_NAME = "kinshu-calculator-v4";
const PRECACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-192-maskable.png",
  "./assets/icons/icon-512-maskable.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/coins/note-10000.svg",
  "./assets/coins/note-5000.svg",
  "./assets/coins/note-1000.svg",
  "./assets/coins/coin-500.svg",
  "./assets/coins/coin-100.svg",
  "./assets/coins/coin-50.svg",
  "./assets/coins/coin-10.svg",
  "./assets/coins/coin-5.svg",
  "./assets/coins/coin-1.svg",
  "./assets/splash/splash-750x1334.png",
  "./assets/splash/splash-828x1792.png",
  "./assets/splash/splash-1125x2436.png",
  "./assets/splash/splash-1170x2532.png",
  "./assets/splash/splash-1179x2556.png",
  "./assets/splash/splash-1242x2688.png",
  "./assets/splash/splash-1284x2778.png",
  "./assets/splash/splash-1290x2796.png",
  "./assets/splash/splash-1536x2048.png",
  "./assets/splash/splash-1668x2388.png",
  "./assets/splash/splash-2048x2732.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

function isSameOrigin(requestUrl) {
  return new URL(requestUrl).origin === self.location.origin;
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
  }
  return response;
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put("./index.html", response.clone());
    }
    return response;
  } catch (error) {
    return (
      (await caches.match("./index.html")) ||
      (await caches.match("./")) ||
      (await caches.match(request, { ignoreSearch: true }))
    );
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !isSameOrigin(request.url)) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  event.respondWith(
    cacheFirst(request).catch(() => new Response("", { status: 503, statusText: "Offline" }))
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
