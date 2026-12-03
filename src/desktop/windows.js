"use strict";

/* ---------- Window manager ---------- */

const APPS = {};
const wins = new Map();
let zTop = 10;
let activeWin = null;
let cas = 0;

const mobile = () => innerWidth <= 720;

function openApp(id, opts) {
  const A = APPS[id];
  if (!A) return;

  if (A.single) {
    const ex = [...wins.values()].find(w => w.app === id);
    if (ex) {
      restoreWin(ex);
      focusWin(ex);
      if (opts && ex.api && ex.api.open) ex.api.open(opts);
      return ex;
    }
  }

  const el = h("section", { class: "win open", role: "dialog", "aria-label": A.title });
  const W = Math.min(A.w, innerWidth - 24);
  const H = Math.min(A.h, innerHeight - 80);
  const ox = 40 + (cas % 6) * 28;
  const oy = 24 + (cas % 6) * 28;
  cas++;

  el.style.cssText = `left:${Math.max(4, Math.min(ox + (innerWidth > 1100 ? 90 : 0), innerWidth - W - 8))}px;top:${Math.max(4, Math.min(oy, innerHeight - H - 60))}px;width:${W}px;height:${H}px`;

  const win = { id: uid(), app: id, el, title: A.title, min: false, max: false };
  el.dataset.app = id;

  const tb = h(
    "div",
    { class: "tb" },
    h("span", { html: icon(A.icon) }),
    h("span", { class: "t" }, A.title),
    h("button", {
      class: "wb",
      title: "Minimize",
      "aria-label": "Minimize",
      onclick: e => {
        e.stopPropagation();
        minWin(win);
      },
      html: icon("min")
    }),
    h("button", {
      class: "wb",
      title: "Maximize",
      "aria-label": "Maximize",
      onclick: e => {
        e.stopPropagation();
        toggleMax(win);
      },
      html: icon("max")
    }),
    h("button", {
      class: "wb x",
      title: "Close",
      "aria-label": "Close",
      onclick: e => {
        e.stopPropagation();
        closeWin(win);
      },
      html: icon("cls")
    })
  );

  win.tb = tb;
  win.titleEl = $(".t", tb);
  win.maxBtn = tb.children[3];
  const body = h("div", { class: "wbody" });
  win.body = body;
  el.append(tb, body, ...RZ_DIRS.map(d => h("div", { class: "rz rz-" + d })));

  $("#wins").append(el);
  wins.set(win.id, win);

  el.addEventListener("pointerdown", () => focusWin(win), true);
  tb.addEventListener("dblclick", e => {
    if (!e.target.closest(".wb")) toggleMax(win);
  });

  dragify(win);
  resizify(win);

  try {
    win.api = A.build(win, opts || {}) || {};
  } catch (e) {
    win.body.innerHTML = "";
    win.body.append(
      h("div", {
        style: "padding:18px 20px;color:var(--bad);font-family:var(--mono);font-size:15px;line-height:1.5;user-select:text"
      },
      h("div", { style: "margin-bottom:6px;letter-spacing:1px" }, "APPLICATION ERROR"),
      h("div", { style: "color:var(--dim)" }, (e && e.message) || "Unknown error."))
    );
    win.api = {};
    console.error("[AFTERHOURS] App build failed:", id, e);
  }
  S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 5);
  save();
  logEv("APP_OPENED:" + id.toUpperCase());
  focusWin(win);
  renderTasks();
  sfx.open();
  return win;
}

function setTitle(win, t) {
  win.title = t;
  win.titleEl.textContent = t;
  renderTasks();
}

function focusWin(w) {
  activeWin = w;
  if (w.app !== "vormir" && CTX.app !== w.app) {
    CTX.app = w.app;
    emit("ctx");
  }
  w.el.style.zIndex = ++zTop;
  wins.forEach(x => x.el.classList.toggle("inactive", x !== w));
  closePops();
  renderTasks();
  if (w.api && w.api.focus) w.api.focus();
}

function minWin(w) {
  w.min = true;
  w.el.classList.add("min");
  if (activeWin === w) activeWin = null;
  renderTasks();
}

function restoreWin(w) {
  if (w.min) {
    w.min = false;
    w.el.classList.remove("min");
    w.el.classList.add("open");
  }
}

