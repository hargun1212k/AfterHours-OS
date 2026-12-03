# QA Report

This is the record of the testing done on AFTERHOURS OS before submission. It lists what was run, what passed, what broke and was fixed, and what was not tested. Where a check was weak or only partly proved something, the entry says so.

The repeatable version of these tests is in [`TESTING_CHECKLIST.md`](TESTING_CHECKLIST.md).

## 1. Summary

| Area | Result | Notes |
|---|---|---|
| Desktop and shell | PASS, with one weak check | Icons, Start menu, taskbar, quick settings, volume, palette, context menus, shortcuts, window controls. The notification bell was opened but its contents were not asserted. |
| Window resizing, all apps | PASS | 11 apps, all eight handles, after minimise and restore, minimum and maximum bounds. |
| Applications | PASS / PARTIAL | Files, Notes, Terminal, Music, Calendar, System Log, Graveyard, Settings and VORMIR were exercised. Several controls were not (section 8). |
| Mystery walkthrough | PASS | Played start to finish twice (the second time after the bat fix): intro, four clues, bat and sigil, lamp, decode, recording, ROOM_013, ending, restart. |
| Chess gameplay | PASS (earlier pass) | The full suite ran before the latest UI changes and was **not** rerun afterwards. Only the taskbar, resize, captured-pieces and viewport checks were repeated. |
| Responsive layout | PASS | 390×800, 900×600 and 1920×1080, ten apps each. ROOM_013 was not part of this pass. |
| Console | Clean apart from known notices | `favicon.ico` 404 (existed before this work) and a headless audio device notice. |
| Outstanding | NOT TESTED | Listed in section 8. Includes Firefox, Safari, real audio and VORMIR online mode. |

There is no automated test suite in the repository. Nothing here should be read as full coverage.

## 2. Test environment

- **Browser:** headless Google Chrome on Windows. The version was not recorded.
- **How it was driven:** throwaway Node scripts talking to Chrome over the DevTools Protocol. The scripts sent real mouse events (move, press, release, wheel, right-click), real key events (including modifiers) and text input, and read the page state back. Clicks went to the element's on-screen position, and the script reported when something else was covering the target. The scripts were deleted afterwards and are not in the repository.
- **Server:** a small Node static server on `127.0.0.1:8765` that sent `Cache-Control: no-store`, so edits were never served from cache.
- **Viewports:** 1280×800 for most tests, plus 390×800, 900×600 and 1920×1080 for the layout pass.
- **Chess validation:** Node (v24) for the engine move-count tests, and python-chess 1.10.0 in a throwaway virtual environment to replay recorded games and check legality.
- **Script-assisted setup.** Some steps used the page's own functions instead of a user gesture, to save time or to reach a state quickly:
  - apps were often opened with `openApp('id')` in the resize and layout passes (desktop icons, the Start menu, the palette and shortcuts were each tested separately by real input);
  - `flyby()` spawned the bat on demand, and the bat was then clicked with a real mouse event;
  - story state was written directly in two tests (`S.story.c` for the restart test, `S.story.ended` for the reload test);
  - chess positions for 50-move, insufficient-material, promotion and similar cases were loaded through `api.debug.load(fen)`, a hook on the chess window that exists for testing;
  - the captured-pieces overflow test injected 15 pieces per side into the page, because a real game ends in checkmate before it gets that far.
- **Test data created:** a folder `QA_Folder`, files `qa_note.txt` and `qa_del.txt`, a note, tasks such as `QA task one`, terminal folders and files in `/Documents`. Each test ran in a fresh browser profile, so none of it carried over.
- **Cleanup:** the test server and browsers were stopped and the temporary test files, scripts and the Python environment were deleted.

## 3. Desktop and shell

