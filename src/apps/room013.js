"use strict";

/* ---------- Storyline: The Woman in the Yard & ROOM_013 ---------- */

const ST = () => {
  if (!S.story) {
    S.story = { intro: 0, c: {}, heard: 0, notified: 0, seen: {}, opened: 0, ended: 0, gone: 0 };
  }
  return S.story;
};

const STC = ["left", "mid", "right", "win"];
const storyClues = () => STC.filter(k => ST().c[k]).length;
const storyUnlocked = () => storyClues() === 4;

const CLUETXT = {
  left: "SHE WAS NOT IN THE ORIGINAL PHOTOGRAPH.",
  mid: "THE FIGURE APPEARED AT 02:13 AM.",
  right: "THE LAST PERSON TO SEE HER WAS GUEST_013.",
  win: "THE RECORDING WAS NEVER FINISHED."
};

function showIntro() {
  if (storyClues() === 4 || ST().ended || $(".intro")) return;

  const o = h(
    "div",
    { class: "intro", role: "dialog", "aria-modal": "true", "aria-label": "Archive notice" },
    h(
      "div",
      { class: "ib" },
      h("div", { class: "i1" }, "AFTERHOURS OS // ARCHIVE NOTICE"),
      h("div", { class: "i2" }, "THE WOMAN IN THE YARD"),
      h("div", { class: "i3" }, "An old photograph. An unfamiliar face. A session that was never completed."),
      h("div", { class: "rule" }),
      h("p", { class: "em" }, "She wasn’t there before."),
      h(
        "p",
        {},
        "A woman has appeared in the wallpaper of this computer. The previous user, GUEST_013, noticed her too — and left behind fragments of an investigation before mysteriously going offline."
      ),
      h("p", {}, "Four clues remain on this desktop. An unfinished recording may reveal where the investigation leads."),
      h("p", { class: "q" }, "Who is the woman in the photograph?", h("br"), "And what happened during the last session?"),
      h(
        "button",
        {
          class: "btn pri big",
          onclick: () => {
            o.classList.add("out");
            setTimeout(() => o.remove(), 300);
            ST().intro = 1;
            save();
            logEv("INVESTIGATION_BEGUN");
            sfx.click();
          }
        },
        "BEGIN INVESTIGATION"
      )
    )
  );

  $("#desk").append(o);
  setTimeout(() => {
    const b = $(".btn", o);
    if (b) b.focus();
  }, 60);
}

function buildHot() {
  const L = $("#hot");
  L.innerHTML = "";
  HOTS.forEach(o =>
    L.append(
      h("button", {
        class: "hs" + (ST().c[o.id] ? " found" : ""),
        "data-id": o.id,
        "aria-label": o.label + " in the wallpaper",
        onclick: () => hotClick(o.id)
      })
    )
  );
  layoutHot();
}

function hotClick(id) {
  sfx.click();
  if (!STC.includes(id)) return;
  const s = ST();
  const first = !s.c[id];

  if (first) {
    s.c[id] = 1;
    logEv("CLUE_" + id.toUpperCase());
    save();
    const b = $(".hs[data-id=" + id + "]");
    if (b) b.classList.add("found");
    emit("clue");
  }

  $$(".cluepop").forEach(e => e.remove());
  const p = h(
    "div",
    { class: "cluepop", role: "dialog" },
    h("div", { class: "cp-h" }, "ARCHIVE RECORD " + (STC.indexOf(id) + 1) + " // " + storyClues() + " OF 4 RECOVERED"),
    h("div", { class: "cp-m" }, CLUETXT[id]),
    h("button", { class: "btn sm", onclick: () => p.remove() }, "CLOSE")
  );
  $("#desk").append(p);
  setTimeout(() => p.remove(), 8000);
  blip(180, 0.12, "sine", 0.05);

  if (first && storyUnlocked() && !s.notified) {
    setTimeout(archiveToast, 1600);
  }
}

function archiveToast() {
  const s = ST();
  if (s.notified) return;
  s.notified = 1;
  save();
  logEv("FOUR_RECORDS_RECOVERED");

  const t = h(
    "div",
    { class: "toast arch", role: "alert" },
    h("div", { class: "ah" }, h("b", {}, "SYSTEM ARCHIVE"), h("span", {}, "02:13 AM")),
    h("div", { class: "at" }, "FOUR RECORDS RECOVERED"),
    h("div", { class: "ab" }, "An unfinished audio recording associated with GUEST_013 has been found."),
    h(
      "button",
      {
        class: "btn sm pri",
        onclick: () => {
          t.remove();
          MU.i = TR.findIndex(x => x.hid);
          openApp("music");
          emit("mu");
        }
      },
      "OPEN MUSIC PLAYER"
    )
  );

  $("#toast").append(t);
  setTimeout(() => t.remove(), 90000);
  blip(1100, 0.05, "square", 0.04);
  setTimeout(() => blip(60, 0.5, "sawtooth", 0.05), 200);
  $("#bellbtn").classList.add("bell-a");
  emit("mu");
}

