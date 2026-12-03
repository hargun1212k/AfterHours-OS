# Testing Checklist

How to repeat the tests recorded in [`QA_REPORT.md`](QA_REPORT.md). Results do not go here. Write them in the report, and mark anything you skip as NOT TESTED.

## Setup

```bash
python -m http.server 8080      # from the repository root; leave it running
```

Open <http://localhost:8080> in a fresh browser profile (or a private window) so there is no saved state. During development, turn on "Disable cache" in DevTools, or the browser may keep serving old scripts.

Handy console helpers, all global:

| Call | Use |
|---|---|
| `openApp('files')` | Open an app by registry id: `files notes terminal music calendar graveyard settings syslog chess room013 vormir` |
| `flyby()` | Send the bat across the screen so you can click it |
| `S.story`, `S.clues`, `S.log` | Inspect story progress, atmosphere clues and the event log |
| `save()` | Force a save before reloading |

Use these only to save time. A step is not tested until the real control has been used at least once somewhere in the run.

## 1. Desktop and shell

- [ ] Boot: the Enter button works, the log runs, the desktop appears.
- [ ] All nine desktop icons open on double-click, inside the viewport.
- [ ] The taskbar shows seven pinned icons immediately after boot.
- [ ] Open a pinned app, click its taskbar icon (minimises), click again (restores).
- [ ] Open Chess. The taskbar shows an icon the same size as the pinned ones, with no text. Minimise it: the indicator stays, the active glow goes.
- [ ] Start menu opens, lists every app, launches one, closes on an outside click. Restart and Shut down show their screens.
- [ ] Quick settings: try **every** toggle. Volume popup: drag the slider. Bell: check what it shows.
- [ ] `Ctrl+K` opens the palette; run a command. `/` opens it; `Esc` closes it.
- [ ] Right-click the empty desktop: five items. Right-click a file in Files: Open, Rename, Delete (not the desktop menu).
- [ ] `Alt+T M N F V C S` open apps; `Alt+W` closes the active window.
- [ ] Reload: settings and files are still there.

## 2. Windows (every app)

For each registered app:

- [ ] Drag by the title bar. Double-click the title bar to maximise and restore.
- [ ] Minimise, then restore from the taskbar.
- [ ] Resize from each of the four edges and each of the four corners. The cursor changes over the handle.
- [ ] After that minimise and restore, resize again. It must still work.
- [ ] Shrink to the minimum. Content must not overflow or overlap.
- [ ] Grow past the desktop. The window stops at the desktop edge.
- [ ] Title-bar buttons and scrollbars are still clickable near the window edge.
- [ ] At a viewport narrower than 720 px, windows are full screen and the desktop icons hide while one is open.

Minimum sizes live in `RZ_MINS` in `src/desktop/windows.js`.

## 3. Applications

| App | Check |
|---|---|
| Files | Create folder and file; search; sort; rename; delete via right-click; open a text file (opens Notes) |
| Graveyard | Deleted item appears; Restore keeps the name; Bury; Empty graveyard needs a second click |
| Notes | New note, edit, autosave, search, delete, Ask VORMIR |
| Terminal | `help ls cd pwd cat mkdir touch rm echo open ask clear date whoami history log`; Tab completion; Up and Down; an unknown command |
| Music Player | Play, pause, next, previous, volume, **progress seek**; listen for real sound in a headed browser |
| Calendar | Add, complete, edit (double-click), delete, change month; an overdue task raises a toast |
| System Log | Events appear; the pips fill as signs are found; Clear log |
| Settings | Every tab; every toggle and slider; choose each unlocked wallpaper; Restart investigation; Reset local application data |
| VORMIR | Send a message; New chat; history menu; regenerate; copy; suggestion chips; with and without the AI runtime |
| CHESS.EXE | Section 5 |

## 4. The mystery

Start from empty storage. Do not skip steps; the order is part of what is being tested.

