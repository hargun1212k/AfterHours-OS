---
inclusion: always
---

# AFTERHOURS OS — Product

## Vision

AFTERHOURS OS is a browser-based interactive storytelling experience disguised as a retro desktop operating system. It puts a user in front of what feels like an old computer — one that is already on, already inhabited, already slightly wrong — and asks them to look around.

The experience is not a game with explicit objectives or instructions. It is an environment to inhabit. The story emerges through exploration: opening files, using the terminal, listening to music, checking the calendar. Users who pay attention will notice things that do not add up. Users who push further will find the investigation.

## Core Concept

The desktop is the story. Every application, every file name, every ambient detail is a deliberate choice that either builds atmosphere or advances the narrative. Nothing is decorative noise.

The current story is called **THE WOMAN IN THE YARD**. A woman has appeared in the wallpaper photograph who was not in the original. The previous user of this computer — GUEST_013 — began investigating and went offline before finishing. The player inherits that session.

The experience layers three things simultaneously:

1. A fully functional simulated OS (notes, files, terminal, music, calendar, settings) that rewards genuine exploration.
2. A mystery that unfolds through clue discovery, hidden files, recovered audio and a restricted application called ROOM_013.
3. An AI companion called VORMIR who lives inside the desktop and responds to what the user does and asks.

## Target Experience

A user should feel like they are sitting at someone else's computer after midnight. The environment is familiar enough to navigate naturally — windows, icons, a taskbar — but off in ways that accumulate. The wallpaper flickers. The clock briefly shows the wrong time. Eyes appear in the dark when you stop moving. A bat crosses the screen.

The ideal session arc:

- Arrive at the boot screen and enter.
- Spend a few minutes exploring the desktop naturally: opening apps, reading files, using the terminal.
- Notice the wallpaper. Notice the clues. Begin paying closer attention.
- Trigger the lamp signal. Find the hidden recording. Access ROOM_013.
- Reach the ending. The wallpaper changes. The woman is gone.

The experience should feel rewarding for users who look carefully and coherent even for users who do not find everything.

## Current Capabilities

The application is fully built and operational. Existing features:

**Desktop environment:** Canvas wallpaper with four variants (the first available at the start, three unlocked by the investigation), animated fog layer, CRT scanline and noise overlay, cursor particle trail, idle-watcher eyes effect, bat flyby, ambient audio mode, command palette (Ctrl+K or /), right-click context menu, keyboard shortcuts (Alt+key per app).

**Window manager:** Draggable, minimisable and maximisable windows that resize from all four edges and all four corners, each app with its own minimum size. Cascading open positions. Taskbar with seven pinned icons plus an icon-only button for any other open app. Start menu with recent apps and power controls. Volume, quick-settings and notification tray.

**Applications:** My Files (virtual filesystem explorer with tree, grid, breadcrumb, search, rename, delete), Notes (editor with search, autosave, word count), Terminal (full command set: help, ls, cd, pwd, cat, mkdir, touch, rm, echo, open, ask, clear, date, whoami, history, log, secret, decode), Music Player (four generative Web Audio tracks plus a hidden recovered recording), Calendar (monthly view plus task manager with overdue alerts), Graveyard (restore or purge deleted files), Settings (appearance, sound, system, about), System Log (event log with clue tracker), CHESS.EXE (full chess against an offline computer opponent or a second player; deliberately separate from the story).

**AI companion (VORMIR):** Full Markdown chat interface with streaming, chat history persisted in localStorage, online (Kiro/ACP runtime) and offline (local rule-based) modes, context-aware responses tied to the current active app, special secret-hint responses for puzzle-related queries.

**Story and clue system:** Four wallpaper hotspot clues, lamp flicker signal, terminal `decode V-0213` command, hidden `.crypt` folder (via terminal `secret` command), `someone_was_here.txt` hidden file, hidden Music Player track (`yard_recording_013.wav`), ROOM_013 application with four archive files and a typewriter finale. Story state tracked across sessions via localStorage.

**Virtual filesystem:** Seeded with realistic folder structure and flavour-text files. Full create, rename, delete (soft), restore, purge operations. Files shared across Notes, Files, Terminal and Graveyard.

## Role of the Desktop

The desktop is the frame. It must feel complete enough that the simulated OS itself is believable — users should feel they are exploring a real computer, not a web page pretending to be one. Every application has genuine utility within the simulation: you can actually write notes, manage tasks, run terminal commands, play music. That utility is what makes the hidden layer feel like a discovery rather than a scripted sequence.

## Role of VORMIR

VORMIR is not a customer-service chatbot. VORMIR is an entity that has been living in this desktop and knows more than it says. In mysterious persona mode it speaks in calm, slightly oblique sentences. It answers practical questions about the OS clearly. It will not reveal puzzle answers directly, but it will hint at them in character if the user is close. It tracks the user's context (which app is open, which events have been logged) and responds accordingly.

**CHESS.EXE:** Player vs Computer (Easy, Medium, Hard) and Two Players, with every rule of chess including castling, en passant, promotion, repetition and fifty-move claims, insufficient-material draws, undo, flip, resign and draw offers. The computer runs in a Web Worker, entirely offline. Only preferences are saved. It never reads or writes story state, so it can be played at any point without affecting the investigation. It exists to make the desktop feel like a lived-in computer.

## Long-Term Direction

AFTERHOURS OS should grow into a platform that can host multiple independent stories while keeping the same desktop shell. The core OS, window manager, file system and applications are reusable infrastructure. Each story brings its own wallpaper, hidden files, clue set, special application and narrative arc.

Future stories should slot into the existing desktop without requiring changes to the core codebase. The goal is a small library of self-contained mysteries that share the same visual world and OS feel.

The existing THE WOMAN IN THE YARD story should remain untouched as the first and reference story.
