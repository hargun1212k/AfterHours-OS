"use strict";

/* ---------- My Files explorer ---------- */

APPS.files = {
  title: "My Files",
  short: "My Files",
  icon: "folder",
  w: 660,
  h: 430,
  build(win, opts) {
    let cwd = "root";
    let sel = null;
    let q = "";
    let sort = "name";
    win.body.innerHTML = "";

    const crumb = h("div", { class: "crumb" });
    const search = h("input", {
      class: "inp",
      placeholder: "Search…",
      "aria-label": "Search files",
      style: "width:130px",
      oninput: e => {
        q = e.target.value;
        draw();
      }
    });
    const srt = h(
      "select",
      {
        class: "inp",
        "aria-label": "Sort",
        onchange: e => {
          sort = e.target.value;
          draw();
        }
      },
      h("option", { value: "name" }, "Name"),
      h("option", { value: "date" }, "Date")
    );

    const hist = [];
    const go = id => {
      if (cwd !== id) hist.push(cwd);
      cwd = id;
      sel = null;
      draw();
    };

    const tb = h(
      "div",
      { class: "tbar" },
      h(
        "button",
        {
          class: "btn sm",
          title: "Back",
          "aria-label": "Back",
          onclick: () => {
            if (hist.length) {
              cwd = hist.pop();
              sel = null;
              draw();
            }
          }
        },
        "←"
      ),
      h(
        "button",
        {
          class: "btn sm",
          title: "Up",
          "aria-label": "Up",
          onclick: () => {
            const p = node(cwd).parent;
            if (p) go(p);
          }
        },
        "↑"
      ),
      crumb,
      h(
        "button",
        {
          class: "btn sm",
          onclick: () => askName(win, "New folder name", "New Folder", n => fsAdd(uniq(cwd, n), "folder", cwd))
        },
        "+ Folder"
      ),
      h(
        "button",
        {
          class: "btn sm",
          onclick: () =>
            askName(win, "New file name", "untitled.txt", n => fsAdd(uniq(cwd, n.includes(".") ? n : n + ".txt"), "file", cwd, ""))
        },
        "+ File"
      ),
      search,
      srt
    );

    const tree = h("div", { class: "fm-tree" });
    const grid = h("div", { class: "grid scroll", style: "flex:1" });
    const stat = h("div", { class: "fstat" });
    win.body.append(tb, h("div", { class: "fm" }, tree, h("div", { class: "fm-main" }, grid, stat)));

    function ctx(e, n) {
      e.preventDefault();
      $$(".ctx").forEach(c => c.remove());
      sel = n.id;
      drawGrid();
      const m = h(
        "div",
        {
          class: "ctx",
          style: `left:${Math.min(e.clientX, innerWidth - 170)}px;top:${Math.min(e.clientY, innerHeight - 110)}px`
        },
        h(
          "button",
          {
            onclick: () => {
              m.remove();
              act(n);
            }
          },
          "Open"
        ),
        h(
          "button",
          {
            onclick: () => {
              m.remove();
              askName(win, "Rename", n.name, v => {
                n.name = uniq(n.parent, v);
                n.modified = Date.now();
                save();
                emit("fs");
              });
            }
          },
          "Rename"
        ),
        h(
          "button",
          {
            onclick: () => {
              m.remove();
              fsDelete(n.id);
              toast(n.name + " moved to the Graveyard.");
            }
          },
          "Delete"
        )
      );
      document.body.append(m);
    }

    function act(n) {
      if (n.type === "folder") go(n.id);
      else openNode(n, win);
    }

    function drawTree() {
      tree.innerHTML = "";
      [["root", "My Files"], ...live("root").filter(vis).map(n => [n.id, n.name])].forEach(([id, nm]) =>
        tree.append(
          h(
            "button",
            { class: cwd === id ? "on" : "", onclick: () => go(id) },
            h("span", { html: icon("ft_folder"), style: "display:contents" }),
            nm
          )
        )
      );
      tree.append(
        h(
          "button",
          { onclick: () => openApp("graveyard") },
          h("span", { html: icon("ft_grave"), style: "display:contents" }),
          "Graveyard"
        )
      );
    }

    function drawGrid() {
      let items = live(cwd).filter(vis);
      if (q) {
        const k = q.toLowerCase();
        items = Object.values(S.fs).filter(n => !n.deleted && n.id !== "root" && vis(n) && n.name.toLowerCase().includes(k));
      }
      items.sort(
        (a, b) =>
          (a.type !== b.type ? (a.type === "folder" ? -1 : 1) : 0) ||
          (sort === "date" ? b.modified - a.modified : a.name.localeCompare(b.name))
      );

      grid.innerHTML = "";
      if (!items.length) {
        grid.append(h("div", { class: "empty", style: "grid-column:1/-1" }, q ? "Nothing matches that search." : "This folder is empty."));
      }

      items.forEach(n => {
        const b = h(
          "button",
          {
            class: "fitem" + (sel === n.id ? " sel" : ""),
            onclick: e => {
              e.stopPropagation();
              sel = n.id;
              drawGrid();
              if (matchMedia("(pointer:coarse)").matches) act(n);
            },
            ondblclick: () => act(n),
            oncontextmenu: e => ctx(e, n)
          },
          h("span", { html: icon(fileIcon(n)), style: "display:contents" }),
          n.name
        );
        grid.append(b);
      });

      const s = sel && S.fs[sel];
      stat.innerHTML = "";
      stat.append(
        h(
          "span",
          {},
          s
            ? `${s.name} · ${s.type === "folder" ? "Folder" : "File"} · ${sz(s)} · modified ${fmtD(s.modified)}`
            : `${items.length} item${items.length == 1 ? "" : "s"}`
        ),
        h("span", {}, s ? pathOf(s.id) : "")
      );
    }

    function drawCrumb() {
      crumb.innerHTML = "";
      const a = [];
      let n = node(cwd);
      while (n) {
        a.unshift(n);
        n = n.parent && node(n.parent);
      }
      a.forEach((item, i) => {
        if (i) crumb.append("›");
        crumb.append(h("button", { onclick: () => go(item.id) }, item.name));
      });
    }

    function draw() {
      drawTree();
      drawCrumb();
      drawGrid();
    }

    grid.addEventListener("click", () => {
      sel = null;
      drawGrid();
    });

    const f = () => {
      if (!node(cwd) || node(cwd).deleted) cwd = "root";
      draw();
    };
    on("fs", f);
    draw();

    return {
      open(o) {
        if (o.folder) go(o.folder);
      },
      close() {
        bus.removeEventListener("fs", f);
      }
    };
  }
};
