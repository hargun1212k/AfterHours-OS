# Story Architecture — Tasks

## Status Key
- `[ ]` Not started
- `[>]` In progress
- `[x]` Complete

## Current Status

All tasks (T1 to T11) are **not started**. The only related work done so far is in the story code itself: the lamp, bat and stone wiring was repaired, the bat was made clickable, wallpaper unlock rules were added (`WALL_RULES`), and a finished story now resets on the next load. None of that follows this plan. The full story walkthrough in T9 exists as a checklist in `docs/TESTING_CHECKLIST.md` and was played end to end in `docs/QA_REPORT.md`.

## Important
Every task must leave the application in a fully working state before moving to the next. Run the story regression checklist after each task.

---

## Wave 1 — Scaffolding (no functional changes)

- [ ] **T1** Create `src/stories/woman-in-the-yard/` directory. Create `manifest.js` as a stub with the complete `STORY` object structure but pointing existing functions by reference (not moving any code yet). Add `<script defer src="src/stories/woman-in-the-yard/manifest.js">` to `index.html` before `main.js`. Verify the application boots and the story works unchanged. *(R1.1)*

- [ ] **T2** Move `src/apps/room013.js` to `src/stories/woman-in-the-yard/room013.js`. Update the `<script>` tag in `index.html`. Run full story regression test. *(R1.1)*

---

## Wave 2 — Core OS refactoring (depends on T1, T2)

- [ ] **T3** `haunt.js` — Replace the hardcoded `HOTS` constant with a function `const HOTS = () => (window.STORY && window.STORY.hotspots) || []`. Update `buildHot()` and `layoutHot()` to call `HOTS()`. Move the `HOTS` data into `manifest.js`. Verify hotspots work correctly, layout is correct on resize. *(R4.1, R4.2)*

- [ ] **T4** `main.js` — Replace the hardcoded `S.story` initialisation block with `if (STORY) STORY.onStart(S)`. Implement `onStart(S)` in `manifest.js` with the equivalent logic. Verify story state is correctly initialised on fresh load and preserved on reload. *(R3.1, R2.1)*

- [ ] **T5** `terminal.js` — After the `CMDS` object definition, add `if (window.STORY && STORY.terminalCommands) Object.assign(CMDS, STORY.terminalCommands)`. Move the `decode` and `open room_013` logic from `terminal.js` into `STORY.terminalCommands` in `manifest.js`. Verify `decode V-0213` and `open room_013` both work. Verify `help` still lists them. *(R6.1)*

- [ ] **T6** `music.js` — Replace the hardcoded hidden track entry in `TR` with a merge from `STORY.hiddenTracks`. Move the hidden track object and its `available()` function into `manifest.js`. Verify the hidden track appears only after all four story clues are found. *(R1.2)*

---

## Wave 3 — VORMIR refactoring (depends on Wave 2)

- [ ] **T7** `vormir.js` — Replace the hardcoded `SECRETS` array and the story-specific paragraph in `BASE` with `ACTIVE_SECRETS` and `STORY_CONTEXT` read from `window.STORY`. Move all secret patterns and the context string into `manifest.js`. Verify VORMIR secret hints still work for all tested patterns. *(R5.1, R5.2)*

---

## Wave 4 — Boot integration (depends on Wave 3)

- [ ] **T8** `boot.js` — Replace `setTimeout(showIntro, 500)` in `enterDesk()` with `if (window.STORY && STORY.onEnterDesk) setTimeout(() => STORY.onEnterDesk(), 500)`. Implement `onEnterDesk()` in `manifest.js` as `() => showIntro()`. Verify intro modal appears correctly on fresh load. *(R1.3)*

---

## Wave 5 — Verification

- [ ] **T9** Full story regression test. Walk through the complete story:
  - Fresh session: intro modal appears.
  - All four hotspots clickable, correct clue text shown.
  - Lamp flicker fires, signal toast appears.
  - `decode V-0213` works, `someone_was_here.txt` created, VORMIR speaks.
  - Hidden Music Player track visible after 4 clues found.
  - Recording plays, cuts off, interruption UI appears.
  - `open room_013` available in terminal, opens ROOM_013 app.
  - ROOM_013: three files open in any order, LAST_FRAME.png unlocks.
  - Finale plays, wallpaper changes to empty yard.
  - Story restartable from Settings.
  - Reload preserves story progress. *(R2.1)*

- [ ] **T10** Verify no story-specific strings remain hardcoded in `haunt.js`, `boot.js`, `main.js`, `terminal.js`, `music.js` or `vormir.js` after the refactoring. *(R1.2)*

- [ ] **T11** Document the story manifest interface in `tech.md` and `storytelling.md` steering files to reflect the new architecture. Update the script loading order section in `tech.md` to include the story manifest script.
