---
inclusion: always
---

# AFTERHOURS OS — Design System

## Aesthetic Identity

AFTERHOURS OS looks like it was printed, aged and scanned. The palette is dry parchment, old ink, rust red and tarnished gold. The typography is serifed and slightly formal — the kind of type that belongs on a Victorian playbill or an old parish record. The textures are grain, scanlines and paper noise. There is no neon, no flat-colour UI, no glassmorphism, no rounded-corner card deck.

The visual identity comes from one sustained metaphor: an old computer that has been sitting in a house longer than anyone can remember.

## Colour Palette

The active palette is defined in the final theme block of `theme.css`. All colours are referenced through CSS variables.

| Variable | Hex | Role |
|---|---|---|
| `--k` | `#0a0807` | True black — page background, deepest fills |
| `--bg` | `#0a0807` | App background |
| `--ch` | `#0c0a08` | Window body background |
| `--ch2` | `#14100c` | Slightly lighter panel background |
| `--pu` | `#5c1a12` | Primary accent — dark blood red |
| `--pu2` | `#7d2418` | Brighter accent red |
| `--pud` | `#1d1711` | Muted red-brown — hover states, header backgrounds |
| `--lav` | `#a8946a` | Gold-tan — borders, secondary text, icons |
| `--iv` | `#cfc1a0` | Ivory — primary readable text |
| `--dim` | `#7d735f` | Muted text, timestamps, secondary labels |
| `--am` | `#b39a64` | Amber gold — highlights, active states, due-date accents |
| `--ok` | `#8e9a4a` | Olive green — success, terminal prompt |
| `--bad` | `#c4412c` | Warning red — errors, overdue tasks, signal alerts |
| `--scan` | `0.04` | Scanline opacity (default minimal; range 0–0.6) |

**Gold border gradients** (`border-image`) are used on windows: `linear-gradient(135deg, #efdc86, #8a6a22 38%, #e0c566 62%, #5e4412)`. This creates the impression of a gilded frame rather than a flat border.

## Typography

Three CSS custom properties govern all type:

```
--px: 'Pirata One', 'IM Fell English SC', Georgia, serif
     Used for: window title bars, boot button, command palette labels,
               clue popups, ROOM_013 elements, story UI headers.

--vt: 'IM Fell English', Georgia, serif
     Used for: body text, notes, file content, general UI labels,
               clock, start button text.

--mono: 'Special Elite', 'Courier New', monospace
     Used for: terminal output, file contents, code blocks in VORMIR,
               system log, boot log.
```

Type sizes are set in `px` throughout. Body text is 19px. Terminal is 18px. Window title bars are 16px uppercase with letter-spacing. Clue popup headlines are 21px. Never use `rem` or `em` — the design is intentionally fixed-size with specific mobile overrides.

**Rule:** never introduce a new typeface. All type must come from the existing three stacks. If a new weight or style is needed, use the existing families.

`theme.css` redefines these variables several times, because it was built up in layers. The last definition wins, and that is the one described above. Earlier layers name other fonts (Press Start 2P, VT323, IBM Plex Mono, Playfair Display). `index.html` still requests Playfair Display, but nothing in the final theme uses it.

## Textures and Atmospheric Layers

The CRT effect is built from three layers stacked in `#crt`:

1. `::before` — `repeating-linear-gradient` scanlines at the current `--scan` opacity.
2. `::after` — Radial vignette darkening edges.
3. `#noise` — An SVG fractal noise tile at 9% opacity with `mix-blend-mode: screen`, animated to shift position every 500 ms.

Paper grain appears on specific surfaces (the boot card `::after`, certain window backgrounds) as an SVG `feTurbulence` filter at `mix-blend-mode: multiply`.

The fog layer (`#fog`) is two absolutely-positioned `<i>` elements with radial gradient backgrounds and a slow `translateX` keyframe animation. It sits at `z-index: 0` on the desktop, below windows.

**Rule:** never add new atmospheric layers without checking their z-index against the full stack (`#fog` → `#hot` → `#icons` → `#wins` → `#task` → popups → toasts → `#whisper` → `#scare` → `#trail` → `#noise` → `#crt`).

## Windows

Windows are `section.win` elements. Key styling properties:

