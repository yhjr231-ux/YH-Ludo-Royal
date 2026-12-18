const CACHE_NAME = "yh-ludo-royal-v3";

const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./tailwind.css",
  "./icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./Designer (1).png",
  "./manifest.json",
  "./cairo-600.ttf",
  "./cairo-700.ttf",
  "./cairo-800.ttf"
];

// تثبيت وتخزين ملفات اللعبة
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS);
    })
  );

  self.skipWaiting();
});

// تفعيل النسخة الجديدة
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })
  );

  self.clients.claim();
});

// تشغيل اللعبة من التخزين المحلي
// تشغيل اللعبة من التخزين المحلي مع معالجة أخطاء الشبكة
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse;
        }

        return fetch(event.request).catch(() => {
          if (event.request.mode === "navigate") {
            return caches.match("./index.html")
              .then(offlinePage => {
                return offlinePage || Response.error();
              });
          }

          return Response.error();
        });
      })
  );
});