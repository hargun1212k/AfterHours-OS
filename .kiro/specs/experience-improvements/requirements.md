# Experience Improvements — Requirements

## Overview

This spec addresses friction and inconsistency in the existing AFTERHOURS OS desktop experience. All improvements must preserve the established visual identity, story integrity and vanilla JS/HTML/CSS architecture.

---

## Current Status (reviewed against the code)

Written as a plan during an early audit and reviewed against the source during the documentation pass. "Implemented" means the code exists; only some items were exercised in QA (`docs/QA_REPORT.md`). The per-requirement notes below are the original ones; this table is the current state.

| Requirement | State |
|---|---|
| R1.1, R1.2, R1.4, R1.5 | Implemented. Alt+W, drag boundary and minimise/restore were tested. |
| R1.3 Minimise-all | Implemented through the command palette (it now calls `minWin()`). No keyboard shortcut: `Alt+M` opens the Music Player. Checked in a browser. |
| R2.1, R2.3 | Implemented. Pinned and unpinned taskbar behaviour was tested. |
| R2.2 Taskbar overflow | Implemented. Checked with 11 windows open. |
| R3.1 to R3.5 | Implemented. "Ask VORMIR" from Notes and offline replies were tested; the 200 ms timing and selected-text explanation were not. |
| R4.1 Destructive-action sounds | Implemented (Restore, Bury, Empty graveyard, Notes delete). Behaviour checked; sounds not heard. |
| R4.2 Toast duration | Implemented (3.8 s). |
| R4.3 Live volume label | Implemented in the tray popup. Checked while dragging. |
| R4.4 Ambient on entry | Implemented, not tested (no audio in the test browser). |
| R5.1 Tab completion | Implemented, not tested. |
| R5.2 Draft restore | Implemented. Checked in a browser. |
| R5.3, R5.4 | Implemented and tested (suggestion, scrolling output). |
| R6.1 Mobile icon hiding | Implemented and tested at 390x800. |
| R6.2 Focus outlines | Defined in CSS, not tested. |
| R6.3 Minimum size | **Superseded.** The 280x160 floor is gone; each app has its own minimum in `RZ_MINS` (`windows.js`) and resizing works from all edges. See the `window-manager` spec. |
| R6.4 Reduced motion | Implemented for the bat, noise and flicker; not tested. |
| R7.1 to R7.3 | Implemented. Settings persistence (CRT) was tested; the Graveyard "Empty" confirmation was not. |

---

## R1 — Window Management

**R1.1 — Window focus ring**
WHEN a user clicks a window
THE SYSTEM SHALL bring it to the front and visually distinguish it from inactive windows.
*Status: Implemented. Passive review — ensure inactive border dimming is sufficient on all screen sizes.*

**R1.2 — Window keyboard close**
WHEN a window is focused and the user presses Alt+W
THE SYSTEM SHALL close the active window.
*Status: Implemented in ux.js.*

**R1.3 — Minimise all shortcut**
WHEN the user is on the desktop with no modal open and presses Alt+M
THE SYSTEM SHALL minimise all open windows.

**R1.4 — Window restore after minimise**
WHEN a user clicks a minimised app's taskbar button
THE SYSTEM SHALL restore and focus the window without losing its scroll position or content state.
*Status: Implemented. Verify scroll position is preserved across minimise/restore cycles.*

**R1.5 — Window dragging boundary**
WHEN a window is dragged beyond the viewport edges
THE SYSTEM SHALL prevent the title bar from moving fully off-screen (keep at least 80px of the title bar reachable).
*Status: Implemented. Acceptance: title bar always reachable by dragging.*

---

## R2 — Taskbar and Start Menu

**R2.1 — Start menu closes on item select**
WHEN a user selects an item from the start menu
THE SYSTEM SHALL close the start menu before opening the application.
*Status: Implemented via closePops().*

**R2.2 — Taskbar overflow**
WHEN more open windows exist than fit in the taskbar
THE SYSTEM SHALL not overflow the taskbar layout or cause buttons to become invisible.
*Acceptance criteria: at minimum, all PINS remain visible and accessible regardless of open window count.*

**R2.3 — Active app highlight consistency**
WHEN an app is focused
THE SYSTEM SHALL apply the active state only to that app's taskbar button, removing it from all others.
*Status: Implemented. Verify no race condition when rapidly switching windows.*

---

## R3 — VORMIR Interaction

**R3.1 — Notes auto-summarise**
WHEN a user opens a note in Notes and clicks "Ask VORMIR"
THE SYSTEM SHALL open VORMIR, automatically send a summarise request for the note content and display the response without requiring the user to press send.
*Status: Implemented in this audit cycle. Acceptance: response begins generating within 200ms of VORMIR window appearing.*

**R3.2 — Context awareness**
WHEN a user asks VORMIR what they are doing or where they are
THE SYSTEM SHALL respond with the name and a brief description of the currently active application.
*Status: Implemented via CTX.app.*

