# Submission Readiness — Requirements

## Current Status (reviewed against the code and the repository)

| Requirement | State |
|---|---|
| E1 Public URL, HTTPS | Done. Deployed on Vercel at https://afterhours-os-six.vercel.app, public without login and served over HTTPS. A scripted run on the live site (desktop, apps, chess, VORMIR offline fallback, the full mystery, restart) passed 30 of 30 checks. |
| E1.3 Fonts degrade gracefully | Font stacks end in Georgia and system monospace. Not tested with the font stylesheet blocked. |
| E2.1 Chrome / Edge | Tested in headless Chrome only (`docs/QA_REPORT.md`). Edge not tested. |
| E2.2 Firefox, E2.3 Safari | **NOT TESTED.** |
| E2.4 Graceful degradation | Code paths exist (storage fallback, runtime checks, worker fallback). Only the AI-runtime-missing path was exercised. |
| E3.1 App errors contained | Done: `openApp()` wraps `build()` in try/catch and shows an error panel. The error panel itself was not triggered in QA. |
| E3.2 Storage-full toast | Done in `store.js`. Not triggered in QA. |
| E3.3 Wallpaper load failure | Not verified. |
| E4.1 Load time | Not measured. The two wallpapers are about 0.7 MB together. |
| E4.2 No listener leaks | Not tested. Conventions require `close()` to release subscriptions. |
| E5.1 Public repository, README | README rewritten. Whether the repository is public is not recorded here. |
| E5.2 `.gitignore` | Done. It ignores `.vscode/`, so `.vscode/launch.json` is not tracked. `.kiro/` and `docs/` are not ignored. |
| E5.3 No secrets | A scan was run in an earlier pass and found nothing. It was not repeated in the documentation pass. |
| E6.1, E6.2 Social tags | Present in `index.html`. Not checked with a platform debugger. |
| E6.3 Preview image | Uses `yard.jpg`. Crop not checked. |
| R1 README screenshot | The README shows the wallpaper, not a screenshot with windows open. Replace it when one exists. |
| R2 Demo recording | Not made. |
| R3 PWA icons | Done: 192 and 512 px PNGs in `assets/icons/`, referenced in `manifest.json`. Installing was not tested. |
| R4 Offline / service worker | `sw.js` added (network-first, relative paths, http(s) only). It registers and the page loads cleanly; an offline reload was not tested. VORMIR's offline mode is done. |

---

## Overview

This spec covers everything needed to make AFTERHOURS OS ready for the Kiroween 2026 competition submission. Requirements are separated into two tiers: **Essential** (must be satisfied before submitting) and **Recommended** (meaningful improvements that strengthen the submission but are not blockers).

---

## Essential Requirements

### E1 — Public Accessibility

**E1.1 — Live URL**
THE SYSTEM SHALL be accessible from a public URL with no authentication required.

Acceptance criteria:
- The URL opens in a browser with no login screen, no access restrictions.
- The experience works without any server-side code (static hosting is sufficient).

**E1.2 — HTTPS**
THE SYSTEM SHALL be served over HTTPS.

Acceptance criteria:
- No mixed-content browser warnings.
- AudioContext, SpeechSynthesis and localStorage all function over HTTPS.

**E1.3 — Works without installation**
THE SYSTEM SHALL be fully functional without the user needing to install anything.

Acceptance criteria:
- No prompts to install extensions, apps or native software.
- Font loading graceful if Google Fonts CDN is blocked (system serif fallback).

---

### E2 — Browser Compatibility

**E2.1 — Chrome / Edge (latest)**
THE SYSTEM SHALL function correctly in Chrome 125+ and Edge 125+.

Acceptance criteria:
- Boot, desktop, all 10 applications, story progression, VORMIR and audio all work.

**E2.2 — Firefox (latest)**
THE SYSTEM SHALL function correctly in Firefox 128+.

Acceptance criteria:
- Same as E2.1. Known difference: `roundRect` on canvas may require polyfill check.

**E2.3 — Safari (latest)**
THE SYSTEM SHALL function correctly in Safari 17+.

Acceptance criteria:
- AudioContext and SpeechSynthesis work (Safari requires user gesture — existing `ac()` call in boot handles this).
- CSSfilter on canvas is applied with graceful fallback if unsupported.
- SpeechSynthesis for the recording voice lines fires or silently fails (not throws).

**E2.4 — Degraded functionality on unsupported browsers**
WHEN a required API is unavailable
THE SYSTEM SHALL degrade gracefully rather than crashing.

Acceptance criteria:
- `AudioContext` unavailable → SFX and music silently disabled; OS still usable.
- `SpeechSynthesis` unavailable → voice lines during recording play as captions only.
- `localStorage` unavailable → `mem` fallback used (implemented in `store.js`).

---

### E3 — Error Handling

**E3.1 — Uncaught exceptions do not crash the desktop**
WHEN an uncaught JavaScript error occurs in an application
THE SYSTEM SHALL not break the window manager or other open applications.

