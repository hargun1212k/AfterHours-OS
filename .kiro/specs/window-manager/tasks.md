# Implementation Plan

Retrospective list. Ticks come from the code and `docs/QA_REPORT.md`, not from a task runner.

- [x] 1. Shared window behaviour
  - Focus, drag, minimise, maximise and close in `windows.js`, with an error boundary around `build()`.
  - _Requirements: W1, W2, W3, W4, W5, W6, W7_

- [x] 2. Eight-handle resizing
  - Per-app minimum sizes, desktop bounds, handles hidden when maximised and on narrow viewports, only the bottom-right grip drawn.
  - _Requirements: Z1, Z2, Z3, Z4, Z5, Z6_

- [x] 3. Taskbar behaviour
  - Pins render at boot. Unpinned open windows use the pinned-icon button style. Minimised windows keep the underline without the glow.
  - `#tasks` shrinks instead of pushing the tray when many windows are open.
  - _Requirements: T1, T2, T3, T4, T5_

- [x] 4. Tests that were run
  - [x] 4.1 Resize from every edge and corner, after minimise and restore, for all 11 apps.
  - [x] 4.2 Layouts at each app's minimum size, with no horizontal overflow.
  - [x] 4.3 Layout at 390x800, 900x600 and 1920x1080 for 10 apps.
  - [x] 4.4 Eleven windows open at once: all taskbar buttons render and the tray stays in place.
  - _Requirements: Z7, Z8, T5_

- [ ] 5. ROOM_013 at 390x800, 900x600 and 1920x1080
  - NOT TESTED. It was included in the resize pass at 1280x800 only.

- [ ] 6. Touch dragging and resizing
  - NOT TESTED.

- [ ] 7. Save window position and size across reloads
  - Not planned.

- [ ] 8. Derive `RZ_MINS` automatically from each app
  - Not planned. Add an entry by hand when adding an app.
