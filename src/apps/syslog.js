"use strict";

/* ---------- System Log & clue tracker ---------- */

APPS.syslog = {
  title: "System Log",
  short: "System Log",
  icon: "log",
  w: 520,
  h: 400,
  single: true,
  build(win) {
    const list = h("div", { class: "scroll", style: "flex:1" });
    const pips = h("div", { class: "pips" });
    const cnt = h("span", { class: "muted" });

    win.body.append(
      h(
        "div",
        { class: "gy" },
        h(
          "div",
          { class: "tbar" },
          h("span", {}, "Hidden signs found"),
          pips,
          cnt,
          h("span", { style: "flex:1" }),
          h(
            "button",
            {
              class: "btn sm",
              onclick: () => {
                S.log = [];
                logEv("LOG_CLEARED");
              }
            },
            "Clear log"
          )
        ),
        list
      )
    );

    function draw() {
      const n = clueCount();
      pips.innerHTML = "";
      CLUES.forEach((k, i) => pips.append(h("i", { class: i < n ? "on" : "" })));
      cnt.textContent = n + " / 4" + (S.clues.decoded ? " · decoded" : "");
      list.innerHTML = "";
      if (!S.log.length) {
        list.append(h("div", { class: "empty" }, "Nothing logged yet."));
        return;
      }
      S.log
        .slice()
        .reverse()
        .forEach(e => list.append(h("div", { class: "logrow" }, h("time", {}, fmtD(e.t)), h("b", {}, e.e))));
    }

    const f = () => draw();
    on("log", f);
    on("clue", f);
    draw();

    return {
      close() {
        bus.removeEventListener("log", f);
        bus.removeEventListener("clue", f);
      }
    };
  }
};
