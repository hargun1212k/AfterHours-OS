"use strict";

/* ---------- Haunting layer, selection capture, cursor trail & ambient events ---------- */

const CTX = { app: null };
let LASTSEL = null;

const CLUES = ["win", "bat", "stone", "lamp"];
const clueCount = () => CLUES.filter(k => S.clues[k]).length;

function capSel() {
  setTimeout(() => {
    const el = document.activeElement;
    let t = "";
    let w = null;
    if (el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type === "text")) && el.selectionEnd > el.selectionStart) {
      t = el.value.slice(el.selectionStart, el.selectionEnd);
      w = el.closest(".win");
    } else {
      const s = getSelection();
      if (s && s.toString().trim()) {
        t = s.toString();
        const n = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement);
        w = n && n.closest && n.closest(".win");
      }
    }
    if (t.trim() && w && w.dataset.app !== "vormir") {
      LASTSEL = { text: t.trim().slice(0, 1500), app: w.dataset.app };
      emit("sel");
    }
  }, 0);
}

addEventListener("pointerup", capSel);
addEventListener("keyup", capSel);

/* Wallpaper unlocks. toastMs < 0 unlocks silently. Emits "set" so an open Settings window updates. */
function unlockWall(i, toastMs = 900) {
  if (S.set.u[i]) return;
  S.set.u[i] = 1;
  save();
  emit("set");
  logEv("WALLPAPER_UNLOCKED:" + WALLS[i].toUpperCase().replace(/ /g, "_"));
  if (toastMs >= 0) setTimeout(() => toast("Wallpaper unlocked: " + WALLS[i]), toastMs);
}

/* Unlock conditions that can be derived from saved state. null = event-based or always open:
   0 The Yard: always open. 3 Midnight Yard: reading a hidden file (see openNode in store.js). */
const WALL_RULES = [
  null,
  () => storyUnlocked(), // 1 Dusk Field: all four archive records recovered
  () => !!ST().ended, // 2 Overcast: the final ROOM_013 record has been viewed
  null
];

/* Re-derive unlocks from state, so none can be missed (e.g. a save made mid-story). */
function syncWalls(quiet) {
  WALL_RULES.forEach((rule, i) => {
    if (rule && rule()) unlockWall(i, quiet ? -1 : 900);
  });
}

let whT = 0;
function whisper(t, ms) {
  const w = $("#whisper");
  w.textContent = t;
  w.classList.add("on");
  clearTimeout(whT);
  whT = setTimeout(() => w.classList.remove("on"), ms || 3200);
}

function scare(t) {
  const s = $("#scare");
  s.textContent = t;
  s.classList.remove("on");
  void s.offsetWidth;
  s.classList.add("on");
  sfx.err();
  blip(60, 0.6, "sawtooth", 0.06);
  setTimeout(() => s.classList.remove("on"), 900);
}

const SOMEONE =
  "I was here before the lamp was lit.\nI am still here.\n\nThe church has five lit windows.\nOne of them is not lit by the lamp.\n\nDo not trust the clock after 2 AM.\nDo not delete this file. It only comes back.\n\n- V-0213";

function mkSomeone(pre) {
  S.fs.someone = {
    id: "someone",
    name: "someone_was_here.txt",
    type: "file",
    parent: "root",
    content: (pre || "") + SOMEONE,
    created: Date.now(),
    modified: Date.now(),
    deleted: null
  };
  save();
  emit("fs");
}

function secretIcon(c) {
  const f = S.fs.someone;
  if (!(S.clues.decoded && f && !f.deleted)) return;
  c.append(
    h(
      "button",
      {
        class: "dicon secret",
        "aria-label": "someone_was_here.txt",
        onclick: e => {
          e.stopPropagation();
          sfx.click();
          if (matchMedia("(pointer:coarse)").matches || mobile()) openNode(f);
        },
        ondblclick: () => openNode(f)
      },
      h("span", { html: icon("txt"), style: "display:contents" }),
      h("span", {}, "someone_was_here")
    )
  );
}

