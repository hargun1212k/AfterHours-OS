"use strict";

/* ---------- Application bootstrap ---------- */

S = load();
if (!S.story || S.story.rv !== 15) {
  S.story = { intro: 0, c: {}, heard: 0, notified: 0, seen: {}, opened: 0, ended: 0, gone: 0, rv: 15 };
  S.vchats = S.vchats || [];
}

applySet();
bootInit();
setupTaskbar();
buildIcons();

on("clue", buildIcons);
on("fs", buildIcons);

addEventListener("beforeunload", () => {
  clearTimeout(svT);
  lsSet(JSON.stringify(S));
});

addEventListener("resize", layoutHot);