Acceptance criteria:
- An error in `music.js` or `room013.js` does not prevent the terminal from working.
- Consider wrapping `A.build(win, opts)` in `openApp()` with a try/catch that shows an error state in the window body.

**E3.2 — localStorage quota exceeded**
WHEN localStorage is full
THE SYSTEM SHALL use the in-memory `mem` fallback and display a toast explaining that changes will not persist.

Acceptance criteria:
- Existing `lsSet` catch-block handles the storage error. Verify a toast fires when the catch runs.

**E3.3 — Asset loading failure**
WHEN a wallpaper image fails to load
THE SYSTEM SHALL display a solid dark background rather than a broken image or crash.

Acceptance criteria:
- `paintWall0()` already draws a `#050403` fill before attempting the image draw. Verify this covers the failure case.

---

### E4 — Performance

**E4.1 — First interactive within 3 seconds on a typical connection**
THE SYSTEM SHALL be interactive (boot screen visible and Enter button clickable) within 3 seconds on a 10 Mbps connection.

Acceptance criteria:
- Total asset payload under 1 MB (current: ~850 KB including both wallpapers).
- No blocking scripts.
- Google Fonts loaded with `display=swap` (already set).

**E4.2 — No memory leaks from app open/close cycles**
WHEN applications are opened and closed repeatedly
THE SYSTEM SHALL release all event listeners and audio nodes attached during `build()`.

Acceptance criteria:
- Each app's `close()` method removes all `bus.addEventListener` subscriptions added in `build()`.
- Music Player's `close()` stops the scheduling interval and pauses playback.
- VORMIR's `close()` disconnects the ResizeObserver and aborts any in-flight AI request.

---

### E5 — Repository Readiness

**E5.1 — Public GitHub repository**
THE SYSTEM SHALL have a public GitHub repository with a clear README.

Acceptance criteria:
- Repository is set to public.
- README contains: project name and description, screenshot or preview, how to run locally, what the experience contains (without spoiling the ending), and attribution.

**E5.2 — .gitignore is correct**
THE SYSTEM SHALL have a `.gitignore` that excludes OS files, editor files and nothing that the application needs.

Acceptance criteria:
- `node_modules/`, `.DS_Store`, `Thumbs.db` are excluded.
- All `src/`, `styles/`, `assets/`, `index.html`, `manifest.json` and `.kiro/` are tracked.

**E5.3 — No secrets in the repository**
THE SYSTEM SHALL contain no API keys, credentials or private tokens in any committed file.

Acceptance criteria:
- Grep for common secret patterns returns no results.
- The Kiro AI runtime is injected at runtime by the ACP environment, not committed.

---

### E6 — Social Sharing

**E6.1 — Open Graph metadata**
THE SYSTEM SHALL include complete Open Graph tags so the URL previews correctly when shared.

Acceptance criteria:
- `og:title`, `og:description`, `og:image`, `og:type` are present.
*Status: Implemented in this audit cycle.*

**E6.2 — Twitter/X card**
THE SYSTEM SHALL include Twitter Card metadata.
*Status: Implemented in this audit cycle.*

**E6.3 — Preview image quality**
THE SYSTEM'S preview image (the yard wallpaper) SHALL be recognisable and representative at social card dimensions (1200×630 recommended).

Acceptance criteria:
- `yard.jpg` (1672×862) is an acceptable source; verify it looks correct when cropped by social platforms.
- Consider providing a dedicated `social-preview.jpg` at 1200×630 for precise control.

---

## Recommended Requirements

### R1 — README quality

**R1.1** The README SHOULD include a screenshot of the desktop with at least one window open.
**R1.2** The README SHOULD contain a spoiler-free description of the mystery that entices users without revealing the ending.
**R1.3** The README SHOULD credit: Kiroween 2026 competition, fonts used, and any external resources.

---

### R2 — Demo presentation

**R2.1** A brief (60–90 second) screen recording SHOULD be prepared showing the boot sequence, desktop exploration and at least one clue discovery — without revealing the ending.
**R2.2** The submission SHOULD include a direct link to the live deployment as the primary demo URL.

---

### R3 — PWA installability

**R3.1** The manifest.json SHOULD include appropriately sized icon assets (at minimum 192×192 and 512×512 PNG).
*Status: Current manifest uses the wallpaper JPEG as the icon — a proper icon asset would improve the install experience.*

---

### R4 — Offline resilience

**R4.1** The core desktop experience SHOULD work without an internet connection after the first load (fonts and wallpaper cached).
**R4.2** A service worker SHOULD cache `index.html`, all CSS files, all JS files, both wallpapers and the start/desktop/taskbar icon assets.
**R4.3** VORMIR SHOULD clearly communicate offline mode without breaking the chat interface.
*Status: VORMIR offline mode is implemented. Service worker is not yet implemented.*
