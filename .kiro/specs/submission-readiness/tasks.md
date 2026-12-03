# Implementation Plan

Ticks come from checking the code and the repository, not from a task runner. Tasks that need a live deployment, other browsers or a screen recording cannot be done from the working tree and stay open with a note.

- [x] 1. Error boundary in `openApp()`
  - `build()` runs inside try/catch; on failure the window shows an error panel and `win.api` is `{}`.
  - _Requirements: E3.1_

- [x] 2. Storage-full notice
  - `lsSet` falls back to memory and shows a one-time toast.
  - _Requirements: E3.2_

- [x] 3. `roundRect` polyfill
  - Added at the top of `src/apps/room013.js`.
  - _Requirements: E2.2_

- [x] 4. README
  - Rewritten with the project description, run instructions, features, structure, credits and licence.
  - Still to do: replace the wallpaper image with a real screenshot, and add the live URL.
  - _Requirements: E5.1, R1.1, R1.2, R1.3_

- [x] 5. `.gitignore`
  - Ignores OS files, editor folders and Node leftovers. `.kiro/` and `docs/` are tracked.
  - _Requirements: E5.2_

- [x] 6. Secrets audit
  - A scan found no keys or tokens. It was repeated before the GitHub sync with the same result.
  - _Requirements: E5.3_

- [x] 7. Deploy to a public static host
  - Deployed on Vercel as a static site (no build step, no `vercel.json`). Live at https://afterhours-os-six.vercel.app and connected to the GitHub repository so pushes to `main` deploy.
  - _Requirements: E1.1, E1.2_

- [ ] 8. Check social previews on the live URL
  - Open Graph and Twitter tags are in `index.html`. They have not been checked with a platform debugger, and `og:image` is a relative path that platforms may need as an absolute URL once the URL is known.
  - _Requirements: E6.1, E6.2, E6.3_

- [ ] 9. Put the live URL and a screenshot in the README
  - The live URL is in the README. A real screenshot with windows open is still missing; the README shows the wallpaper.
  - _Requirements: E5.1_

- [ ] 10. Browser compatibility
  - [x] 10.1 Chrome: tested in headless Chrome only (`docs/QA_REPORT.md`).
  - [ ] 10.2 Firefox. NOT TESTED.
  - [ ] 10.3 Safari. NOT TESTED.
  - [ ] 10.4 Mobile devices (iOS Safari, Chrome Android). NOT TESTED. Layout at 390x800 was checked in desktop Chrome.
  - _Requirements: E2.1, E2.2, E2.3_

- [x] 11. Service worker
  - `sw.js` caches the app shell and serves network-first, so reloads always get new code and the cache is only a fallback. Paths are relative so a sub-folder deployment works. Registered from `index.html` on http(s) only.
  - Checked: the worker registers and the page loads with no console errors. Offline reload was not exercised, so offline behaviour is NOT TESTED.
  - _Requirements: R4.1, R4.2_

- [x] 12. PWA icons
  - `assets/icons/app-icon-192.png` and `app-icon-512.png` drawn to match the chess icon, referenced in `manifest.json`.
  - Installing the app was not tested.
  - _Requirements: R3.1_

- [ ] 13. Demo recording
  - A 60 to 90 second recording that does not show the ending. Not made.
  - _Requirements: R2.1_

- [ ] 14. Final pre-submission check
  - Live URL opens in a private window over HTTPS.
  - Social preview shows the right title, description and image.
  - Repository is public.
  - Works in Chrome and Firefox.
  - VORMIR works online and offline.
  - The full story is reachable.
