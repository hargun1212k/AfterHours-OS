"use strict";

/* ---------- Taskbar, Start menu, tray, quick settings & power ---------- */

const PINS = ["files", "notes", "terminal", "music", "vormir", "calendar", "settings"];

function renderTasks() {
  const t = $("#tasks");
  t.innerHTML = "";
  /* Toggle mobile icon visibility based on whether any window is open */
  document.body.classList.toggle("has-win", wins.size > 0);

  PINS.forEach(id => {
    const A = APPS[id];
    const w = [...wins.values()].find(x => x.app === id);
    t.append(
      h(
        "button",
        {
          class: "tbtn pin" + (w ? " has" : "") + (w && activeWin === w && !w.min ? " act" : ""),
          title: A.title,
          "aria-label": A.title,
          onclick: () => {
            if (!w) openApp(id);
            else if (activeWin === w && !w.min) minWin(w);
            else {
              restoreWin(w);
              focusWin(w);
            }
          }
        },
        h("span", { html: icon(A.icon, "tk"), style: "display:contents" })
      )
    );
  });

  wins.forEach(w => {
    if (PINS.includes(w.app)) return;
    const A = APPS[w.app];
    t.append(
      h(
        "button",
        {
          class: "tbtn pin has" + (activeWin === w && !w.min ? " act" : ""),
          title: w.title,
          "aria-label": w.title,
          onclick: () => {
            if (activeWin === w && !w.min) minWin(w);
            else {
              restoreWin(w);
              focusWin(w);
            }
          }
        },
        h("span", { html: icon(A.icon, "tk"), style: "display:contents" })
      )
    );
  });
}

function closePops() {
  $$(".pop").forEach(p => p.classList.remove("on"));
}

function togglePop(id, fn) {
  const p = $(id);
  const was = p.classList.contains("on");
  closePops();
  if (!was) {
    if (fn) fn(p);
    p.classList.add("on");
  }
}

const ORDER = ["files", "notes", "terminal", "music", "vormir", "calendar", "settings", "graveyard", "chess"];

function buildStart(p) {
  const used = Math.round(JSON.stringify(S.fs).length / 102.4) / 10;
  p.innerHTML = "";
  p.append(
    h("div", { class: "sm-side" }, h("b", {}, "AFTERHOURS OS")),
    h(
      "div",
      { class: "sm-main" },
      ...(S.recent.length ? [h("div", { class: "sm-h" }, "RECENT"), ...S.recent.map(id => smi(id))] : []),
      h("div", { class: "sm-h" }, "PROGRAMS"),
      ...ORDER.concat(["syslog"]).map(id => smi(id)),
      h("div", { class: "sm-hr" }),
      h("div", { class: "sm-sys" }, "AFTERHOURS OS v1.0.0 · Browser Edition"),
      h("div", { class: "sm-sys" }, `Virtual disk: ${used} KB used · ${Object.values(S.fs).filter(n => !n.deleted).length} items`),
      h(
        "div",
        { class: "sm-pw" },
        h("button", { class: "btn sm", onclick: () => power("restart") }, "Restart"),
        h("button", { class: "btn sm danger", onclick: () => power("off") }, "Shut down")
      )
    )
  );
}

function smi(id) {
  const A = APPS[id];
  return h(
    "button",
    {
      class: "sm-i",
      onclick: () => {
        closePops();
        openApp(id);
      }
    },
    h("span", { html: icon(A.icon), style: "display:contents" }),
    A.title
  );
}

function power(kind) {
  closePops();
  [...wins.values()].forEach(w => closeWin(w));
  const s = $("#shut");
  $("#shutbat").innerHTML = sized("bat", 120, 60);
  $("#shutmsg").textContent = kind === "off" ? "It is now safe to turn off your computer." : "Restarting…";
  s.classList.add("on");

  const back = () => {
    s.classList.remove("on");
    $("#desk").style.display = "none";
    $("#boot").style.display = "grid";
    resetBoot();
    if (kind === "restart") setTimeout(() => $("#enterbtn").click(), 400);
  };

  if (kind === "restart") setTimeout(back, 1200);
  else s.onclick = back;
}

function renderTray() {
  $("#volbtn").innerHTML = icon(S.set.vol === 0 ? "mute" : "vol");
  $("#qsbtn").innerHTML = icon("wifi");
  $("#bellbtn").innerHTML = icon("bell");
  $("#startlogo").innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f3e6c4" d="M2 3.500h9.500v8H2zM12.500 3.500H22v8h-9.500zM2 12.500h9.500v8H2zM12.500 12.500H22v8h-9.500z"/></svg>';
}

