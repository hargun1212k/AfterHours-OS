"use strict";

/* ---------- System Settings ---------- */

APPS.settings = {
  title: "Settings",
  short: "Settings",
  icon: "settings",
  w: 560,
  h: 420,
  single: true,
  build(win) {
    let tab = "Appearance";
    let waiting = false;
    let rdT = 0;
    const nav = h("div", { class: "set-n" });
    const pn = h("div", { class: "set-p" });
    win.body.append(h("div", { class: "set" }, nav, pn));

    const tog = (l, k, cb) => {
      const b = h("button", {
        class: "tog" + (S.set[k] ? " on" : ""),
        role: "switch",
        "aria-label": l,
        "aria-checked": !!S.set[k],
        onclick: () => {
          S.set[k] = !S.set[k];
          applySet();
          save();
          emit("set");
          if (cb) cb(S.set[k]);
          draw();
        }
      });
      return h("div", { class: "row" }, l, b);
    };

    function draw() {
      nav.innerHTML = "";
      ["Appearance", "Sound", "System", "About"].forEach(t =>
        nav.append(
          h(
            "button",
            {
              class: t === tab ? "on" : "",
              onclick: () => {
                tab = t;
                draw();
              }
            },
            t
          )
        )
      );

      pn.innerHTML = "";

      if (tab === "Appearance") {
        pn.append(h("h3", {}, "WALLPAPER"));
        const w = h("div", { class: "walls" });
        WALLS.forEach((n, i) => {
          const lock = !S.set.u[i];
          const c = h("canvas", {});
          if (lock) {
            c.width = 320;
            c.height = 180;
          } else {
            paintWall(c, i);
            if (!wallImg()) waitForImg();
          }
          w.append(
            h(
              "button",
              {
                class: "wp" + (S.set.wall === i ? " on" : "") + (lock ? " lock" : ""),
                disabled: lock,
                title: lock ? "Locked. Explore the desktop to find it." : n,
                onclick: () => {
                  setWall(i);
                  draw();
                }
              },
              c,
              h("span", {}, lock ? "??? locked" : n)
            )
          );
        });
        pn.append(
          w,
          h("h3", {}, "SCREEN"),
          tog("CRT effects", "crt"),
          tog("Cursor trail", "trail"),
          h("div", { class: "row" }, "Scanline intensity", h("span", { class: "muted" }, Math.round(S.set.scan * 100) + "%")),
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
            }
          })
        );
      }

      if (tab === "Sound") {
        pn.append(
          h("h3", {}, "SOUND"),
          h("div", { class: "row" }, "Master volume", h("span", { class: "muted" }, Math.round(S.set.vol * 100) + "%")),
          h("input", {
            type: "range",
            min: 0,
            max: 100,
            value: Math.round(S.set.vol * 100),
            "aria-label": "Master volume",
            oninput: e => {
              setVol(e.target.value / 100);
              e.target.previousSibling.lastChild.textContent = e.target.value + "%";
            }
          }),
          tog("Sound effects", "sfx"),
          tog("Ambient mode (low-volume night sounds)", "ambient", v => ambient(v))
        );
      }

      if (tab === "System") {
        let sure = false;
        const used = (JSON.stringify(S).length / 1024).toFixed(1);
        pn.append(
          h("h3", {}, "SYSTEM"),
          h(
            "div",
            { class: "kv" },
            h("b", {}, "OS"),
            "AFTERHOURS OS v1.0.0",
            h("b", {}, "Edition"),
            "Browser Edition",
            h("b", {}, "Storage"),
            used + " KB of local browser storage",
            h("b", {}, "Files"),
            String(Object.values(S.fs).filter(n => !n.deleted && n.type === "file").length),
            h("b", {}, "Tasks"),
            String(S.tasks.length),
            h("b", {}, "Display"),
            innerWidth + " × " + innerHeight
          ),
          h("p", { class: "muted" }, "Resetting erases notes, files, tasks and settings stored in this browser. Nothing outside AFTERHOURS is touched.")
        );

        const b = h(
          "button",
          {
            class: "btn danger",
            onclick: () => {
              if (!sure) {
                sure = true;
                b.textContent = "Click again to erase everything";
                return;
              }
              lsDel();
              location.reload();
            }
          },
          "Reset local application data"
        );

        const rs = h(
          "button",
          {
            class: "btn",
            style: "margin-bottom:8px",
            onclick: () => {
              restartStory();
              rs.textContent = "Investigation restarted. The woman is back.";
            }
          },
          "Restart investigation (bring the woman back)"
        );

        pn.append(rs, b);
      }

      if (tab === "About") {
        pn.append(
          h("h3", {}, "ABOUT"),
          h(
            "p",
            {},
            "AFTERHOURS OS is a desktop that lives in your browser. It is a toy operating system with real tools inside: notes, files, tasks, a terminal, generative music and VORMIR."
          ),
          h("p", { class: "muted" }, "Everything is stored locally. The files here are virtual, and nothing can reach your actual computer."),
          h("div", { html: sized("bat", 100, 50) })
        );
      }
    }

    draw();
    /* Thumbnails are painted from the wallpaper image: repaint once it has loaded. */
    function waitForImg() {
      if (waiting || !WIMG) return;
      waiting = true;
      WIMG.addEventListener(
        "load",
        () => {
          waiting = false;
          redraw();
        },
        { once: true }
      );
    }

    /* Unlocks and wallpaper changes emit "set": refresh lock indicators immediately. */
    function redraw() {
      clearTimeout(rdT);
      rdT = setTimeout(() => {
        if (win.el.isConnected) draw();
      }, 40);
    }
    on("set", redraw);

    return {
      close() {
        clearTimeout(rdT);
        bus.removeEventListener("set", redraw);
      }
    };
  }
};