**R3.3 — Selected text explanation**
WHEN a user selects text in any non-VORMIR window and returns to VORMIR
THE SYSTEM SHALL offer to explain or expand on the selected text.
*Status: Implemented via LASTSEL and "sel" event. Acceptance: VORMIR correctly identifies the source application by name.*

**R3.4 — Offline feedback clarity**
WHEN VORMIR is in offline mode and cannot answer a question properly
THE SYSTEM SHALL communicate clearly that it is offline and what it can still help with.
*Status: Implemented via offline messaging in vmAsk(). Review wording for clarity.*

**R3.5 — Chat history persistence**
WHEN a user closes and reopens VORMIR
THE SYSTEM SHALL restore the previous chat session.
*Status: Implemented via S.vchats and S.vcur.*

---

## R4 — Audio and Visual Feedback

**R4.1 — SFX on all destructive actions**
WHEN a user deletes a file or permanently purges from the Graveyard
THE SYSTEM SHALL play the error/confirm sound (sfx.err or sfx.close as appropriate).

**R4.2 — Toast visibility duration**
WHEN a toast notification appears
THE SYSTEM SHALL display it for no less than 3.5 seconds and no more than 5 seconds for standard toasts, allowing the user to read it.
*Status: Currently 3.8s. Within range.*

**R4.3 — Volume slider feedback**
WHEN the user adjusts the volume slider in the tray or settings
THE SYSTEM SHALL update the displayed percentage and the master gain in real time.
*Status: Implemented. Verify the tray slider label updates while dragging.*

**R4.4 — Ambient mode startup**
WHEN ambient mode is enabled and the user enters the desktop (or enables it in settings)
THE SYSTEM SHALL start the ambient soundscape without requiring a separate click.
*Status: Implemented via enterDesk() ambient check.*

---

## R5 — Terminal Usability

**R5.1 — Tab completion**
WHEN a user presses Tab in the terminal with a partial filename typed
THE SYSTEM SHALL complete the filename if exactly one match exists in the current directory.
*Status: Implemented. Acceptance: completion works for files with spaces and extensions.*

**R5.2 — History navigation**
WHEN a user presses ArrowUp or ArrowDown in the terminal
THE SYSTEM SHALL navigate through the command history without losing a partially typed command.
*Status: Implemented. Verify that ArrowDown at the end of history restores the in-progress text.*

**R5.3 — Command error suggestion**
WHEN a user types an unrecognised command
THE SYSTEM SHALL suggest the closest recognised command by Levenshtein distance if the edit distance is ≤ 2.
*Status: Implemented via suggest() in terminal.js.*

**R5.4 — Long output readability**
WHEN a command produces more than 20 lines of output
THE SYSTEM SHALL allow the user to scroll within the terminal's output area.
*Status: Implemented via .term.scroll. Verify scroll behaviour on mobile.*

---

## R6 — Responsive and Accessibility

**R6.1 — Mobile icon visibility**
WHEN a window is open on a viewport ≤ 720px
THE SYSTEM SHALL hide the desktop icon grid to prevent overlap with the full-screen window.
*Status: Implemented via body.has-win #icons rule.*

**R6.2 — Focus indicators**
WHEN a user navigates the UI using keyboard Tab
THE SYSTEM SHALL display the `:focus-visible` outline on every interactive element.
*Status: Defined in base.css. Acceptance: test on boot screen, desktop icons, taskbar, window controls and app inputs.*

**R6.3 — Application minimum sizes**
WHEN a user resizes a window below the minimum
THE SYSTEM SHALL clamp the size at 280px wide × 160px tall and not allow further reduction.
*Status: Implemented in resizify(). Verify application layouts remain usable at minimum size.*

**R6.4 — Reduced motion compliance**
WHEN `prefers-reduced-motion: reduce` is set
THE SYSTEM SHALL disable flyby, CRT noise, flicker, ROOM_013 glitch and window open animations.
*Status: Implemented via media queries in effects.css and base.css.*

---

## R7 — Application Consistency

**R7.1 — Empty states**
WHEN an application displays a list with no items (Notes with no matching search, Files in an empty folder, Graveyard with no deleted files)
THE SYSTEM SHALL show a contextual empty-state message rather than a blank area.
*Status: Implemented in all three apps. Review messaging for tone consistency with the aesthetic.*

**R7.2 — Delete confirmation pattern**
WHEN a user clicks "Empty graveyard" in the Graveyard
THE SYSTEM SHALL require a second click to confirm before purging all files.
*Status: Implemented via the `sure` boolean pattern. Apply the same pattern consistently wherever permanent destruction occurs.*

**R7.3 — Settings persistence**
WHEN a user changes any setting (CRT, scanlines, volume, wallpaper)
THE SYSTEM SHALL apply the change immediately and persist it to localStorage.
*Status: Implemented via applySet() and save(). Verify wallpaper changes apply to both canvas and Settings preview thumbnails simultaneously.*
