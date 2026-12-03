# AFTERHOURS OS

**A Desktop After Dark.**

![AFTERHOURS OS desktop with the yard wallpaper](docs/screenshots/desktop.jpg)

You sit down at someone else's computer, a little after midnight. It is already switched on. There are the usual things: a file browser, a notes app, a terminal, a calendar, a music player. The wallpaper is a photograph of a yard, and one of the figures in it was not there in the original. The last person to use this machine, a guest account called GUEST_013, noticed it too. Their session stops partway through.

AFTERHOURS OS is a retro desktop that runs in the browser, built around an interactive horror investigation. There is no separate game screen. The investigation lives in the same windows, files and commands you would use on any computer, so the desktop itself is how you play. The applications are all real: you can write notes, manage tasks, move files around, run terminal commands and play chess. The mystery is hidden in the gaps between them.

Everything is plain HTML, CSS and JavaScript. No build step, no framework, no npm.

> Live demo: **<https://afterhours-os-six.vercel.app>**

---

## Contents

- [Screenshots](#screenshots)
- [Quick start](#quick-start)
- [What is in the desktop](#what-is-in-the-desktop)
- [Applications](#applications)
- [The investigation](#the-investigation)
- [Look and feel](#look-and-feel)
- [Technology](#technology)
- [How the code is organised](#how-the-code-is-organised)
- [Adding an application](#adding-an-application)
- [Using it](#using-it)
- [Documentation and tests](#documentation-and-tests)
- [Credits and licence](#credits-and-licence)

---

## Screenshots

Taken from the running site at 1440×900.

| | |
|---|---|
| ![Boot screen](docs/screenshots/boot.jpg)<br>Boot screen | ![Terminal](docs/screenshots/terminal.jpg)<br>Terminal |
| ![VORMIR chat in offline mode](docs/screenshots/vormir.jpg)<br>VORMIR, offline mode | ![CHESS.EXE](docs/screenshots/chess.jpg)<br>CHESS.EXE |
| ![My Files](docs/screenshots/files.jpg)<br>My Files | ![Music Player](docs/screenshots/music.jpg)<br>Music Player |

---

## Quick start

You need a browser and, to serve the files, either Python 3 or Node.js. Nothing is installed and no packages are downloaded.

```bash
git clone https://github.com/<your-account>/AfterHours-OS.git
cd AfterHours-OS
python -m http.server 8080
```

Notes:

- Serve the folder over HTTP instead of double-clicking `index.html`. Some features load resources with `fetch` or create Web Workers (the chess engine does), and those behave better from a server. Opening the file directly has not been tested for this version.
- The fonts come from Google Fonts. Without an internet connection the page falls back to the system serif and monospace fonts and still works, it just looks plainer.
- VORMIR, the built-in assistant, talks to an AI runtime only if the host page provides one. Without it, VORMIR answers from a local rule set. No keys or accounts are needed either way. See [VORMIR](#vormir).
- Progress is stored in the browser's `localStorage` under the key `afterhours.os.v1`. Clearing site data resets everything.

---

## What is in the desktop

**Boot.** The first screen is a poster with an `ENTER THE HOUSE` button. Pressing it runs a short fake boot log, a glitch and then the desktop. The Start menu has Restart and Shut down, which show their own screens.

**Wallpaper.** The desktop background is drawn on a canvas, not set as a CSS image, so effects like the flickering lamp in the church window can be painted over the photograph. There are four wallpapers: *The Yard* (the default), *Dusk Field*, *Overcast* and *Midnight Yard*. The last three start locked and unlock through the investigation. Settings shows the locked ones as `??? locked`.

**Desktop icons.** Nine icons on the left: My Files, Notes, Terminal, Music, VORMIR, Calendar, Settings, Graveyard and Chess. Double-click to open. A few story files add extra icons later.

**Taskbar.** The Start button, seven pinned apps (Files, Notes, Terminal, Music Player, VORMIR, Calendar, Settings), and a tray with the "watchers" counter, quick settings, volume, a battery readout, the clock and the notification bell. Any other open app (Chess, Graveyard, System Log, ROOM_013) gets an icon in the same style next to the pinned ones. An underline marks an open window and a glow marks the active one. Clicking the button of the active window minimises it; clicking it again restores it.

**Start menu.** Recent apps, the full program list (including System Log), a short storage readout, and power buttons.

**Quick settings and volume.** Quick settings has toggles for CRT effects, sound effects, cursor trail, ambient mode and scanlines, plus a link to full settings. The speaker icon opens a separate master volume slider.

**Notifications.** Toasts appear bottom right. Story events use a larger archive-style toast with a button that opens the relevant app. The clock in the taskbar opens the Calendar.

**Command palette.** `Ctrl+K` (or `/` when no text field has focus) opens a searchable list of commands: open any app, toggle settings, ask VORMIR, start a new note, close or minimise all windows.

**Context menu.** Right-clicking the bare desktop offers Open Terminal, New note, the command palette, Next wallpaper and Display settings. Files shows its own menu (Open, Rename, Delete) when you right-click a file or folder.

**Windows.** Windows can be dragged by the title bar, minimised, maximised (also by double-clicking the title bar), restored and closed. They can be resized from any of the four edges and all four corners, and the cursor changes over each handle. Each app has its own minimum size, and a window cannot be resized past the edge of the desktop. A window's title bar always stays reachable when dragged. Below 720 px of viewport width every window becomes full screen and the desktop icons hide while a window is open.

**Keyboard.** `Alt+F` Files, `Alt+N` Notes, `Alt+T` Terminal, `Alt+M` Music Player, `Alt+V` VORMIR, `Alt+C` Calendar, `Alt+S` Settings, `Alt+W` closes the active window, `Ctrl+K` palette, `Esc` closes menus and dialogs.

**Persistence.** Files, notes, tasks, settings, chat history, terminal history, story progress and chess preferences are saved to `localStorage`. The save is debounced by 250 ms and flushed when the tab closes.

---

## Applications

### Files
A browser for the virtual filesystem. A folder tree sits on the left and the contents of the current folder on the right. You can go back and up, type in the search box, sort by name or date, create folders and files, and double-click to open. Right-click an item for Open, Rename or Delete. Deleted items are moved to the Graveyard instead of being removed. Text files open in Notes, audio files open the Music Player, and images show a "no preview" message. Hidden files only show up when something unlocks them.

### Notes
A plain-text note editor. Notes are ordinary files in `/Documents/Notes`, so they also show up in Files and the terminal. It has a title field, a text area, a note list with search, New Note and Delete buttons, autosave, and a status line with the last save time and word count. **Ask VORMIR** hands the current note to VORMIR, which summarises it.

### Terminal
A command line over the same virtual filesystem.

| Command | What it does |
|---|---|
| `help` | List the commands |
| `ls [-a]`, `cd`, `pwd` | Look around and move between folders (`-a` shows hidden entries) |
| `cat <file>` | Print a file |
| `mkdir`, `touch`, `rm` | Create folders and files; `rm` sends things to the Graveyard |
| `echo <text>` | Print text (there is no redirection) |
| `open <app or file>` | Open an app by name or alias, or a file |
| `ask <question>` | Ask VORMIR from the command line |
| `clear`, `date`, `whoami` | The obvious |
| `history` | Previous commands (the last 60 are kept) |
| `log` | The last ten system events |
| `secret` | Listed as `???` |

Tab completes a file name when there is exactly one match. Up and down walk through history. A mistyped command gets a "did you mean" suggestion from VORMIR. There is also a command that does not appear in `help`; finding it is part of the investigation.

### Music Player
Four generative tracks (*Side A - Distant Signal*, *Candle Static*, *The Third Bell*, *Tape Hiss Lullaby*) synthesised live with the Web Audio API from scales and chord patterns. There are no audio files in the repository. The player has play/pause, previous, next, a progress slider, a volume slider, a cover canvas and an animated level display driven by an analyser node. A fifth track stays out of the list until the investigation unlocks it. See [The investigation](#the-investigation).

### Calendar
A month view with previous and next buttons, today highlighted, and a task list. Add a task with an optional due date, tick it off, double-click to edit, or delete it. Days with tasks are marked. Overdue and due-today tasks raise a toast, checked every 30 seconds. Four sample tasks are seeded on first run.

### System Log
A list of timestamped session events such as `APP_OPENED:FILES` or `SESSION_START`, plus a row of four pips labelled "Hidden signs found". The pips fill as the atmospheric clues are discovered. The log holds up to 150 entries and can be cleared. The event names are written to read as part of the story.

### Graveyard
Where deleted files wait. Each entry shows its original location and deletion time and has **Restore** and **Bury** (permanent delete) buttons. **Empty graveyard** needs a second click to confirm.

### Settings
Four tabs. *Appearance*: wallpaper selection, CRT effects, cursor trail, scanline intensity. *Sound*: master volume, sound effects, ambient mode. *System*: OS and storage information, **Restart investigation**, and **Reset local application data** (two clicks to confirm; it erases everything stored by the app in this browser). *About*.

### VORMIR
The assistant that lives in the desktop. It has a chat window with Markdown rendering (code blocks with copy buttons), several chats with a history list, regenerate and copy buttons, and suggestion chips. It knows which app is in front and what recently happened in the System Log, can summarise a note, explain a terminal command, or explain text you have selected in another window.

Two modes:

- **Online.** If the page is hosted somewhere that exposes the Kiro/ACP runtime as `window.claude`, VORMIR streams a reply from it. The call has a timeout and can be aborted.
- **Offline.** Otherwise, or if the runtime fails or times out, VORMIR answers from local rules: command help, note summaries, navigation tips, and hand-written responses to story-related questions that nudge without giving the answer away. The window shows an "offline mode" label.

VORMIR speaks in a calm, slightly oblique voice (the `mysterious` persona). There is also a plainer `normal` persona in the code, but the interface has no control to switch to it yet.

### CHESS.EXE
A complete chess game that runs entirely in the browser.

- **Modes:** Player vs Computer, or Two Players on one screen.
- **Computer:** Easy, Medium and Hard. Easy searches one move deep and sometimes plays a random move. Medium searches three plies. Hard uses iterative deepening to a depth of eight with a transposition table. The search runs in a Web Worker so the interface does not freeze, and falls back to the main thread if workers are unavailable.
- **Rules:** All piece movement, check, checkmate, stalemate, castling, en passant, promotion to queen, rook, bishop or knight, insufficient material, threefold repetition and the fifty-move rule (both claimable from a **Claim Draw** button), and automatic draws on fivefold repetition and the seventy-five-move rule.
- **Controls:** New Game, Undo Move, Restart, Flip Board, Resign (needs a confirming second click), Offer Draw. Against the computer a draw offer is accepted or declined depending on the evaluation; in two-player mode the other side gets Accept and Decline buttons.
- **Display:** Highlights for the selected square, legal destinations, captures, the last move and the king in check. Algebraic move history, captured pieces with material difference, turn indicator and status line. Arrow keys move between squares. File menu, Game menu, Options (legal-move hints, sound) and Help.
- **Saved:** Only mode, difficulty, side, hint and sound preferences. An unfinished game is not restored after a reload.
- **Not connected to the story.** Chess never touches story state or the system log.

---

## The investigation

The story is called **THE WOMAN IN THE YARD**. It is told through objects you find on the desktop and in the files, not through cutscenes or dialogue trees. Nothing tells you what to look for.

If you want to find it yourself, stop here. The rest of this section describes the structure of the investigation, and a spoiler-free summary follows.

**Without spoilers:** a woman is in the wallpaper who was not in the original photograph. The previous user, GUEST_013, left fragments behind before going offline. There are four things on the desktop worth looking at closely, one thing to listen to, one thing to type into the terminal, and one place that only opens after you have done the rest. The story ends with a change to the desktop itself.

<details>
<summary><strong>Structure of the investigation (contains spoilers about how it unfolds, not about who the woman is)</strong></summary>

<br>

1. **Archive notice.** On entering the desktop an introductory notice appears, titled *The Woman in the Yard*. Pressing `BEGIN INVESTIGATION` dismisses it. It reappears on each load until all four clues are found or the story has been completed.
2. **Four clues.** Three framed portraits and a small lit window in the wallpaper are clickable. Each shows an archive record and counts toward "n of 4 recovered".
3. **Atmospheric signs.** Separately from the four clues, the desktop has smaller events: a bat flies across the screen (once when the desktop appears, then roughly every minute or two), and clicking it reveals a carved number. The lamp in the church window flickers once, 12 to 46 seconds after the desktop appears, and a "signal detected" toast points toward the terminal. The System Log's four pips track these.
4. **Decode.** Typing `decode` with the number from the bat's sigil in the terminal runs a short decoding sequence, creates a hidden file called `someone_was_here.txt` on the desktop, and makes VORMIR speak without being asked.
5. **Recording.** Once all four wallpaper clues are found, a toast announces an unfinished recording and a fifth track, `yard_recording_013.wav`, appears in the Music Player. It is about 27 seconds long and cuts off in the middle of a sentence.
6. **ROOM_013.** After the recording has been heard, `open room_013` in the terminal finds a previous session and offers to restore it. Before that point the same command reports `LOCATION NOT FOUND`. ROOM_013 is not in the Start menu; the terminal is the only way in.
7. **Four files.** ROOM_013 holds an original photograph, a user profile, an incident record and `LAST_FRAME.PNG`. The last stays locked until the other three have been opened.
8. **Ending.** Opening the last file starts a short sequence and then a glitch. The ROOM_013 window closes, the wallpaper changes to an empty yard, and a notification reports a new recording. A third wallpaper unlocks.
9. **Restart.** The ending lasts for the session. Reload the page and a new investigation begins, with the woman back in the wallpaper. Settings has **Restart investigation** to do the same immediately. Files, tasks, chat history and unlocked wallpapers are kept.

The story never explains who the woman is, and never says what happened to GUEST_013. That is deliberate and should stay that way.

</details>

Story progress is saved in `S.story`, with a schema version number that resets the story if it changes. The full flow, unlock conditions and the constraints on changing it are in [`.kiro/steering/storytelling.md`](.kiro/steering/storytelling.md).

---

## Look and feel

The desktop is meant to look like a computer that has been in a house for a long time. The palette is aged parchment and ivory text on near-black, charcoal and muted olive, tarnished gold borders and a dark blood red used sparingly for accents and warnings. Type is serif throughout: *Pirata One* for titles and labels, *IM Fell English* for body text and *Special Elite* (a typewriter face) for the terminal and logs. There is no bright white, no blue, and no rounded-corner card styling.

Texture comes from layers rather than images: scanlines and a vignette in the CRT layer, an SVG film-grain tile that shifts every half second, drifting fog behind the windows, and paper-grain overlays on a few surfaces. Windows have a double-rule gold frame, and inactive windows dim. Desktop icons are small raster tiles with bronze artwork; the chess icon is drawn as inline SVG in the same colours.

Small things happen on their own: the clock briefly shows 02:13 AM, a pair of eyes appears after 50 seconds without input, the whole screen flickers now and then, and the watcher count in the tray drifts. Motion effects such as the bat, noise shift and flicker are switched off when the browser reports `prefers-reduced-motion`.

CHESS.EXE is deliberately a little different from the other apps: it has its own board with a worn wooden frame, parchment and charcoal squares, scratches, a faint crack and tally marks. It still uses the same palette and fonts. ROOM_013 is the other exception, styled as a corrupted document viewer. The rules for all of this are in [`.kiro/steering/design.md`](.kiro/steering/design.md).

---

## Technology

- **HTML5, CSS3 and JavaScript (ES2020).** No framework, bundler, transpiler or package manager. `index.html` loads stylesheets and `defer` scripts directly.
- **Canvas 2D** for the wallpaper, the music cover, and the final ROOM_013 image.
- **Web Audio API** for sound effects, the music tracks, ambient mode, the recovered recording's texture and the lo-fi voice processing.
- **SpeechSynthesis** for the voice lines in the recording (the browser's own voices).
- **Web Workers** (created from a Blob) for the chess engine's search.
- **`localStorage`** for all persistence, with an in-memory fallback if storage is unavailable or full.
- **Kiro/ACP runtime** (`window.claude.use("sample")`), optional, for VORMIR's online replies.
- **Google Fonts** (stylesheet link) for typography.
- **Web App Manifest** (`manifest.json`) with PNG icons, and a small service worker (`sw.js`). The worker is network-first: a normal reload always fetches the newest files, and the cache is only a fallback if the network is gone. The offline fallback has not been tested.

There are no runtime dependencies beyond the browser and the font stylesheet.

---

## How the code is organised

```text
AfterHours-OS/
├── index.html                 Entry point: DOM shell, stylesheet and script tags
├── manifest.json              Web app manifest
├── sw.js                      Service worker (network-first, offline fallback)
├── LICENSE                    MIT
├── README.md
├── assets/
│   ├── icons/
│   │   ├── start.png          Start button emblem
│   │   ├── app-icon-192.png   App icons for the web app manifest
│   │   ├── app-icon-512.png
│   │   ├── desktop/           Desktop icon art (calendar, files, graveyard, music,
│   │   │                      notes, settings, terminal, vormir)
│   │   └── taskbar/           Taskbar icon art (same set, minus graveyard)
│   └── wallpapers/
│       ├── yard.jpg           Main wallpaper, with the woman
│       └── yard-empty.jpg     Wallpaper after the ending, and the ROOM_013 background
├── styles/
│   ├── reset.css              Box-model reset
│   ├── base.css               Desktop layout, boot screen, windows, resize handles, taskbar
│   ├── apps.css               Per-application layout, including the .chx chess rules
│   ├── effects.css            Fog, flicker, bat, eyes, glitch
│   └── theme.css              Colour and typography overrides, loaded last
├── src/
│   ├── main.js                Startup: loads state, applies settings, builds the desktop
│   ├── core/
│   │   ├── dom.js             $, $$, h(), esc(), pad(), askName()
│   │   ├── assets.js          Asset paths and icon sizes
│   │   ├── icons.js           SVG and raster icon registry, file-type glyphs, chess icon
│   │   ├── store.js           State S, localStorage, event bus, virtual filesystem
│   │   └── audio.js           Web Audio context, sfx, toast(), glitch(), ambient()
│   ├── desktop/
│   │   ├── wallpapers.js      Canvas wallpaper painting
│   │   ├── windows.js         APPS registry, window manager, drag and resize
│   │   ├── taskbar.js         Taskbar, Start menu, tray, quick settings, power
│   │   ├── ux.js              Command palette, context menu, shortcuts, desktop icons
│   │   ├── boot.js            Boot sequence and entering the desktop
│   │   └── haunt.js           Clue hotspots, lamp flicker, bat, eyes, whispers
│   └── apps/
│       ├── files.js           Files
│       ├── notes.js           Notes
│       ├── terminal.js        Terminal
│       ├── music.js           Music Player and the generative tracks
│       ├── calendar.js        Calendar and tasks
│       ├── graveyard.js       Graveyard
│       ├── settings.js        Settings
│       ├── syslog.js          System Log
│       ├── chess-engine.js    Chess rules and AI (no DOM access)
│       ├── chess.js           CHESS.EXE interface
│       ├── room013.js         Story logic and the ROOM_013 app
│       └── vormir.js          VORMIR chat, local replies, runtime integration
├── docs/
│   ├── QA_REPORT.md           What was tested, what failed, what was not tested
│   ├── TESTING_CHECKLIST.md   Repeatable manual test procedure
│   └── KIRO_WORKFLOW.md       How Kiro was used on this project
└── .kiro/
    ├── steering/              Project context for Kiro sessions
    ├── specs/                 Requirements, design and tasks
    └── hooks/                 Save-time checks
```

**Script order matters.** The scripts are plain globals, not modules, so each file can only call things defined by files above it in `index.html`: `core/*`, then `desktop/*`, then `apps/*`, then `main.js`. Within `apps/`, `chess-engine.js` must come before `chess.js`, and `room013.js` and `vormir.js` come last because they use the terminal and music helpers.

**State.** One global object, `S`, holds everything: the filesystem (`S.fs`), tasks, settings (`S.set`), recent apps, terminal history, the event log, clue flags (`S.clues`), story progress (`S.story`), VORMIR chats and chess preferences (`S.chess`). It is loaded once in `main.js` and written with `save()`. Code should never touch `localStorage` directly; it goes through `save()`, `load()`, `lsGet()`, `lsSet()` and `lsDel()` in `store.js`.

**Events.** `store.js` creates a small event bus (`emit(name)`, `on(name, fn)`). Events in use: `fs`, `clue`, `log`, `mu`, `vol`, `set`, `ctx`, `sel`. An app that subscribes inside `build()` must unsubscribe in the `close()` it returns.

**Filesystem.** Files and folders are plain objects in `S.fs` keyed by id, with `parent`, `content`, timestamps and a soft-delete marker. Deleting sets `deleted`; the Graveyard restores or purges. Helpers such as `fsAdd`, `fsDelete`, `fsRestore`, `fsPurge`, `live`, `pathOf` and `uniq` live in `store.js`, and `openNode` decides which app opens a file.

**Window manager.** `windows.js` owns the `APPS` registry, the `wins` map and the focus, minimise, maximise, close, drag and resize logic. Resizing uses eight handle elements per window (four edges, four corners), clamped to a per-app minimum size and to the desktop area. Every app gets this behaviour automatically; no app implements its own.

**Audio.** `audio.js` creates one `AudioContext` the first time a user gesture reaches it and routes all sound through a master gain. The music player adds its own gain and analyser node.

**VORMIR.** `vormir.js` tries the runtime through `getSample()`, which returns `null` if the runtime is missing or too slow, and every AI path has a local fallback. The terminal's `ask` command and the chat window use two separate functions with different prompts.

**Styling.** `base.css` is structural, `apps.css` is per-app layout, `effects.css` is atmosphere only, and `theme.css` is the final visual layer, so later rules there win. Chess rules are namespaced under `.chx`.

---

## Adding an application

An app is an object registered on `APPS`.

```js
// src/apps/myapp.js
APPS.myapp = {
  title: "My App",     // title bar text
  short: "My App",     // Start menu and palette label
  icon: "myicon",      // key in the VI icon registry
  w: 640, h: 420,      // default size
  single: true,        // optional: only one window
  build(win, opts) {
    win.body.append(h("div", {}, "Hello"));
    const redraw = () => {};
    on("fs", redraw);
    return {
      focus() {},
      close() { bus.removeEventListener("fs", redraw); }
    };
  }
};
```

Then:

1. Add `<script defer src="src/apps/myapp.js"></script>` to `index.html` before `main.js`.
2. Add `"myapp"` to `ORDER` in `src/desktop/taskbar.js` to put it in the Start menu, palette and desktop icons.
3. Add an icon to `VI` in `icons.js`, or a raster entry in `assets.js`.
4. Put layout rules in `apps.css` under a prefix of your own.

The window manager handles the title bar, focus, dragging, resizing, taskbar button and error containment. If `build()` throws, the window shows an error message instead of breaking the desktop.

---

## Using it

1. Press **ENTER THE HOUSE** and wait for the boot log.
2. Read the notice. Press **BEGIN INVESTIGATION**.
3. Open things. Double-click icons, use the Start menu, press `Ctrl+K`.
4. Drag windows by the title bar, drag edges and corners to resize, use the three buttons at the top right to minimise, maximise or close. Click a taskbar button to minimise or restore a window.
5. Look at the wallpaper properly. Click things in it.
6. Try the terminal. `help` is a good first command. Ask VORMIR if you are stuck; it will not give answers away, but it will point.
7. Start a chess game from the Chess icon whenever you want a break. It has no effect on the story.
8. Everything is saved automatically. **Settings → System** lets you restart the investigation or erase the saved data.

---

## Documentation and tests

| Document | Contents |
|---|---|
| [`docs/QA_REPORT.md`](docs/QA_REPORT.md) | Test environment, results per area, the full mystery walkthrough, bugs found and fixed, and everything not tested |
| [`docs/TESTING_CHECKLIST.md`](docs/TESTING_CHECKLIST.md) | The manual procedure to repeat the tests |
| [`docs/KIRO_WORKFLOW.md`](docs/KIRO_WORKFLOW.md) | How Kiro specs, steering and hooks were used |
| [`.kiro/steering/`](.kiro/steering) | Product, technical, design, storytelling and testing guidance |
| [`.kiro/specs/`](.kiro/specs) | Requirements, designs and task lists, each marked with what is actually done |

The test pass was manual, with scripted help to drive a real headless Chrome. There is no automated test suite in the repository. The coverage and the gaps are listed plainly in the QA report.

---

## Credits and licence

- **Code:** MIT licence, copyright 2026 Hargun Kaur. See [LICENSE](LICENSE).
- **Fonts**, loaded from Google Fonts: [Pirata One](https://fonts.google.com/specimen/Pirata+One), [IM Fell English and IM Fell English SC](https://fonts.google.com/specimen/IM+Fell+English) (SIL Open Font License), and [Special Elite](https://fonts.google.com/specimen/Special+Elite) (Apache 2.0). The stylesheet link also requests Playfair Display, which belongs to an earlier theme layer and is not used by the final theme.
- **Sound:** generated at runtime with the Web Audio API. The only voices are the browser's own speech synthesis.
- **Wallpapers (`yard.jpg`, `yard-empty.jpg`):** *source and licence to be confirmed by the author.* The repository does not record where these images came from.
- **Icons:** the raster icons in `assets/icons/` and the inline SVG icons in `icons.js`. *Authorship to be confirmed by the author.*
- **Chess engine:** written for this project. It was checked against the standard published perft counts and a separate chess library; see the QA report for what that did and did not cover.
- Built for **Kiroween 2026** with [Kiro](https://kiro.dev).

Contributions are welcome as issues or pull requests. Please keep to the plain HTML/CSS/JS approach and read the steering files first, particularly the constraints on the story.
