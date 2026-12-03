# CHESS.EXE — Design

## Files

| File | Role |
|---|---|
| `src/apps/chess-engine.js` | Rules and AI. No DOM. `chessEngineFactory()` returns the engine; the file also sets `module.exports` so Node can load it. |
| `src/apps/chess.js` | Interface and app registration. Builds `CHX = chessEngineFactory()`. |
| `styles/apps.css` | All `.chx*` rules. |
| `src/core/icons.js` | `VI.chess`, the inline-SVG icon. |
| `src/desktop/taskbar.js` | `"chess"` added to `ORDER`. |
| `index.html` | Two script tags, engine first. |

The split exists so the rules can be tested in Node without a browser. A single file would have been simpler to load, but could not have been checked against published move counts.

## Engine

- Board: 64-square array, `a1 = 0` to `h8 = 63`. Moves are packed in one integer: from, to, promotion piece and flags (castle, en passant, double push).
- `Pos` provides FEN in and out, pseudo-legal generation, `make` and `undo`, legality by king-safety, SAN, repetition keys and draw tests.
- Search: negamax with alpha-beta, quiescence, a transposition table, killer and history ordering, and iterative deepening for Hard.
- Levels:

| Level | Search | Extras |
|---|---|---|
| Easy | depth 1 | evaluation noise; a quarter of moves are random |
| Medium | depth 3, about 0.7 s | a little noise |
| Hard | iterative deepening to depth 8, about 2.2 s | no noise |

- Draw offers from the player: the computer accepts when its own evaluation is low enough (thresholds differ by level) and otherwise declines.
- The computer claims a draw by repetition or the fifty-move rule when it is clearly worse.

## Running the search

The interface creates a Web Worker from `chessEngineFactory.toString()` through a Blob URL, so there is no separate worker file and no path problem. The worker holds its own engine instance. The page sends a FEN, history and level; the worker replies with a move. A token ignores replies that arrive after an undo or restart. If a worker cannot be created or errors, the search runs on the page with half the time budget.

## Interface

`build(win)` creates a root `.chx` element containing a menu bar, a left panel, a centre board and a right column. Squares are `button.chx-sq[data-sq]` with an `aria-label`. Pieces are SVG silhouettes coloured by CSS variables. `renderBoard()` redraws squares; `renderAll()` also redraws history, captures and status. A `ResizeObserver` runs `fit()` which sets `--sq`, the square size, from the available width, and switches the `narrow` class below about 780 px.

Dialogs (Help, About) use `.chx-modal`, which moves focus to its Close button when it opens so `Esc` works. Promotion shows a four-button choice over the board.

## State

`S.chess = { mode, diff, side, hints, sound }`, filled with defaults by `chxCfg()`, which must update the object in place. The game itself (position, history, result, undo stack) lives in the window's closure and is gone when the window closes.

## Styling

See the CHESS.EXE section of `.kiro/steering/design.md`. In short: parchment and charcoal-olive squares with grain and individual tint, a worn wood frame offset with a negative margin, scratches and marks in one SVG data URI, and legal-move dots and rings tuned to read on both square colours.

## Decisions

- **Worker built from a Blob** instead of a file, to avoid path and `file://` problems.
- **Settings only** persisted, so a reload never resumes a half-played game that no longer matches the story of the session.
- **Draw claims as a button**, not automatic, for the threefold and fifty-move cases, as in the official rules; the stricter fivefold and seventy-five-move cases end the game by themselves.
- **No link to the story**, so the app is safe to play at any point of the investigation.
- **`api.debug`** left in the window API for tests. It does nothing unless called.