| Check | Result |
|---|---|
| Boot screen shows an enter button; boot log runs; desktop appears | PASS |
| All nine desktop icons open their app on double-click, inside the viewport | PASS |
| Taskbar shows seven pinned icons straight after boot, before any window is opened | PASS (after fix 2) |
| Pinned icon: first click opens, second minimises, third restores | PASS |
| Start menu opens, lists apps (including Chess and System Log), launches an app, closes on an outside click | PASS |
| Quick settings opens; clicking its first toggle changed a setting | PASS. Only one toggle was tried. |
| Volume popup opens | PASS. The slider was not dragged here. |
| Notification bell opens | WEAK: the click was sent and nothing broke, but the panel contents were not checked |
| Command palette: `Ctrl+K` opens with focus in the field; typing `chess` and Enter opens CHESS.EXE | PASS |
| `/` opens the palette, `Esc` closes it | PASS |
| Desktop right-click menu shows five items; picking one runs it and closes the menu | PASS |
| `Alt+T`, `Alt+M`, `Alt+N`, `Alt+F`, `Alt+V`, `Alt+C`, `Alt+S` open their apps; `Alt+W` closes the active window | PASS |
| Drag by title bar moves the window by the pointer distance (120 px measured) | PASS |
| Double-click title bar maximises and restores | PASS |
| Minimise, maximise and close buttons are hit-testable (not covered by resize handles) | PASS |
| Resize handles do not cover the window's right-edge scrollbar area | PASS |
| CRT setting persists across a reload | PASS |

## 4. Window resizing

Resizing used to work only from the small bottom-right grip. The shared window manager now gives every window eight handles. Each app has its own minimum size and cannot be resized past the desktop area.

For each of the 11 registered apps (files, notes, terminal, music, calendar, graveyard, settings, syslog, chess, room013, vormir) the test did the following with real mouse drags:

1. Open the app, minimise it with the title-bar button, restore it from the taskbar.
2. Drag the east, south, west and north edges and measure the change.
3. Drag the south-west, north-east and north-west corners.
4. Drag the bottom-right grip toward the top left until it stopped, then toward the bottom right until it stopped.

Result: PASS for all 11. The east, south and west edges changed the size by the dragged distance (80, 40 and 40 px; the west edge also moved the window left by 40 px). The north edge grew by 10 px, the drag distance. South-edge growth was smaller for Chess and VORMIR because the window had reached the bottom of the desktop, which is the intended limit. All three corners moved both dimensions. The window never went past the desktop area (1280×744 in that session).

Minimum sizes enforced (width × height): Files 460×320, Notes 480×320, Terminal 380×240, Music Player 440×340, Calendar 480×360, Graveyard 420×280, Settings 480×360, System Log 400×260, Chess 600×440, ROOM_013 480×360, VORMIR 440×340. Any other app uses 380×260. At each minimum, the app body had no horizontal overflow, and nothing scrolled except where the app scrolls by design.

Not covered: resizing was not tested with touch, and windows below 720 px width are full screen by design and have no handles.

## 5. Applications

### Files
| Check | Result |
|---|---|
| `+ Folder` creates a folder (dialog, typed name, Enter) | PASS |
| `+ File` creates a file | PASS |
| Search filters the list | PASS |
| Selecting an item | PASS |
| Right-click an item shows Open / Rename / Delete | PASS (after fix 3) |
| Delete from that menu moves the file to the Graveyard | PASS |

The `Delete` key does nothing in Files. That is how the app works, not a defect, but it was assumed in the first test script.

### Graveyard
| Check | Result |
|---|---|
| Deleted file is listed with its original location and time | PASS |
| Restore returns it to its folder under its original name | PASS (after fix 4) |
| Bury, Empty graveyard | NOT TESTED |

### Notes
| Check | Result |
|---|---|
| `+ New Note`, typing a title and body, autosave into the filesystem | PASS |
| Search narrows the list | PASS |
| `Ask VORMIR` opens VORMIR | PASS |
| Delete | NOT TESTED |

