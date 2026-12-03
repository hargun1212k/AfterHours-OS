"use strict";

/* ---------- Local storage, event bus, and virtual filesystem ---------- */

const KEY = "afterhours.os.v1";
let mem = null;

const lsGet = () => {
  try {
    return localStorage.getItem(KEY);
  } catch (e) {
    return mem;
  }
};

const lsSet = v => {
  try {
    localStorage.setItem(KEY, v);
  } catch (e) {
    mem = v;
    /* Notify once per session that storage is full.
       toast() lives in audio.js which loads after store.js, so we defer. */
    if (!lsSet._warned) {
      lsSet._warned = true;
      const notify = () => {
        if (typeof toast === "function") {
          toast("Storage full. Changes will not persist after this session.");
        } else {
          setTimeout(notify, 200);
        }
      };
      setTimeout(notify, 200);
    }
  }
};

const lsDel = () => {
  try {
    localStorage.removeItem(KEY);
  } catch (e) {}
  mem = null;
};

const T0 = Date.now();
const DAY = 864e5;
const uid = () => "n" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

function seed() {
  const f = {};
  const add = (id, name, type, parent, content, extra) =>
    (f[id] = Object.assign(
      {
        id,
        name,
        type,
        parent,
        content: content || "",
        created: T0,
        modified: T0,
        deleted: null
      },
      extra || {}
    ));

  add("root", "AFTERHOURS", "folder", null);
  add("desktop", "Desktop", "folder", "root");
  add("documents", "Documents", "folder", "root");
  add("downloads", "Downloads", "folder", "root");
  add("system", "System", "folder", "root");
  add("notes", "Notes", "folder", "documents");
  add("projects", "Projects", "folder", "documents");
  add("assets", "Assets", "folder", "documents");

  add(
    "welcome",
    "welcome.txt",
    "file",
    "desktop",
    "Welcome to AFTERHOURS OS.\n\nDouble-click icons to open apps. Drag windows by their title bars.\nEverything here lives inside your browser. Nothing touches your real files.\n\nTry the Terminal. Type: help"
  );
  add(
    "readme",
    "readme.txt",
    "file",
    "documents",
    "AFTERHOURS OS v1.0.0 (Browser Edition)\n\nNotes, files, tasks and the Graveyard share one virtual disk.\nDelete a file and it moves to the Graveyard. It is not gone yet.\n\nSome doors only open after dark. The terminal knows a word for it."
  );
  add("wallpng", "wallpaper.png", "file", "assets", "[binary image data]");
  add("tapewav", "tape.wav", "file", "downloads", "[binary audio data]");
  add(
    "sysinfo",
    "boot.log",
    "file",
    "system",
    "00:00 kernel: moon phase waxing\n00:01 vormir: awake\n00:02 graveyard: 0 restless\n00:03 desktop: ready"
  );
  add(
    "n1",
    "Project Plan.txt",
    "file",
    "notes",
    "AFTERHOURS OS\n\n1. Desktop, windows, taskbar\n2. Notes, Files, Terminal\n3. Music, Calendar, Graveyard, Settings\n4. VORMIR\n5. Polish and haunt"
  );
  add(
    "n2",
    "Ideas.txt",
    "file",
    "notes",
    "- a lamp that flickers when a task is overdue\n- cassette labelled DO NOT PLAY\n- a bat that follows the cursor at 3 AM\n- wallpapers that change with the hour"
  );
  add(
    "n3",
    "To-Do.txt",
    "file",
    "notes",
    "[x] Set up file structure\n[ ] Build core windows\n[ ] Integrate apps\n[ ] Add easter egg"
  );
  add(
    "n4",
    "Journal.txt",
    "file",
    "notes",
    "Tuesday, late.\nThe church window was lit again. Nobody lives there.\nI kept the notes anyway."
  );
  add(
    "n5",
    "Fragments.txt",
    "file",
    "notes",
    "...the third bell does not ring.\n...count the stones twice.\n...she left the lamp on."
  );

  const d = n => new Date(T0 + n * DAY).toISOString().slice(0, 10);

  return {
    v: 1,
    fs: f,
    tasks: [
      { id: uid(), t: "Finalize UI", due: d(0), done: true },
      { id: uid(), t: "Integrate AI", due: d(1), done: false },
      { id: uid(), t: "Add music", due: d(3), done: false },
      { id: uid(), t: "Deploy", due: d(6), done: false }
    ],
    set: {
      vol: 0.6,
      sfx: true,
      crt: true,
      scan: 0.1,
      wall: 0,
      v2: 1,
      u: [1, 0, 0, 0],
      persona: "mysterious",
      trail: true,
      ambient: false
    },
    recent: [],
    hist: [],
    opened: {},
    clues: { win: 0, bat: 0, stone: 0, lamp: 0, decoded: 0 },
    log: [],
    room: { t0: 0, seen: 0, played: 0, opened: 0, done: 0 }
  };
}

