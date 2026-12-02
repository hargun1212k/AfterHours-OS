"use strict";

/* ---------- DOM helpers & shared dialogs ---------- */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const pad = n => String(n).padStart(2, "0");

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) {
    const v = attrs[k];
    if (k === "class") e.className = v;
    else if (k === "html") e.innerHTML = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) {
    if (c != null) e.append(c.nodeType ? c : document.createTextNode(c));
  }
  return e;
}

function askName(win, title, init, cb) {
  const old = $(".dlg", win.body);
  if (old) old.remove();

  const inp = h("input", {
    class: "inp",
    value: init || "",
    style: "width:100%;font-size:22px;margin:8px 0"
  });

  const done = ok => {
    d.remove();
    if (ok && inp.value.trim()) cb(inp.value.trim());
  };

  const d = h(
    "div",
    {
      class: "dlg",
      style: "position:absolute;inset:0;background:rgba(4,4,3,.7);display:grid;place-items:center;z-index:6;padding:12px"
    },
    h(
      "div",
      {
        style: "background:var(--ch);border:2px solid var(--lav);padding:12px;width:min(320px,100%);box-shadow:5px 5px 9px rgba(0,0,0,.55)"
      },
      h("div", {}, title),
      inp,
      h(
        "div",
        { style: "display:flex;gap:8px;justify-content:flex-end" },
        h("button", { class: "btn sm", onclick: () => done(0) }, "Cancel"),
        h("button", { class: "btn sm pri", onclick: () => done(1) }, "OK")
      )
    )
  );

  inp.addEventListener("keydown", e => {
    if (e.key === "Enter") done(1);
    if (e.key === "Escape") done(0);
  });

  win.body.append(d);
  inp.focus();
  inp.select();
}
