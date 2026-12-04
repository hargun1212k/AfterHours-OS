"use strict";
/* Service worker: keeps the desktop usable after the first visit when the network drops.
   Strategy is network-first for same-origin files, so a normal reload always gets the newest
   code and nothing stale is served while developing. The cache is only a fallback.
   All paths are relative to this file, so it works from a sub-folder (GitHub Pages project sites). */
const CACHE = "afterhours-v1";
const SHELL = [
  "./",
  "index.html",
  "manifest.json",
  "styles/reset.css",
  "styles/base.css",
  "styles/apps.css",
  "styles/effects.css",
  "styles/theme.css",
  "src/core/dom.js",
  "src/core/assets.js",
  "src/core/icons.js",
  "src/core/store.js",
  "src/core/audio.js",
  "src/desktop/wallpapers.js",
  "src/desktop/windows.js",
  "src/desktop/taskbar.js",
  "src/desktop/ux.js",
  "src/desktop/boot.js",
  "src/desktop/haunt.js",
  "src/apps/files.js",
  "src/apps/notes.js",
  "src/apps/terminal.js",
  "src/apps/music.js",
  "src/apps/calendar.js",
  "src/apps/graveyard.js",
  "src/apps/settings.js",
  "src/apps/syslog.js",
  "src/apps/chess-engine.js",
  "src/apps/chess.js",
  "src/apps/room013.js",
  "src/apps/vormir.js",
  "src/main.js",
  "assets/wallpapers/yard.jpg",
  "assets/wallpapers/yard-empty.jpg",
  "assets/icons/start.png",
  "assets/icons/app-icon-192.png",
  "assets/icons/app-icon-512.png"
];

self.addEventListener("install", e => {
  /* Cache what we can; one missing file must not stop the worker from installing. */
  e.waitUntil(
    caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* fonts and anything else cross-origin go straight to the network */
  /* no-cache: revalidate with the server every time, so an edited script is never served stale
     from the browser's HTTP cache. Navigation requests cannot be re-created with options. */
  e.respondWith(
    fetch(req.mode === "navigate" ? req : new Request(req, { cache: "no-cache" }))
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("index.html") : undefined)))
  );
});
