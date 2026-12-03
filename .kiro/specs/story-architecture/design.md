# Story Architecture — Design

## Status

Not implemented; this is a proposed design. The coordinates and text in the sample manifest below are illustrative. The real hotspot positions (`HOTS`) and clue text (`CLUETXT`) live in `haunt.js` and `room013.js`. If this is ever built, copy values from the source, not from this page.

## Philosophy

The refactoring should not change how the application behaves. It should change how the application is *organised*. A developer who has never seen the codebase should be able to open `src/stories/woman-in-the-yard/index.js` and understand exactly what that story contributes to the OS, without reading `haunt.js` or `room013.js`.

The constraint is that this must remain vanilla JS with no bundler. The pattern used is a **story manifest object** that the core OS reads at startup — a plain JS object, not a class, not an import map, not a JSON config.

---

## Proposed File Structure

```
src/
├── core/           (unchanged)
├── desktop/        (refactored to remove story-specific code)
├── apps/
│   ├── files.js    (unchanged)
│   ├── notes.js    (unchanged)
│   ├── terminal.js (refactored: accepts story commands via StoryRegistry)
│   ├── music.js    (refactored: hidden tracks registered by story)
│   ├── ...
│   └── vormir.js   (refactored: SECRETS and system prompt supplement from active story)
└── stories/
    └── woman-in-the-yard/
        ├── manifest.js     Story registration object
        ├── room013.js      ROOM_013 app (moved from apps/)
        └── assets.js       Story-specific asset references (if needed)
```

The existing `src/apps/room013.js` becomes `src/stories/woman-in-the-yard/room013.js`. Its app registration, story logic, `storyEnd`, `restartStory` and all narrative content move with it.

---

## Story Manifest Interface

Each story provides a manifest object. The core OS reads the active story manifest from a global `STORY` variable set by the story's script.

```js
// src/stories/woman-in-the-yard/manifest.js
"use strict";

STORY = {
  id: "woman-in-the-yard",
  rv: 15,                        // State schema version
  defaultState: {
    intro: 0, c: {}, heard: 0, notified: 0,
    seen: {}, opened: 0, ended: 0, gone: 0
  },

  /* Wallpaper configuration */
  wallpapers: {
    active: "assets/wallpapers/yard.jpg",
    post:   "assets/wallpapers/yard-empty.jpg",
  },

  /* Hotspot definitions for haunt.js */
  hotspots: [
    { id: "left",  x: 365, y: 395, w: 240, h: 335, label: "A portrait" },
    { id: "mid",   x: 722, y: 340, w: 240, h: 285, label: "A portrait" },
    { id: "right", x:1080, y: 395, w: 240, h: 335, label: "A portrait" },
    { id: "win",   x: 782, y: 667, w: 119, h: 103, label: "A small window" }
  ],

  /* Clue text shown in the clue popup */
  clueText: {
    left:  "SHE WAS NOT IN THE ORIGINAL PHOTOGRAPH.",
    mid:   "THE FIGURE APPEARED AT 02:13 AM.",
    right: "THE LAST PERSON TO SEE HER WAS GUEST_013.",
    win:   "THE RECORDING WAS NEVER FINISHED."
  },

  /* Terminal commands to inject */
  terminalCommands: {
    decode: async function(args, print) { /* ... */ },
    // "open room_013" handled by extending the existing "open" command's alias map
  },

  /* Music tracks to inject into TR array */
  hiddenTracks: [
    {
      t: "yard_recording_013.wav", a: "GUEST_013 · 00:27",
      src: "RECOVERED ARCHIVE", dur: 27, hue: 0, hid: true,
      available: () => storyUnlocked()
    }
  ],

  /* VORMIR secret hints for this story */
  secrets: [
    [/room.?0?13|unknown.?recording/, "Some rooms are entered by name. ..."],
    // ... rest of SECRETS array
  ],

  /* VORMIR system prompt supplement */
  vormirContext: "The desktop wallpaper hides a puzzle: never reveal its answers or the ROOM_013 transmission mystery.",

  /* Seeded filesystem additions */
  seedFiles: null,  // woman-in-the-yard uses the core seed — no additional files

  /* Called by core OS at session start */
  onStart(S) {
    if (!S.story || S.story.rv !== this.rv) {
      S.story = { ...this.defaultState, rv: this.rv };
    }
    S.vchats = S.vchats || [];
  },

  /* Called after desktop enters */
  onEnterDesk() {
    showIntro();
  },

  /* Restart hook */
  onRestart() {
    restartStory();
  }
};
```

---

## Core OS Changes

### `haunt.js`

Remove the hardcoded `HOTS` array. Read from `STORY.hotspots` instead:

```js
// Before
const HOTS = [ { id: "left", x: 365, ... }, ... ];

// After
const HOTS = () => (STORY && STORY.hotspots) || [];
```

`buildHot()` and `layoutHot()` already iterate over `HOTS` — they just need to call `HOTS()` instead of referencing the constant.

### `boot.js`

`enterDesk()` currently calls `showIntro()` directly. Replace with:

```js
if (STORY && STORY.onEnterDesk) STORY.onEnterDesk();
```

### `main.js`

Replace the hardcoded story initialisation block:

```js
// Before
if (!S.story || S.story.rv !== 15) {
  S.story = { intro: 0, c: {}, ... rv: 15 };
  S.vchats = S.vchats || [];
}

// After
if (STORY) STORY.onStart(S);
```

### `terminal.js`

Add a `storyCommands` extension point. After the core `CMDS` object is built, merge story-provided commands:

```js
if (STORY && STORY.terminalCommands) {
  Object.assign(CMDS, STORY.terminalCommands);
}
```

The `help` command should only list story commands when a story is active.

### `music.js`

The hidden track is currently hardcoded in `TR`. Move it to the story manifest and merge at startup:

```js
// In main.js or music.js init
if (STORY && STORY.hiddenTracks) {
  STORY.hiddenTracks.forEach(t => TR.push(t));
}
```

The `trVis()` function already filters by `available()` — the hidden track's availability function (`() => storyUnlocked()`) moves into the manifest.

### `vormir.js`

Replace the hardcoded `SECRETS` array and `vormirContext` string in the system prompt:

```js
const ACTIVE_SECRETS = (STORY && STORY.secrets) || [];
const STORY_CONTEXT = (STORY && STORY.vormirContext) || "";
```

Use `ACTIVE_SECRETS` in the matching loop and append `STORY_CONTEXT` to the `BASE` prompt.

---

## State Considerations

`S.clues` currently stores atmosphere clues (`win`, `bat`, `stone`, `lamp`) at the top level of `S`. These are loosely associated with the current story. The cleanest migration:

- Keep `S.clues` for the core atmosphere effects (bat, lamp, stone, win) that any story can use.
- Move story-specific progression tracking entirely into `S.story` (already done for the existing story).
- Future stories declare their own state schema in `manifest.defaultState`.

---

## Migration Path

The migration should be done incrementally, verifying after each step:

1. Create `src/stories/woman-in-the-yard/` directory and `manifest.js` with the full manifest but no code changes to core files yet.
2. Move `room013.js` to `src/stories/woman-in-the-yard/room013.js` and update `index.html`.
3. Update `haunt.js` to read hotspots from `STORY.hotspots` (or `HOTS` fallback).
4. Update `main.js` story init block.
5. Update `terminal.js` to merge story commands.
6. Update `music.js` to merge story tracks.
7. Update `vormir.js` to use story secrets and context.
8. Update `boot.js` `enterDesk()`.
9. Full regression test of the complete story.
