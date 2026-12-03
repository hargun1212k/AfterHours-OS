"use strict";

/* ---------- Command palette, desktop context menu, shortcuts & desktop icons ---------- */

function palette() {
  if ($(".pal")) return;

  const items = [
    ...ORDER.map(id => ({ n: "Open " + APPS[id].title, k: "APP", f: () => openApp(id) })),
    ...WALLS.map((w, i) => ({
      n: "Wallpaper: " + w,
      k: "WALL",
      f: () => {
        if (S.set.u[i]) setWall(i);
        else toast("Wallpaper still locked.");
      }
    })),
    {
      n: "Toggle CRT effects",
      k: "SET",
      f: () => {
        S.set.crt = !S.set.crt;
        applySet();
        save();
        emit("set");
      }
    },
    {
      n: "Toggle cursor trail",
      k: "SET",
      f: () => {
        S.set.trail = !S.set.trail;
        save();
        emit("set");
      }
    },
    {
      n: "Toggle ambient sound",
      k: "SET",
      f: () => {
        S.set.ambient = !S.set.ambient;
        ambient(S.set.ambient);
        save();
        emit("set");
      }
    },
    { n: "Ask VORMIR", k: "AI", f: () => openApp("vormir") },
    { n: "New note", k: "NOTE", f: () => openApp("notes") },
    { n: "Close all windows", k: "WIN", f: () => [...wins.values()].forEach(closeWin) },
    { n: "Minimise all windows", k: "WIN", f: () => [...wins.values()].forEach(w => w.el.classList.add("min")) }
  ];

  let sel = 0;
  let list = items;
  const inp = h("input", { placeholder: "Type a command...", "aria-label": "Command palette" });
  const ul = h("ul");
  const box = h(
    "div",
    {
      class: "pal",
      onclick: e => {
        if (e.target === box) box.remove();
      }
    },
    h("div", {}, inp, ul, h("div", { class: "hint" }, "↑↓ choose · Enter run · Esc close"))
  );

  const draw = () => {
    ul.innerHTML = "";
    list.slice(0, 9).forEach((it, i) =>
      ul.append(
        h(
          "li",
          {
            class: i === sel ? "on" : "",
            onclick: () => {
              box.remove();
              it.f();
            }
          },
          h("span", {}, it.n),
          h("small", {}, it.k)
        )
      )
    );
  };

  const filt = () => {
    const q = inp.value.toLowerCase().trim();
    list = q ? items.filter(i => i.n.toLowerCase().includes(q)) : items;
    sel = 0;
    draw();
  };

  inp.addEventListener("input", filt);
  inp.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      box.remove();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      sel = Math.min(sel + 1, Math.min(list.length, 9) - 1);
      draw();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      sel = Math.max(0, sel - 1);
      draw();
    } else if (e.key === "Enter") {
      const it = list[sel];
      box.remove();
      if (it) it.f();
    }
    e.stopPropagation();
  });

  document.body.append(box);
  draw();
  inp.focus();
  sfx.open();
}

function deskMenu(e) {
  if (e.defaultPrevented) return; /* an app already showed its own context menu */
  if (e.target.closest(".win,#task,.pop,.dicon,.toast,.pal")) return;
  e.preventDefault();
  $$(".ctx").forEach(c => c.remove());

  const it = [
    ["Open Terminal", () => openApp("terminal")],
    ["New note", () => openApp("notes")],
    ["Command palette  (Ctrl+K)", palette],
    [
      "Next wallpaper",
      () => {
        let n = S.set.wall;
        do {
          n = (n + 1) % WALLS.length;
        } while (!S.set.u[n]);
        setWall(n);
      }
    ],
    ["Display settings", () => openApp("settings")]
  ];

  const m = h(
    "div",
    {
      class: "ctx",
      style: `left:${Math.min(e.clientX, innerWidth - 200)}px;top:${Math.min(e.clientY, innerHeight - 190)}px`
    },
    it.map(([l, f]) =>
      h(
        "button",
        {
          onclick: () => {
            m.remove();
            f();
          }
        },
        l
      )
    )
  );

  document.body.append(m);
  sfx.click();
}

function uxInit() {
  addEventListener("contextmenu", e => {
    if ($("#desk").style.display !== "none") deskMenu(e);
  });
  addEventListener("click", e => {
    if (!e.target.closest(".ctx")) $$(".ctx").forEach(c => c.remove());
  });
  addEventListener("keydown", e => {
    if ($("#desk").style.display === "none") return;
    const tg = e.target.tagName;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      palette();
      return;
    }
    if (e.altKey && !e.ctrlKey) {
      const m = { t: "terminal", m: "music", n: "notes", f: "files", v: "vormir", c: "calendar", s: "settings" }[
        e.key.toLowerCase()
      ];
      if (m) {
        e.preventDefault();
        openApp(m);
      }
      if (e.key.toLowerCase() === "w" && activeWin) {
        e.preventDefault();
        closeWin(activeWin);
      }
    }
    if (e.key === "/" && tg !== "INPUT" && tg !== "TEXTAREA") {
      e.preventDefault();
      palette();
    }
  });

  const eb = $("#eyeb");
  const en = $("#eyen");
  eb.onclick = () => {
    toast("They are watching. Count: " + en.textContent);
    blip(55, 0.4, "sawtooth", 0.04);
  };
  setInterval(() => {
    const n = Math.max(7, Math.min(21, +en.textContent + (Math.random() < 0.5 ? -1 : 1)));
    en.textContent = n;
  }, 7000);
}

function buildIcons() {
  const c = $("#icons");
  c.innerHTML = "";
  ORDER.forEach(id => {
    const A = APPS[id];
    const b = h(
      "button",
      {
        class: "dicon",
        "data-app": id,
        "aria-label": A.title,
        onclick: e => {
          e.stopPropagation();
          $$(".dicon.sel").forEach(i => i.classList.remove("sel"));
          b.classList.add("sel");
          sfx.click();
          if (matchMedia("(pointer:coarse)").matches || mobile()) openApp(id);
        },
        ondblclick: () => openApp(id),
        onkeydown: e => {
          if (e.key === "Enter") openApp(id);
        }
      },
      h("span", { html: icon(A.icon), style: "display:contents" }),
      h("span", {}, A.short || A.title)
    );
    c.append(b);
  });
  secretIcon(c);
}
