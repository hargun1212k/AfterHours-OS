"use strict";

/* ---------- Web Audio SFX, notifications, glitch & ambient sound ---------- */

let AC = null;
let master = null;

function ac() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      master.connect(AC.destination);
      master.gain.value = S.set.vol;
    } catch (e) {}
  }
  if (AC && AC.state === "suspended") AC.resume();
  return AC;
}

function setVol(v) {
  S.set.vol = v;
  if (master) master.gain.value = v;
  save();
  emit("vol");
}

function blip(f = 520, d = 0.05, type = "square", vol = 0.05) {
  if (!S.set.sfx) return;
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + d);
  o.connect(g);
  g.connect(master);
  o.start();
  o.stop(c.currentTime + d);
}

const sfx = {
  click: () => blip(620, 0.04),
  open: () => {
    blip(300, 0.06);
    setTimeout(() => blip(450, 0.08), 50);
  },
  close: () => blip(240, 0.08),
  err: () => blip(120, 0.18, "sawtooth"),
  boot: () => {
    blip(55, 0.9, "sine", 0.12);
    [110, 165, 220, 330, 440, 660].forEach((f, i) =>
      setTimeout(() => blip(f, 0.22, i % 2 ? "triangle" : "square", 0.05), i * 140)
    );
  }
};

function toast(m) {
  const t = h("div", { class: "toast" }, m);
  $("#toast").append(t);
  setTimeout(() => t.remove(), 3800);
}

function glitch() {
  document.body.classList.add("glitch");
  sfx.err();
  setTimeout(() => document.body.classList.remove("glitch"), 520);
}

/* Ambient mode: synthesized wind, drone and distant bell */
const AM = { on: false, nodes: [], t: 0 };

function ambient(on) {
  S.set.ambient = on;
  save();
  if (!on) {
    AM.on = false;
    clearTimeout(AM.t);
    AM.nodes.forEach(n => {
      try {
        n.stop ? n.stop() : n.disconnect();
      } catch (e) {}
    });
    AM.nodes = [];
    return;
  }

  const c = ac();
  if (!c || AM.on) return;
  AM.on = true;

  const g = c.createGain();
  g.gain.value = 0.55;
  g.connect(master);

  const buf = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
  const d = buf.getChannelData(0);
  let l = 0;
  for (let i = 0; i < d.length; i++) {
    l = l * 0.98 + (Math.random() * 2 - 1) * 0.02;
    d[i] = l * 8;
  }

  const n = c.createBufferSource();
  n.buffer = buf;
  n.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 420;
  const ng = c.createGain();
  ng.gain.value = 0.22;
  n.connect(lp);
  lp.connect(ng);
  ng.connect(g);
  n.start();

  const lfo = c.createOscillator();
  const lg = c.createGain();
  lfo.frequency.value = 0.07;
  lg.gain.value = 0.12;
  lfo.connect(lg);
  lg.connect(ng.gain);
  lfo.start();

  const mk = (f, v) => {
    const o = c.createOscillator();
    const og = c.createGain();
    o.frequency.value = f;
    og.gain.value = v;
    o.connect(og);
    og.connect(g);
    o.start();
    return o;
  };

  AM.nodes = [n, lfo, mk(55, 0.08), mk(82.6, 0.03), g];

  const bell = () => {
    if (!AM.on) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const bg = c.createGain();
    o.frequency.value = [196, 233, 174][(Math.random() * 3) | 0];
    bg.gain.setValueAtTime(0.0001, t);
    bg.gain.linearRampToValueAtTime(0.06, t + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 5);
    o.connect(bg);
    bg.connect(g);
    o.start(t);
    o.stop(t + 5.2);
    AM.t = setTimeout(bell, 22000 + Math.random() * 20000);
  };
  AM.t = setTimeout(bell, 6000);
}
