"use strict";

/* ---------- Boot sequence & desktop entry ---------- */

const BOOTLOG = [
  "AFTERHOURS BIOS v1.0.0",
  "checking moonlight ........ OK",
  "mounting virtual disk ...... OK",
  "loading graveyard.sys ...... OK",
  "waking VORMIR .............. OK",
  "tuning scanlines ........... OK",
  "scanning occupants ......... 2 (expected 1)",
  "starting desktop ........... READY"
];

function resetBoot() {
  $("#bootprog").style.display = "none";
  $("#enterbtn").style.display = "";
  $("#bootbar").style.width = "0";
  $("#bootlog").textContent = "";
  $("#bootstat").firstChild.textContent = "SYSTEM IDLE // ";
}

function posterArt() {
  const r = rng(11);
  let g = "";
  for (let k = 0; k < 260; k++) {
    const x = r() * 460;
    const y = 44 + r() * 62;
    const l = 2 + r() * 6;
    g += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${((r() - 0.5) * 2).toFixed(1)} -${l.toFixed(1)}" stroke="${
      r() < 0.5 ? "rgba(0,0,0,.35)" : "rgba(225,235,120,.3)"
    }" stroke-width="1"/>`;
  }
  let tl = "M0 40";
  for (let x = 0; x <= 460; x += 6) {
    tl += `L${x} ${(34 - (Math.sin(x * 0.05) * 5 + r() * 6 + (Math.sin(x * 0.02) > 0.4 ? 8 : 0))).toFixed(1)}`;
  }
  tl += "L460 50L0 50Z";

  return `<svg viewBox="0 0 460 130" width="100%" style="display:block" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa62c"/><stop offset="1" stop-color="#2e360d"/></linearGradient></defs><rect width="460" height="50" fill="#d6ccb0"/><path d="${tl}" fill="#0c0b09"/><rect y="40" width="460" height="70" fill="url(#gf)"/>${g}<path d="M230 14c-6 0-9 5-8.500 10 .5 5 2 7-1 11-8 10-16 30-26 62h71c-10-32-18-52-26-62-3-4-1.500-6-1-11 .5-5-2.500-10-8.500-10z" fill="#0c0b09"/><path d="M0 100q60-6 120 2t120-2 120 2 100-2v30H0z" fill="#0c0b09"/><rect x="372" y="62" width="36" height="32" fill="#d9cfb6"/><rect x="374.500" y="64.500" width="31" height="27" fill="#a2b43c"/><path d="M390 64.500v27M374.500 78h31" stroke="#0c0b09" stroke-width="1.400"/></svg>`;
}

function bootInit() {
  /* Render bat SVG and poster artwork into the boot card */
  const batEl = $("#bootbat");
  batEl.innerHTML = sized("bat", 92, 46);
  batEl.style.display = "flex";
  batEl.style.justifyContent = "center";
  batEl.style.marginBottom = "8px";

  const artEl = $("#bootart");
  artEl.innerHTML = posterArt();
  artEl.style.display = "block";
  artEl.style.marginBottom = "14px";

  $("#boot").style.backgroundImage = `url("${WALL}")`;

  $("#enterbtn").onclick = () => {
    ac();
    sfx.boot();
    $("#enterbtn").style.display = "none";
    $("#bootprog").style.display = "block";
    $("#bootstat").firstChild.textContent = "INITIALIZING // ";

    const bar = $("#bootbar");
    const log = $("#bootlog");
    let i = 0;

    const step = () => {
      if (i < BOOTLOG.length) {
        log.textContent += BOOTLOG[i] + "\n";
        log.scrollTop = 1e5;
        bar.style.width = Math.round(((i + 1) / BOOTLOG.length) * 100) + "%";
        i++;
        setTimeout(step, i === BOOTLOG.length ? 420 : 300);
      } else {
        enterDesk();
      }
    };
    step();
  };
}

let idleInit = false;

function enterDesk() {
  glitch();
  $("#boot").style.display = "none";
  $("#desk").style.display = "block";
  paintWall($("#wall"), S.set.wall);
  buildHot();
  logEv("SESSION_START");
  syncWalls(true);

  if (!S.room.t0) {
    S.room.t0 = Date.now();
    save();
  }
  if (S.clues.decoded && !S.fs.someone) {
    mkSomeone("I told you. It comes back.\n\n");
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) flyby();
  if (S.set.ambient) ambient(true);
  if (!idleInit) {
    idleInit = true;
    idleWatch();
    hauntLoop();
  }
  if (!window._ux) {
    window._ux = 1;
    uxInit();
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      try {
        repaintWall();
      } catch (e) {}
    });
  }
  setTimeout(showIntro, 500);
}
