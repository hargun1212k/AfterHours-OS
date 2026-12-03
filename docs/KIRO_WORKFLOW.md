# How Kiro was used

This page records what Kiro was and was not used for on AFTERHOURS OS, so the `.kiro/` folder can be read for what it is. It only states what the repository and the working sessions can back up.

## The starting point

The git history has two commits, both on 2 December 2026 by `hargun1212k`:

1. `Initial commit`
2. `Organize AFTERHOURS OS into modular HTML, CSS, JS, and assets`

The second commit is the app split into `index.html`, `styles/`, `src/` and `assets/`. A comment in `src/core/assets.js` says the asset manifest was "extracted from single-file bundle", so the project existed as a single file before that. The repository does not record how the original single-file version was written or what tools were used for it, and this page does not claim anything about it.

Everything below happened after those two commits.

## What happened in Kiro sessions

The work after the second commit was done in Kiro IDE agent chat, in a series of requests from the project owner. Kiro (the agent) read the code, made the edits and ran the checks; the owner chose what to do next and reviewed the results. These are not committed yet.

| Area | What was done |
|---|---|
| Audit | A read-through of the whole project, producing a prioritised list of faults and gaps |
| Fixes from the audit | Boot artwork, title-bar font, ROOM_013 icon, terminal hint, VHS-style cover art, wallpaper fade, Notes to VORMIR hand-off, mobile icon behaviour, Open Graph tags, CSS cleanup, `manifest.json` |
| Submission readiness | An error boundary around `build()` in the window manager, a storage-full toast, a `roundRect` polyfill, `.gitignore`, a first README |
| Dead story wiring | The lamp, bat and stone clues were found not to be connected properly and were repaired in `haunt.js` and `room013.js` |
| VORMIR offline mode | A fix for replies not appearing without the AI runtime: a timeout, a cached-failure bug, a wrong status label |
| Look and feel | Archive-style file icons, wallpaper unlock rules (`WALL_RULES`), a lo-fi treatment for the recorded voice, narrative wording fixes |
| Intro notice | Two lines removed from the archive notice, one mistake (an extra gate that stopped it showing) made and reverted, and a reload rule so a solved story starts again |
| CHESS.EXE | The rules engine, AI, interface, icon, styling and registration (two new files and additions to existing ones) |
| Shared fixes | Eight-handle window resizing, taskbar behaviour, and the other fixes listed in the QA report |
| Testing | Scripted interactive test runs against headless Chrome, described in the QA report |
| Documentation | This documentation pass |

Not everything went right the first time. The audit report contained a claim about a 48 px / 56 px taskbar mismatch that was wrong and was reverted. The intro-notice gate was added without being asked and had to be taken out. These are in the sessions, not in git, because there is no commit history for them.

## The `.kiro/` folder

File timestamps show the steering, specs and hooks were first written on 3 December 2026, between 00:37 and 00:47. `storytelling.md` and `tech.md` were edited later the same day, and everything in this folder was revised again in the documentation pass.

### Steering (`.kiro/steering/`)

Six files that give a session the project's context without rediscovering it. The first four were written first; `conventions.md` and `testing.md` were added in the documentation pass.

- `product.md`: what the project is and who it is for.
- `tech.md`: stack, file layout, script order, state, window manager, taskbar, chess engine, known gaps.
- `design.md`: palette, type, windows, icons, taskbar and the visual exceptions (ROOM_013, CHESS.EXE, VORMIR).
- `storytelling.md`: the investigation, its state, the verified sequence and unlock conditions, VORMIR's rules and what may not be changed.
- `conventions.md`: project constraints, JavaScript and CSS conventions, and a checklist for adding an app.
- `testing.md`: how to run the project and how to test and report honestly.

These were loaded as project rules in the sessions that followed.

### Specs (`.kiro/specs/`)

- `experience-improvements`, `story-architecture`, `submission-readiness`: written as plans from the audit, before the work. They are **not** records of finished work. Each now has a status block saying which requirements and tasks are done, which are not, and which have been superseded. Nothing was deleted.
- `window-manager` and `chess-app`: written **after** the features were built, to describe what exists. They were not used to drive the implementation.

No spec task list was executed through Kiro's task runner. Tasks are ticked in the files by hand, from checking the code.

### Hooks (`.kiro/hooks/`)

Four save-time checks:

| File | Trigger | What it does |
|---|---|---|
| `validate-js.json` | a `src/*.js` file is saved | Runs `node --check` over every file in `src/` |
| `guard-load-order.json` | `index.html` is saved | Asks the agent to confirm the script order still matches `tech.md` |
| `check-css-conflicts.json` | a stylesheet is saved | Asks the agent to flag old VORMIR rules returning to `apps.css` and layout rules in `effects.css` |
| `check-story-integrity.json` | `room013.js` is saved | Asks the agent to confirm four story safeguards are still in place |

Two things to be clear about. First, there is no log of these hooks having run, apart from the single firing noted below. Second, the original `validate-js` command used a `{{filePath}}` placeholder that Kiro's hook documentation does not define; command hooks receive the event as JSON on standard input. It now checks every file in `src/` and does not depend on the payload. Matchers also accept both `/` and `\` in paths, since the project is developed on Windows. These changes were made from reading the documentation. The syntax-check command was run by hand and behaves as intended (exit 0 on the current tree, a non-zero exit with the file name and error on a deliberately broken file, which was then removed). The JSON files parse, and the path matcher was checked against both `/` and `\` paths. One hook, `guard-load-order`, was seen firing when `index.html` was saved during the GitHub sync (it returned its prompt and the script order was found correct). The other three have not been observed firing.

## What Kiro did not do

- It did not write a test suite. Testing was done with throwaway scripts, which are not in the repository, and a human reading the results.
- It did not decide where to host. The site was deployed to Vercel (https://afterhours-os-six.vercel.app) after the owner authorised the Vercel account from a login link, and later connected the GitHub app so pushes deploy automatically.
- It is not the only source of the code. The original single-file app predates all of this and is of unrecorded origin.
- Kiro's chess work was checked against a separate chess library, but the engine has not been reviewed by anyone else.

## Items for the owner to confirm

- Whether to commit the work. At the time of writing `.kiro/`, `manifest.json`, `docs/`, the two chess files and edits to 23 tracked files (including `README.md`, `index.html` and `.gitignore`) are uncommitted.
- Where the wallpapers and the raster icons came from, for the credits in the README.
- Whether any additional Kiro sessions or specs exist outside this repository that should be mentioned.
