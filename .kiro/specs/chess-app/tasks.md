# CHESS.EXE — Tasks

Retrospective. Ticks come from the code and `docs/QA_REPORT.md`.

## Built

- [x] Rules engine, FEN, SAN, repetition and draw rules (`chess-engine.js`).
- [x] AI with three levels; search in a Web Worker with fallback.
- [x] Interface: menus, panels, board, history, captured pieces, status, dialogs.
- [x] Promotion dialog; draw claim and draw offer handling; resign confirmation.
- [x] Persistence of preferences only.
- [x] Registration, desktop icon, Start menu and palette entry, taskbar button.
- [x] Styling and the worn-board look; resizing; narrow and phone layouts.
- [x] Captured-pieces and history boxes scroll.
- [x] Esc closes Help and About; preferences keep saving after the first sound effect (two bugs fixed).

## Verified

- [x] Engine move counts match published figures (start position depths 1-5, five other positions).
- [x] 18 engine games replayed in python-chess: no illegal moves, no result disagreements (reduced time budget).
- [x] Four full browser games against Easy, Medium and Hard (White) and Medium (Black), all ended in checkmate; replayed in python-chess.
- [x] Two-player, special rules, draws, undo, restart, flip, resign, draw offers.
- [x] Window controls, taskbar button, resize, 390x800 / 900x600 / 1920x1080, captured-pieces scrolling (injected pieces).

## Open

- [ ] Rerun the full gameplay suite after the latest interface changes. **Not done.**
- [ ] A game that the human wins, and one that the human loses on purpose. The test player never won.
- [ ] Hard level against a stronger independent engine, to say anything about its real strength.
- [ ] Arrow-key navigation on the board. **NOT TESTED.**
- [ ] Drag the captured-pieces scrollbar thumb. **NOT TESTED.**
- [ ] The main-thread fallback for the search. **NOT TESTED.**
- [ ] Firefox and Safari. **NOT TESTED.**
- [ ] Real sound. **NOT TESTED.**
