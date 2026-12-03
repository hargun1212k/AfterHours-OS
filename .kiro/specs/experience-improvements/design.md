# Experience Improvements — Design

## Status

Only D7 (settings preview sync) has been implemented. D1 to D6 are still proposals. D1 as written would clash with `Alt+M`, which opens the Music Player, so a different key is needed. See the status tables in `requirements.md` and `tasks.md`.

## Approach

This spec targets precision fixes and consistency improvements to the existing experience. No new applications or story content are introduced. The changes are surgical: each targets a specific behaviour, uses the existing architecture and leaves every other system intact.

The design principle throughout is **minimum viable change** — fix the broken or inconsistent behaviour without touching surrounding code that is working.

---

## D1 — Minimise All Shortcut (R1.3)

The existing `Alt+W` shortcut calls `closeWin(activeWin)` and is handled inside `uxInit()` in `ux.js`. An `Alt+M` shortcut can be added to the same keydown handler:

```js
if (e.key.toLowerCase() === 'm' && activeWin) {
  e.preventDefault();
  [...wins.values()].forEach(w => minWin(w));
}
```

The command palette item "Minimise all windows" in `ux.js` already calls `wins.values().forEach(w => w.el.classList.add("min"))` — this should be normalised to call `minWin(w)` instead to ensure `w.min = true` is set correctly and `renderTasks()` is triggered.

---

## D2 — Taskbar Overflow (R2.2)

The `#tasks` div is currently `display: flex; gap: 20px; flex: none; padding-left: 8px` (from the final theme block). When many non-pinned windows are open, the row can overflow. The fix:

- Change `#tasks` to `flex: 1; min-width: 0; overflow: hidden` in the final theme.
- Pinned buttons stay at fixed width; non-pinned overflow buttons become invisible rather than breaking the taskbar layout.
- As a future enhancement (outside this spec), add a chevron overflow menu. For now, hidden is acceptable — the start menu is always accessible as a fallback.

---

## D3 — SFX on Destructive Actions (R4.1)

Currently, `fsDelete()` has no audio feedback. The Graveyard `fsPurge` button has no sound either.

Add calls to the existing `sfx` object:
- In `graveyard.js` Restore button click: `sfx.click()` (already standard for positive actions).
- In `graveyard.js` Bury button click: `sfx.err()` — a short low error tone signals destruction.
- In `graveyard.js` Empty graveyard second click: `blip(55, 0.5, "sine", 0.08)` — a low, final tone.
- In `notes.js` Delete button click: add `sfx.err()` before `fsDelete(cur)`.

No new audio functions needed.

---

## D4 — Volume Slider Tray Label (R4.3)

In `taskbar.js`, the tray volume pop is built in `togglePop`:

```js
const r = h("input", { ..., oninput: ev => setVol(ev.target.value / 100) });
p.append(h("div", { class: "row" }, "Volume", h("span", { class: "muted" }, Math.round(S.set.vol * 100) + "%")), r);
```

The `%` label is set once at pop-open time and does not update during drag. Fix: capture the span element and update its textContent inside the `oninput` handler.

---

## D5 — ArrowDown History Restore (R5.2)

In `terminal.js`, the ArrowDown handler is:

```js
inp.value = hi < S.hist.length - 1 ? S.hist[++hi] : ((hi = S.hist.length), "");
```

When `hi === S.hist.length`, pressing ArrowDown sets the input to `""`. The correct behaviour is to restore any in-progress text the user had typed before pressing ArrowUp. Fix: store the in-progress value before the first ArrowUp press and restore it on ArrowDown past the end of history.

```js
let draft = "";
// on ArrowUp, before first navigation: if (hi === S.hist.length) draft = inp.value;
// on ArrowDown past end: inp.value = draft;
```

---

## D6 — Empty State Tone Review (R7.1)

The existing empty state messages:
- Files: "Nothing matches that search." / "This folder is empty."
- Notes: "No notes found."
- Graveyard: "No restless files. Yet."

The Graveyard message is already on-brand. The Files and Notes messages are functional but generic. Revised suggestions:
- Files empty folder: "Nothing here. The folder is empty."
- Files no search results: "No files match that search."
- Notes no results: "No notes found."

These are minor wording changes only — the existing `.empty` CSS class handles all styling.

---

## D7 — Settings Preview Synchronisation (R7.3)

When a wallpaper is changed via `setWall(i)`, it calls `paintWall($("#wall"), i)` and `layoutHot()`. If Settings is open, the preview thumbnails are painted at open time and not updated.

The `on("set", ...)` event is already emitted by `setWall()`. Settings listens to it in `draw()` — but `draw()` is not called in response to the `"set"` event inside the existing Settings `build()`. Adding an `on("set", draw)` listener (and removing it in `close()`) would synchronise the thumbnails.

---

## Implementation Notes

All changes are within existing files. No new files, no new CSS classes (except the `#tasks` overflow fix which extends an existing rule). The sequence:

1. `ux.js` — Alt+M shortcut, normalise palette "Minimise all" to use `minWin()`.
2. `taskbar.js` — `#tasks` overflow, volume label live update.
3. `terminal.js` — ArrowDown draft restore.
4. `graveyard.js` — SFX on Bury and Empty.
5. `notes.js` — SFX on Delete.
6. `settings.js` — `on("set", draw)` listener.
7. `theme.css` — `#tasks` overflow rule.