/* Yard recording (27 s: wind + static + footsteps + 3 lines, cut mid-sentence) */
const YL = [
  [4.0, "I checked the photograph. She wasn't there when I took it."],
  [12.0, "But every time I look outside, she's closer."],
  [20.3, "If you're listening to this, don't open the"]
];

function txPlay() {
  TX.int = false;
  TX.cap = "";
  txStop();
  MU.on = true;
  MU.pos = 0;

  const c = AC;
  const t0 = c.currentTime;
  logEv("YARD_RECORDING_PLAYED");
  save();
  document.body.classList.add("txon");

  const nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

  const wn = c.createBufferSource();
  wn.buffer = nb;
  wn.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 520;
  const wg = c.createGain();
  wg.gain.value = 0.12;
  const lf = c.createOscillator();
  const lg = c.createGain();
  lf.frequency.value = 0.2;
  lg.gain.value = 0.05;
  lf.connect(lg);
  lg.connect(wg.gain);
  wn.connect(lp);
  lp.connect(wg);
  wg.connect(MU.mg);
  wn.start(t0);
  lf.start(t0);

  const sn = c.createBufferSource();
  sn.buffer = nb;
  sn.loop = true;
  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 2600;
  const sg = c.createGain();
  sg.gain.value = 0.014;
  sg.gain.setValueAtTime(0.014, t0 + 19);
  sg.gain.linearRampToValueAtTime(0.05, t0 + 24);
  sn.connect(hp);
  hp.connect(sg);
  sg.connect(MU.mg);
  sn.start(t0);

  TX.nodes.push(wn, lf, sn, wg, lg, sg);

  const thump = (tt, v) => {
    const s = c.createBufferSource();
    s.buffer = nb;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 190;
    const g = c.createGain();
    g.gain.setValueAtTime(v, t0 + tt);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tt + 0.17);
    s.connect(f);
    f.connect(g);
    g.connect(MU.mg);
    s.start(t0 + tt, Math.random() * 2, 0.2);
    TX.nodes.push(s);
  };

  [
    [0.9, 0.05],
    [1.8, 0.05],
    [2.7, 0.06],
    [9.7, 0.06],
    [10.6, 0.07],
    [16.8, 0.08],
    [17.7, 0.09],
    [18.6, 0.1],
    [22.8, 0.14],
    [23.6, 0.17]
  ].forEach(([a, b]) => thump(a, b));

  YL.forEach(([ts, tx], k) => {
    TX.t.push(
      setTimeout(() => {
        try {
          const u = new SpeechSynthesisUtterance(tx);
          u.rate = 0.78;
          u.pitch = 0.6;
          u.volume = Math.min(1, S.set.vol * 0.9 + 0.1);
          speechSynthesis.speak(u);
        } catch (e) {}
        TX.cap = 'GUEST_013: "' + tx + (k === 2 ? '—"' : '"');
        emit("mu");
      }, ts * 1000)
    );
    TX.t.push(
      setTimeout(() => {
        if (k < 2) {
          TX.cap = "";
          emit("mu");
        }
      }, (ts + (k === 0 ? 5.6 : 4.6)) * 1000)
    );
  });

  TX.t.push(setTimeout(txCut, 24400));
  clearInterval(MU.ticker);
  MU.ticker = setInterval(() => {
    MU.pos = Math.min(27, MU.pos + 0.25);
    emit("mu");
  }, 250);
  emit("mu");
}

function txCut() {
  txStop();
  clearInterval(MU.ticker);
  MU.on = false;
  MU.pos = 27;
  TX.int = true;
  TX.cap = "";
  blip(40, 0.06, "square", 0.22);
  blip(2400, 0.05, "sawtooth", 0.05);
  const s = ST();
  if (!s.heard) {
    s.heard = 1;
    logEv("RECORDING_INTERRUPTED");
    save();
  }
  emit("mu");
}

