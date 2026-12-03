"use strict";

/* ---------- Music Player (original generative Web Audio tracks) ---------- */

const TR = [
  { t: "Side A - Distant Signal", a: "Afterhours Mix", bpm: 84, root: 57, sc: [0, 2, 3, 5, 7, 8, 10], ch: [0, 5, 3, 4], dur: 216, hue: 268 },
  { t: "Candle Static", a: "Afterhours Mix", bpm: 72, root: 50, sc: [0, 2, 3, 5, 7, 8, 10], ch: [0, 3, 5, 2], dur: 188, hue: 30 },
  { t: "The Third Bell", a: "Vormir", bpm: 60, root: 52, sc: [0, 1, 3, 5, 7, 8, 10], ch: [0, 1, 0, 6], dur: 241, hue: 240 },
  { t: "Tape Hiss Lullaby", a: "Afterhours Mix", bpm: 90, root: 48, sc: [0, 2, 3, 5, 7, 8, 10], ch: [0, 5, 2, 6], dur: 174, hue: 300 },
  { t: "yard_recording_013.wav", a: "GUEST_013 · 00:27", al: "AFTERHOURS MUSIC", src: "RECOVERED ARCHIVE", dur: 27, hue: 0, hid: true }
];

const roomAvail = () => storyUnlocked();
const trVis = () => TR.map((_, i) => i).filter(i => !TR[i].hid || roomAvail());
const MU = { i: 0, on: false, pos: 0, step: 0, nextT: 0, timer: 0, ticker: 0, mg: null, an: null };
const mtof = m => 440 * 2 ** ((m - 69) / 12);

function muInit() {
  const c = ac();
  if (!c || MU.mg) return !!c;
  MU.mg = c.createGain();
  MU.mg.gain.value = 0.9;
  MU.an = c.createAnalyser();
  MU.an.fftSize = 64;
  MU.mg.connect(MU.an);
  MU.an.connect(master);
  return true;
}

function mnote(f, t, d, type, vol, lp, att = 0.02) {
  const c = AC;
  const o = c.createOscillator();
  const g = c.createGain();
  const fl = c.createBiquadFilter();
  fl.type = "lowpass";
  fl.frequency.value = lp;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(fl);
  fl.connect(g);
  g.connect(MU.mg);
  o.start(t);
  o.stop(t + d + 0.05);
}

function sched() {
  const T = TR[MU.i];
  const spb = 60 / T.bpm / 2;
  const dn = d => T.root + T.sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);

  while (MU.nextT < AC.currentTime + 0.35) {
    const s = MU.step;
    const t = MU.nextT;
    const ch = T.ch[(s / 16 | 0) % 4];
    if (s % 16 === 0) {
      [0, 2, 4].forEach(k => mnote(mtof(dn(ch + k)), t, spb * 16, "triangle", 0.05, 900, 0.6));
    }
    if (s % 8 === 0) mnote(mtof(dn(ch) - 12), t, spb * 6, "sine", 0.12, 400);

    const pat = [0, 2, 4, 7, 4, 2, 5, 3][s % 8];
    const hit = (s * 7 + MU.i * 3) % 5 !== 0;
    if ((hit && s % 2 === 0) || (s % 4 === 3 && MU.i !== 2)) {
      mnote(mtof(dn(ch + pat) + 12), t, spb * 2.4, "triangle", 0.05, 2200);
    }

    if (s % 4 === 2 && MU.i !== 2) {
      const b = AC.createBuffer(1, 800, AC.sampleRate);
      const d = b.getChannelData(0);
      for (let k = 0; k < 800; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / 800);
      const n = AC.createBufferSource();
      const g = AC.createGain();
      g.gain.value = 0.035;
      n.buffer = b;
      n.connect(g);
      g.connect(MU.mg);
      n.start(t);
    }

    MU.nextT += spb;
    MU.step++;
  }
}

const TX = { nodes: [], t: [], int: false, cap: "" };

function txStop() {
  TX.tok = (TX.tok || 0) + 1; /* invalidates any queued speech phrases */
  document.body.classList.remove("txon");
  TX.nodes.forEach(n => {
    try {
      n.stop ? n.stop() : n.disconnect();
    } catch (e) {}
  });
  TX.nodes = [];
  TX.t.forEach(clearTimeout);
  TX.t = [];
  try {
    speechSynthesis.cancel();
  } catch (e) {}
}

function muPlay() {
  if (!muInit()) return;
  if (TR[MU.i].hid) return txPlay();
  MU.on = true;
  MU.nextT = AC.currentTime + 0.05;
  MU.step = 0;
  clearInterval(MU.timer);
  MU.timer = setInterval(sched, 80);
  sched();
  clearInterval(MU.ticker);
  MU.ticker = setInterval(() => {
    MU.pos += 0.25;
    if (MU.pos >= TR[MU.i].dur) muGo(1);
    emit("mu");
  }, 250);
  emit("mu");
}