- **Border:** 1px solid `#8c7648`, then `box-shadow: 0 0 0 4px` background colour, `0 0 0 5px #4f4128` — creates the double-rule inset effect without CSS `outline`.
- **Title bar (`.tb`):** Dark brown gradient `#0e0b09`, 34px tall. Title text in `--px`, uppercase, 16px, spaced to 2.2px. Close/minimise/maximise buttons are 26×26px circles with no border in default state; hover turns them blood red.
- **Body (`.wbody`):** Flex column, `overflow: hidden`, position relative. Apps set their own internal scroll.
- **Inactive windows** darken the border and title bar noticeably — this is the primary visual cue for focus state.
- **Resize handles (`.rz`):** Eight per window. The bottom-right one (`.rz-se`) is the only visible handle: a 14×14px diagonal stripe in `--lav`. The four edges and three other corners are invisible strips that sit 5px outside the frame, so they never cover the title-bar buttons or a scrollbar, and the cursor changes to the matching resize cursor over them. Handles are hidden when the window is maximised or on narrow viewports. Do not give them a visible style.
- **Maximised windows** remove the border-image entirely (`border-image: none`, `border-width: 0`).

## Desktop Icons

Desktop icons (`.dicon`) are flex-column buttons. Final theme dimensions: 96px wide. SVG icon inside a rounded box with an inset border and radial gradient background, 44×40px effective icon size with 5px padding. The icon box has `box-shadow: 0 3px 9px rgba(0,0,0,.85)` and `border-radius: 9px`. Label text is `--px`, italic, 11.5px, uppercase, tracking 1.4px.

**Icon art.** Eight apps use raster icons from `assets/icons/` (bronze and brown, soft contrast, dark outline). Anything added later must match their brightness and saturation: aged bronze `#8c7648` to `#3f3018` fills, `#0d0804` outlines, a small dark-red scratch, nothing brighter than `#b39a64`. The CHESS.EXE icon is an inline SVG (`VI.chess` in `icons.js`) drawn that way: a bronze king on an arched plaque. A pixel-art or bright-ivory icon looks pasted on next to the others. File types in Files and the Graveyard use the pixel glyph set in `icons.js`, which is deliberately separate.

Hover state adds a reddish glow `drop-shadow(0 0 10px rgba(200,40,22,.9))` on the icon box. All CSS animation on desktop icons (`spin`, `bob`, `wob`, `tglow`, `dimf`) is **disabled in the final theme** via `.dicon svg { animation: none!important }`. This keeps the desktop still and appropriate.

## Taskbar

The taskbar (`#task`) is 56px tall, `background: #000`, separated from the desktop by `border-top: 1px solid #6b5a38`.

- **Start button:** 36px tall, blood-red gradient, gold border, `--px` italic 21px. Displays the Windows-grid SVG logo.
- **Pinned taskbar buttons (`.tbtn.pin`):** 44×44px, no background, no border. SVG icons at 36×36px. Active state adds an underline glow dot (`::after`, `background: #b03a26`).
- **Open windows of apps that are not pinned** (Chess, Graveyard, System Log, ROOM_013) use the same `.tbtn.pin` button: icon only, same 44×44px size, same underline for "open" and glow for "active". A text label on a taskbar button stretches the bar and is not allowed. The tooltip and `aria-label` carry the window title.
- **Minimised windows** keep the open underline but lose the active glow.
- **Tray:** Right-aligned: eyes button, quick-settings, volume, battery percentage, clock, notifications bell.
- **Clock:** `--vt` italic 24px, centre-aligned, minimum 120px.

## Application Layouts

Each application uses `win.body` as a flex column container. Common patterns:

- **Toolbar (`.tbar`):** 6px padding, `background: var(--ch2)`, `border-bottom: 2px solid var(--pud)`. Hosts action buttons and input controls.
- **Scrollable content (`.scroll`):** `overflow: auto`, `scrollbar-color: var(--pu) var(--k)`, `scrollbar-width: thin`.
- **Split layout (Files, Notes, Settings):** Left sidebar + right main area in a flex row.
- **Grid layout (Files):** `grid-template-columns: repeat(auto-fill, minmax(92px, 1fr))`.
- **Status bar (`.fstat`):** 17px muted text, `border-top: 2px solid var(--pud)`.

## ROOM_013 Exception

ROOM_013 is intentionally different. Its window overrides all standard styling:

- `filter: none`, `border-color: #6b5a38`, `background: #050403`.
- The app body is a dark layered composition: filtered wallpaper image, grain overlay, scanline overlay, roll-line animation, file icon buttons and a bottom status bar.
- Typography in ROOM_013 uses `--px` italic at 11.5px with letter-spacing. Everything feels like a corrupted document viewer.

