"use strict";

/* External media asset manifest (extracted from single-file bundle) */
const ASSETS = {
  wall: "assets/wallpapers/yard.jpg",
  wall2: "assets/wallpapers/yard-empty.jpg",
  /* Recovered voice memo (yard_recording_013). Leave null to use speech synthesis.
     To use a real human recording, add the file and set this path, e.g. "assets/audio/yard_recording_013.mp3".
     File spec: voice only (the wind, static and footsteps are generated), 27 s long, with the three lines
       4.0 s   "I checked the photograph. She wasn't there when I took it."
       12.0 s  "But every time I look outside, she's closer."
       20.3 s  "If you're listening to this, don't open the"   (stops there; playback is cut at 24.4 s)
     Record it naturally in a real room (a phone is fine). The player adds the old-recorder treatment.
     Note: the file is fetched, so it loads when served over http(s), not when index.html is opened from disk. */
  rec: null,
  start: "assets/icons/start.png",
  ic: {
    files: [68, 53, "assets/icons/desktop/files.png"],
    notes: [57, 61, "assets/icons/desktop/notes.png"],
    terminal: [65, 52, "assets/icons/desktop/terminal.png"],
    music: [74, 51, "assets/icons/desktop/music.png"],
    vormir: [68, 57, "assets/icons/desktop/vormir.png"],
    calendar: [59, 52, "assets/icons/desktop/calendar.png"],
    settings: [60, 57, "assets/icons/desktop/settings.png"],
    graveyard: [55, 60, "assets/icons/desktop/graveyard.png"]
  },
  tk: {
    files: [42, 33, "assets/icons/taskbar/files.png"],
    notes: [36, 38, "assets/icons/taskbar/notes.png"],
    terminal: [42, 34, "assets/icons/taskbar/terminal.png"],
    music: [47, 33, "assets/icons/taskbar/music.png"],
    vormir: [42, 37, "assets/icons/taskbar/vormir.png"],
    calendar: [40, 37, "assets/icons/taskbar/calendar.png"],
    settings: [39, 39, "assets/icons/taskbar/settings.png"]
  }
};

const WALL = ASSETS.wall;