### Terminal
Exercised with typed input and Enter: `help`, `whoami`, `pwd`, `ls`, `cd`, `mkdir`, `touch`, `echo`, `cat`, `rm`, `date`, `history`, `log`, `ask`, `open` (an app name), `clear`, and an unknown command. `decode` and `open room_013` were exercised in the mystery walkthrough.

- `cd Documents` then `pwd` printed `/Documents`.
- `mkdir` created a folder; `rm` moved a file to the Graveyard.
- An unknown command printed "is not recognized" and a VORMIR suggestion.
- `ask` returned an offline reply in a few seconds.
- `clear` emptied the output; Up Arrow recalled the previous command.
- `echo hello > file` printed the whole line and wrote nothing, because the shell has no redirection. `cat` on that file printed `(empty file)`. This is a limitation, not a regression.

All of the above PASS. Tab completion was not tested.

### Music Player
| Check | Result |
|---|---|
| Clicking a track plays it | PASS |
| Pause, then play | PASS |
| Next and Previous change the track index | PASS |
| Clicking the left end of the volume slider lowered `S.set.vol` below 0.3 | PASS |
| Progress bar seeking | NOT TESTED |
| Actual sound | NOT TESTED (headless) |

### Calendar
| Check | Result |
|---|---|
| Add a task with the plus button; it appears in the list and in `S.tasks` | PASS |
| Next and Previous month change the header and return | PASS (December 2026 to January 2027 and back) |
| Mark a task complete | PASS |
| Delete a task from its own row | PASS |
| Edit by double-click, overdue toast | NOT TESTED |

### System Log
| Check | Result |
|---|---|
| Shows timestamped events and the "Hidden signs found" pips | PASS |
| Clear log empties it | PASS |

### Settings
| Check | Result |
|---|---|
| Appearance, Sound, System and About tabs all render | PASS |
| CRT toggle persists across reload | PASS |
| Restart investigation resets story state, shows the intro, keeps files and tasks | PASS |
| Sliders (scanline intensity, master volume) | NOT TESTED |
| Unlockable wallpapers (choosing them, thumbnails) | NOT TESTED |
| Reset local application data | NOT TESTED |

### VORMIR
| Check | Result |
|---|---|
| Sending a message returns an offline local reply that mentions the terminal | PASS |
| A story question ("who is the woman in the yard?") gets an in-character reply that does not name her | PASS |
| New chat button | PARTIAL. It was clicked and nothing broke, but the check only compared chat counts (1 before, 1 after), so it does not prove a new chat was created. |
| Chat history menu, regenerate, copy, suggestion chips | NOT TESTED |
| Online mode | NOT TESTED (no runtime available in the test browser) |

### CHESS.EXE
Two separate bodies of testing exist. Do not read the first as having been repeated after the second.

**A. Gameplay suite, run before the latest UI work.** This covered the engine and the interface with real clicks on the board.

- *Engine.* Move-generation counts matched the published perft figures for the start position (depths 1 to 5) and the five other standard test positions at depths 4 or 5. 18 engine-versus-engine games (1,182 moves, run with a reduced time budget) were replayed in python-chess with zero illegal moves and no disagreement on the final result. Hard beat Medium and Medium beat Easy in every pairing played.
- *Full games against the computer.* Four complete games, played by a script that picks captures first and otherwise random legal moves: Easy as White (148 plies), Medium as White (44), Hard as White (42), Medium as Black (39). All four ended in checkmate, the computer answered every move, the board in the page matched the engine position after every move, and python-chess replayed each game with no mismatch. The human side lost every game, so a human win was never exercised.
- *Two-player.* Turn order, selecting the wrong side's piece, clicking a non-destination, a pinned knight with no moves, scholar's mate, board locked afterwards.
- *Special rules.* Castling on both wings for both colours; castling refused through an attacked square, while in check and after the king has moved; en passant for both colours and its expiry; promotion to queen, rook, bishop and knight, a capture-promotion, a black promotion, and Esc cancelling the choice; check highlight; fool's mate; a stalemate; threefold repetition claim (not offered until the third occurrence); fifty-move claim; automatic seventy-five-move draw; insufficient material (king and bishop against king after a capture, and same-coloured bishops), while king and knight each and opposite-coloured bishops are not automatic draws.
- *Controls.* Undo after a capture, castle, en passant and promotion; undo against the computer returning to the human's turn; undo while the computer is thinking, with no late reply; restart; flip (square order reverses, moves still work); resign needing a second click and locking the board; undo withdrawing a resignation; draw offers accepted and declined in two-player; the computer declining an even position and accepting when a queen down.
- *Window and persistence.* Minimise and restore keeps the game; maximise; settings persisted across reload; closing while the computer thinks; story state and system log unaffected by chess; no console errors.
- Some early "failures" in this run were mistakes in the test script (expecting a result code of `draw` when the engine uses `claim`, `auto` and `insufficient`, and counting 13 plies for a 7-ply game). They are not counted here.

