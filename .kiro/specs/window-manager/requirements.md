# Window Manager — Requirements

Written after the work was done, to describe what exists and how it was checked. It was not used to drive the implementation. Status for each item is in the right-hand column.

The window manager is shared by every application (`src/desktop/windows.js`, window rules in `styles/base.css`, taskbar in `src/desktop/taskbar.js`).

## Window behaviour

| # | Requirement | Status |
|---|---|---|
| W1 | Opening an app creates a window at a cascading position, sized to the app's default and clamped to the viewport. A `single` app that is already open is restored and focused instead of duplicated. | Implemented. Tested. |
| W2 | Clicking a window focuses it, raises it, and visually dims every other window. | Implemented. |
| W3 | Windows can be dragged by the title bar. At least 80 px of the title bar always stays on screen. Dragging is disabled when maximised and on narrow viewports. | Implemented. Drag distance tested. |
| W4 | Minimise hides the window and keeps its content and state. Restoring from the taskbar brings it back where it was. | Implemented. Tested for every app. |
| W5 | Maximise fills the desktop; double-clicking the title bar toggles it. Resize handles are hidden while maximised. | Implemented. Tested. |
| W6 | Close calls the app's `close()` so it can release listeners, timers and audio, then removes the window. | Implemented. Release behaviour not tested. |
| W7 | An exception in an app's `build()` shows an error panel in that window and does not affect other windows. | Implemented. Not triggered in QA. |
| W8 | At viewport widths up to 720 px every window is full screen, handles are hidden, and desktop icons are hidden while a window is open. | Implemented. Tested at 390x800. |

## Resizing

| # | Requirement | Status |
|---|---|---|
| Z1 | A window can be resized by dragging any of its four edges, and by any of its four corners, which change both dimensions at once. | Implemented. Tested for all 11 apps. |
| Z2 | Resizing works after the window has been minimised and restored. | Implemented. Tested for all 11 apps. |
| Z3 | Each app has a minimum size below which the window cannot be shrunk. Apps without an entry use 380x260. | Implemented (`RZ_MINS`). Tested. |
| Z4 | A window cannot be resized past the edges of the desktop area. | Implemented. Tested toward the bottom-right limit. |
| Z5 | The handles are not visually distracting. Only the bottom-right grip is drawn. | Implemented. |
| Z6 | Handles must not cover title-bar buttons or scrollbars. | Implemented by placing them mostly outside the frame. Tested with hit tests on the three title-bar buttons and a point near the right edge. |
| Z7 | App content stays usable at the minimum and any larger size, with no horizontal overflow. | Checked for 11 apps at the minimum size. Visual review of a sample. |
| Z8 | Moving or resizing does not change maximise, minimise, restore or close behaviour. | Tested. |

## Taskbar

| # | Requirement | Status |
|---|---|---|
| T1 | The taskbar shows its pinned apps from the first frame, not only after a window has opened. | Implemented (after a bug fix). Tested. |
| T2 | An open window of an app that is not pinned gets a button of the same size, icon size and indicator style as a pinned app. It has no text label. | Implemented. Tested (Chess). |
| T3 | Clicking the button of an active window minimises it; clicking a minimised or background window's button restores and focuses it. | Implemented. Tested. |
| T4 | A minimised window keeps the "open" underline but does not show the "active" glow. | Implemented. Tested. |
| T5 | Many open windows must not break the taskbar layout. | **Not implemented** (see the `experience-improvements` spec, R2.2). |

## Not covered

Touch dragging and resizing; keyboard-driven resizing; snapping and tiling; window state across reloads (windows are not restored after a reload).
