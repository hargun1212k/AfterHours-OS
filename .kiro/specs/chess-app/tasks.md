# Implementation Plan

Retrospective list. Ticks come from the code and `docs/QA_REPORT.md`, not from a task runner.

- [x] 1. Rules engine
  - FEN, move generation, legality, SAN, repetition and draw rules in `chess-engine.js`.
  - _Requirements: C4, C5, C6_

- [x] 2. Computer opponent
  - Three levels. Search runs in a Web Worker built from a Blob, with a main-thread fallback.
  - _Requirements: C2, C10_

- [x] 3. Interface
  - Menus, panels, board, history, captured pieces, status, promotion dialog, draw claim and offer handling, resign confirmation.
  - _Requirements: C1, C3, C7, C8, C9, I1_

- [x] 4. Integration
  - Registration, desktop icon, Start menu and palette entries, taskbar button, preferences saved in `S.chess`, no story state touched.
  - _Requirements: I3, I4, I5, I8, I9_

- [x] 5. Styling and layout
  - Worn-board look, resizing, narrow and phone layouts, scrolling captured-pieces and history boxes.
  - _Requirements: I2, I6, I7_

- [x] 6. Bugs fixed
  - Help and About now close with Esc. Preferences keep saving after the first sound effect.
  - _Requirements: I8, I10_

- [x] 7. Verified
  - [x] 7.1 Engine move counts match published figures.
  - [x] 7.2 18 engine games replayed in python-chess with no illegal moves (reduced time budget).
  - [x] 7.3 Four full browser games against the computer, all ended in checkmate, replayed in python-chess.
  - [x] 7.4 Two-player, special rules, draws, undo, restart, flip, resign and draw offers.
  - [x] 7.5 Window controls, taskbar button, resizing, three viewport sizes, captured-pieces scrolling with injected pieces.

- [ ] 8. Rerun the full gameplay suite after the latest interface changes
  - Not done.

- [ ] 9. A game the human wins and one the human loses on purpose
  - The test player never won.

- [ ] 10. Hard level against a stronger independent engine
  - Needed before saying anything about its real strength.

- [ ] 11. Not yet tested
  - Arrow-key navigation, dragging the captured-pieces scrollbar thumb, the main-thread search fallback, Firefox, Safari and real sound. All NOT TESTED.