function storySig(el, T) {
  const on = T.hid && ST().heard && !MU.on;
  const k = on ? "1" : "0";
  if (el.dataset.k === k) return;
  el.dataset.k = k;
  el.innerHTML = "";
  if (on) {
    el.append(
      h("div", { class: "sigint" }, "RECORDING INTERRUPTED AT 02:13 AM."),
      h("button", { class: "srcl", title: "Open Terminal", onclick: () => openApp("terminal") }, "RECORDING SOURCE: ROOM_013")
    );
  }
}

function storyTermHook(T) {
  const s = ST();
  if (!s.heard || s.ended) return;
  const b = h(
    "button",
    {
      class: "btn sm pri",
      onclick: () => {
        b.disabled = true;
        T.run("open room_013");
      }
    },
    "RUN COMMAND"
  );
  const p = h(
    "div",
    { class: "tsug" },
    h("div", { class: "th" }, "TERMINAL // RECOVERED AUDIO SOURCE"),
    h("div", {}, "A restricted location was found in the recording metadata."),
    h("div", { class: "tl" }, "SUGGESTED COMMAND"),
    h("code", {}, "open room_013"),
    b
  );
  T.out.insertBefore(p, T.line);
}

async function roomCmd(print) {
  const w = ms => new Promise(r => setTimeout(r, ms));
  print("SEARCHING FOR ROOM_013...", "a");
  await w(1200);
  if (!ST().heard) {
    print("LOCATION NOT FOUND.", "e");
    sfx.err();
    return;
  }
  print("");
  print("LOCATION FOUND.", "a");
  await w(700);
  print("");
  print("PREVIOUS SESSION DETECTED.", "a");
  await w(700);
  print("");
  print("ACCESS: RESTRICTED", "e");
  blip(70, 0.3, "sawtooth", 0.05);
  await w(800);
  print("");
  print("RESTORE PREVIOUS SESSION?", "a");

  const row = h("div", { class: "trow" });
  const off = () => row.querySelectorAll("button").forEach(b => (b.disabled = true));
  row.append(
    h(
      "button",
      {
        class: "btn sm pri",
        onclick: async () => {
          off();
          print("RESTORING SESSION 013...", "a");
          await w(900);
          glitch();
          await w(300);
          ST().opened = 1;
          logEv("ROOM_013_OPENED");
          save();
          openApp("room013");
        }
      },
      "RESTORE SESSION"
    ),
    h(
      "button",
      {
        class: "btn sm",
        onclick: () => {
          off();
          print("REQUEST CANCELLED. SESSION REMAINS SEALED.", "d");
        }
      },
      "CANCEL"
    )
  );
  print(row);
}

const R13ICO = {
  photo:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#cdbd92" stroke-width="1.4"><rect x="3" y="4" width="18" height="16" rx="1.500"/><path d="M3 16l5-5 4 4 3-3 6 6" /><circle cx="16" cy="9" r="1.500"/></svg>',
  user:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#cdbd92" stroke-width="1.4"><circle cx="12" cy="8.500" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7z"/></svg>',
  doc:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#cdbd92" stroke-width="1.4"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>'
};

function lastFrame(cv) {
  const W = (cv.width = 640);
  const H = (cv.height = 340);
  const x = cv.getContext("2d");
  const a = new Image();
  const b = new Image();
  let n = 0;

  const go = () => {
    if (++n < 2) return;
    x.filter = "sepia(.5) brightness(.55) contrast(1.1)";
    x.drawImage(a, 300, 60, 1050, 558, 0, 0, W, H);
    x.filter = "none";

    const g = x.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.65);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,.8)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    x.fillStyle = "#1b1812";
    x.strokeStyle = "#4a3d24";
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(176, 92, 288, 214, 10);
    x.fill();
    x.stroke();

    x.fillStyle = "#14110c";
    x.fillRect(268, 306, 104, 12);
    x.fillRect(236, 316, 168, 8);

    x.save();
    x.beginPath();
    x.roundRect(194, 108, 252, 160, 8);
    x.clip();
    x.fillStyle = "#050605";
    x.fillRect(194, 108, 252, 160);
    x.translate(446, 108);
    x.scale(-1, 1);
    x.globalAlpha = 0.7;
    x.filter = "sepia(.4) hue-rotate(60deg) brightness(.85) contrast(1.15)";
    x.drawImage(b, 690, 30, 430, 300, 0, 0, 252, 160);
    x.filter = "none";
    x.globalAlpha = 1;
    x.restore();

    x.save();
    x.beginPath();
    x.roundRect(194, 108, 252, 160, 8);
    x.clip();
    const gl = x.createLinearGradient(194, 108, 446, 268);
    gl.addColorStop(0, "rgba(220,230,210,.16)");
    gl.addColorStop(0.45, "rgba(220,230,210,.02)");
    gl.addColorStop(1, "rgba(0,0,0,.35)");
    x.fillStyle = gl;
    x.fillRect(194, 108, 252, 160);
    x.fillStyle = "rgba(0,0,0,.28)";
    for (let y = 108; y < 268; y += 3) x.fillRect(194, y, 252, 1);
    x.restore();

    x.fillStyle = "rgba(180,40,20,.9)";
    x.beginPath();
    x.arc(440, 288, 2.5, 0, 7);
    x.fill();
  };

  a.onload = go;
  b.onload = go;
  a.src = ASSETS.wall2;
  b.src = WALL;
}

