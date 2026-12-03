# Submission Readiness — Tasks

## Status Key
- `[ ]` Not started
- `[>]` In progress
- `[x]` Complete

Ticks below were set by checking the code and repository during the documentation pass, not by running a task runner.

---

## Wave 1 — Essential fixes (independent, can run concurrently)

- [x] **T1** `windows.js` — Wrap `A.build(win, opts)` in `openApp()` with a try/catch. On error, populate `win.body` with a styled error message and log to console. Set `win.api = {}` to prevent downstream null-reference errors. *(E3.1)*

- [x] **T2** `store.js` — Add a session-once toast notification inside the `lsSet` catch block when localStorage is full. Queue the notification with a flag to avoid repeat toasts in the same session. *(E3.2)*

- [x] **T3** `src/apps/room013.js` (the story directory proposed in the story-architecture spec does not exist) — Add a `roundRect` polyfill at the top of the file for browsers that do not support it natively. *(E2.2)*

- [x] **T4** Write `README.md` at the repository root. Include: project name, one-sentence description, screenshot placeholder (or actual screenshot), live demo link, local run instructions, brief feature list (no story spoilers), Kiroween 2026 credit, font attributions. *(E5.1, R1.1, R1.2, R1.3)*

---

## Wave 2 — Repository and deployment (depends on T4)

- [x] **T5** Review and update `.gitignore`. Ensure it excludes `.DS_Store`, `Thumbs.db`, `desktop.ini` and any editor-specific directories. Ensure it does not exclude `.kiro/` (the steering and spec files should be tracked). *(E5.2)*

- [x] **T6** Audit the repository for any committed secrets or credentials (API keys, tokens). Grep for patterns: `sk-`, `Bearer `, `password =`, `secret =`. Confirm none exist. *(E5.3)*

- [ ] **T7** Deploy to a public static host (GitHub Pages, Netlify or Vercel). Record the live URL. *(E1.1, E1.2)*

---

## Wave 3 — Social sharing (depends on T7)

- [ ] **T8** Verify Open Graph and Twitter Card tags render correctly. Use the [Open Graph debugger](https://developers.facebook.com/tools/debug/) or [Twitter Card validator](https://cards-dev.twitter.com/validator) with the live URL. If the yard.jpg crop looks poor at 1200×630, create `assets/social-preview.jpg` and update the `og:image` and `twitter:image` tags in `index.html`. *(E6.1, E6.2, E6.3)*

- [ ] **T9** Update `README.md` with the actual live URL. Add a real screenshot if one was not included in T4. *(E5.1)*

---

## Wave 4 — Browser compatibility testing

- [ ] **T10** Test in Chrome (latest) — boot, desktop, all apps, full story progression, VORMIR online and offline. Record any issues. *(E2.1)*

- [ ] **T11** Test in Firefox (latest) — same as T10. Specifically verify: canvas filters, `roundRect` (now polyfilled), SpeechSynthesis (may be unsupported — verify graceful failure). *(E2.2)*

- [ ] **T12** Test in Safari (latest) — same as T10. Specifically verify: AudioContext user-gesture requirement, SpeechSynthesis, localStorage, CSS `border-image`. *(E2.3)*

- [ ] **T13** Test on mobile (iOS Safari and Chrome Android) — boot, desktop icons, at least three applications, taskbar. Verify `body.has-win` icon hiding works, windows are full-screen, touch events work for hotspots and icons. *(E2.1, E2.3)*

---

## Wave 5 — Recommended improvements (after essentials are done)

- [ ] **T14** Create a service worker (`sw.js`) caching all static assets. Register it in `index.html`. Test: open the app, go offline, reload — verify the desktop loads from cache. *(R4.1, R4.2)*

- [ ] **T15** Create PNG icon assets for the PWA manifest: `assets/icons/app-icon-192.png` and `assets/icons/app-icon-512.png`. Update `manifest.json` to reference them with correct `sizes` values. *(R3.1)*

- [ ] **T16** Prepare a 60–90 second screen recording demonstrating: boot sequence, desktop exploration, one clue discovery, the music player. Do not reveal the ending or the decode command. *(R2.1)*

---

## Final checklist before submission

- [ ] Live URL is accessible from an incognito/private browser window.
- [ ] Live URL is HTTPS with no mixed-content warnings.
- [ ] Open Graph preview shows correct title, description and image.
- [ ] GitHub repository is public.
- [ ] README is complete with live URL and screenshot.
- [ ] No secrets or API keys in the repository.
- [ ] The experience works in Chrome and Firefox at minimum.
- [ ] VORMIR functions in both online and offline modes.
- [ ] The complete story is reachable (intro → clues → lamp → decode → recording → ROOM_013 → ending).
