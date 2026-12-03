"use strict";

/* ---------- Storyline: The Woman in the Yard & ROOM_013 ---------- */

/* Safari <15.4 / Firefox <112 polyfill for CanvasRenderingContext2D.roundRect */
if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, hh, r) {
    r = Math.min(r || 0, w / 2, hh / 2);
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + hh, r);
    this.arcTo(x + w, y + hh, x, y + hh, r);
    this.arcTo(x, y + hh, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}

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
    /* The church window hotspot also sets the matching atmosphere clue */
    if (id === "win") clue("win", "WIN_HOTSPOT_CLICKED");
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
  unlockWall(1, 2600);
  txPreload();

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

/* ---------- Recovered voice ----------
   Browser speech synthesis cannot be routed through Web Audio, so it can never be made to sound like an
   old recording. If a real voice file is installed (ASSETS.rec, see core/assets.js) it is decoded here and
   played through a lo-fi chain instead. Without one, speech synthesis is the fallback. */
let VOICE_BUF = null; // AudioBuffer once the recording has loaded
let VOICE_TRIED = false;

function txPreload() {
  if (VOICE_TRIED || !ASSETS.rec || !AC) return;
  VOICE_TRIED = true;
  fetch(ASSETS.rec)
    .then(r => {
      if (!r.ok) throw new Error("recording not found");
      return r.arrayBuffer();
    })
    .then(ab => new Promise((res, rej) => AC.decodeAudioData(ab, res, rej)))
    .then(b => {
      VOICE_BUF = b;
    })
    .catch(() => {
      VOICE_BUF = null; // opened from file://, offline, or missing: speech synthesis takes over
    });
}

const SOFTCLIP = (() => {
  const n = 1024;
  const a = new Float32Array(n);
  for (let i = 0; i < n; i++) a[i] = Math.tanh(1.6 * ((i * 2) / (n - 1) - 1)) / Math.tanh(1.6);
  return a;
})();

/* An old voice memo: narrow cheap-microphone band, mild saturation, slow tape wow with a faint flutter,
   a few brief dropouts and a small-room reflection. Returns the nodes so txStop() can release them. */
function loFiVoice(c, buf, dest, t0) {
  const src = c.createBufferSource();
  src.buffer = buf;

  const wow = c.createOscillator();
  const wowG = c.createGain();
  wow.frequency.value = 0.55;
  wowG.gain.value = 0.0035;
  const fl = c.createOscillator();
  const flG = c.createGain();
  fl.frequency.value = 6.3;
  flG.gain.value = 0.0009;
  wow.connect(wowG);
  wowG.connect(src.playbackRate);
  fl.connect(flG);
  flG.connect(src.playbackRate);

  const hp = c.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 320;
  hp.Q.value = 0.7;
  const pk = c.createBiquadFilter();
  pk.type = "peaking";
  pk.frequency.value = 1500;
  pk.gain.value = 4;
  pk.Q.value = 0.9;
  const lo = c.createBiquadFilter();
  lo.type = "lowpass";
  lo.frequency.value = 2600;
  lo.Q.value = 0.7;
  const sh = c.createWaveShaper();
  sh.curve = SOFTCLIP;

  const vg = c.createGain();
  vg.gain.value = 0.75;
  [
    [5.3, 0.09],
    [8.6, 0.12],
    [13.4, 0.07],
    [17.1, 0.1],
    [21.7, 0.08]
  ].forEach(([tt, len]) => {
    vg.gain.setValueAtTime(0.75, t0 + tt - 0.012);
    vg.gain.linearRampToValueAtTime(0.3, t0 + tt);
    vg.gain.linearRampToValueAtTime(0.75, t0 + tt + len);
  });

  const send = c.createGain();
  send.gain.value = 0.18;
  const dl = c.createDelay(0.1);
  dl.delayTime.value = 0.028;
  const dlp = c.createBiquadFilter();
  dlp.type = "lowpass";
  dlp.frequency.value = 1700;
  const fb = c.createGain();
  fb.gain.value = 0.2;

  src.connect(hp);
  hp.connect(pk);
  pk.connect(sh); /* the input stage saturates, then the tape/cheap-mic roll-off follows */
  sh.connect(lo);
  lo.connect(vg);
  vg.connect(dest);
  vg.connect(send);
  send.connect(dl);
  dl.connect(dlp);
  dlp.connect(dest);
  dlp.connect(fb);
  fb.connect(dl);

  src.start(t0);
  wow.start(t0);
  fl.start(t0);
  return [src, wow, wowG, fl, flG, hp, pk, lo, sh, vg, send, dl, dlp, fb];
}

