---
inclusion: always
---

# AFTERHOURS OS — Storytelling System

## Narrative Structure

AFTERHOURS OS tells stories through environmental discovery rather than cutscenes, dialogue trees or on-screen narration. The user is never told what to look for. The story accumulates through the natural act of using the desktop.

The current story — **THE WOMAN IN THE YARD** — has this shape:

1. **Entry.** The user arrives at the boot screen and enters the desktop. If the story has not yet started, the intro modal appears after 500ms with the archive notice.
2. **Orientation.** The desktop looks like a normal, slightly aged computer. Files, apps, tasks — all functional. Nothing is obviously wrong yet.
3. **First anomaly.** The wallpaper shows a yard. Something feels off about the figures in it.
4. **Clue discovery.** Four hotspot regions on the wallpaper are clickable. Each reveals an archive clue card and a text fragment. The clues are: left portrait, centre portrait, right portrait and the small window.
5. **Signal event.** After some time on the desktop, the lamp in the wallpaper's church window flickers. A signal-detected toast appears pointing to the terminal.
6. **Decoding.** The terminal command `decode V-0213` triggers an unlock sequence. A hidden file — `someone_was_here.txt` — appears on the desktop. VORMIR speaks unprompted.
7. **Hidden recording.** Once all four wallpaper clues are found, a hidden Music Player track (`yard_recording_013.wav`) becomes visible. Playing it reveals a voice recording that cuts off mid-sentence.
8. **ROOM_013.** The terminal command `open room_013` becomes available after the recording is heard. Inside ROOM_013 are four archive files. The last file is locked until the first three are opened.
9. **Final frame.** Opening `LAST_FRAME.png` triggers a typewriter sequence, then a glitch. The window closes. The wallpaper changes to the empty yard. VORMIR sends a toast. The story is over.

## Clue System (`haunt.js`, `room013.js`)

There are two parallel clue tracks:

**Desktop atmosphere clues** (`S.clues`): `win`, `bat`, `stone`, `lamp`. These are discovered by: clicking the church window hotspot (`win`), clicking the bat flyby (`bat`, with `stone` set at the same moment when the sigil appears), and the lamp flicker signal (`lamp`). `decoded` is set by the terminal `decode` command. The System Log shows `win`, `bat`, `stone` and `lamp` as pips. `decode V-0213` does not check these flags; the bat's sigil is how a player learns the code, and VORMIR's hints are the alternative route.

**Story clues** (`S.story.c`): `left`, `mid`, `right`, `win`. These are the four wallpaper hotspots. Collecting all four (`storyUnlocked()` = true) reveals the hidden Music Player track and triggers `archiveToast()`.

The two systems are independent. A user can reach the ROOM_013 ending without unlocking all atmosphere clues.

## Story State

`S.story` tracks all story progression:

| Field | Meaning |
|---|---|
| `intro` | 1 once the intro modal has been dismissed |
| `c` | Object of collected story clue IDs → 1 |
| `heard` | 1 once the yard recording has played and been interrupted |
| `notified` | 1 once the archive toast has shown |
| `seen` | Object of viewed ROOM_013 file IDs → 1 |
| `opened` | 1 once ROOM_013 has been accessed via terminal |
| `ended` | 1 once the final ROOM_013 sequence has completed |
| `gone` | 1 once the woman has been removed from the wallpaper |
| `rv` | Schema version — currently 15. Guards the story reset on version mismatch. |

`S.story` is initialised in `main.js` with `rv: 15`. If `rv` does not match, the story is reset to the initial state without destroying other state.

The user can restart the story from Settings → System → "Restart investigation". This calls `restartStory()` which resets `S.story`, reloads the original wallpaper, rebuilds the hotspots and shows the intro modal again.

## VORMIR Communication Rules

VORMIR has two distinct modes controlled by `S.set.persona`:

- **`"mysterious"` (default):** VORMIR speaks in calm, slightly oblique sentences. It refers to the desktop as a place it inhabits, not a system it manages. Flavour lines from `FLOUR` are appended occasionally.
- **`"normal"`:** Clear, friendly and direct. No atmospheric flavour. This persona exists in ormir.js but nothing in the interface selects it yet, so players only ever see mysterious.

VORMIR handles story questions through the `SECRETS` array in `vormir.js` — a list of regex patterns matched against user messages. When a pattern matches, VORMIR returns a pre-written hint instead of routing to the AI backend. These hints are crafted to feel in-character and to nudge rather than reveal.

**What VORMIR does not do:**
- It does not reveal clue locations explicitly.
- It does not explain the ROOM_013 transmission.
- It does not name the woman in the yard.
- It does not confirm or deny the ending until after `S.story.ended` is set.
- It does not break character to explain that it is an AI.

**What VORMIR does do:**
- It explains terminal commands in plain language.
- It summarises notes when asked (or now, automatically when triggered from Notes).
- It gives OS navigation help tied to the currently active app (`CTX.app`).
- It answers general knowledge questions when the AI backend is available.
- It references recent session events (`S.log`) when asked what has happened.

When VORMIR initiates speech (e.g. after `decode` succeeds, after the user opens `someone_was_here.txt`), `vormirSay()` is used. This pushes a message directly into the chat history and shows a toast. It should feel like the entity noticing something, not like a game trigger.

## Applications as Story Instruments

**Terminal:** The primary puzzle surface. The `secret`, `decode` and `open room_013` commands are story-critical. `storyTermHook()` injects a UI prompt pointing to `open room_013` after the recording has been heard — but only once per terminal instance, only if the story has not ended.

**Music Player:** Carries the fifth hidden track. The track is invisible until `storyUnlocked()` is true. The track cover uses a VHS/archive visual. The track itself is synthesized wind, static and footsteps plus three voice lines via SpeechSynthesis that cut off mid-sentence. After the cutoff, `TX.int = true` triggers the interrupted-recording UI in the player.

**ROOM_013:** A separate visual experience inside a window. The app is registered in `APPS` but not in the start menu `ORDER` array — it can only be reached through the terminal. Its internal file sequence is gated: `LAST_FRAME.png` is locked until the other three files are opened. The final frame canvas composite shows the original empty yard reflected in a monitor, with the yard-with-woman image visible in the monitor's screen reflection.

**Files / Notes / Graveyard:** These carry flavour files seeded at first run. The seeded notes (`n1`–`n5`) provide thematic texture. `welcome.txt`, `readme.txt` and `boot.log` reinforce the simulated OS conceit. `sysinfo` / `boot.log` contains the line `graveyard: 0 restless` which will change as files accumulate.

**System Log:** Shows raw event names and timestamps. Sophisticated users who open it will see the story through the event sequence — `SIGNAL_DETECTED`, `DECODE_OK`, `ROOM_013_OPENED`, `YARD_RECORDING_PLAYED`. These event names are part of the narrative text.

## Environmental Storytelling

The wallpaper is the primary story surface. The woman is never explained within the application. The clues assert facts without resolving them. The recording cuts off before the sentence ends. The final frame shows the room reflected — but whose room? These are intentional non-resolutions.

The clock glitch (briefly showing 02:13 AM) is cosmetic but reinforces the significance of that timestamp, which appears in four different story surfaces.

The idle-watcher eyes appear after 50 seconds of inactivity. They do not connect to the story mechanically but reinforce the sense of being observed.

The bat flyby can be clicked, and doing so records the `bat` and `stone` clues and shows the sigil popup. It must stay clickable: `.flyby` needs `pointer-events: auto` in `effects.css`. It had `none` for a long time, which made the whole bat-to-decode route unreachable by clicking. The bat appears once when the desktop appears and then every one to two minutes (never under reduced motion). The bat icon (a winged silhouette that appears in the boot screen and shutdown screen) is the same visual motif.

## Pacing and Information Density

