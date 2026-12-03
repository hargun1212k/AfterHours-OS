---
inclusion: always
---

# AFTERHOURS OS — Development Conventions and Constraints

Read with `tech.md` (how things work) and `design.md` (how things look). This file covers how to write changes, and what not to do.

## Constraints

These come from the project owner. Do not work around them.

1. **Plain HTML, CSS and JavaScript.** No framework, bundler, transpiler, package manager or new runtime dependency. No modules; scripts share one global scope and load in the order in `index.html`.
2. **The story stays as it is.** Do not change the investigation's steps, text, unlock conditions or ending without being asked. Do not reveal who the woman is. Do not explain what happened to GUEST_013. See `storytelling.md`.
3. **Do not break the window manager.** Window behaviour (focus, drag, minimise, maximise, resize, close, taskbar) lives in `windows.js`, `taskbar.js` and `base.css`. Apps must not reimplement it. A change there must be tested against every app.
4. **Keep it offline-capable where it is now.** Everything except the Google Fonts link and VORMIR's optional AI runtime works without a network. Anything that needs the network must have a local fallback.
5. **Isolated features stay isolated.** CHESS.EXE, for example, does not touch story state. A change for one app must not edit other apps.
6. **Match the look.** New UI uses the existing palette, the three font stacks and the angular, aged style. No bright white, no blue, no rounded cards, no new typeface.
7. **No invented facts in documentation.** If something cannot be confirmed from the code or a test, say so.

## JavaScript

- ES2020. `"use strict"` at the top of each file. Two-space indent, double quotes, semicolons.
- Build DOM with `h()`. Use `textContent` for text that came from a user or a story file. If HTML is unavoidable, pass the text through `esc()`.
- Names: `camelCase` for functions and variables, `UPPER_CASE` for constants and tables, short lowercase ids for apps (`files`, `chess`). Global helpers are short on purpose (`h`, `$`, `S`); do not add new one-letter globals.
- App-internal state lives in `build()`'s closure. Anything that must survive a reload goes in `S`.
- Prefix chess-related globals with `CHX` or `chx`, to keep them clear of the rest.
- Write to state like this: change `S`, call `save()`, call `emit(name)` if another component needs to know. Never touch `localStorage` directly.
- Update objects in place when other code holds a reference to them (see the `S.chess` bug in the QA report).
- Anything that subscribes to the bus, runs a timer or holds an audio node in `build()` must release it in `close()`.
- Errors: do not let an exception from one app reach the window manager. `openApp()` already wraps `build()`. Inside an app, catch around anything that can fail at run time (storage, audio, speech, workers, the AI runtime) and carry on with a fallback, never with a blank result.
- The AI runtime may be missing, slow or wrong. Use `getSample()` and a timeout; always have a local answer.
- Check syntax with `node --check <file>` after editing. A `.kiro` hook does this on save.
- Do not leave `console.log` in shipped code. `console.error` is acceptable for failures that should be visible.

## CSS

- File roles: `base.css` structure, `apps.css` per-app layout, `effects.css` atmosphere only, `theme.css` final visual overrides.
- Namespace each app (`.chx-*`, `.vmx`, `.r13*`). A generic selector like `.panel` or `.btn` in an app's section will leak into other apps.
- Pixel units only (`px`), as in the rest of the project. Layout inside windows must be fluid (flex or grid) because windows can be any size above their minimum. Do not add media queries for window content; only the shell has breakpoints.
- Always name the property in a `transition`. Never `transition: all`.
- Do not use `!important` except where the file already does (mobile window overrides).
- Line endings: most existing files use CRLF in this checkout; `apps/chess.js`, `apps/chess-engine.js`, `.kiro/` and `docs/` use LF. Keep a file's existing endings when editing it. Do not convert whole files.

## Assets

- Paths go through `ASSETS` in `assets.js`. Raster icons are PNG, named after the app id; new ones need the same bronze treatment as the others (see `design.md`).
- Do not add audio files. Sound is generated, apart from the optional `ASSETS.rec` hook for a real voice recording.
- Fonts come from the existing Google Fonts link. Do not add more.

## Adding or changing an app: checklist

1. File in `src/apps/`, script tag before `main.js`, `ORDER` entry in `taskbar.js`, icon, `RZ_MINS` entry in `windows.js`.
2. Content works at the minimum size and at any larger size, and is usable in a full-screen window on a phone-width viewport.
3. `close()` releases everything.
4. Test the app itself, then open another app and the window manager to confirm nothing else changed.
5. Record what was tested, and what was not, in `docs/QA_REPORT.md`.