function tick() {
  const d = new Date();
  let hr = d.getHours();
  const ap = hr >= 12 ? "PM" : "AM";
  hr = hr % 12 || 12;
  const ds = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  document.body.classList.toggle("witch", d.getHours() < 4);
  $("#clock").innerHTML = `${pad(hr)}:${pad(d.getMinutes())} ${ap}<br><span class="muted">${ds}</span>`;
  const b = $("#bootclk");
  if (b) b.textContent = `${pad(hr)}:${pad(d.getMinutes())} ${ap}`;
}

function setupTaskbar() {
  renderTasks(); /* pinned apps are visible from the first frame, not only after a window opens */
  renderTray();
  tick();
  setInterval(tick, 15000);

  $("#startbtn").onclick = e => {
    e.stopPropagation();
    togglePop("#startm", buildStart);
  };

  $("#volbtn").onclick = e => {
    e.stopPropagation();
    togglePop("#volp", p => {
      p.innerHTML = "";
      const pct = h("span", { class: "muted" }, Math.round(S.set.vol * 100) + "%");
      const r = h("input", {
        type: "range",
        min: 0,
        max: 100,
        value: Math.round(S.set.vol * 100),
        "aria-label": "Volume",
        oninput: ev => {
          setVol(ev.target.value / 100);
          pct.textContent = ev.target.value + "%";
        }
      });
      p.append(h("div", { class: "row" }, "Volume", pct), r);
    });
  };

  $("#qsbtn").onclick = e => {
    e.stopPropagation();
    togglePop("#qsp", qs);
  };

  $("#bellbtn").onclick = e => {
    e.stopPropagation();
    $("#bellbtn").classList.remove("bell-a");
    if (S.clues.lamp && !S.clues.decoded) {
      toast("UNKNOWN SIGNAL DETECTED. Source: terminal.");
      return;
    }
    const n = S.tasks
      .filter(t => !t.done)
      .sort((a, b) => a.due.localeCompare(b.due))
      .slice(0, 3);
    toast(n.length ? "Upcoming: " + n.map(t => t.t + " (" + t.due + ")").join(" · ") : "Nothing pending. The house is quiet.");
  };

  $("#clock").onclick = () => openApp("calendar");
  on("vol", () => {
    $("#volbtn").innerHTML = icon(S.set.vol === 0 ? "mute" : "vol");
  });

  document.addEventListener("pointerdown", e => {
    if (!e.target.closest(".pop,#startbtn,.tray")) closePops();
    if (!e.target.closest(".ctx")) $$(".ctx").forEach(c => c.remove());
    if (!e.target.closest(".dicon")) $$(".dicon.sel").forEach(i => i.classList.remove("sel"));
  });

  addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closePops();
      $$(".ctx").forEach(c => c.remove());
    }
  });
}

function qs(p) {
  p.innerHTML = "";
  const t = (l, k, cb) => {
    const b = h("button", {
      class: "tog" + (S.set[k] ? " on" : ""),
      "aria-label": l,
      onclick: () => {
        S.set[k] = !S.set[k];
        b.classList.toggle("on", S.set[k]);
        applySet();
        save();
        emit("set");
        if (cb) cb(S.set[k]);
      }
    });
    return h("div", { class: "row" }, l, b);
  };

  p.append(
    t("CRT effects", "crt"),
    t("Sound effects", "sfx"),
    t("Cursor trail", "trail"),
    t("Ambient mode", "ambient", v => ambient(v)),
    h("div", { class: "row" }, "Scanlines"),
    h("input", {
      type: "range",
      min: 0,
      max: 60,
      value: Math.round(S.set.scan * 100),
      "aria-label": "Scanline intensity",
      oninput: e => {
        S.set.scan = e.target.value / 100;
        applySet();
        save();
        emit("set");
      }
    }),
    h("div", { class: "sm-hr" }),
    h(
      "button",
      {
        class: "btn sm",
        onclick: () => {
          closePops();
          openApp("settings");
        }
      },
      "All settings…"
    )
  );
}

function applySet() {
  document.body.classList.toggle("nocrt", !S.set.crt);
  document.documentElement.style.setProperty("--scan", S.set.scan);
}

function setWall(i) {
  S.set.wall = i;
  paintWall($("#wall"), i);
  layoutHot();
  save();
  emit("set");
}
