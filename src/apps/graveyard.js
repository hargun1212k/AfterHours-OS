"use strict";

/* ---------- Graveyard (trash / restore / permanent bury) ---------- */

APPS.graveyard = {
  title: "Graveyard",
  short: "Graveyard",
  icon: "grave",
  w: 520,
  h: 380,
  single: true,
  build(win) {
    const list = h("div", { class: "scroll", style: "flex:1" });
    let sure = false;

    const empty = h(
      "button",
      {
        class: "btn sm danger",
        onclick: () => {
          const a = Object.values(S.fs).filter(n => n.deleted && !n.deletedWith);
          if (!a.length) return;
          if (!sure) {
            sure = true;
            empty.textContent = "Really bury all?";
            return;
          }
          a.forEach(n => fsPurge(n.id));
          blip(55, 0.5, "sine", 0.08);
          sure = false;
          empty.textContent = "Empty graveyard";
          toast("The graveyard is quiet again.");
        }
      },
      "Empty graveyard"
    );

    win.body.append(
      h(
        "div",
        { class: "gy" },
        h("div", { class: "tbar" }, h("span", { class: "muted", style: "flex:1" }, "Deleted files rest here until you restore or bury them."), empty),
        list
      )
    );

    function draw() {
      const a = Object.values(S.fs)
        .filter(n => n.deleted && !n.deletedWith)
        .sort((x, y) => y.deleted - x.deleted);
      list.innerHTML = "";
      if (!a.length) {
        list.append(
          h(
            "div",
            { class: "empty", style: "padding-top:50px" },
            h("div", { html: icon("ft_grave"), style: "width:64px;margin:0 auto 10px;opacity:.7" }),
            "No restless files. Yet."
          )
        );
        return;
      }

      a.forEach(n =>
        list.append(
          h(
            "div",
            { class: "gyrow" },
            h("span", { html: icon(fileIcon(n, true)), style: "display:contents" }),
            h(
              "div",
              { class: "n" },
              h("div", {}, n.name),
              h("div", { class: "muted", style: "font-size:16px" }, `from ${pathOf(n.origParent || n.parent)} · deleted ${fmtD(n.deleted)} · ${sz(n)}`)
            ),
            h(
              "button",
              {
                class: "btn sm",
                onclick: () => {
                  sfx.click();
                  fsRestore(n.id);
                  toast(n.name + " has returned.");
                }
              },
              "Restore"
            ),
            h(
              "button",
              {
                class: "btn sm danger",
                onclick: () => {
                  sfx.err();
                  fsPurge(n.id);
                }
              },
              "Bury"
            )
          )
        )
      );
    }

    const f = () => draw();
    on("fs", f);
    draw();

    return {
      close() {
        bus.removeEventListener("fs", f);
      }
    };
  }
};
