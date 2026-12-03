# Submission Readiness — Design

## Approach

This spec requires minimal new code. Most essential requirements are satisfied by: writing a good README, verifying existing error handling, adding one or two targeted fixes and deploying to a static host. The recommended requirements add incremental polish.

---

## D1 — Deployment

AFTERHOURS OS is a fully static application. Any static hosting provider can serve it. Recommended options (all free tiers sufficient):

- **GitHub Pages** — simplest: enable Pages on the repository, serve from `main` branch root.
- **Netlify** — drag-and-drop deploy; provides HTTPS automatically.
- **Vercel** — connect GitHub repository; auto-deploys on push.

No build step is required. The deploy artefact is the repository root itself. `index.html` is the entry point.

The only runtime dependency that requires internet access is the Google Fonts CDN and the Kiro/ACP AI runtime. Both degrade gracefully when unavailable.

---

## D2 — Error Boundary for `openApp()`

Currently, if `A.build(win, opts)` throws an uncaught exception, the error propagates and can disrupt the event loop. Add a try/catch in `windows.js`:

```js
try {
  win.api = A.build(win, opts || {}) || {};
} catch (e) {
  win.body.innerHTML = "";
  win.body.append(
    h("div", {
      style: "padding:20px;color:var(--bad);font-family:var(--mono);font-size:15px"
    }, "Application failed to load.\n" + (e && e.message ? e.message : ""))
  );
  win.api = {};
  console.error("App build error:", id, e);
}
```

This ensures one crashed app does not break the window manager or other open apps.

---

## D3 — localStorage Quota Toast

`lsSet` in `store.js` already has a try/catch that falls back to `mem`. Add a toast notification when the catch fires, so the user knows their session is not being saved:

```js
const lsSet = v => {
  try {
    localStorage.setItem(KEY, v);
  } catch (e) {
    mem = v;
    // Notify only once per session
    if (!lsSet._warned) {
      lsSet._warned = true;
      setTimeout(() => toast("Storage full. Changes will not be saved after this session."), 100);
    }
  }
};
```

The 100ms delay ensures `toast()` is defined before the notification fires (since `store.js` loads before `audio.js`). Alternatively, queue the message and show it after `audio.js` loads.

---

## D4 — Canvas `roundRect` Compatibility

`room013.js` uses `ctx.roundRect()` in `lastFrame()` for the monitor frame. This method was added in Chrome 99 / Firefox 112 / Safari 15.4. For older browsers, provide a simple polyfill at the top of `room013.js`:

```js
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}
```

---

## D5 — SpeechSynthesis Safari Guard

`txPlay()` in `room013.js` calls `speechSynthesis.speak(u)` inside a try/catch. Safari requires that `speak()` is called synchronously in a user-gesture handler on some versions. Since this fires from a `setTimeout`, it may silently fail — which is acceptable. The existing try/catch handles the throw case. No additional code needed beyond verifying that the voice cutoff (`txCut()`) still fires correctly even when the speech fails.

---

## D6 — README Structure

The README should follow this structure:

```markdown
# AFTERHOURS OS

[Screenshot of the desktop]

> A haunted computer that lives in your browser.

## What is this?

[2–3 sentence non-spoiler description of the experience]

## Play it

[Link to live deployment]

## Run locally

Clone the repository and open `index.html` in any modern browser. No build step required.

## What's inside

[Brief list of applications and features — no story spoilers]

## Built for

Kiroween 2026

## Fonts

- Pirata One — Google Fonts
- IM Fell English — Google Fonts
- Special Elite — Google Fonts
```

---

## D7 — Social Preview Image

The existing `og:image` points to `assets/wallpapers/yard.jpg` (1672×862). Most social platforms crop to 1.91:1 or 2:1 (approximately 1200×630). The yard wallpaper crops reasonably at this ratio — the central area of the image contains the key visual elements.

If precise control is needed, create `assets/social-preview.jpg` at 1200×630 by cropping the yard wallpaper in any image editor and update the `og:image` tag in `index.html`.

---

## D8 — Service Worker (Recommended)

A minimal service worker caches all static assets on first load and serves from cache on subsequent loads. This enables offline play and faster repeat visits.

Create `sw.js` at the repository root:

```js
const CACHE = "afterhours-v1";
const ASSETS = [
  "/", "/index.html", "/manifest.json",
  "/styles/reset.css", "/styles/base.css", "/styles/apps.css",
  "/styles/effects.css", "/styles/theme.css",
  "/assets/wallpapers/yard.jpg", "/assets/wallpapers/yard-empty.jpg",
  "/assets/icons/start.png",
  // ... desktop and taskbar icons
];

self.addEventListener("install", e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)))
);

self.addEventListener("fetch", e =>
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  )
);
```

Register in `index.html` before closing `</body>`:

```html
<script>
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js");
  }
</script>
```

**Note:** The service worker URL path (`/sw.js`) must match the deployment root. If deployed to a subdirectory (e.g. GitHub Pages project page at `/AfterHours-OS/`), all paths in `ASSETS` and the registration URL must include the subdirectory prefix.

---

## D9 — PWA Icons

The current `manifest.json` uses `yard.jpg` as the app icon. For a proper PWA icon experience, provide:

- `assets/icons/app-icon-192.png` — 192×192 PNG
- `assets/icons/app-icon-512.png` — 512×512 PNG

These can be a simple dark-background composition using the bat SVG from `icons.js` or the VORMIR eye graphic. Update `manifest.json` to reference them.

This is a recommended improvement that does not affect the submission's core experience.
