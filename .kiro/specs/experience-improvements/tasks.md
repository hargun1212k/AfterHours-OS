# Implementation Plan

Written from an early audit and reviewed against the code and a browser check. Tasks marked done were checked in the running app. Where a task was changed by a decision, the note says so. The original wave grouping is dropped; the dependencies were light and Kiro derives them.

- [x] 1. Minimise all windows from the command palette
  - The palette entry "Minimise all windows" now calls `minWin()` for every window, so `w.min` and the taskbar state are correct.
  - Decision: no new keyboard shortcut. `Alt+M` already opens the Music Player, so the original proposal would have clashed.
  - _Requirements: R1.3_

- [x] 2. Live volume percentage in the tray volume popup
  - The label span is kept and updated inside the slider's `oninput`.
  - _Requirements: R4.3_

- [x] 3. Terminal keeps the unfinished command while browsing history
  - The text is stored before the first ArrowUp and restored when ArrowDown moves past the newest entry.
  - _Requirements: R5.2_

- [x] 4. Graveyard sounds
  - Restore plays `sfx.click()`, Bury plays `sfx.err()`, and the confirmed "Empty graveyard" plays a low `blip(55, 0.5, "sine", 0.08)`.
  - Behaviour of the buttons was checked; the sounds themselves were not heard (no audio device in the test browser).
  - _Requirements: R4.1_

- [x] 5. Notes delete sound
  - `sfx.err()` plays before the note is moved to the Graveyard.
  - _Requirements: R4.1_

- [x] 6. Settings redraw when the wallpaper changes elsewhere
  - `settings.js` subscribes to `set` and removes the listener in `close()`.
  - _Requirements: R7.3_

- [x] 7. Taskbar overflow
  - `#tasks` can shrink (`min-width: 0`, `overflow: hidden`) and stretches the full bar height so the glow is not clipped.
  - Checked with 11 windows open: all 11 buttons render and the tray stays in place.
  - _Requirements: R2.2_

- [ ] 8. Manual verification of window and taskbar behaviour
  - [x] 8.1 Palette minimise-all, taskbar with many windows, live volume label and terminal draft were checked in a browser.
  - [x] 8.2 Graveyard Bury and Empty, and Notes delete, were checked for behaviour and for console errors.
  - [ ] 8.3 Sounds were not heard. NOT TESTED.
  - _Requirements: R1.3, R2.2, R4.1, R4.3, R5.2_

- [ ] 9. Mobile verification
  - [x] 9.1 Layout at 390x800 for ten apps (see `docs/QA_REPORT.md`).
  - [ ] 9.2 Touch input on a real device. NOT TESTED.
  - _Requirements: R6.1_

- [ ] 10. Accessibility verification
  - Tab through the boot screen, desktop icons, taskbar, window controls, Start menu and one app, and confirm `:focus-visible` outlines. NOT DONE.
  - _Requirements: R6.2_