**B. Checks repeated after the latest UI changes** (icon, taskbar, board styling, captured-pieces box, resizing):

| Check | Result |
|---|---|
| Taskbar button is 44×44 with a 36 px icon, no text, and shows the open indicator | PASS |
| Same button while minimised shows the open indicator but not the active glow, and restores on click | PASS |
| Resizing across all edges and corners; minimum 600×440 | PASS |
| 390×800, 900×600, 1920×1080: window fits, no horizontal overflow | PASS |
| Captured-pieces box: scrolls with the mouse wheel to the last piece, nothing clipped, does not overlap the move history | PASS, using 15 injected pieces per side |
| Dragging the box's scrollbar thumb | NOT TESTED (an attempt moved nothing, which is inconclusive in headless Chrome) |
| Help and About dialogs close with Esc and with the Close button | PASS (after fix 5) |
| Chess preferences persist after a game has started | PASS (after fix 6) |
| Full gameplay suite, special rules and controls | **NOT rerun** |

## 6. The mystery, played start to finish

The investigation was played in full twice. In the first run the bat could not be clicked (fix 1 below). The second run, after that fix, is the one described here. Where noted, a step used a script helper.

| # | Step | Result |
|---|---|---|
| 1 | Boot, press ENTER THE HOUSE, boot log, desktop | PASS |
| 2 | Archive notice appears with title, GUEST_013 mention and the "four clues" text; `BEGIN INVESTIGATION` dismisses it and logs `INVESTIGATION_BEGUN` | PASS |
| 3 | Music Player lists only the four generated tracks | PASS |
| 4 | `open room_013` before the recording is heard prints `LOCATION NOT FOUND`; `decode WRONG` prints a mismatch | PASS |
| 5 | Three portrait hotspots: record headers read "1 OF 4", "2 OF 4", "3 OF 4"; the recording stays hidden | PASS |
| 6 | Window hotspot: "4 OF 4"; after about two seconds the "FOUR RECORDS RECOVERED" toast appears and `FOUR_RECORDS_RECOVERED` and `WALLPAPER_UNLOCKED:DUSK_FIELD` are logged | PASS |
| 7 | Bat: spawned with `flyby()` (script), clicked with the mouse in mid-flight; the sigil popup appears, `BAT_CLICKED` and `STONE_REVEALED` are logged, and the popup removes itself after about nine seconds | PASS (after fix 1) |
| 8 | Lamp flicker, then the "unknown signal detected" toast, logged as `SIGNAL_DETECTED`. It arrived 23 seconds after the desktop appeared in the first run, inside the 12 to 46 second window | PASS |
| 9 | `decode V-0213`: four progress lines, `DECODE_OK`, `someone_was_here.txt` created; VORMIR says its line unprompted | PASS |
| 10 | Repeating the decode prints "already decoded" | PASS. In the full run the check failed because the VORMIR window that opens after decode covered the terminal input; repeated on its own it passed. |
| 11 | `yard_recording_013.wav` is now listed; clicking it logs `YARD_RECORDING_PLAYED` and starts playback | PASS |
| 12 | Three captions appear in order and the last reads `...don't open the` followed by a cut; playback stops, `RECORDING_INTERRUPTED` is logged and `S.story.heard` becomes 1 | PASS |
| 13 | The terminal offers the `open room_013` hint; the command now reports the previous session and shows RESTORE SESSION and CANCEL | PASS |
| 14 | RESTORE SESSION opens ROOM_013 and logs `ROOM_013_OPENED` | PASS |
| 15 | ROOM_013 lists four files with `LAST_FRAME.PNG` locked; clicking it first does nothing | PASS |
| 16 | The photograph, profile and incident record each open with content; `S.story.seen` records all three; `LAST_FRAME` unlocks | PASS |
| 17 | Opening `LAST_FRAME`: the sequence plays, `S.story.ended` and `gone` become 1, `ROOM_013_FINAL_RECORD` is logged, the ROOM_013 window closes | PASS |
| 18 | Wallpaper changes to the empty yard; `WALLPAPER_UNLOCKED:OVERCAST` is logged; the "NEW RECORDING DETECTED / SOURCE: THIS SESSION" toast appears | PASS |
| 19 | Settings → System → Restart investigation: `S.story` returns to its initial values, the intro reappears, `INVESTIGATION_RESTARTED` is logged, files and tasks are untouched | PASS (story fields set by script before the test) |
| 20 | Reload after a finished story: a new investigation starts, the woman is back, the intro appears | PASS (ended state set by script before the test) |

