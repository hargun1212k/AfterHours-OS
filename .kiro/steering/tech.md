---
inclusion: always
---

# AFTERHOURS OS — Technical Architecture

Describes the code as it is. When this file and the source disagree, the source is right; fix this file.

## Stack

Vanilla HTML5, CSS3 and JavaScript (ES2020). No build step, bundler, framework or npm. `index.html` loads stylesheets and `defer` scripts directly. Scripts are classic scripts sharing one global scope, not ES modules. This is intentional and must be preserved.

Runtime requirements: a modern browser, Canvas 2D, Web Audio, `localStorage`, Web Workers (chess), optionally `SpeechSynthesis` and the Kiro/ACP runtime (`window.claude`). Fonts come from a Google Fonts stylesheet link. A network-first service worker (`sw.js`) is registered on http(s) only.

Serve the folder over HTTP for development: `python -m http.server 8080` from the repository root (matches `.vscode/launch.json`). Opening `index.html` from disk has not been tested.

## File Structure

```
AfterHours-OS/
├── index.html              Entry point: DOM shell, stylesheet and script tags.
├── manifest.json           Web app manifest (192 and 512 px PNG icons).
├── sw.js                   Service worker: network-first, cache is a fallback only. Relative paths.
├── LICENSE                 MIT.
├── README.md
├── docs/                   QA_REPORT.md, TESTING_CHECKLIST.md, KIRO_WORKFLOW.md
├── .kiro/                  steering/, specs/, hooks/
├── styles/
│   ├── reset.css           Box-model reset.
│   ├── base.css            Desktop layout: windows, resize handles, taskbar, boot, shared controls.
│   ├── apps.css            Per-application layout (chess rules are prefixed .chx).
│   ├── effects.css         Atmosphere only: fog, flicker, eyes, flyby bat, trail.
│   └── theme.css           Final visual layer: palette, typography, ROOM_013, VORMIR.
├── assets/
│   ├── icons/start.png, app-icon-192.png, app-icon-512.png (web app icons)
│   ├── icons/desktop/      Raster icons: calendar, files, graveyard, music, notes, settings, terminal, vormir.
│   ├── icons/taskbar/      Raster icons: same set without graveyard.
│   └── wallpapers/         yard.jpg (with the woman), yard-empty.jpg (after the ending; also ROOM_013 background).
└── src/
    ├── main.js             Startup.
    ├── core/               dom.js, assets.js, icons.js, store.js, audio.js
    ├── desktop/            wallpapers.js, windows.js, taskbar.js, ux.js, boot.js, haunt.js
    └── apps/               files, notes, terminal, music, calendar, graveyard, settings, syslog,
                            chess-engine, chess, room013, vormir (.js)
```

What each file owns:

| File | Owns |
|---|---|
| `core/dom.js` | `$`, `$$`, `h()`, `esc()`, `pad()`, `askName()` |
| `core/assets.js` | `ASSETS` (wallpaper paths, raster icon sizes, optional recording path `rec`, currently `null`) |
| `core/icons.js` | `VI` icon registry, `icon()`, `sized()`, `fileIcon()`; pixel file-type glyphs (`FTG`); the chess icon (`VI.chess`, inline SVG) |
| `core/store.js` | `S`, `load()`, `save()`, `lsGet/lsSet/lsDel`, event bus, virtual filesystem, `openNode()`, `logEv()`, `uid()` |
| `core/audio.js` | `ac()`, `blip()`, `sfx`, `setVol()`, `toast()`, `glitch()`, `ambient()` |
| `desktop/wallpapers.js` | `paintWall()`, `repaintWall()`, `rng()`, `WALLS` |
| `desktop/windows.js` | `APPS`, `wins`, `openApp()`, `focusWin()`, `minWin()`, `restoreWin()`, `toggleMax()`, `closeWin()`, drag, resize |
| `desktop/taskbar.js` | `PINS`, `ORDER`, `renderTasks()`, Start menu, tray, quick settings, volume, power |
| `desktop/ux.js` | command palette, desktop context menu, keyboard shortcuts, desktop icons |
| `desktop/boot.js` | boot sequence, `enterDesk()` |
| `desktop/haunt.js` | clue hotspots layout, `flyby()`, lamp flicker, idle eyes, whispers, `unlockWall()`, `WALL_RULES` |
| `apps/room013.js` | all story logic (`showIntro`, `hotClick`, `txPlay`, `roomCmd`, ending, `restartStory`) and the ROOM_013 app |

