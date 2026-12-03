# CHESS.EXE — Requirements

Written after the app was built, to describe what exists and how it was checked. It did not drive the implementation. See `docs/QA_REPORT.md` for the results and their limits.

Scope: a complete chess game inside the desktop, in the same visual world, with no connection to the story and no network use.

## Game

| # | Requirement | Status |
|---|---|---|
| C1 | Two modes: Player vs Computer and Two Players on one screen. | Implemented. Both tested. |
| C2 | Three computer levels (Easy, Medium, Hard) that play differently. | Implemented. Engine-vs-engine games: Hard beat Medium, Medium beat Easy. |
| C3 | Choose to play White or Black against the computer. | Implemented. Tested as White and Black. |
| C4 | All legal moves and no illegal ones, including castling, en passant and promotion to queen, rook, bishop or knight. | Implemented. Engine move counts match published figures; four full browser games and 18 engine games replayed in an independent library with no illegal moves. |
| C5 | Check, checkmate and stalemate detected and announced. | Implemented. Tested. |
| C6 | Draws: insufficient material, threefold repetition and the fifty-move rule claimable; fivefold repetition and the seventy-five-move rule automatic. | Implemented. Tested. |
| C7 | Move history in algebraic notation; captured pieces with material difference; turn indicator and status line. | Implemented. Tested. |
| C8 | Highlights for the selected square, legal moves, captures, last move and the king in check. | Implemented. Tested. |
| C9 | New Game, Undo, Restart, Flip Board, Resign (with confirmation), Offer Draw. | Implemented. Tested. |
| C10 | The computer never freezes the interface while it thinks. | Implemented with a Web Worker and main-thread fallback. Worker used in all test games. Fallback not exercised. |
| C11 | Works offline. No accounts. | True by construction; no network calls in the chess code. |

## Interface and integration

| # | Requirement | Status |
|---|---|---|
| I1 | Three-column layout: controls, board with coordinates, setup/info/history/captured. Menu bar with File, Game, Options, Help. | Implemented. |
| I2 | Same palette and type as the OS; the board may carry heavier texture. | Implemented. Reviewed by screenshot only; "unsettling" is a judgment call. |
| I3 | Registered through `APPS`, with a desktop icon, Start menu entry, palette entry, and an icon that matches the other desktop icons. | Implemented. |
| I4 | Taskbar button identical in size and style to other apps' buttons. | Implemented. Tested. |
| I5 | Uses the shared window manager, including all eight resize handles. Minimum size 600x440. | Implemented. Tested. |
| I6 | The captured-pieces list scrolls when it is longer than its box and never overlaps other panels. | Implemented. Tested with injected pieces, not a real game. |
| I7 | Usable at 390x800, with panels stacked. | Implemented. Tested. |
| I8 | Only preferences are saved: mode, difficulty, side, hint and sound toggles. No game state. | Implemented. Tested, after a fix. |
| I9 | No effect on story state, clues or the event log (other than `APP_OPENED:CHESS`). | Implemented. Tested. |
| I10 | Keyboard: arrow keys move between squares; Esc closes dialogs and cancels a promotion. | Implemented. Esc tested. Arrow-key navigation not tested. |
| I11 | A test hook (`api.debug`) for setting up positions. | Present. Used for QA only. |

## Not covered

Opening books, endgame tables, analysis or hints, clocks, saving or resuming games, PGN import or export, sound that has been heard by a person, touch dragging of pieces (moves are made by tapping).
