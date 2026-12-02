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
  el.append(tb, body, h("div", { class: "rz" }));

  $("#wins").append(el);
  wins.set(win.id, win);

  el.addEventListener("pointerdown", () => focusWin(win), true);
  tb.addEventListener("dblclick", e => {
    if (!e.target.closest(".wb")) toggleMax(win);
  });

  dragify(win);
  resizify(win);

  win.api = A.build(win, opts || {}) || {};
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

function resizify(w) {
  const r = $(".rz", w.el);
  r.addEventListener("pointerdown", e => {
    e.preventDefault();
    e.stopPropagation();
    r.setPointerCapture(e.pointerId);
    const sx = e.clientX;
    const sy = e.clientY;
    const ww = w.el.offsetWidth;
    const hh = w.el.offsetHeight;

    const mv = ev => {
      w.el.style.width = Math.max(280, ww + ev.clientX - sx) + "px";
      w.el.style.height = Math.max(160, hh + ev.clientY - sy) + "px";
    };
    const up = () => {
      r.removeEventListener("pointermove", mv);
      r.removeEventListener("pointerup", up);
    };
    r.addEventListener("pointermove", mv);
    r.addEventListener("pointerup", up);
  });
}
