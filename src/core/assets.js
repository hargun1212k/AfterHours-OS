"use strict";

/* External media asset manifest (extracted from single-file bundle) */
const ASSETS = {
  wall: "assets/wallpapers/yard.jpg",
  wall2: "assets/wallpapers/yard-empty.jpg",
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
