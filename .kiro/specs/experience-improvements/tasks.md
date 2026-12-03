# Experience Improvements — Tasks

## Status Key
- `[ ]` Not started
- `[>]` In progress  
- `[x]` Complete

---

## Current Status (reviewed against the code)

This task list was written from an early audit as a plan. It was reviewed against the source during the documentation pass. Only T6 had actually been done. The rest are still open and are kept as a backlog, not deleted. T8 to T10 were not run as written; the broader QA that was done is in `docs/QA_REPORT.md`.

| Task | State | Evidence |
|---|---|---|
| T1 Alt+M minimise all | Open. Conflicts with the existing `Alt+M` (Music Player), so choose another key or drop it. The palette item "Minimise all windows" does not call `minWin()`. | `ux.js` |
| T2 Tray volume label updates while dragging | Open | `taskbar.js` builds the label once |
| T3 Terminal draft restore on ArrowDown | Open | no draft variable in `terminal.js` |
| T4 Graveyard sound effects | Open | no `sfx` calls in `graveyard.js` |
| T5 Notes delete sound | Open | no `sfx` call in `notes.js` |
| T6 Settings listens for `set` | **Done** | `settings.js` subscribes `redraw` and removes it in `close()` |
| T7 `#tasks` overflow | Open | `theme.css` still has `flex:none` |
| T8 Manual verification | Not run as written | partly covered by QA report sections 3 and 5 |
| T9 Mobile verification | Partly | viewport pass at 390x800 in the QA report; touch input not tested |
| T10 Accessibility pass | Not run | |

---

## Wave 1 — Independent fixes (can run concurrently)

- [ ] **T1** `ux.js` — Add `Alt+M` keyboard shortcut to minimise all open windows. Normalise the existing "Minimise all windows" command palette action to call `minWin(w)` instead of `w.el.classList.add("min")`. *(R1.3)*

- [ ] **T2** `taskbar.js` — Capture the volume percentage `<span>` and update its `textContent` inside the tray volume slider's `oninput` handler so it reflects the current value during drag. *(R4.3)*

- [ ] **T3** `terminal.js` — Store the in-progress draft text before the first `ArrowUp` history navigation. Restore it when `ArrowDown` moves past the end of history. *(R5.2)*

- [ ] **T4** `graveyard.js` — Add `sfx.err()` to the "Bury" button click handler. Add a low `blip(55, 0.5, "sine", 0.08)` tone to the second-click "Empty graveyard" handler. Add `sfx.click()` confirmation to the "Restore" button handler. *(R4.1)*

- [ ] **T5** `notes.js` — Add `sfx.err()` to the Delete button click handler before the `fsDelete(cur)` call. *(R4.1)*

---

## Wave 2 — Depends on Wave 1

- [x] **T6** `settings.js` — Subscribe to the `"set"` event inside `build()` and call `draw()` in response. Remove the listener in `close()` via `bus.removeEventListener("set", draw)`. This ensures wallpaper preview thumbnails repaint when the wallpaper is changed externally (e.g. from the context menu). *(R7.3)*

- [ ] **T7** `theme.css` — Update the `#tasks` rule in the final theme block: change `flex: none` to `flex: 1; min-width: 0; overflow: hidden`. Verify that pinned taskbar buttons remain visible and that the taskbar does not overflow its container when many windows are open. *(R2.2)*

---

## Wave 3 — Verification pass

- [ ] **T8** Manual verification — Open, minimise, restore and close windows in various combinations. Confirm:
  - `Alt+M` minimises all windows and `renderTasks()` correctly removes all active highlights.
  - Taskbar does not overflow with 7+ open windows.
  - Volume slider label updates live while dragging in both tray pop and Settings.
  - Terminal ArrowDown at end of history restores the draft text that was typed before ArrowUp.
  - Deleting a note and burying a file play the error sound.
  - Restoring a file from Graveyard plays the click sound.
  - Settings wallpaper thumbnails update when wallpaper is changed from the context menu while Settings is open.

- [ ] **T9** Mobile verification — On a viewport ≤ 720px, confirm:
  - Desktop icons disappear when any window opens.
  - Icons reappear when all windows are closed.
  - Taskbar remains usable and does not overflow.
  - Terminal scrolls correctly within its window.

- [ ] **T10** Accessibility verification — Tab through the boot screen, desktop icons, taskbar, window controls, start menu and at least one application. Confirm `:focus-visible` outlines appear on every interactive element.
