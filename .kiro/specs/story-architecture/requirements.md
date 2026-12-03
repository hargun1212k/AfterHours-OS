# Story Architecture — Requirements

## Current Status (reviewed against the code)

**Not started.** This spec is a proposal for later. No part of the refactor has been made: there is no `src/stories/` directory, no `STORY` manifest, and the story is still wired directly into the core files.

What the code looks like today, against each requirement:

| Requirement | Today |
|---|---|
| R1 Story isolation | Story logic is in `src/apps/room013.js` (intro, hotspots, recording, ROOM_013, ending, restart). `haunt.js`, `boot.js`, `main.js`, `terminal.js`, `music.js` and `vormir.js` all reference it directly. |
| R2.1 No regression | Applies to any future work. The current behaviour is documented in `storytelling.md` and was played end to end in QA. |
| R2.2 Versioned schema | In place: `S.story.rv` is 15, checked in `main.js`. `main.js` also resets a finished story on load. |
| R3 State separation | `S.story` holds story progress. `S.clues` (win, bat, stone, lamp, decoded) is still in the root of `S`. |
| R4 Hotspots as data | `HOTS` is a constant array in `haunt.js`; `layoutHot()` is responsive. |
| R5 VORMIR story awareness | `SECRETS` and the story paragraph are in `vormir.js`. |
| R6 Story commands | `decode` and `open room_013` are defined in `terminal.js` and `room013.js`. |
| R7 Scope | Still the rule: no editor, no build tools. |

The product direction (see `product.md`) still wants multiple stories, so the proposal is kept as written. Nothing below has been changed apart from this status block.

---

## Overview

AFTERHOURS OS should be capable of hosting multiple independent story experiences while keeping the core desktop operating system unchanged between them. This spec defines the requirements for separating story-specific code from the core OS infrastructure, without breaking the existing THE WOMAN IN THE YARD story.

This is an architectural refactoring and organisation spec, not a feature addition spec. The goal is clarity, maintainability and a clear path for future stories — not a CMS, story editor or over-engineered plugin system.

---

## R1 — Story Isolation

**R1.1 — Story-specific code location**
THE SYSTEM SHALL organise story-specific code, assets and data into a clearly identified and separable location, distinct from core OS code.

Acceptance criteria:
- A developer reading the codebase for the first time can identify which files belong to the core OS and which belong to THE WOMAN IN THE YARD story.
- Removing the story-specific files would leave a functional (though narratively empty) desktop environment.

**R1.2 — Core OS must remain story-agnostic**
WHEN no story is active
THE SYSTEM SHALL present a functional desktop with all core applications working, without narrative content or unexplained hotspots.

Acceptance criteria:
- `haunt.js`, `wallpapers.js`, `boot.js`, `windows.js`, `taskbar.js`, `ux.js` contain no hardcoded references to THE WOMAN IN THE YARD characters, clues or events.

*Note: `room013.js` currently contains both story logic and the ROOM_013 app registration. These two concerns should be separable.*

**R1.3 — Story registration interface**
THE SYSTEM SHALL provide a defined interface through which a story registers itself with the core OS.

Acceptance criteria:
- A story can declare: its wallpaper(s), hotspot definitions, clue set, special terminal commands, special applications, special filesystem nodes and story-state schema.
- The core OS activates the story on session start without hardcoded if-statements checking story-specific state.

---

## R2 — The Existing Story Must Continue Working

**R2.1 — No regression to THE WOMAN IN THE YARD**
AFTER any architectural refactoring
THE SYSTEM SHALL preserve the complete existing story experience with identical behaviour.

Acceptance criteria:
- Intro modal appears on first entry.
- All four wallpaper hotspots are clickable and show correct clue text.
- Lamp flicker fires at the same timing.
- `decode V-0213` works and creates `someone_was_here.txt`.
- The hidden Music Player track appears after all four story clues are found.
- The terminal `open room_013` command works after the recording is heard.
- ROOM_013 opens, all four files are accessible in the correct sequence, and the finale plays.
- The wallpaper changes to the empty yard after the ending.
- `restartStory()` resets the story correctly.
- All `S.story` persistence fields continue to work across page reloads.

**R2.2 — Story state schema is versioned**
THE SYSTEM SHALL continue to use `S.story.rv` (currently 15) as the story schema version guard.
WHEN the story code changes the story schema
THE SYSTEM SHALL increment `rv` and handle the migration in `main.js`.

---

## R3 — Story State Separation

**R3.1 — Story state lives under a story-namespaced key**
WHEN a story persists its own data
THE SYSTEM SHALL store it under a key that identifies the story, not in the flat root of `S`.

*The existing `S.story` already does this partially. The refactoring should ensure this pattern is enforced, not just incidental.*

**R3.2 — Core OS state is never story-specific**
THE SYSTEM SHALL ensure that `S.set`, `S.fs`, `S.tasks`, `S.hist`, `S.log`, `S.vchats` and `S.recent` contain no story-specific keys or values.

*Current violation: `S.clues` (win, bat, stone, lamp) are atmosphere clues mixed into the core state. These should live under the story's namespace or in a clearly story-keyed object.*

---

## R4 — Hotspot System

**R4.1 — Hotspots are data, not hardcode**
THE SYSTEM SHALL define wallpaper hotspots as a data structure rather than as literals scattered across `haunt.js` and `room013.js`.

Acceptance criteria:
- Hotspot positions, labels and click handlers are defined in one place.
- Adding a new story's hotspots does not require editing `haunt.js`.

**R4.2 — Hotspot layout is responsive**
WHEN the viewport is resized
THE SYSTEM SHALL recompute hotspot positions relative to the canvas rendering scale.
*Status: Implemented via `layoutHot()`. This function should remain part of the core OS but should accept hotspot data from the active story.*

---

## R5 — VORMIR Story Awareness

**R5.1 — VORMIR secret hints are story-scoped**
WHEN VORMIR's `SECRETS` array is matched
THE SYSTEM SHALL only return hints relevant to the currently active story.

Acceptance criteria:
- A second story with different clues would not trigger THE WOMAN IN THE YARD hints.
- The hint patterns and responses are associated with the story, not hardcoded into `vormir.js`.

**R5.2 — VORMIR system prompt is story-aware**
WHEN VORMIR is asked a question during an active story
THE SYSTEM SHALL include relevant story context in its system prompt without exposing puzzle answers.
*Status: The existing `BASE` prompt references THE WOMAN IN THE YARD puzzle generically. Future stories should be able to substitute their own context hint.*

---

## R6 — Story-Specific Terminal Commands

**R6.1 — Story commands are registered, not hardcoded**
THE SYSTEM SHALL allow a story to register additional terminal commands that are only available during that story's active session.

Acceptance criteria:
- `decode` and `open room_013` are story-specific commands that currently live in `terminal.js`. They should be provided by the story, not the terminal.
- The terminal's core command set (`help`, `ls`, `cd`, `pwd`, `cat`, `mkdir`, `touch`, `rm`, `echo`, `clear`, `date`, `whoami`, `history`, `log`, `ask`) remains story-agnostic.

---

## R7 — Scope Constraints

**R7.1 — No CMS or story editor**
This refactoring SHALL NOT introduce a story editing interface, dashboard or configuration UI.

**R7.2 — No new external dependencies**
This refactoring SHALL NOT introduce any build tools, bundlers or libraries. The vanilla JS architecture is preserved.

**R7.3 — Incremental migration is acceptable**
THE SYSTEM SHALL allow partial implementation: each step in the task list should leave the application in a fully working state. No big-bang rewrites.