The wallpaper change was confirmed from the wallpaper source the app loads and from a screenshot of the empty yard. The ending itself (the typewriter text and the glitch) was observed only indirectly through state and screenshots, not read line by line.

## 7. Bugs found and fixed

All seven were reproduced, fixed in source and retested.

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | The bat, and so the bat and stone clues and the sigil showing the code for `decode`, could not be clicked | `.flyby` had `pointer-events: none` in `styles/effects.css` (already present in the first commit) | Set `pointer-events: auto` and a pointer cursor |
| 2 | The taskbar was empty after boot until the first window opened | `renderTasks()` was only called when a window opened or closed | `setupTaskbar()` in `src/desktop/taskbar.js` now calls it once at start |
| 3 | Right-clicking a file showed the desktop menu instead of the file menu | The file menu redraws the grid, which detached the clicked element, and the desktop handler then ran its `closest()` check on a detached node, found no window, and replaced the menu | `deskMenu()` in `src/desktop/ux.js` returns early if the event was already handled (`e.defaultPrevented`) |
| 4 | Restoring a file from the Graveyard renamed it, for example to `name (2).txt` | `fsRestore()` cleared the deleted flag before calling `uniq()`, so the file collided with itself | `src/core/store.js` calls `uniq()` while the file is still marked deleted |
| 5 | Help and About dialogs in CHESS.EXE ignored Esc | Focus stayed outside the chess window after the menu closed, so the window never saw the key | The dialog moves focus to its Close button when it opens (`src/apps/chess.js`) |
| 6 | Chess preferences stopped saving after the first sound effect | `chxCfg()` returned a fresh copy of `S.chess` on every call, so the settings object the window held was no longer the saved one | `chxCfg()` now fills defaults into `S.chess` in place |
| 7 | Windows could only be resized from the small bottom-right corner | `windows.js` created a single handle | Eight handles per window, per-app minimums, desktop bounds (`src/desktop/windows.js`, `styles/base.css`) |

Two further problems that were observed during testing turned out to be the test script, not the app: a click blocked because the VORMIR window opened over the terminal after `decode`, and a failed repeat-decode check for the same reason. See section 9.

## 8. NOT TESTED

These were not run and must not be read as passing.