## Script Loading Order

The order in `index.html`, and the only valid one:

1. `core/dom.js`, 2. `core/assets.js`, 3. `core/icons.js`, 4. `core/store.js`, 5. `core/audio.js`
6. `desktop/wallpapers.js`, 7. `desktop/windows.js`, 8. `desktop/taskbar.js`, 9. `desktop/ux.js`, 10. `desktop/boot.js`, 11. `desktop/haunt.js`
12. `apps/files.js`, `notes.js`, `terminal.js`, `music.js`, `calendar.js`, `graveyard.js`, `settings.js`, `syslog.js`, `chess-engine.js`, `chess.js`, `room013.js`, `vormir.js`
13. `main.js`

Rules:

- A file may only call, at load time, things defined above it. Function bodies that run later (after all scripts have loaded) may call anything.
- `chess-engine.js` must precede `chess.js`.
- `room013.js` and `vormir.js` come last among apps because the terminal and music code reference their functions at run time.
- `main.js` runs `load()`, resets the story if its version or state requires it, then `applySet()`, `bootInit()`, `setupTaskbar()`, `buildIcons()`.

## Application Registration

```js
APPS.myapp = {
  title: "My App",          // title bar
  short: "My App",          // Start menu and palette label
  icon:  "myicon",          // key in VI
  w: 640, h: 420,           // default size
  single: true,             // optional: one window only
  build(win, opts) {        // win.body is the content container
    return { focus() {}, close() {}, open(opts) {} };   // all optional
  }
};
```

`openApp(id, opts)` creates a `section.win` with a title bar, a `.wbody`, and eight resize handles, appends it to `#wins`, calls `build(win, opts)` inside a try/catch, stores the result as `win.api`, logs `APP_OPENED:<ID>`, focuses the window and calls `renderTasks()`. If `build` throws, the window shows an error panel and the rest of the desktop is unaffected. A `single` app that is already open is restored and focused, and `win.api.open(opts)` is called if it exists.

To make an app visible: add its id to `ORDER` in `taskbar.js` (Start menu, palette, desktop icons). Apps not in `ORDER` (ROOM_013) can only be opened by code. System Log and Graveyard appear in the Start menu.

## Window Manager

Implemented once in `windows.js` and `base.css`. No app implements its own window behaviour.

- **Focus:** `focusWin()` raises `z-index`, marks other windows `.inactive`, updates `CTX.app` (emits `ctx`) and renders the taskbar.
- **Minimise:** adds `.min` (`display:none`), sets `w.min`. **Restore:** `restoreWin()` clears both. **Maximise:** `.max` with `inset:0`; resize handles are hidden and dragging is disabled.
- **Drag:** by title bar, clamped so at least 80 px of the title bar stays on screen. Disabled when maximised and at viewport width ≤ 720 px.
- **Resize:** eight `div.rz` elements per window, class `rz rz-<dir>` with `dir` in `se n s e w ne nw sw`. `rz-se` is the visible corner grip (first in the DOM); the other seven are invisible strips that sit mostly outside the frame (`-5px` offsets) so they never cover title-bar buttons or scrollbars. Dragging uses pointer capture on the handle. The new rectangle is clamped to `RZ_MINS[app]` (or `RZ_DEFAULT_MIN` 380×260) and to the `#wins` area. Current minimums: files 460×320, notes 480×320, terminal 380×240, music 440×340, calendar 480×360, graveyard 420×280, settings 480×360, syslog 400×260, chess 600×440, room013 480×360, vormir 440×340. Add a line to `RZ_MINS` when adding an app.
- **Mobile (≤ 720 px):** CSS makes every window full screen with `!important` and hides handles; `body.has-win` hides desktop icons while any window exists.
- **Close:** calls `win.api.close()`, removes the element, deletes it from `wins`.

