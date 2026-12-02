"use strict";

/* ---------- Calendar & task manager ---------- */

const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const reminded = new Set();

APPS.calendar = {
  title: "Calendar",
  short: "Calendar",
  icon: "calendar",
  w: 640,
  h: 430,
  single: true,
  build(win) {
    const now = new Date();
    let y = now.getFullYear();
    let m = now.getMonth();
    let selD = null;

    const head = h("div", { class: "cal-h" });
    const cg = h("div", { class: "cg" });
    const list = h("div", { class: "scroll", style: "flex:1" });
    const lab = h("div", { style: "color:var(--lav);font-size:22px" });
    const ti = h("input", { class: "inp", placeholder: "New task…", "aria-label": "Task", style: "flex:1;min-width:100px" });
    const di = h("input", { class: "inp", type: "date", "aria-label": "Due date", value: ymd(now), style: "color-scheme:dark" });

    const add = () => {
      if (!ti.value.trim()) return;
      S.tasks.push({ id: uid(), t: ti.value.trim(), due: di.value || ymd(now), done: false });
      ti.value = "";
      save();
      draw();
      sfx.click();
    };
    ti.addEventListener("keydown", e => {
      if (e.key === "Enter") add();
    });

    win.body.append(
      h(
        "div",
        { class: "cal" },
        h("div", { class: "cal-m" }, head, cg),
        h(
          "div",
          { class: "cal-t" },
          h(
            "div",
            { style: "display:flex;justify-content:space-between;align-items:center" },
            lab,
            h(
              "button",
              {
                class: "btn sm",
                onclick: () => {
                  selD = null;
                  draw();
                }
              },
              "Show all"
            )
          ),
          h(
            "div",
            { style: "display:flex;gap:6px;flex-wrap:wrap" },
            ti,
            di,
            h("button", { class: "btn sm pri", onclick: add, "aria-label": "Add task", html: icon("plus") })
          ),
          list
        )
      )
    );

    function draw() {
      const first = new Date(y, m, 1);
      const dim = new Date(y, m + 1, 0).getDate();
      const off = (first.getDay() + 6) % 7;
      const td = ymd(now);

      head.innerHTML = "";
      head.append(
        h(
          "button",
          {
            class: "btn sm",
            "aria-label": "Previous month",
            onclick: () => {
              if (--m < 0) {
                m = 11;
                y--;
              }
              draw();
            }
          },
          "‹"
        ),
        h("span", {}, first.toLocaleDateString("en-GB", { month: "long", year: "numeric" })),
        h(
          "button",
          {
            class: "btn sm",
            "aria-label": "Next month",
            onclick: () => {
              if (++m > 11) {
                m = 0;
                y++;
              }
              draw();
            }
          },
          "›"
        )
      );

      cg.innerHTML = "";
      ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(d => cg.append(h("div", { class: "dw" }, d)));
      for (let i = 0; i < off; i++) cg.append(h("span"));

      for (let d = 1; d <= dim; d++) {
        const k = `${y}-${pad(m + 1)}-${pad(d)}`;
        cg.append(
          h(
            "button",
            {
              class: (k === td ? "td " : "") + (k === selD ? "sl " : "") + (S.tasks.some(t => t.due === k && !t.done) ? "hs" : ""),
              onclick: () => {
                selD = selD === k ? null : k;
                if (selD) di.value = k;
                draw();
              }
            },
            String(d)
          )
        );
      }

      let ts = S.tasks.slice().sort((a, b) => a.done - b.done || a.due.localeCompare(b.due));
      if (selD) ts = ts.filter(t => t.due === selD);
      lab.textContent = selD ? "Tasks · " + selD : "Tasks";
      list.innerHTML = "";

      if (!ts.length) {
        list.append(h("div", { class: "empty" }, selD ? "No tasks on this day." : "No tasks yet. Add one above."));
      }

      ts.forEach(t => {
        const late = !t.done && t.due < td;
        list.append(
          h(
            "div",
            { class: "task" + (t.done ? " done" : "") },
            h("button", {
              class: "chk" + (t.done ? " on" : ""),
              role: "checkbox",
              "aria-checked": t.done,
              "aria-label": "Mark complete",
              onclick: () => {
                t.done = !t.done;
                save();
                draw();
                sfx.click();
              },
              html: t.done ? icon("chk") : ""
            }),
            h(
              "span",
              {
                class: "tx",
                title: "Double-click to edit",
                ondblclick: () =>
                  askName(win, "Edit task", t.t, v => {
                    t.t = v;
                    save();
                    draw();
                  })
              },
              t.t
            ),
            h("span", { class: "due" + (late ? " late" : "") }, late ? "overdue · " + t.due : t.due),
            h(
              "button",
              {
                class: "x",
                "aria-label": "Delete task",
                onclick: () => {
                  S.tasks = S.tasks.filter(x => x !== t);
                  save();
                  draw();
                }
              },
              "✕"
            )
          )
        );
      });
    }

    const rem = () => {
      const td = ymd(new Date());
      S.tasks
        .filter(t => !t.done && t.due <= td && !reminded.has(t.id))
        .forEach(t => {
          reminded.add(t.id);
          toast((t.due < td ? "Overdue: " : "Due today: ") + t.t);
        });
    };

    draw();
    rem();
    const iv = setInterval(rem, 30000);
    return {
      close() {
        clearInterval(iv);
      }
    };
  }
};