APPS.room013 = {
  title: "ROOM_013 // PREVIOUS SESSION",
  short: "ROOM_013",
  icon: "folder",
  w: 780,
  h: 520,
  single: true,
  build(win) {
    const s = ST();
    let wnd = null;
    const bg = h("img", { class: "r13bg", src: ASSETS.wall2, alt: "" });
    const gr = h("div", { class: "gr" });
    try {
      gr.style.backgroundImage = "url(" + noiseTile().toDataURL() + ")";
    } catch (e) {}

    const root = h(
      "div",
      { class: "r13" },
      bg,
      h("div", { class: "r13gw", style: "right:30px;top:20px" }, "NOTES — UNTITLED (INACTIVE)"),
      h("div", { class: "r13gw", style: "right:60px;top:58px" }, "TERMINAL — SESSION 013 (INACTIVE)")
    );
    const ic = h("div", { class: "r13ic" });
    root.append(ic);

    const closeW = () => {
      if (wnd) {
        wnd.remove();
        wnd = null;
      }
    };

    const openW = (title, content) => {
      closeW();
      wnd = h(
        "div",
        { class: "r13w" },
        h("div", { class: "wt" }, h("span", {}, title), h("button", { class: "wb2", onclick: closeW, "aria-label": "Close" }, "×")),
        h("div", { class: "wc" }, content)
      );
      root.append(wnd);
      blip(120, 0.08, "sawtooth", 0.03);
    };

    const seenAll = () => s.seen.photo && s.seen.profile && s.seen.incident;
    const mark = k => {
      s.seen[k] = 1;
      save();
      draw();
    };

    const items = [
      [
        "photo",
        "ORIGINAL_PHOTO.png",
        "photo",
        () => {
          mark("photo");
          const im = h("img", {
            src: ASSETS.wall2,
            alt: "The same yard. No one is standing in it.",
            style: "max-height:250px;object-fit:cover"
          });
          openW("ORIGINAL_PHOTO.png", [
            im,
            h("p", { style: "margin-top:8px" }, h("b", {}, "SUBJECTS DETECTED: "), "0"),
            h("p", {}, "The yard is empty."),
            h("p", { style: "color:#c4412c" }, "CURRENT WALLPAPER: 1 SUBJECT ADDED")
          ]);
        }
      ],
      [
        "profile",
        "GUEST_013",
        "user",
        () => {
          mark("profile");
          openW("USER PROFILE", [
            h("p", {}, h("b", {}, "USER PROFILE")),
            h("p", {}, h("b", {}, "USERNAME: "), "GUEST_013"),
            h("p", {}, h("b", {}, "PROFILE STATUS: "), "INACTIVE"),
            h("p", {}, h("b", {}, "LAST ACTIVE: "), "02:13 AM")
          ]);
        }
      ],
      [
        "incident",
        "INCIDENT_013",
        "doc",
        () => {
          mark("incident");
          openW("INCIDENT_013 — SESSION RECORD", [
            h("p", {}, h("b", {}, "INCIDENT: "), "013"),
            h("p", {}, h("b", {}, "SUBJECT: "), "UNKNOWN FIGURE"),
            h("p", {}, h("b", {}, "LOCATION: "), "YARD"),
            h("p", {}, h("b", {}, "FIRST DETECTED: "), "02:13 AM"),
            h("p", {}, h("b", {}, "FINAL RECORD: "), "UNAVAILABLE")
          ]);
        }
      ],
      [
        "last",
        "LAST_FRAME.png",
        "photo",
        () => {
          if (!seenAll()) {
            sfx.err();
            openW("LAST_FRAME.png", [h("p", {}, "FILE CORRUPTED."), h("p", { style: "color:#8f7d58" }, "Open the other records first.")]);
            return;
          }
          openLast();
        }
      ]
    ];

    function draw() {
      ic.innerHTML = "";
      items.forEach(([id, name, ico, fn], i) =>
        ic.append(
          h(
            "button",
            {
              class: "r13i" + (id === "last" && !seenAll() ? " lock" : "") + (i % 2 ? " flk" : ""),
              onclick: () => {
                sfx.click();
                fn();
              },
              "aria-label": name
            },
            h("span", { html: R13ICO[ico], style: "display:contents" }),
            h("span", {}, name)
          )
        )
      );
    }

    function openLast() {
      const cv = h("canvas", { width: 640, height: 340, "aria-label": "The yard. In the reflection of a computer monitor, a woman stands." });
      lastFrame(cv);
      openW("LAST_FRAME.png", [cv]);
      setTimeout(() => fin(), 3600);
    }

    let finB = false;
    async function fin() {
      if (finB) return;
      finB = true;
      const f = h("div", { class: "r13fin" });
      root.append(f);
      blip(45, 1.4, "sine", 0.1);

      const L = [
        ["ROOM_013 // FINAL RECORD"],
        ["LAST FRAME RECOVERED"],
        [""],
        ["ORIGINAL IMAGE: VERIFIED"],
        ["FINAL IMAGE: MODIFIED"],
        ["USER: GUEST_013"],
        ["SESSION: TERMINATED"],
        [""],
        ['"The recording wasn\'t looking outside."', 1],
        ['"It was looking back."', 1]
      ];

      for (const [tx, q] of L) {
        const ln = h("div", { class: q ? "q" : "" });
        f.append(ln);
        for (const ch of tx || " ") {
          ln.textContent += ch;
          if (ch !== " ") blip(900 + Math.random() * 400, 0.01, "square", 0.01);
          await new Promise(z => setTimeout(z, 26));
        }
        await new Promise(z => setTimeout(z, q ? 1300 : 420));
      }

      await new Promise(z => setTimeout(z, 900));
      root.classList.add("dis");
      glitch();
      blip(35, 1.1, "sawtooth", 0.1);
      await new Promise(z => setTimeout(z, 600));
      root.classList.remove("dis");
      glitch();
      await new Promise(z => setTimeout(z, 500));
      storyEnd(win);
    }

    root.append(
      h("div", { class: "r13tb" }, h("span", {}, "ROOM_013 · SESSION INACTIVE"), h("span", {}, "02:13 AM")),
      gr,
      h("div", { class: "sc" }),
      h("div", { class: "roll" })
    );
    win.body.append(root);
    draw();
    blip(50, 1.2, "sawtooth", 0.06);

    const gl = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : setInterval(() => {
          if (Math.random() < 0.4) {
            root.classList.add("gl");
            blip(60 + Math.random() * 80, 0.1, "sawtooth", 0.03);
            setTimeout(() => root.classList.remove("gl"), 300);
          }
        }, 5000);

    return {
      close() {
        clearInterval(gl);
      }
    };
  }
};

