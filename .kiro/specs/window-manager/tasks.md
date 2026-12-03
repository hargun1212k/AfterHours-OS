# Window Manager — Tasks

Retrospective list. Ticks come from the code and from `docs/QA_REPORT.md`, not from a task runner.

- [x] Single shared implementation of focus, drag, minimise, maximise, close (`windows.js`).
- [x] Error boundary around `build()`.
- [x] Eight resize handles per window with per-app minimums and desktop bounds.
- [x] Handles hidden when maximised and on narrow viewports.
- [x] Resize handle CSS in `base.css`; only the bottom-right grip drawn.
- [x] Taskbar renders pinned apps at boot.
- [x] Unpinned open windows use the pinned-icon button style.
- [x] Tested: resize from every edge and corner, after minimise and restore, for all 11 apps.
- [x] Tested: minimum-size layouts for all 11 apps (no horizontal overflow).
- [x] Tested: layout at 390x800, 900x600, 1920x1080 for 10 apps.
- [ ] ROOM_013 at 390x800, 900x600 and 1920x1080. **NOT TESTED.**
- [ ] Touch dragging and resizing. **NOT TESTED.**
- [ ] Taskbar behaviour with many open windows (R2.2 in `experience-improvements`). Not implemented.
- [ ] Save window position and size across reloads. Not planned.
- [ ] Re-derive `RZ_MINS` automatically from each app. Not planned; add an entry by hand when adding an app.
