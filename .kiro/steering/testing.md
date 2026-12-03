---
inclusion: always
---

# AFTERHOURS OS — Testing Guidelines

The repository has no automated test suite. Testing is interactive, and results are recorded by hand in `docs/QA_REPORT.md`. The step-by-step procedure is in `docs/TESTING_CHECKLIST.md`. This file is the short version, and the rules for reporting honestly.

## Running the project

```bash
python -m http.server 8080   # from the repository root; keep the terminal open
```

Open `http://localhost:8080`. Use a fresh profile or a private window, because story and settings state persists in `localStorage` (`afterhours.os.v1`). While developing, disable the browser cache or serve with `Cache-Control: no-store`; stale scripts have already caused one false bug report.

## What a real test is

- **Use the interface.** Click, type and drag. Reading the source does not count as testing behaviour.
- **Real input first.** Calling `openApp()` or setting `S.story` in the console is fine for setup, and the report must say where it was done. Every control still needs to be exercised by a real click or key at least once.
- **Check where the click lands.** Several bugs here were an element covering another one (a bat with `pointer-events:none`, a resize handle over a button). Verify the element at the click point is the one you meant.
- **Look at screenshots** for anything visual. Layout, overlap and contrast are not visible in state checks.
- **Retest after every fix**, with the same steps that failed.

## Areas and what to cover

| Area | Minimum |
|---|---|
| Desktop shell | boot, icons, Start menu, taskbar (including right after boot), quick settings, volume, palette, context menus, shortcuts |
| Window manager | drag, maximise, minimise, restore, close, and resize from all 8 handles, for **every** app, including after minimise and restore, at the minimum size and at the desktop edge |
| Each app | its main controls, scrolling, state that must persist, empty and error states |
| Mystery | the full sequence in `storytelling.md`, in order, from empty storage; then restart and reload |
| Chess | rules (castling, en passant, promotion, draws), all three difficulty levels, undo, flip, resign, draw offers, captured pieces, persistence |
| Layout | at least 390×800, 900×600 and 1920×1080 |
| Offline | VORMIR without the AI runtime; the desktop without the font stylesheet |
| Regression | browser console, broken images, state after reload, one app's changes not affecting another |

## Window manager changes

A change in `windows.js`, `base.css` (window rules) or `taskbar.js` touches every app. After it, for each registered app, open it, minimise and restore it, resize from every edge and corner, shrink to the minimum, grow to the desktop edge, and check nothing overflows. The app list is `Object.keys(APPS)`.

## Chess changes

Rules changes need three checks: move-count (perft) totals for the standard published positions, replay of engine-vs-engine games in an independent library (python-chess was used), and real-click games in the browser. The window's `api.debug` hook (`state()`, `legal()`, `load(fen, opts)`) exists to set up positions; do not remove it.

## Mystery changes

Do not make them without being asked. If asked, play the whole sequence afterwards. The lamp flicker arrives 12 to 46 seconds after the desktop appears, so a full run takes at least a minute.

## Reporting

- Say exactly what was done: browser, viewport, which parts were scripted, which test data was created.
- Mark each check PASS, FAIL (with fix and retest), PARTIAL (say what was and was not proved) or NOT TESTED.
- Never write "tested" for something that was only read. Never convert a skipped item into a pass.
- Keep a visible NOT TESTED list. At the last pass it included Firefox, Safari, real audio output, VORMIR online mode and several buttons.
- Record known limitations and observations separately from bugs.
- Throwaway test scripts do not go into the repository unless the owner asks.