Content must stay responsive when a window is resized: use flex or grid and `min-width:0`, give scroll regions their own `overflow:auto`, and do not set fixed pixel widths on the app root.

## Taskbar

`renderTasks()` rebuilds `#tasks` and is called from `setupTaskbar()` (so pins exist at boot), and from open, close, minimise and focus. Seven apps are pinned (`PINS`). Every other open window gets a button in the same style (`.tbtn.pin`): 44×44 px, 36 px icon, no text, `title` and `aria-label` set, underline when open (`has`), glow when active (`act`). Click behaviour is the same for both kinds: open if closed, minimise if active, restore and focus otherwise. Do not add a text label to taskbar buttons.

## Global State (`S`)

One object, persisted to `localStorage` under `afterhours.os.v1`:

```js
S = {
  v: 1,                    // schema version for load()
  fs: { [id]: node },      // virtual filesystem
  tasks: [{ id, t, due, done }],
  set: { vol, sfx, crt, scan, wall, v2, u: [1,0,0,0], persona, trail, ambient },
  recent: [id, ...],       // max 5
  hist: [cmd, ...],        // terminal, max 60
  opened: { crypt },       // one-time flags
  clues: { win, bat, stone, lamp, decoded },   // atmosphere clues, 0|1
  log: [{ t, e }],         // max 150
  story: { intro, c, heard, notified, seen, opened, ended, gone, rv: 15 },
  vchats: [{ id, title, msgs, t }], vcur: id | null,
  room: { t0, seen, played, opened, done },
  chess: { mode, diff, side, hints, sound }    // preferences only, added by CHESS.EXE
};
```

- `save()` debounces 250 ms; `beforeunload` flushes with `lsSet` directly.
- `load()` merges saved data over defaults with `Object.assign`. `S.chess` is filled on first use by `chxCfg()` and must be updated in place, never replaced (replacing it once broke saving; see the QA report).
- `main.js` resets `S.story` when `rv` differs from 15, and also when `ended` or `gone` is set, so a finished story begins again on the next load. Unlocked wallpapers (`S.set.u`) survive.
- If `localStorage` fails, `store.js` falls back to memory and shows a one-time toast.
- `S.set.persona` is `"mysterious"` by default. A `"normal"` persona exists in `vormir.js`, but no UI selects it.

**Rule:** never touch `localStorage` directly. Use `save()`, `load()`, `lsGet()`, `lsSet()`, `lsDel()`. Call `save()` after mutating `S` and `emit()` after changes other components depend on.

## Virtual Filesystem

Nodes in `S.fs`, keyed by id:

```js
{ id, name, type: "file" | "folder", parent, content, created, modified,
  deleted: timestamp | null, origParent, hidden, deletedWith }
```

| Function | Purpose |
|---|---|
| `live(parentId)` | Non-deleted children |
| `node(id)`, `pathOf(id)` | Lookup and path string |
| `fsAdd(name, type, parent, content)` | Create, emit `fs` |
| `fsDelete(id)` | Soft delete with descendants, emit `fs` |
| `fsRestore(id)` | Undelete; picks a unique name **before** clearing `deleted`, otherwise the file collides with itself |
| `fsPurge(id)` | Permanent removal |
| `uniq(parent, name)` | De-duplicated name among live siblings |
| `openNode(node, win)` | Routes a file: audio to Music, images to a "no preview" toast, secret files to story hooks, everything else to Notes |

Well-known ids: `root`, `desktop`, `documents`, `downloads`, `system`, `notes`, `projects`, `assets`. Runtime nodes: `crypt`, `whisper`, `someone`.

## Event Bus

`emit(name)` and `on(name, fn)` over an `EventTarget` called `bus`. Events: `fs`, `clue`, `log`, `mu`, `vol`, `set`, `ctx`, `sel`. An app that subscribes in `build()` must call `bus.removeEventListener(name, fn)` in the `close()` it returns.

## DOM Helpers