- Dragging the captured-pieces scrollbar thumb.
- Graveyard **Bury** button and **Empty graveyard** button.
- File **rename**.
- Notes **delete**.
- Settings sliders (scanline intensity, master volume), choosing the unlockable wallpapers, and **Reset local application data**.
- Music Player **progress-bar seeking**.
- VORMIR **online mode**, and VORMIR's chat history menu, regenerate, copy and suggestion chips.
- **Real audio output.** Headless Chrome has no audio device, so nothing was heard. Playback state and captions were checked, not sound.
- **Firefox** and **Safari**.
- **ROOM_013 during the responsive viewport pass** (390×800, 900×600, 1920×1080). It was included in the resize pass at 1280×800 only.
- Also not run: touch input on a real device, the keyboard `Tab` order and focus outlines, `prefers-reduced-motion`, Tab completion in the terminal, editing a calendar task, the overdue-task toast, installing the web app, and offline use (there is no service worker).
- The chess gameplay suite after the latest UI changes (section 5, part B).

## 9. Known limitations and observations

- Below about 780 px of window width the chess panels stack and the window scrolls vertically, while the board keeps its size. Nothing is clipped.
- After `decode` succeeds VORMIR opens its own window, which can land on top of the terminal.
- The bat appears once when the desktop appears and then at random every minute or two. It is easy to miss in normal play, so `flyby()` was used to bring it out during testing. The bat is the only way to see the sigil, but VORMIR's hints can also lead a player to `decode`.
- The captured-pieces test used 15 injected pieces per side, not a real game.
- The Command palette's "Minimise all windows" adds the minimised class directly instead of calling the window manager. The window disappears but its taskbar state is not updated. This was noticed during the documentation review, not fixed, and is recorded in the Experience Improvements spec.
- `Alt+M` opens the Music Player. An earlier spec proposed it for "minimise all"; that was not implemented.
- VORMIR has a `normal` persona in the code but no setting to select it.
- The terminal's `echo` does not redirect output to a file.
- Console messages seen: a `favicon.ico` 404 (there is no favicon, and this predates the work) and, in headless runs, an `AudioContext` device notice.
- The main body of work was committed to GitHub afterwards (`c77ad1e`). The follow-up changes in section 10 are in the commit after it.

## 10. Follow-up changes after this report

After sections 1 to 9 were written, the remaining items from the early audit and the submission plan were done, and each was checked in headless Chrome with real clicks and key presses (same method as section 2; the test server was stopped afterwards).

| Change | Check | Result |
|---|---|---|
| Command palette "Minimise all windows" now calls `minWin()` | Opened three windows, ran the palette entry | PASS: every window minimised, no active glow left on the taskbar |
| Tray volume label follows the slider | Dragged the slider across its range | PASS: label, slider value and `S.set.vol` agree |
| Terminal restores the unfinished command on ArrowDown | Typed text, ArrowUp, ArrowDown | PASS |
| Taskbar with many windows (`#tasks` can shrink, full-height) | 11 apps open at once | PASS: 11 buttons, tray not pushed, no page overflow |
| Graveyard Bury and Empty graveyard | Real clicks on the buttons | PASS: Bury purges; Empty needs two clicks and then empties. Sounds not heard. |
| Notes Delete | Created a note and deleted it | PASS |
| Service worker `sw.js` | Loaded the page and asked for the registration | PASS: it registers. Offline reload NOT TESTED. |
| PWA icons and manifest | Fetched the manifest and both PNGs | PASS: both icons are served (HTTP 200). Install NOT TESTED. |
| Inline favicon | Console after load | PASS: no `favicon.ico` 404 any more |

Two of these checks failed in the first run (Bury and Notes Delete) and passed when rerun with the target element confirmed to be uncovered, so the failures came from the test script.

The Bury and Empty graveyard buttons and the Notes Delete button from the NOT TESTED list in section 8 have now been exercised once each. The rest of that list is unchanged.
