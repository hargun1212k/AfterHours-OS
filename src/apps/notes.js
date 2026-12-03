"use strict";

/* ---------- Notes editor ---------- */

APPS.notes = {
  title: "Notes",
  short: "Notes",
  icon: "notes",
  w: 640,
  h: 420,
  single: true,
  build(win, opts) {
    let cur = null;
    let extra = null;
    let q = "";
    let svT = 0;
    win.body.innerHTML = "";

    const list = h("div", { class: "nlist" });
    const ttl = h("input", { class: "ttl", placeholder: "Title", "aria-label": "Note title" });
    const ta = h("textarea", { "aria-label": "Note text", placeholder: "Start writing…", spellcheck: "false" });
    const st = h("span", { class: "muted" }, "");

    const search = h("input", {
      class: "inp",
      placeholder: "Search notes…",
      "aria-label": "Search notes",
      style: "margin:6px;width:calc(100% - 12px)",
      oninput: e => {
        q = e.target.value;
        drawList();
      }
    });

    const ned = h(
      "div",
      { class: "ned" },
      h(
        "div",
        { class: "tbar" },
        h("button", { class: "btn sm", onclick: () => fsDeleteCur() }, "Delete"),
        h("button", { class: "btn sm", onclick: () => cur && openApp("vormir", { note: cur }) }, "Ask VORMIR"),
        h("span", { style: "flex:1" }),
        st
      ),
      ttl,
      ta
    );

    const nn = h(
      "button",
      {
        class: "btn sm pri",
        style: "margin:6px 6px 0",
        onclick: () => {
          const n = fsAdd(uniq("notes", "Untitled.txt"), "file", "notes", "");
          logEv("NOTE_CREATED");
          select(n.id);
          ttl.focus();
          ttl.select();
        }
      },
      "+ New Note"
    );

    list.append(nn, search, h("div", { class: "scroll", style: "flex:1", id: "nl" + win.id }));
    win.body.append(h("div", { class: "notes" }, list, ned));

    const items = () => {
      let a = live("notes").filter(n => n.type === "file");
      if (extra && S.fs[extra] && !S.fs[extra].deleted && !a.some(n => n.id === extra)) {
        a = [S.fs[extra], ...a];
      }
      a.sort((x, y) => y.modified - x.modified);
      if (q) {
        const k = q.toLowerCase();
        a = a.filter(n => n.name.toLowerCase().includes(k) || n.content.toLowerCase().includes(k));
      }
      return a;
    };

    const nm = n => n.name.replace(/\.(txt|md)$/, "");

    function drawList() {
      const c = $("#nl" + win.id, win.body);
      c.innerHTML = "";
      const a = items();
      if (!a.length) c.append(h("div", { class: "empty" }, "No notes found."));
      a.forEach(n =>
        c.append(
          h(
            "button",
            {
              class: "it" + (cur === n.id ? " on" : ""),
              onclick: () => select(n.id),
              title: pathOf(n.id)
            },
            nm(n)
          )
        )
      );
    }

    function select(id) {
      flush();
      cur = id;
      const n = S.fs[id];
      if (!n) {
        cur = null;
        ttl.value = "";
        ta.value = "";
        ttl.disabled = ta.disabled = true;
        drawList();
        return;
      }
      ttl.disabled = ta.disabled = false;
      ttl.value = nm(n);
      ta.value = n.content;
      setTitle(win, "Notes - " + nm(n));
      st.textContent = pathOf(id);
      drawList();
    }

    function flush() {
      if (!svT) return;
      clearTimeout(svT);
      svT = 0;
      commit();
    }

    function commit() {
      const n = cur && S.fs[cur];
      if (!n) return;
      n.content = ta.value;
      const ext = (n.name.match(/\.(txt|md)$/) || [".txt"])[0];
      const t = ttl.value.trim() || "Untitled";
      const nextName = t + ext;
      if (nextName !== n.name) n.name = uniq(n.parent, nextName);
      n.modified = Date.now();
      save();
      emit("fs");
      st.textContent = `Saved ${fmtD(n.modified)} · ${ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0} words`;
    }

    const dirty = () => {
      st.textContent = "Saving…";
      clearTimeout(svT);
      svT = setTimeout(() => {
        svT = 0;
        commit();
      }, 450);
    };

    ta.addEventListener("input", dirty);
    ttl.addEventListener("input", dirty);

    function fsDeleteCur() {
      const n = cur && S.fs[cur];
      if (!n) return;
      clearTimeout(svT);
      svT = 0;
      sfx.err();
      fsDelete(cur);
      toast(n.name + " moved to the Graveyard.");
    }

    const f = () => {
      if (cur && (!S.fs[cur] || S.fs[cur].deleted)) {
        const a = items();
        select(a[0] ? a[0].id : null);
      } else {
        drawList();
      }
    };
    on("fs", f);

    const open = o => {
      if (o.file) {
        const n = S.fs[o.file];
        if (n && n.parent !== "notes") extra = o.file;
        select(o.file);
      }
    };

    if (opts.file) {
      open(opts);
    } else {
      const a = items();
      select(a[0] ? a[0].id : null);
    }

    return {
      open,
      close() {
        flush();
        bus.removeEventListener("fs", f);
      }
    };
  }
};