/* Interactive hotspots on the Yard wallpaper */
const HOTS = [
  { id: "left", x: 365, y: 395, w: 240, h: 335, label: "A portrait" },
  { id: "mid", x: 722, y: 340, w: 240, h: 285, label: "A portrait" },
  { id: "right", x: 1080, y: 395, w: 240, h: 335, label: "A portrait" },
  { id: "win", x: 782, y: 667, w: 119, h: 103, label: "A small window" }
];

function layoutHot() {
  const d = $("#desk");
  const W = d.clientWidth;
  const H = d.clientHeight - 56;
  const k = Math.max(W / 1672, H / 862);
  const ox = (W - 1672 * k) / 2;
  const oy = (H - 862 * k) / 2;
  const L = $("#hot");
  L.style.display = "block";
  $$(".hs", L).forEach(b => {
    const o = HOTS.find(x => x.id === b.dataset.id);
    b.style.cssText = `left:${ox + o.x * k}px;top:${oy + o.y * k}px;width:${o.w * k}px;height:${o.h * k}px`;
  });
}

function clue(k, ev) {
  if (S.clues[k]) return false;
  S.clues[k] = 1;
  logEv(ev);
  save();
  emit("clue");
  return true;
}

function showSigil() {
  $$(".sigpop").forEach(e => e.remove());
  const p = h(
    "div",
    { class: "sigpop", onclick: () => p.remove() },
    h("div", { html: sized("sigil", 96, 96) }),
    h("div", { style: "font-family:var(--px);font-size:20px;letter-spacing:3px;margin:10px 0 4px" }, "DECODE"),
    h("div", { class: "muted" }, "The number is carved, not written.")
  );
  $("#desk").append(p);
  setTimeout(() => p.remove(), 9000);
}

let lampBusy = false;

function flickerLamp() {
  if (lampBusy || S.clues.lamp) return;
  lampBusy = true;
  const cv = $("#wall");
  let k = 0;
  const step = () => {
    if (k >= 6) {
      paintWall(cv, S.set.wall);
      setTimeout(signal, 700);
      return;
    }
    paintWall(cv, S.set.wall, { lampOff: k % 2 === 0 });
    blip(90 + k * 12, 0.05, "sawtooth", 0.03);
    k++;
    setTimeout(step, k % 2 ? 130 : 230);
  };
  step();
}

function signal() {
  lampBusy = false;
  if (S.clues.lamp) return;
  S.clues.lamp = 1;
  logEv("SIGNAL_DETECTED");
  save();
  emit("clue");

  const t = h(
    "div",
    { class: "toast sig" },
    h("div", {}, "⚠ UNKNOWN SIGNAL DETECTED."),
    h("div", { class: "muted", style: "font-size:17px" }, "Source: terminal"),
    h(
      "button",
      {
        class: "btn sm",
        style: "margin-top:6px",
        onclick: () => {
          t.remove();
          openApp("terminal");
        }
      },
      "Open Terminal"
    )
  );

  $("#toast").append(t);
  setTimeout(() => t.remove(), 16000);
  $("#bellbtn").classList.add("bell-a");
  blip(70, 0.4, "sawtooth", 0.05);
}

/* Cursor particle trail */
const TP = [];
let trRaf = 0;
(function () {
  const c = $("#trail");
  const x = c.getContext("2d");
  const rs = () => {
    c.width = innerWidth;
    c.height = innerHeight;
  };
  rs();
  addEventListener("resize", rs);

  const loop = () => {
    x.clearRect(0, 0, c.width, c.height);
    for (let i = TP.length - 1; i >= 0; i--) {
      const p = TP[i];
      p.l -= 0.035;
      p.x += p.vx;
      p.y += p.vy;
      if (p.l <= 0) {
        TP.splice(i, 1);
        continue;
      }
      x.globalAlpha = p.l * 0.7;
      x.fillStyle = p.l > 0.5 ? "#aaa293" : "#666158";
      const s = p.l > 0.5 ? 4 : 2;
      x.fillRect(Math.round(p.x / 2) * 2, Math.round(p.y / 2) * 2, s, s);
    }
    trRaf = TP.length ? requestAnimationFrame(loop) : 0;
  };

  addEventListener("pointermove", e => {
    if (!S || !S.set.trail || e.pointerType === "touch" || $("#desk").style.display === "none") return;
    TP.push({ x: e.clientX, y: e.clientY, l: 1, vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.7 });
    if (TP.length > 60) TP.shift();
    if (!trRaf) trRaf = requestAnimationFrame(loop);
  });
})();

