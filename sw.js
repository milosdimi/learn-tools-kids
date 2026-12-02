// =========================================================
// Service Worker – macht die Lernspiele offline-fähig
//
// WICHTIG bei Änderungen:
//  1. Neue Dateien unten in FILES eintragen.
//  2. VERSION um 1 erhöhen (z. B. v2 -> v3).
//     Dann holen sich alle Geräte die neuen Dateien.
// =========================================================

const VERSION = "v15";
const CACHE = "lernspiele-" + VERSION;

const FILES = [
  "./",
  "index.html",
  "uhr.html",
  "einmaleins.html",
  "hunderter.html",
  "kalender.html",
  "erdteile.html",
  "tagesmix.html",
  "silben.html",
  "artikel.html",
  "reime.html",
  "wortarten.html",
  "sticker.html",
  "tiere.html",
  "geld.html",
  "meterstab.html",
  "thermometer.html",
  "kaltwarm.html",
  "verkehr.html",
  "kompass.html",
  "impressum.html",
  "datenschutz.html",
  "eltern.html",
  "css/style.css",
  "js/shared/numpad.js",
  "js/shared/wordgame.js",
  "js/shared/pwa.js",
  "js/shared/fun.js",
  "js/shared/woerter.js",
  "js/silben.js",
  "js/artikel.js",
  "js/reime.js",
  "js/wortarten.js",
  "js/sticker.js",
  "js/tiere.js",
  "js/eltern.js",
  "js/hunderter.js",
  "js/kalender.js",
  "js/erdteile.js",
  "js/tagesmix.js",
  "js/uhr.js",
  "js/einmaleins.js",
  "js/geld.js",
  "js/meterstab.js",
  "js/thermometer.js",
  "js/kaltwarm.js",
  "js/verkehr.js",
  "js/kompass.js",
  "assets/fonts/andika-400.woff2",
  "assets/fonts/andika-700.woff2",
  "assets/fonts/OFL.txt",
  "assets/icons/icon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/apple-touch-icon.png",
  "favicon.ico",
  "manifest.webmanifest"
];

// Beim Installieren: alle Dateien in den Speicher legen
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

// Beim Aktivieren: alte Versionen löschen
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("lernspiele-") && key !== CACHE)
            .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// Beim Laden einer Datei:
// sofort aus dem Speicher antworten (schnell + offline),
// gleichzeitig im Hintergrund die neue Version vom Server holen.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(request, { ignoreSearch: true }).then((cached) => {
        const fromNetwork = fetch(request)
          .then((response) => {
            if (response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached);
        return cached || fromNetwork;
      })
    )
  );
});