Do not apply ROOM_013 styling to any other application.

## CHESS.EXE Exception

CHESS.EXE has its own layout, namespaced `.chx` in `apps.css`: a menu bar (File, Game, Options, Help), a left panel with the title art and controls, the board in the centre, and a right column with Game Setup, Game Info, Move History and Captured Pieces. It keeps the OS palette, fonts and panel borders; the board is the one place with heavier texture.

- **Squares:** faded parchment (`#9f9068` to `#c0b28b`) and charcoal-olive (`#222a20` to `#3a4434`), each with grain, a slow vignette and small colour variations so no two squares match.
- **Frame:** a worn dark-wood `border-image` with a thin gold rule. It is offset with a negative margin so it does not change the board's layout size. Coordinate labels sit outside it (`--lab: 30px`; `fit()` in `chess.js` uses the same number).
- **Marks:** red-brown claw scratches, a crack, a tally mark, a dried drip and a very faint eye at the centre, in a single SVG data URI on `.chx-board::before`. The eye is meant to be noticed late, if at all.
- **Pieces:** engraved SVG silhouettes coloured by CSS. White pieces are ivory with a sepia cast; black pieces have a thin light rim so they stay visible on charcoal squares.
- **Usability comes first:** selected square, legal-move dots, capture rings, last move and check must stay clearly visible on every square colour. Do not make squares darker or lighter without checking them.
- **Scrolling boxes:** Move History and Captured Pieces have a fixed maximum height, `overflow:auto`, and the same thin red-brown scrollbar as the rest of the OS.

Do not apply chess board styling to other apps.

## VORMIR Chat Exception

VORMIR's window uses the `.vmx` layout (flex row: `.vs` sidebar + `.vm2` main). Message bubbles do not use the standard `.msg` class — they use `.vmsg` with separate `.a` (assistant) and `.u` (user) variants. Code blocks use the `.cb`/`.ch`/`.cb pre` structure for Markdown rendering.

## Animation and Transitions

Animation is used sparingly and purposefully. The rule: animation should suggest something is alive, not perform for the user.

**Always present (not reduced-motion disabled):**
- Clock glitch (shows "02:13 AM" briefly, then corrects).
- Church window pulse on the wallpaper.
- Toast slide-in (`@keyframes tin`).

**Present but respects `prefers-reduced-motion`:**
- Bat flyby (`@keyframes fly`).
- CRT noise position shift.
- Body flicker (`body.fl`).
- ROOM_013 glitch and roll-line.
- Window open animation (`@keyframes wopen`).

**Window open duration:** 180ms `ease-out`. Fast enough to feel snappy, slow enough to be visible.

**Transition durations in use:** 150ms (hover states, opacity toggles), 200ms (sidebar slide-in on VORMIR narrow mode), 1.4s (wallpaper crossfade overlay).

**Rule:** never add `transition: all`. Always specify the property being transitioned. Never animate layout-affecting properties (width, height, padding) on elements that contain text.

## Responsive Behaviour

Below `max-width: 720px`:
- All windows expand to full viewport (overriding position/size with `!important`).
- Resize handles are hidden.
- Desktop icons are hidden when any window is open (`body.has-win #icons { display: none }`).
- Taskbar button text labels are hidden.
- Clock font-size drops to 16px.

The `.vmx.narrow` variant of VORMIR hides the chat history sidebar and shows a hamburger menu button at the app's internal breakpoint of 620px.

**Rule:** never introduce media queries for window content. Apps should be fluid within their window body already. Only the shell (icons, taskbar, window chrome) has breakpoints.

## What to Avoid

- Bright whites. The brightest surface in the UI is `#f3e6c4` (boot button text). `#fff` does not appear on any visible surface.
- Blue, cyan or green accents. The only green is olive (`--ok`) used exclusively for terminal prompt and success states.
- Shadow on text. Only `text-shadow` in use: subtle dark drop on icon labels, glow on `#whisper` and `#scare` elements.
- Border-radius on windows, buttons or containers. The design is angular. Only the VORMIR chat and icon boxes use minor radius values (2px or 9px).
- Font-weight: bold on body text. The `--vt` and `--px` families express weight through the letterforms themselves.
- Generic loading spinners. If a state is loading or thinking, use the existing `vdots` dots animation or terminal-style output lines.
- Modals with centred dismiss X buttons. The pattern is `askName()` for text input and inline confirmation (double-click or second button click) for destructive actions.