/* Idle watchers & periodic hauntings */
let idleT = 0;
let eyesOn = false;

function idleWatch() {
  const e = $("#eyes");
  e.innerHTML = "<i></i><i></i>";
  const reset = () => {
    clearTimeout(idleT);
    if (eyesOn) {
      eyesOn = false;
      e.classList.remove("on");
    }
    idleT = setTimeout(() => {
      if ($("#desk").style.display === "none") return;
      eyesOn = true;
      e.classList.add("on");
      logEv("WATCHED");
    }, 50000);
  };
  ["pointermove", "keydown", "pointerdown"].forEach(ev => addEventListener(ev, reset, { passive: true }));
  reset();
}

function flyby() {
  const f = h("div", {
    class: "flyby",
    title: "?",
    onclick: () => {
      f.remove();
      /* Bat click sets the bat atmosphere clue and reveals the sigil (the carved number) */
      clue("bat", "BAT_CLICKED");
      showSigil();
      /* The sigil IS the stone — set stone clue when the bat is clicked */
      clue("stone", "STONE_REVEALED");
    },
    html: sized("bat", 90, 45)
  });
  f.style.top = 8 + Math.random() * 30 + "%";
  if (Math.random() < 0.5) {
    f.style.left = "auto";
    f.style.right = "-90px";
    f.style.animationName = "flyr";
    f.firstChild.style.transform = "scaleX(-1)";
  }
  $("#desk").append(f);
  setTimeout(() => f.remove(), 7500);
}

function repaintWall() {
  if ($("#desk").style.display === "none" || lampBusy) return;
  paintWall($("#wall"), S.set.wall, WS);
}

function hauntLoop() {
  const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(repaintWall, 15000);

  const churchF = () => {
    setTimeout(churchF, 18000 + Math.random() * 28000);
    if (lampBusy || $("#desk").style.display === "none") return;
    let k = 0;
    const seq = [1, 0, 1, 0, 0, 1];
    const st = () => {
      if (k >= seq.length) {
        WS.wdim = false;
        repaintWall();
        return;
      }
      WS.wdim = !!seq[k];
      repaintWall();
      k++;
      setTimeout(st, 70 + Math.random() * 90);
    };
    st();
  };
  setTimeout(churchF, 12000);

  if (!rm) {
    const bf = () => {
      setTimeout(bf, 50000 + Math.random() * 70000);
      if ($("#desk").style.display !== "none") flyby();
    };
    setTimeout(bf, 40000);
  }

  const clk = () => {
    setTimeout(clk, 35000 + Math.random() * 55000);
    if ($("#desk").style.display === "none") return;
    const c = $("#clock");
    const date = c.innerHTML.split("<br>")[1] || "";
    c.classList.add("clk-f");
    c.innerHTML = "02:13 AM<br>" + date;
    setTimeout(() => {
      tick();
      c.classList.remove("clk-f");
    }, 260);
  };
  setTimeout(clk, 30000);

  if (!rm) {
    const fl = () => {
      setTimeout(fl, 9000 + Math.random() * 16000);
      if ($("#desk").style.display === "none") return;
      document.body.classList.add("fl");
      setTimeout(() => document.body.classList.remove("fl"), 80 + Math.random() * 90);
    };
    setTimeout(fl, 8000);
  }

  /* Lamp flicker fires once, 12–46 s after entering the desktop.
     If the lamp clue was already collected in a previous session, skip. */
  /* Wait for the archive notice to be dismissed (and the desktop to be showing), so the
     signal toast is not buried behind the intro overlay. */
  const lampTry = () => {
    if (S.clues.lamp) return;
    if ($("#desk").style.display === "none" || $(".intro")) {
      setTimeout(lampTry, 4000);
      return;
    }
    flickerLamp();
  };
  setTimeout(lampTry, 12000 + Math.random() * 34000);
}