let S;

function load() {
  try {
    const r = lsGet();
    if (r) {
      const o = JSON.parse(r);
      if (o && o.v === 1 && o.fs) {
        o.set = Object.assign({ u: [1, 0, 0, 0], persona: "mysterious", trail: true, ambient: false }, o.set);
        if (o.set.unlocked) o.set.u[3] = 1;
        if (!o.set.v2) {
          o.set.v2 = 1;
          o.set.scan = 0.1;
          o.set.wall = 0;
        }
        o.clues = Object.assign({ win: 0, bat: 0, stone: 0, lamp: 0, decoded: 0 }, o.clues);
        o.log = o.log || [];
        o.room = Object.assign({ t0: 0, seen: 0, played: 0, opened: 0, done: 0 }, o.room);
        return o;
      }
    }
  } catch (e) {}
  return seed();
}

let svT = 0;
function save() {
  clearTimeout(svT);
  svT = setTimeout(() => lsSet(JSON.stringify(S)), 250);
}

function logEv(e) {
  S.log.push({ t: Date.now(), e });
  if (S.log.length > 150) S.log.shift();
  save();
  emit("log");
}

const bus = new EventTarget();
const emit = n => bus.dispatchEvent(new Event(n));
const on = (n, f) => bus.addEventListener(n, f);

const live = p => Object.values(S.fs).filter(n => n.parent === p && !n.deleted);
const node = id => S.fs[id];

function pathOf(id) {
  const a = [];
  let n = S.fs[id];
  while (n && n.parent) {
    a.unshift(n.name);
    n = S.fs[n.parent];
  }
  return "/" + a.join("/");
}

function fsAdd(name, type, parent, content) {
  const id = uid();
  S.fs[id] = {
    id,
    name,
    type,
    parent,
    content: content || "",
    created: Date.now(),
    modified: Date.now(),
    deleted: null
  };
  save();
  emit("fs");
  return S.fs[id];
}

function uniq(parent, name) {
  const base = name.replace(/(\.[^.]+)?$/, "");
  const ext = (name.match(/\.[^.]+$/) || [""])[0];
  let n = name;
  let i = 2;
  while (live(parent).some(x => x.name === n)) {
    n = `${base} (${i++})${ext}`;
  }
  return n;
}

function fsDelete(id) {
  const n = S.fs[id];
  if (!n || id === "root") return;
  logEv("FILE_DELETED");
  const stamp = Date.now();
  const mark = x => {
    S.fs[x].deleted = stamp;
    S.fs[x].origParent = S.fs[x].parent;
    Object.values(S.fs)
      .filter(c => c.parent === x && !c.deleted)
      .forEach(c => {
        c.deletedWith = x;
        mark(c.id);
      });
  };
  mark(id);
  save();
  emit("fs");
}

function fsRestore(id) {
  const n = S.fs[id];
  if (!n) return;
  let p = S.fs[n.origParent || n.parent];
  if (!p || p.deleted) n.parent = "documents";
  n.name = uniq(n.parent, n.name); /* while still deleted, so it does not collide with itself */
  n.deleted = null;
  n.modified = Date.now();
  Object.values(S.fs)
    .filter(c => c.deletedWith === id)
    .forEach(c => {
      c.deleted = null;
      delete c.deletedWith;
    });
  save();
  emit("fs");
}

function fsPurge(id) {
  const kill = x => {
    Object.values(S.fs)
      .filter(c => c.parent === x)
      .forEach(c => kill(c.id));
    delete S.fs[x];
  };
  kill(id);
  save();
  emit("fs");
}

const sz = n =>
  n.type === "folder"
    ? live(n.id).length + " items"
    : n.content.length < 1024
    ? n.content.length + " B"
    : (n.content.length / 1024).toFixed(1) + " KB";

const fmtD = t => {
  const d = new Date(t);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const vis = n => !n.hidden || S.opened.crypt;

function openNode(n, win) {
  if (n.type === "folder") return false;
  const e = (n.name.split(".").pop() || "").toLowerCase();
  if (e === "wav" || e === "mp3") {
    openApp("music");
    return true;
  }
  if (["png", "jpg", "zip"].includes(e)) {
    toast(n.name + ": preview is not available for binary files.");
    sfx.err();
    return true;
  }
  if (n.id === "whisper" || n.id === "someone") {
    logEv("UNKNOWN_FILE_OPENED");
    glitch();
    unlockWall(3);
    if (n.id === "someone") {
      setTimeout(
        () => vormirSay("Now you know I was here. If you want the crypt, ask the terminal for a secret."),
        1500
      );
    }
  }
  openApp("notes", { file: n.id });
  return true;
}