function muPause() {
  txStop();
  MU.on = false;
  clearInterval(MU.timer);
  clearInterval(MU.ticker);
  emit("mu");
}

function muGo(d, abs) {
  const was = MU.on;
  muPause();
  TX.int = false;
  TX.cap = "";
  const vl = trVis().filter(i => !TR[i].hid);
  MU.i = abs != null ? abs : vl[(Math.max(0, vl.indexOf(MU.i)) + d + vl.length) % vl.length];
  MU.pos = 0;
  if (was || abs != null) muPlay();
  else emit("mu");
}

const tm = s => `${pad(s / 60 | 0)}:${pad(s % 60 | 0)}`;

function coverArt(cv, i) {
  const x = cv.getContext("2d");
  const T = TR[i];
  const W = (cv.width = 192);
  const H = (cv.height = 192);

  if (T.hid) {
    /* VHS/archive treatment for the recovered recording */
    x.fillStyle = "#0a0806";
    x.fillRect(0, 0, W, H);

    /* Scanlines */
    x.fillStyle = "rgba(0,0,0,.55)";
    for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1);

    /* Static noise bands */
    const im = x.createImageData(W, H);
    for (let k = 0; k < im.data.length; k += 4) {
      const v = Math.random() * 60;
      im.data[k] = v * 0.6;
      im.data[k + 1] = v * 0.5;
      im.data[k + 2] = v * 0.3;
      im.data[k + 3] = 180;
    }
    x.putImageData(im, 0, 0);

    /* Horizontal glitch bands */
    x.fillStyle = "rgba(255,240,200,.07)";
    [32, 68, 110, 148].forEach(y => x.fillRect(0, y, W, 6 + Math.random() * 4));

    /* VHS label box */
    x.fillStyle = "#1a1208";
    x.strokeStyle = "#8c7648";
    x.lineWidth = 1;
    x.strokeRect(16, 60, W - 32, 72);
    x.fillRect(16, 60, W - 32, 72);

    /* Label text */
    x.fillStyle = "#c4a84a";
    x.font = "bold 11px 'Courier New', monospace";
    x.textAlign = "center";
    x.fillText("▶ GUEST_013", W / 2, 82);
    x.fillStyle = "#9b8c6a";
    x.font = "10px 'Courier New', monospace";
    x.fillText("yard_recording_013.wav", W / 2, 98);
    x.fillStyle = "#c4412c";
    x.font = "bold 10px 'Courier New', monospace";
    x.fillText("⚠  RECOVERED ARCHIVE", W / 2, 114);
    x.fillStyle = "#6b5a38";
    x.font = "9px 'Courier New', monospace";
    x.fillText("02:13 AM  ·  00:27", W / 2, 128);

    /* Blinking REC dot effect – static paint, app redraws via interval */
    if ((Date.now() / 800 | 0) % 2 === 0) {
      x.beginPath();
      x.arc(28, 30, 5, 0, Math.PI * 2);
      x.fillStyle = "#c4412c";
      x.fill();
      x.fillStyle = "#e06040";
      x.font = "bold 10px 'Courier New', monospace";
      x.textAlign = "left";
      x.fillText("REC", 38, 34);
    }
    return;
  }

  const pal = [
    ["#c8a15a", "#4a120a"],
    ["#9aa231", "#141a05"],
    ["#c9573a", "#240b06"],
    ["#b8b49a", "#17150f"]
  ][i % 4];

  const g = x.createRadialGradient(W * 0.5, H * 0.4, 6, W * 0.5, H * 0.5, H * 0.8);
  g.addColorStop(0, pal[0]);
  g.addColorStop(1, pal[1]);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  x.fillStyle = "#0a0908";
  x.beginPath();
  x.moveTo(0, H * 0.78);
  for (let k = 0; k <= W; k += 8) {
    x.lineTo(k, H * 0.74 - Math.sin(k * 0.09 + i) * 6 - (k % 24 < 8 ? 10 : 0));
  }
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.fill();

  x.beginPath();
  x.moveTo(W * 0.5, H * 0.36);
  x.bezierCurveTo(W * 0.44, H * 0.36, W * 0.43, H * 0.44, W * 0.45, H * 0.5);
  x.bezierCurveTo(W * 0.4, H * 0.6, W * 0.34, H * 0.72, W * 0.28, H * 0.82);
  x.lineTo(W * 0.72, H * 0.82);
  x.bezierCurveTo(W * 0.66, H * 0.72, W * 0.6, H * 0.6, W * 0.55, H * 0.5);
  x.bezierCurveTo(W * 0.57, H * 0.44, W * 0.56, H * 0.36, W * 0.5, H * 0.36);
  x.fill();

  x.strokeStyle = "#8f8c36";
  x.lineWidth = 5;
  x.strokeRect(2.5, 2.5, W - 5, H - 5);
}