The story is designed so that a user who opens every application and reads every file over the course of 20–30 minutes will find all four story clues naturally. The lamp flicker fires between 12 and 46 seconds after the story starts, ensuring it is encountered early.

The decode sequence is the most hidden step. It requires the user to: notice the bat clue, see the sigil popup, understand `V-0213` is a code, and type `decode V-0213` in the terminal. VORMIR's secret hints handle users who are close but not quite there.

**Rule:** never add a new narrative element that shortcuts the existing discovery path. The sequence — hotspots → lamp → decode → recording → ROOM_013 → ending — must remain intact. New story features should either deepen the existing path or exist as optional depth.

## Story Reset and Replay

`restartStory()` in `room013.js` resets `S.story`, reloads `yard.jpg`, rebuilds hotspots and shows the intro. It does not reset `S.clues`, `S.set`, `S.fs`, `S.tasks` or `S.vchats`. The user keeps their files and VORMIR chat history when replaying.

A solved investigation lasts for the session it was solved in. After `S.story.ended = 1` the wallpaper stays `yard-empty.jpg` until the OS is next loaded. `main.js` then starts a new investigation (story state reset, the woman back in the wallpaper, the archive notice shown again). Unlocked wallpapers are kept. The Settings restart button still restarts it immediately.

## Verified Sequence and Unlock Conditions

Confirmed by playing it through with the final code (see `docs/QA_REPORT.md`, section 6). Treat this as the contract; a change that alters any line needs a deliberate decision.

| Step | Trigger | Result |
|---|---|---|
| Notice | Desktop appears and fewer than four clues are held and the story has not ended | Archive notice; `BEGIN INVESTIGATION` logs `INVESTIGATION_BEGUN` |
| Clues | Click `left`, `mid`, `right`, `win` hotspots | `CLUE_*` events; header shows "n OF 4 RECOVERED" |
| Fourth clue | `storyClues() === 4` | After about 1.6 s: `FOUR_RECORDS_RECOVERED`, archive toast, hidden track listed, wallpaper *Dusk Field* unlocked |
| Bat | Click the flyby | `BAT_CLICKED`, `STONE_REVEALED`, sigil popup for about 9 s |
| Lamp | 12 to 46 s after the desktop appears | `SIGNAL_DETECTED`, toast pointing at the terminal |
| Decode | `decode V-0213` | Four progress lines, `DECODE_OK`, `someone_was_here.txt`, VORMIR speaks; repeating prints "already decoded" |
| Recording | Play the hidden track | `YARD_RECORDING_PLAYED`; three captions; cut-off after "don't open the"; `RECORDING_INTERRUPTED`; `S.story.heard = 1` |
| Room | `open room_013` | Before `heard`: `LOCATION NOT FOUND`. After: restore prompt, then `ROOM_013_OPENED` and the app |
| Files | Open photo, profile and incident records | Each sets `S.story.seen[...]`; `LAST_FRAME` unlocks only when all three are seen |
| Ending | Open `LAST_FRAME` | Sequence, glitch, window closes, `S.story.ended = 1`, `gone = 1`, `ROOM_013_FINAL_RECORD`, empty-yard wallpaper, *Overcast* unlocked, "NEW RECORDING DETECTED" toast |
| Restart | Settings, or the next page load after the ending | Story state reset, woman back, notice shown again; files, tasks, chats and unlocked wallpapers kept |

Wallpaper unlock rules live in `WALL_RULES` in `haunt.js`: index 1 (*Dusk Field*) when all four clues are held, index 2 (*Overcast*) when `ST().ended`, index 3 (*Midnight Yard*) when `whisper.txt` or `someone_was_here.txt` is opened.

## Things That Are Not Part of the Story

CHESS.EXE, the Calendar, Notes, Music Player (the four generated tracks) and Settings are ordinary applications. They must not read or write `S.story` or `S.clues`. Chess in particular logs only `APP_OPENED:CHESS`. Do not hang story triggers on them without a decision from the project owner.