# Window Manager — Design

## Structure

`openApp(id, opts)` builds each window as a `section.win` containing a title bar (`.tb`), a body (`.wbody`) and eight resize handles. The window object `{ id, app, el, title, min, max, body, api }` goes into the `wins` map. `A.build(win, opts)` runs inside a try/catch and its return value becomes `win.api`.

`focusWin()`, `minWin()`, `restoreWin()`, `toggleMax()` and `closeWin()` change the object and the element's classes (`.inactive`, `.min`, `.max`) and then call `renderTasks()`.

## Resize handles

```js
const RZ_DIRS = ["se", "n", "s", "e", "w", "ne", "nw", "sw"];
```

Each window gets one `div` per direction with class `rz rz-<dir>`. The bottom-right one is first in the DOM and is the only one drawn.

- Edges are 8 px strips with `-5px` offsets, so 5 px lie outside the frame and 3 px inside. Their length is shortened by 10 px at both ends so they do not meet the corner zones.
- Corners are 14x14 px at `-5px` offsets (the bottom-right corner sits at `0,0`).
- Pointer capture is set on the handle, so the drag keeps working if the pointer leaves it.

On `pointerdown` the handler records the window's `offsetLeft`, `offsetTop`, `offsetWidth`, `offsetHeight` and the `#wins` rectangle, then on every move computes:

- east: `width = clamp(w0 + dx)`, limited by the room to the right of the window
- west: `width = clamp(w0 - dx)`, limited by `left + width`, and `left = left0 + w0 - width`
- south and north: the same with height and top

`clamp` is `[min, max]` where `min` comes from `RZ_MINS[app]` (default 380x260, reduced to fit the desktop) and `max` is the desktop size. Size and position are written as inline styles, which is also what drag does, so the two do not conflict.

Handles do nothing if the window is maximised, if `mobile()` (viewport 720 px or narrower) is true, or if the pressed button is not the primary one.

## Why the old resize failed

Before the change there was a single 14 px grip. Edge resizing did not exist, and the grip was easy to miss, especially after a window was restored from the taskbar. Replacing it with eight handles solved both. Minimise and restore never changed the element's size, so the handles work unchanged afterwards.

## Taskbar

`renderTasks()` clears and rebuilds `#tasks`. It renders a button for each entry in `PINS`, then a button for each open window whose app is not pinned. Both use class `tbtn pin` so they share the 44x44 px sizing and the underline and glow styles in `theme.css`. `setupTaskbar()` calls it once so the pins exist before any window does.

## Per-app minimum sizes

```
files 460x320  notes 480x320  terminal 380x240  music 440x340  calendar 480x360
graveyard 420x280  settings 480x360  syslog 400x260  chess 600x440  room013 480x360  vormir 440x340
```

The first version used one global minimum of 300x180. The test at that size showed Files, Notes and the Music Player clipping their content, so per-app values were set by judgment and then checked: at each minimum, no app body overflowed horizontally. They are estimates, not derived from the apps' own CSS, so a redesigned app needs its entry rechecked.

## Decisions

- **Edge handles outside the frame**, rather than inside, so a scrollbar at the window's right edge stays clickable.
- **One shared implementation**, in `windows.js`, rather than a handle per app. No app was edited for this change.
- **Minimums per app**, rather than one global number, because Chess and Calendar need far more room than Terminal.
- **No window state across reloads.** Positions and sizes are not saved. This was left alone.