APPS.music = {
  title: "Music Player",
  short: "Music",
  icon: "music",
  w: 580,
  h: 600,
  single: true,
  build(win) {
    const cv = h("canvas", { class: "cover", width: 192, height: 192, "aria-label": "Cover art" });
    const tt = h("div", { class: "mus-t" });
    const ta = h("div", { class: "mus-a" });
    const metaEl = h("div", { class: "meta" });
    const capEl = h("div", { class: "cap" });
    const sigEl = h("div", { class: "sigint" });
    const lastp = h("div", { class: "lastp" });

    const bars = Array.from({ length: 20 }, () => h("i"));
    const vs = h("div", { class: "vis" }, bars);
    const seek = h("input", {
      type: "range",
      min: 0,
      max: 1000,
      value: 0,
      "aria-label": "Progress",
      oninput: e => {
        MU.pos = (e.target.value / 1000) * TR[MU.i].dur;
      }
    });
    const t1 = h("span", {}, "00:00");
    const t2 = h("span", {}, "00:00");
    const pb = h("button", {
      class: "btn big",
      title: "Play / Pause",
      "aria-label": "Play or pause",
      onclick: () => (MU.on ? muPause() : muPlay())
    });
    const vol = h("input", {
      type: "range",
      min: 0,
      max: 100,
      value: Math.round(S.set.vol * 100),
      "aria-label": "Volume",
      style: "max-width:130px",
      oninput: e => setVol(e.target.value / 100)
    });
    const pl = h("div", { class: "pl scroll" });

    win.body.append(
      h(
        "div",
        { class: "mus" },
        cv,
        h(
          "div",
          { class: "mus-r" },
          tt,
          ta,
          metaEl,
          sigEl,
          capEl,
          vs,
          h("div", { class: "prog" }, t1, seek, t2),
          h(
            "div",
            { class: "ctl" },
            h("button", { class: "btn", title: "Previous", "aria-label": "Previous", onclick: () => muGo(-1), html: icon("prev") }),
            pb,
            h("button", { class: "btn", title: "Next", "aria-label": "Next", onclick: () => muGo(1), html: icon("next") }),
            h("span", { html: icon("vol"), style: "width:18px;display:block;margin-left:8px" }),
            vol
          )
        )
      ),
      pl,
      lastp
    );

    let vt = 0;

    function draw() {
      const T = TR[MU.i];
      if (roomAvail()) txPreload(); /* decode the voice file (if installed) before it is needed */
      if (roomAvail() && !S.room.seen) {
        S.room.seen = 1;
        logEv("UNKNOWN_TRACK_LISTED");
      }
      tt.textContent = T.t;
      ta.textContent = T.a || "\u00a0";
      metaEl.textContent = T.hid ? "NEW TRACK  //  SOURCE: " + T.src : "";
      coverArt(cv, MU.i);
      capEl.textContent = T.hid && MU.on ? (TX.cap ? "▍ " + TX.cap : "▍ ...static...") : "";
      storySig(sigEl, T);
      lastp.textContent = "";
      pb.innerHTML = icon(MU.on ? "pause" : "play");
      t1.textContent = tm(MU.pos);
      t2.textContent = tm(T.dur);
      if (document.activeElement !== seek) seek.value = (MU.pos / T.dur) * 1000;

      pl.innerHTML = "";
      trVis()
        .sort((a, b) => (TR[b].hid ? 1 : 0) - (TR[a].hid ? 1 : 0))
        .forEach(i => {
          const x = TR[i];
          pl.append(
            h(
              "button",
              { class: i === MU.i ? "on" : "", onclick: () => muGo(0, i) },
              h("span", {}, (i === MU.i && MU.on ? "▶ " : "  ") + x.t),
              h("span", { class: "muted" }, tm(x.dur))
            )
          );
        });
    }

    const f = () => draw();
    on("mu", f);
    draw();

    vt = setInterval(() => {
      const d = new Uint8Array(32);
      if (MU.on && MU.an) MU.an.getByteFrequencyData(d);
      bars.forEach((b, i) => (b.style.height = (MU.on ? Math.max(2, (d[i + 1] / 255) * 34) : 2) + "px"));
    }, 120);

    const dv = setInterval(draw, 4000);

    return {
      close() {
        clearInterval(vt);
        clearInterval(dv);
        bus.removeEventListener("mu", f);
        muPause();
      }
    };
  }
};
