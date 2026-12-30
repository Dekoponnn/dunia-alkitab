/**
 * Service Worker Ringan — Petualangan Dunia Alkitab 3D
 * Menyimpan cache app-shell lokal untuk pemuatan cepat di Android.
 * Tidak pernah menyimpan cache respons live Firebase Realtime Database / Firestore / Auth.
 */

const CACHE_NAME = "bwa-shell-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./src/styles/main.css",
  "./src/main.js",
  "./src/data/bibleCanon.js",
  "./src/data/bibleProvider.js",
  "./src/data/eras.js",
  "./src/data/locations.js",
  "./src/data/characters.js",
  "./src/data/missions.js",
  "./src/data/sideQuests.js",
  "./src/data/discoveries.js",
  "./src/ui/minimap.js",
  "./src/ui/studyPanel.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (
    event.request.method !== "GET" ||
    url.includes("firebaseio.com") ||
    url.includes("googleapis.com") ||
    url.includes("gstatic.com/firebasejs")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && url.startsWith(self.location.origin)) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
