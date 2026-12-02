# AFTERHOURS OS

A dark, atmospheric, browser-based retro desktop operating system featuring built-in productivity tools, synthesized Web Audio, an interactive mystery (*The Woman in the Yard* / `ROOM_013`), and **VORMIR**, an in-OS AI companion with offline fallbacks.

## Features

- **Desktop & Window Manager**: Draggable, resizable, minimizable, and maximizable windows with a taskbar, Start menu, quick settings, volume mixer, CRT scanlines, and cursor particle trail.
- **My Files**: Virtual filesystem persisted in `localStorage` with folders, file creation, search, sorting, rename, and delete.
- **Notes**: Rich text/Markdown note editor synced with the virtual filesystem and integrated with VORMIR.
- **Terminal**: Interactive command-line shell (`help`, `ls`, `cd`, `pwd`, `cat`, `mkdir`, `touch`, `rm`, `echo`, `open`, `ask`, `clear`, `date`, `whoami`, `history`, `log`, `secret`, `decode`).
- **Music Player**: Live Web Audio API generative tracks with an animated frequency visualizer, synthesized ambient sound mode, and hidden archive audio.
- **Calendar & Tasks**: Monthly calendar view with task tracking, due-date indicators, and overdue reminders.
- **Graveyard**: Trash bin where deleted files rest until restored or permanently buried.
- **System Log & Settings**: Session event tracker, unlockable wallpapers, CRT/scanline controls, sound preferences, and investigation reset.
- **VORMIR**: Built-in chat companion with Markdown rendering, conversation history, and offline local replies.
- **Interactive Mystery (*The Woman in the Yard*)**: Wallpaper hotspots, archive records, interrupted audio transmissions, and `ROOM_013`.

## Project Structure

```text
AfterHours-OS/
├── index.html                  # Application entry point & desktop DOM shell
├── LICENSE                     # MIT License
├── README.md
├── assets/
│   ├── wallpapers/             # Desktop & story wallpapers (yard.jpg, yard-empty.jpg)
│   └── icons/
│       ├── start.png           # Start button emblem
│       ├── desktop/            # Desktop icon artwork
│       └── taskbar/            # Taskbar pinned icon artwork
├── styles/
│   ├── reset.css               # Base document reset
│   ├── base.css                # Core CRT desktop, boot screen, windows, taskbar & controls
│   ├── apps.css                # Application-specific layouts
│   ├── effects.css             # Ambient haunting, CRT flicker, glitch & overlay animations
│   └── theme.css               # Gothic/poster theme styling, command palette, ROOM_013 & VORMIR
└── src/
    ├── core/
    │   ├── dom.js              # DOM helpers & shared modal prompts
    │   ├── assets.js           # Asset path manifest
    │   ├── icons.js            # SVG & raster icon registry
    │   ├── store.js            # LocalStorage persistence, event bus & virtual filesystem
    │   └── audio.js            # Web Audio SFX, toast notifications & ambient synthesizer
    ├── desktop/
    │   ├── wallpapers.js       # Canvas wallpaper & frame rendering
    │   ├── windows.js          # Window lifecycle, dragging & resizing
    │   ├── taskbar.js          # Taskbar, Start menu, clock, quick settings & power controls
    │   ├── ux.js               # Command palette, desktop context menu & keyboard shortcuts
    │   ├── boot.js             # Boot sequence & desktop entry
    │   └── haunt.js            # Haunting effects, selection capture & cursor trail
    ├── apps/
    │   ├── files.js            # My Files explorer
    │   ├── notes.js            # Notes editor
    │   ├── terminal.js         # Terminal emulator
    │   ├── music.js            # Music Player
    │   ├── calendar.js         # Calendar & task manager
    │   ├── graveyard.js        # Graveyard (trash / restore / purge)
    │   ├── settings.js         # Settings panel
    │   ├── syslog.js           # System Log
    │   ├── room013.js          # ROOM_013 & "The Woman in the Yard" story
    │   └── vormir.js           # VORMIR AI chat & local fallback engine
    └── main.js                 # Application bootstrap
```

## Getting Started

No build step or dependencies are required.

1. **Open directly**: Open `index.html` in any modern web browser.
2. **Or serve locally**:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```

## Keyboard Shortcuts

- `Ctrl + K` / `Cmd + K` (or `/` outside inputs): Open Command Palette
- `Alt + F`: Open My Files
- `Alt + N`: Open Notes
- `Alt + T`: Open Terminal
- `Alt + M`: Open Music Player
- `Alt + V`: Open VORMIR
- `Alt + C`: Open Calendar
- `Alt + S`: Open Settings
- `Alt + W`: Close active window
- `Esc`: Close menus, popups, and palette

## License

This project is licensed under the [MIT License](LICENSE).
