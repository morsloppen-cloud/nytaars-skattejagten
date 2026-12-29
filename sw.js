// Raise the number whenever a file changes, so installed phones fetch the new version.
const CACHE = "nytaarsjagt-v3";
const FILES = [
  "./", "./index.html", "./styles.css", "./manifest.webmanifest",
  "./js/app.js", "./js/content.js", "./js/fx.js", "./js/geo.js", "./js/i18n.js", "./js/mapview.js", "./js/route.js", "./js/state.js",
  "./js/games/index.js", "./js/games/games.css", "./js/games/stage.js", "./js/games/stopclock.js", "./js/games/hangman.js",
  "./js/games/simon.js", "./js/games/codelock.js", "./js/games/holdtogether.js", "./js/games/timeline.js",
  "./assets/map.webp", "./assets/icon.svg", "./assets/icon-192.png", "./assets/icon-512.png",
  "./assets/icon-maskable-512.png", "./assets/apple-touch-icon.png",
  "./assets/fonts/shrikhand.woff2", "./assets/fonts/figtree.woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n.startsWith("nytaarsjagt-") && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // Everything comes from one cached version, so half-updated files can never mix on a weak signal.
  event.respondWith(caches.open(CACHE).then(async (cache) =>
    (await cache.match(event.request.mode === "navigate" ? "./index.html" : event.request, { ignoreSearch: true })) ?? fetch(event.request)));
});