1. [ ] The archive notice appears. `BEGIN INVESTIGATION` dismisses it.
2. [ ] The Music Player lists four tracks.
3. [ ] In the terminal, `open room_013` says `LOCATION NOT FOUND`. `decode WRONG` is refused.
4. [ ] Click the three portraits. The counter reads 1, 2, 3 of 4. The recording is still hidden.
5. [ ] Click the small window. 4 of 4. The "four records recovered" toast appears.
6. [ ] A fifth track, `yard_recording_013.wav`, is now listed.
7. [ ] Click the bat (`flyby()` if it is not on screen). The sigil popup appears.
8. [ ] Wait for the lamp flicker and the signal toast (12 to 46 seconds after entering the desktop).
9. [ ] `decode V-0213`. `someone_was_here.txt` appears and VORMIR speaks. A second run says "already decoded".
10. [ ] Play the recording to the end. It cuts off in mid-sentence. The log shows `RECORDING_INTERRUPTED`.
11. [ ] `open room_013` now offers RESTORE SESSION. Restore it.
12. [ ] Click `LAST_FRAME` first: it stays locked. Open the other three files, then `LAST_FRAME`.
13. [ ] The final sequence plays, the ROOM_013 window closes, the wallpaper becomes the empty yard, and the new-recording toast appears.
14. [ ] Settings → System → Restart investigation brings the notice and the woman back. Files and tasks remain.
15. [ ] After a completed story, reload: a new investigation starts.

Check the System Log afterwards: `SESSION_START`, `INVESTIGATION_BEGUN`, the `CLUE_*` events, `FOUR_RECORDS_RECOVERED`, `BAT_CLICKED`, `SIGNAL_DETECTED`, `DECODE_OK`, `YARD_RECORDING_PLAYED`, `RECORDING_INTERRUPTED`, `ROOM_013_OPENED`, `ROOM_013_FINAL_RECORD`.

Do not change the story while testing it. See `.kiro/steering/storytelling.md`.

## 5. Chess

Positions can be loaded in the console through the chess window's test hook:
`[...wins.values()].find(w => w.app === 'chess').api.debug.load(fen, { mode: 'two' })`.

- [ ] Play to checkmate against Easy, Medium and Hard as White, and once as Black. The computer replies every time and never plays an illegal move.
- [ ] Two-player: turn order, selecting the wrong colour, a pinned piece, scholar's mate (`e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7`).
- [ ] Castling on both wings for both colours. Refused when passing through check, while in check, and after the king has moved.
- [ ] En passant for both colours, and its expiry one move later.
- [ ] Promotion to each of the four pieces, with a capture, for both colours. `Esc` cancels the choice.
- [ ] Draws: stalemate, threefold repetition (claim button appears only on the third), fifty-move claim (FEN `4k3/8/8/8/8/8/8/R3K3 w - - 99 80`, then `a1a2`), seventy-five-move automatic draw, insufficient material.
- [ ] Undo after a capture, a castle, en passant and a promotion; undo against the computer; undo while it is thinking.
- [ ] Restart, Flip Board, Resign (second click confirms), Offer Draw (two-player and against the computer).
- [ ] Captured pieces: play enough captures that the box has to scroll, scroll to the last piece, check it does not overlap the move history.
- [ ] Help and About close with `Esc`. Changing difficulty or side survives a reload.
- [ ] Chess never changes `S.story`, `S.clues` or the log (apart from `APP_OPENED:CHESS`).

To check rules independently, replay recorded games in a separate chess library such as python-chess.

## 6. Layout and regressions

- [ ] 390×800, 900×600, 1920×1080: open every app, including ROOM_013. No horizontal page scroll.
- [ ] Browser console has no errors other than the known `favicon.ico` 404.
- [ ] Open and close each app several times; no leftover listeners (the app's `close()` removes its event subscriptions).
- [ ] Disconnect the network (or block `window.claude`) and confirm VORMIR still answers locally.
- [ ] Repeat sections 1 to 4 in Firefox and Safari. These have not been done yet.
- [ ] Run `node --check` over every file in `src/`.

## Reporting

Record results in `docs/QA_REPORT.md`. For each item say whether it passed, failed (and what was done) or was not tested. If a check was only partial, say so.
