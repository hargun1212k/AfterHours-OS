# Implementation Plan

Status: **proposal, not started.** Nothing below has been done. The refactor was deliberately deferred so the working story is not put at risk. Every task must leave the application fully working before the next one starts, and the full story walkthrough (task 9) must pass after each change.

Related work that was done outside this plan: the lamp, bat and stone wiring was repaired, the bat was made clickable, wallpaper unlock rules (`WALL_RULES`) were added, and a finished story now resets on the next load. The walkthrough in task 9 exists as a checklist in `docs/TESTING_CHECKLIST.md` and was played end to end in `docs/QA_REPORT.md`.

- [ ] 1. Create the story folder and an empty manifest
  - Create `src/stories/woman-in-the-yard/manifest.js` defining the `STORY` object, pointing at existing functions by reference without moving code.
  - Add its `<script defer>` to `index.html` before `main.js`.
  - Verify the application boots and the story works unchanged.
  - _Requirements: R1.1_

- [ ] 2. Move the ROOM_013 app into the story folder
  - Move `src/apps/room013.js` and update the script tag. Run the full story regression test.
  - _Requirements: R1.1_

- [ ] 3. Read hotspots from the manifest
  - Replace the `HOTS` constant in `haunt.js` with a function that reads `STORY.hotspots`, and move the data into the manifest.
  - Verify hotspots work and still re-layout on resize.
  - _Requirements: R4.1, R4.2_

- [ ] 4. Initialise story state from the manifest
  - Replace the hardcoded `S.story` block in `main.js` with `STORY.onStart(S)`, keeping the `rv` check and the reset of a finished story.
  - Verify fresh load and reload.
  - _Requirements: R3.1, R2.1_

- [ ] 5. Provide story terminal commands from the manifest
  - Merge `STORY.terminalCommands` into the terminal's command table and move `decode` and `open room_013` there.
  - Verify both commands and that `help` is unchanged.
  - _Requirements: R6.1_

- [ ] 6. Provide hidden music tracks from the manifest
  - Replace the hardcoded hidden track in `music.js` with entries from `STORY.hiddenTracks`.
  - Verify the track appears only after all four clues.
  - _Requirements: R1.2_

- [ ] 7. Move VORMIR's story hints and context into the manifest
  - Replace `SECRETS` and the story paragraph in `vormir.js` with values from `STORY`.
  - Verify every existing hint still triggers, offline and online.
  - _Requirements: R5.1, R5.2_

- [ ] 8. Start the story from the manifest at desktop entry
  - Replace the direct `showIntro` call in `enterDesk()` with `STORY.onEnterDesk()`.
  - _Requirements: R1.3_

- [ ] 9. Full story regression test
  - Play the whole sequence from empty storage, then restart and reload. Use `docs/TESTING_CHECKLIST.md`, section 4.
  - _Requirements: R2.1_

- [ ] 10. Check that no story strings remain in core files
  - Search `haunt.js`, `boot.js`, `main.js`, `terminal.js`, `music.js` and `vormir.js`.
  - _Requirements: R1.2_

- [ ] 11. Update the documentation
  - Describe the manifest in `tech.md` and `storytelling.md` and update the script order in `tech.md`.