/* Faint recording-device texture: mains hum, room tone, sparse tape ticks and two handling bumps. */
function txTexture(c, dest, t0, nb) {
  const out = [];

  const hum = c.createOscillator();
  const hum2 = c.createOscillator();
  const hg = c.createGain();
  const hl = c.createBiquadFilter();
  hum.frequency.value = 50;
  hum2.frequency.value = 100;
  hg.gain.value = 0.005;
  hl.type = "lowpass";
  hl.frequency.value = 240;
  hum.connect(hg);
  hum2.connect(hg);
  hg.connect(hl);
  hl.connect(dest);
  hum.start(t0);
  hum2.start(t0);
  out.push(hum, hum2, hg, hl);

  const rn = c.createBufferSource();
  rn.buffer = nb;
  rn.loop = true;
  const rb = c.createBiquadFilter();
  rb.type = "bandpass";
  rb.frequency.value = 700;
  rb.Q.value = 0.4;
  const rg = c.createGain();
  rg.gain.value = 0.011;
  rn.connect(rb);
  rb.connect(rg);
  rg.connect(dest);
  rn.start(t0);
  out.push(rn, rb, rg);

  const burst = (tt, len, freq, q, vol) => {
    const s = c.createBufferSource();
    s.buffer = nb;
    const f = c.createBiquadFilter();
    f.type = freq < 400 ? "lowpass" : "bandpass";
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0 + tt);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tt + len);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t0 + tt, Math.random() * 2, len + 0.02);
    out.push(s, f, g);
  };
  for (let i = 0; i < 14; i++) burst(0.6 + Math.random() * 23, 0.01, 2800, 1.2, 0.05 + Math.random() * 0.07);
  burst(0.35, 0.16, 150, 0.7, 0.1);
  burst(11.6, 0.12, 150, 0.7, 0.05);
  return out;
}

/* Fallback voice: prefer a local English voice (works offline). Never assumes a particular voice exists. */
function ttsPick() {
  let v = [];
  try {
    v = speechSynthesis.getVoices() || [];
  } catch (e) {}
  const score = x =>
    (x.localService ? 4 : 0) +
    (/natural|neural|premium|enhanced/i.test(x.name) ? 3 : 0) +
    (/en[-_]GB/i.test(x.lang) ? 1 : 0) -
    (!x.localService && /google|online/i.test(x.name) ? 3 : 0);
  return v.filter(x => /^en([-_]|$)/i.test(x.lang)).sort((a, b) => score(b) - score(a))[0] || null;
}

/* Speaks a line phrase by phrase with uneven pace and pauses, so it is not one smooth read. */
function ttsLine(tx) {
  if (typeof speechSynthesis === "undefined" || typeof SpeechSynthesisUtterance === "undefined") return;
  const tok = TX.tok;
  const chunks = (tx.match(/[^,.]+[,.]?/g) || [tx]).map(s => s.trim()).filter(Boolean);
  const voice = ttsPick();
  const speak = i => {
    if (tok !== TX.tok || i >= chunks.length) return;
    try {
      const u = new SpeechSynthesisUtterance(chunks[i]);
      try {
        if (voice) {
          u.voice = voice;
          u.lang = voice.lang;
        }
      } catch (e) {} /* a rejected voice must never silence the line: fall back to the default voice */
      u.rate = 0.74 + Math.random() * 0.14;
      u.pitch = 0.88 + Math.random() * 0.14;
      u.volume = Math.min(1, S.set.vol * 0.75 + 0.08);
      u.onend = () => {
        if (tok === TX.tok) TX.t.push(setTimeout(() => speak(i + 1), 180 + Math.random() * 420));
      };
      u.onerror = () => {};
      speechSynthesis.speak(u);
    } catch (e) {}
  };
  speak(0);
}

function txPlay() {
  TX.int = false;
  TX.cap = "";
  txStop();
  txPreload();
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

  TX.nodes.push(...txTexture(c, MU.mg, t0, nb));

  /* A real voice file, when installed, carries the speech; otherwise each line is spoken by speech synthesis. */
  const rec = VOICE_BUF;
  if (rec) TX.nodes.push(...loFiVoice(c, rec, MU.mg, t0));

  YL.forEach(([ts, tx], k) => {
    TX.t.push(
      setTimeout(() => {
        if (!rec) ttsLine(tx);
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
  /* Only inject once per terminal instance */
  if (T.out.dataset.hookDone) return;
  T.out.dataset.hookDone = "1";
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
  icon: "room",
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
            h("p", {}, h("b", {}, "LAST DETECTED: "), "02:13 AM"),
            h("p", {}, h("b", {}, "FINAL RECORD: "), "CORRUPTED")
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
  unlockWall(2, 4200);
  if (win) closeWin(win);

  /* Smooth wallpaper swap: fade over the canvas while the new image loads */
  const cv = $("#wall");
  const overlay = h("div", {
    style: "position:absolute;inset:0;width:100%;height:calc(100% - 56px);background:#050403;z-index:1;pointer-events:none;transition:opacity 1.4s ease-in-out;opacity:0"
  });
  $("#desk").insertBefore(overlay, cv.nextSibling);
  /* Start fade-in of dark overlay */
  requestAnimationFrame(() => {
    requestAnimationFrame(() => { overlay.style.opacity = "1"; });
  });

  /* Swap image source after overlay is opaque */
  setTimeout(() => {
    WIMG = null;
    wallImg();                    /* triggers load → repaintWall when ready */
    glitch();
  }, 500);

  /* Fade overlay out after new image is likely loaded */
  setTimeout(() => {
    try { repaintWall(); } catch (e) {}
    overlay.style.opacity = "0";
    setTimeout(() => overlay.remove(), 1500);
  }, 1800);

  setTimeout(() => {
    try { repaintWall(); } catch (e) {}
  }, 2400);

  setTimeout(() => {
    const t = h(
      "div",
      { class: "toast arch", role: "alert" },
      h("div", { class: "at" }, "NEW RECORDING DETECTED."),
      h("div", { class: "ab" }, "SOURCE: THIS SESSION.")
    );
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
