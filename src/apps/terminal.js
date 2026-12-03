"use strict";

/* ---------- Terminal emulator ---------- */

let TERMQ = null;

APPS.terminal = {
  title: "Terminal",
  short: "Terminal",
  icon: "terminal",
  w: 600,
  h: 380,
  build(win) {
    let cwd = "root";
    let hi = S.hist.length;
    let draft = ""; /* what was typed before the first ArrowUp, restored by ArrowDown */

    const out = h("div", { class: "term scroll" });
    const inp = h("input", {
      "aria-label": "Terminal input",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false"
    });
    const pr = h("span", { class: "p" });
    const line = h("div", { class: "in" }, pr, inp);
    out.append(line);
    win.body.append(out);

    const P = () => {
      const p = pathOf(cwd).replace(/\//g, "\\");
      pr.textContent = "AFTERHOURS:" + (p === "\\" ? "\\" : p) + ">";
    };
    P();

    const print = (t, c) => {
      const d = h("div", { class: "l " + (c || "") }, t);
      out.insertBefore(d, line);
      out.scrollTop = 1e6;
    };

    const resolve = s => {
      const parts = s.split(/[\\/]/).filter(x => x !== "");
      let n = /^[\\/]/.test(s) ? S.fs.root : S.fs[cwd];
      for (const p of parts) {
        if (p === ".") continue;
        if (p === "..") {
          n = n.parent ? S.fs[n.parent] : n;
          continue;
        }
        if (n.type !== "folder") return null;
        const c = live(n.id).find(x => x.name.toLowerCase() === p.toLowerCase());
        if (!c) return null;
        n = c;
      }
      return n;
    };

    const alias = {
      files: "files",
      file: "files",
      "my files": "files",
      notes: "notes",
      note: "notes",
      terminal: "terminal",
      music: "music",
      player: "music",
      "music player": "music",
      vormir: "vormir",
      ai: "vormir",
      calendar: "calendar",
      tasks: "calendar",
      settings: "settings",
      graveyard: "graveyard",
      trash: "graveyard",
      log: "syslog",
      syslog: "syslog",
      "system log": "syslog"
    };

    const CMDS = {
      help() {
        print("Available commands:", "a");
        [
          ["help", "list all commands"],
          ["ls [-a]", "list files and folders"],
          ["cd <dir>", "change directory"],
          ["pwd", "print working directory"],
          ["cat <file>", "view file contents"],
          ["mkdir <name>", "create a folder"],
          ["touch <name>", "create an empty file"],
          ["rm <name>", "delete (moves to Graveyard)"],
          ["echo <text>", "print text"],
          ["open <app|file>", "open an app: notes, files, music..."],
          ["ask <question>", "ask VORMIR"],
          ["clear", "clear the terminal"],
          ["date", "show current date and time"],
          ["whoami", "who is at the keyboard"],
          ["history", "show command history"],
          ["log", "show the system log"],
          ["secret", "???"]
        ].forEach(([a, b]) => print("  " + a.padEnd(18) + "- " + b));
      },

      ls(a) {
        const all = a.includes("-a");
        const n = resolve(a.find(x => x[0] !== "-") || ".");
        if (!n) return print("ls: no such directory", "e");
        if (n.type !== "folder") return print(n.name);
        const it = live(n.id)
          .filter(x => all || !x.hidden)
          .sort((x, y) => (x.type === y.type ? 0 : x.type === "folder" ? -1 : 1) || x.name.localeCompare(y.name));
        if (!it.length) return print("(empty)", "d");
        it.forEach(x =>
          print((x.type === "folder" ? "<DIR>  " : "       ") + x.name + (x.type === "file" ? "   " + sz(x) : ""), x.type === "folder" ? "a" : "")
        );
      },

      cd(a) {
        const n = a[0] ? resolve(a[0]) : S.fs.root;
        if (!n || n.type !== "folder" || (n.hidden && !S.opened.crypt)) {
          return print("cd: no such directory: " + (a[0] || ""), "e");
        }
        cwd = n.id;
        P();
      },

      pwd() {
        print(pathOf(cwd));
      },

      cat(a) {
        const n = a[0] && resolve(a.join(" "));
        if (!n) return print("cat: no such file", "e");
        if (n.type === "folder") return print("cat: is a directory", "e");
        print(n.content || "(empty file)");
        if (n.id === "whisper") openNode(n, win);
      },

      mkdir(a) {
        if (!a[0]) return print("usage: mkdir <name>", "e");
        fsAdd(uniq(cwd, a.join(" ")), "folder", cwd);
        print("created " + a.join(" "));
      },

      touch(a) {
        if (!a[0]) return print("usage: touch <name>", "e");
        fsAdd(uniq(cwd, a.join(" ")), "file", cwd, "");
        print("created " + a.join(" "));
      },

      rm(a) {
        const n = a[0] && resolve(a.join(" "));
        if (!n || n.id === "root") return print("rm: no such file", "e");
        fsDelete(n.id);
        print(n.name + " moved to the Graveyard.", "a");
      },

      echo(a) {
        print(a.join(" "));
      },

      clear() {
        $$(".l", out).forEach(x => x.remove());
      },

      date() {
        print(new Date().toString());
      },

      whoami() {
        print("visitor@afterhours  (guest, after midnight)");
      },

      history() {
        if (!S.hist.length) return print("(no history)", "d");
        S.hist.forEach((c, i) => print(String(i + 1).padStart(3) + "  " + c));
      },

      async open(a) {
        const t = a.join(" ").toLowerCase();
        if (/^room[_\s-]?0?13$/.test(t)) return roomCmd(print);
        if (!t) return print("usage: open <notes|files|music|calendar|...|file>", "e");
        if (alias[t]) {
          openApp(alias[t]);
          return print("opening " + t + "...", "a");
        }
        const n = resolve(a.join(" "));
        if (n && n.type === "file") {
          openNode(n, win);
          return print("opening " + n.name + "...", "a");
        }
        if (n && n.type === "folder") {
          openApp("files", {});
          return print("opening " + n.name + "...", "a");
        }
        print('open: nothing called "' + t + '"', "e");
      },

      secret() {
        if (S.opened.crypt) {
          print("The door is already open. cd System\\.crypt", "a");
          return;
        }
        S.opened.crypt = 1;
        logEv("SECRET_USED");
        glitch();
        if (!S.fs.crypt) {
          S.fs.crypt = {
            id: "crypt",
            name: ".crypt",
            type: "folder",
            parent: "system",
            hidden: true,
            content: "",
            created: Date.now(),
            modified: Date.now(),
            deleted: null
          };
          S.fs.whisper = {
            id: "whisper",
            name: "whisper.txt",
            type: "file",
            parent: "crypt",
            content:
              "You found it.\n\nThe lamp in the church window was never lit by anyone.\nIt is lit by whoever reads this.\n\nA new wallpaper has been left in your Settings.\n\n- V.",
            created: Date.now(),
            modified: Date.now(),
            deleted: null
          };
        }
        save();
        emit("fs");
        setTimeout(() => {
          print("...", "d");
          print("A door opens in System. Something is waiting inside.", "a");
          print("try: cd System\\.crypt", "d");
        }, 300);
      },

      async decode(a) {
        if (!a[0]) return print("decode: no signal given. usage: decode <code>", "e");
        const code = a[0].toUpperCase().replace(/^V0213$/, "V-0213");
        if (code !== "V-0213") {
          print("decode: signature mismatch.", "e");
          sfx.err();
          return;
        }
        if (S.clues.decoded) {
          print("already decoded. check My Files.", "d");
          return;
        }
        for (const l of ["reading signal ........", "aligning carrier ......", "stripping noise .......", "SIGNATURE MATCH: V-0213"]) {
          print(l, "a");
          blip(200 + Math.random() * 300, 0.06);
          await new Promise(r => setTimeout(r, 520));
        }
        S.clues.decoded = 1;
        if (!S.fs.someone) mkSomeone();
        save();
        emit("clue");
        logEv("DECODE_OK");
        scare("SOMEONE WAS HERE");
        print("A new file has appeared in My Files: someone_was_here.txt", "a");
        setTimeout(() => vormirSay("You found it. I was wondering when you would."), 1300);
      },

      log() {
        const a = S.log.slice(-10);
        if (!a.length) return print("(log is empty)", "d");
        a.forEach(e => print(fmtD(e.t).slice(11) + "  " + e.e, "d"));
      },

      async ask(a) {
        const q = a.join(" ");
        if (!q) return print("usage: ask <question>", "e");
        print("VORMIR is thinking...", "d");
        const r = await vormirAsk([{ role: "user", content: q }], { terminal: true });
        $$(".l.d", out)
          .filter(x => x.textContent === "VORMIR is thinking...")
          .forEach(x => x.remove());
        print("VORMIR> " + (VM.mode === "offline" && !VM.lastSec ? "[offline, local reply] " : "") + r, "a");
      }
    };

    const lev = (a, b) => {
      const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
      for (let j = 1; j <= b.length; j++) d[0][j] = j;
      for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
          d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
      }
      return d[a.length][b.length];
    };

    const suggest = c => {
      const k = Object.keys(CMDS)
        .filter(x => !["secret", "decode"].includes(x))
        .map(x => [lev(c.toLowerCase(), x), x])
        .sort((p, q) => p[0] - q[0])[0];
      if (k && k[0] <= 2) print(`VORMIR: did you mean "${k[1]}"?`, "a");
      else print('VORMIR: try "help" to see what I understand.', "d");
    };

    const run = async s => {
      const t = s.trim();
      print(pr.textContent + " " + t, "d");
      if (TERMQ) {
        const q = TERMQ;
        TERMQ = null;
        return q(t);
      }
      if (!t) return;
      S.hist.push(t);
      if (S.hist.length > 60) S.hist.shift();
      save();
      hi = S.hist.length;
      const [c, ...a] = t.split(/\s+/);
      const f = CMDS[c.toLowerCase()];
      if (f) await f(a);
      else {
        print(`'${c}' is not recognized. Type help.`, "e");
        sfx.err();
        suggest(c);
      }
    };

    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        const v = inp.value;
        inp.value = "";
        run(v);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (hi > 0) {
          if (hi === S.hist.length) draft = inp.value;
          inp.value = S.hist[--hi] || "";
        }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        inp.value = hi < S.hist.length - 1 ? S.hist[++hi] : ((hi = S.hist.length), draft);
      } else if (e.key === "Tab") {
        e.preventDefault();
        const w = inp.value.split(" ").pop().toLowerCase();
        if (w) {
          const m = live(cwd).filter(x => vis(x) && !x.hidden && x.name.toLowerCase().startsWith(w));
          if (m.length === 1) inp.value = inp.value.slice(0, inp.value.length - w.length) + m[0].name;
        }
      }
    });

    out.addEventListener("click", () => {
      if (!getSelection().toString()) inp.focus();
    });

    print("AFTERHOURS OS Terminal v1.0", "a");
    print("Type 'help' for commands.", "d");
    storyTermHook({ out, line, print, run });
    setTimeout(() => inp.focus(), 30);

    return {
      focus() {
        inp.focus();
      }
    };
  }
};