function storyEnd(win) {
  const s = ST();
  s.ended = 1;
  s.gone = 1;
  save();
  logEv("ROOM_013_FINAL_RECORD");
  if (win) closeWin(win);
  WIMG = null;
  wallImg();
  glitch();
  setTimeout(() => {
    try {
      repaintWall();
    } catch (e) {}
  }, 400);
  setTimeout(() => {
    try {
      repaintWall();
    } catch (e) {}
  }, 1200);
  setTimeout(() => {
    const t = h("div", { class: "toast arch", role: "alert" }, h("div", { class: "at" }, "NEW RECORDING DETECTED."));
    $("#toast").append(t);
    setTimeout(() => t.remove(), 20000);
    blip(1100, 0.05, "square", 0.04);
    setTimeout(() => blip(60, 0.6, "sawtooth", 0.06), 200);
    $("#bellbtn").classList.add("bell-a");
  }, 2200);
}

function restartStory() {
  S.story = { intro: 0, c: {}, heard: 0, notified: 0, seen: {}, opened: 0, ended: 0, gone: 0, rv: 15 };
  save();
  logEv("INVESTIGATION_RESTARTED");
  WIMG = null;
  wallImg();
  buildHot();
  setTimeout(() => {
    try {
      repaintWall();
    } catch (e) {}
  }, 300);
  setTimeout(() => {
    try {
      repaintWall();
    } catch (e) {}
  }, 1000);
  MU.i = 0;
  emit("mu");
  setTimeout(showIntro, 600);
}