function toggleMax(w) {
  w.max = !w.max;
  w.el.classList.toggle("max", w.max);
  w.maxBtn.innerHTML = icon(w.max ? "rest" : "max");
}

function closeWin(w) {
  if (w.api && w.api.close) w.api.close();
  w.el.remove();
  wins.delete(w.id);
  if (activeWin === w) activeWin = null;
  renderTasks();
  sfx.close();
}

function dragify(w) {
  const { tb, el } = w;
  tb.addEventListener("pointerdown", e => {
    if (e.target.closest(".wb") || w.max || mobile() || e.button) return;
    const sx = e.clientX;
    const sy = e.clientY;
    const l = el.offsetLeft;
    const t = el.offsetTop;
    tb.setPointerCapture(e.pointerId);

    const mv = ev => {
      el.style.left = Math.max(-el.offsetWidth + 80, Math.min(innerWidth - 80, l + ev.clientX - sx)) + "px";
      el.style.top = Math.max(0, Math.min(innerHeight - 90, t + ev.clientY - sy)) + "px";
    };
    const up = () => {
      tb.removeEventListener("pointermove", mv);
      tb.removeEventListener("pointerup", up);
    };
    tb.addEventListener("pointermove", mv);
    tb.addEventListener("pointerup", up);
  });
}

/* Edge and corner resizing. Eight handles per window; the corner grip (.rz-se) stays visible,
   the edges are invisible strips that sit mostly outside the frame so they never cover scrollbars. */
const RZ_DIRS = ["se", "n", "s", "e", "w", "ne", "nw", "sw"];
/* smallest usable size per app (width, height); anything else uses the default */
const RZ_MINS = {
  files: [460, 320], notes: [480, 320], terminal: [380, 240], music: [440, 340], calendar: [480, 360],
  graveyard: [420, 280], settings: [480, 360], syslog: [400, 260], chess: [600, 440], room013: [480, 360], vormir: [440, 340]
};
const RZ_DEFAULT_MIN = [380, 260];
function resizify(w) {
  $$(".rz", w.el).forEach(r => {
    const dir = RZ_DIRS.find(d => r.classList.contains("rz-" + d));
    r.addEventListener("pointerdown", e => {
      if (w.max || mobile() || e.button) return;
      e.preventDefault();
      e.stopPropagation();
      focusWin(w);
      r.setPointerCapture(e.pointerId);
      const area = $("#wins").getBoundingClientRect();
      const [RZ_MIN_W, RZ_MIN_H] = (RZ_MINS[w.app] || RZ_DEFAULT_MIN).map((v, i) => Math.min(v, i ? area.height : area.width));
      const sx = e.clientX;
      const sy = e.clientY;
      const l0 = w.el.offsetLeft;
      const t0 = w.el.offsetTop;
      const w0 = w.el.offsetWidth;
      const h0 = w.el.offsetHeight;
      const maxW = Math.max(RZ_MIN_W, area.width);
      const maxH = Math.max(RZ_MIN_H, area.height);
      const mv = ev => {
        const dx = ev.clientX - sx;
        const dy = ev.clientY - sy;
        let l = l0;
        let t = t0;
        let ww = w0;
        let hh = h0;
        if (dir.includes("e")) ww = Math.min(Math.max(RZ_MIN_W, w0 + dx), maxW, area.width - l0);
        if (dir.includes("w")) {
          ww = Math.min(Math.max(RZ_MIN_W, w0 - dx), maxW, l0 + w0);
          l = l0 + w0 - ww;
        }
        if (dir.includes("s")) hh = Math.min(Math.max(RZ_MIN_H, h0 + dy), maxH, area.height - t0);
        if (dir.includes("n")) {
          hh = Math.min(Math.max(RZ_MIN_H, h0 - dy), maxH, t0 + h0);
          t = t0 + h0 - hh;
        }
        w.el.style.left = l + "px";
        w.el.style.top = t + "px";
        w.el.style.width = ww + "px";
        w.el.style.height = hh + "px";
      };
      const up = () => {
        r.removeEventListener("pointermove", mv);
        r.removeEventListener("pointerup", up);
        r.removeEventListener("pointercancel", up);
      };
      r.addEventListener("pointermove", mv);
      r.addEventListener("pointerup", up);
      r.addEventListener("pointercancel", up);
    });
  });
}