`$`, `$$`, `h(tag, attrs, ...children)` (supports `class`, `html`, `on*`, plain attributes), `esc()`, `pad()`, `askName(win, title, initial, cb)`.

Prefer `h()` and `textContent` for anything containing user or story text. The existing code uses `html:` or `innerHTML` for trusted inline SVG, icons and a few static fragments; pass user text through `esc()` if it must go into HTML.

## Audio

One lazily created `AudioContext` (`AC`) behind a master gain. `sfx.click/open/close/err/boot`, `blip()`, `ambient(on)`, `toast()`, `glitch()`. The Music Player adds its own gain and an analyser. Generated tracks are scheduled by an 80 ms timer from scales and chord tables. The hidden recording is built from synthesised wind, static and footsteps plus three `SpeechSynthesis` lines passed through a lo-fi treatment; `ASSETS.rec` can point at a real file (currently `null`). The page has no audio files.

## VORMIR and the AI runtime

`vormir.js` obtains the runtime with `getSample()`, which returns `null` if `window.claude` is missing or does not answer within 8 seconds. Calls have a stall timeout reset on each streamed chunk and can be aborted. Every path falls back to `localReply()` / `vmLocalReply()`. The chat window uses `vmAsk()`; the terminal `ask` command and system-initiated lines use `vormirAsk()` and `vormirSay()`. Story hints are matched first, in `SECRETS`, so they work offline.

**Rule:** never assume the runtime exists, and never let an AI path return nothing.

## Chess

Two files, split so the rules can be tested without a browser.

- `chess-engine.js` defines `chessEngineFactory()` and also exports it with `module.exports` when run under Node. It contains the board (`Pos`), move generation, legality, SAN, repetition and draw rules, evaluation and search. It has no DOM access.
- `chess.js` creates `CHX = chessEngineFactory()` and registers `APPS.chess` (title `CHESS.EXE`, 1000×664, single instance). Search runs in a Web Worker built from `chessEngineFactory.toString()` through a Blob, with a half-time main-thread fallback if workers fail. Levels: Easy depth 1 with noise and a chance of a random move; Medium depth 3; Hard iterative deepening to depth 8 with a transposition table and about 2.2 s per move.
- Persistence is `S.chess` only. Chess writes nothing to `S.story`, `S.clues` or the log (other than `APP_OPENED:CHESS`) and must stay isolated from the story.
- Draw claims: threefold repetition and the fifty-move rule are claimable; fivefold and seventy-five-move end the game automatically.
- Test hook: the chess window's `api.debug` exposes `state()`, `legal()` and `load(fen, opts)` for QA. Do not remove it without updating the checklist.
- DOM hooks used by tests: `.chx-sq[data-sq]`, `.chx-btn`, `.chx-pbtn[data-promo]`, `.chx-capbox`, `.chx-hist`.
- Engine changes must be rechecked with the standard move-count (perft) positions and a replay of engine games in an independent chess library. See `testing.md`.

## Known gaps in the code (documented, not hidden)

- There is no keyboard shortcut for minimise-all (`Alt+M` opens the Music Player). The command palette entry does it.
- Offline reload through the service worker has not been tested.
- VORMIR's `normal` persona has no UI.
- `echo` does not redirect to files.

## Patterns to Follow

**New app:** create `src/apps/myapp.js`, register on `APPS`, add the `<script defer>` before `main.js`, add the id to `ORDER`, add an icon (`VI` or `ASSETS.ic`/`tk`), add a minimum size to `RZ_MINS`, put layout rules in `apps.css` under your own prefix.

**Event subscription:**

```js
const f = () => redraw();
on("fs", f);
return { close() { bus.removeEventListener("fs", f); } };
```

**CSS:** structure in `base.css`; per-app layout in `apps.css`; atmosphere in `effects.css` only; visual overrides at the bottom of `theme.css`. `effects.css` must not gain layout rules or breakpoint media queries (its existing `prefers-reduced-motion` block is fine). Do not reintroduce `.vm*` selectors in `apps.css`; VORMIR uses `.vmx` in `theme.css`.
