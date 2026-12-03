"use strict";

/* ---------- CHESS.EXE ----------
   A self-contained chess game for AFTERHOURS OS. The rules and the computer opponent live in
   chess-engine.js. This file is only the window. It never touches the story state, the system log,
   the clue system or VORMIR; the only thing it persists is the setup (S.chess). */

const CHX = chessEngineFactory();

const CHX_DEFAULTS = { mode: "cpu", diff: "medium", side: "white", hints: true, sound: true };
const chxCfg = () => {
  if (!S.chess || typeof S.chess !== "object") S.chess = {};
  for (const k in CHX_DEFAULTS) if (S.chess[k] === undefined) S.chess[k] = CHX_DEFAULTS[k];
  return S.chess;
};

/* ----- engraved pieces: 45x45 art, coloured by CSS (.w / .b) ----- */
const CHX_NAMES = ["", "pawn", "knight", "bishop", "rook", "queen", "king"];
const CHX_BASE =
  '<rect class="f o" x="10.5" y="33" width="24" height="4" rx="1.2"/><rect class="f o" x="8" y="36.5" width="29" height="4.5" rx="1.2"/><path class="e" d="M11 38.7 H34"/>';
const CHX_ART = {
  1: '<path class="f o" d="M16 33.5 C16 27 20 24.5 20.6 21 H24.4 C25 24.5 29 27 29 33.5 Z"/><ellipse class="f o" cx="22.5" cy="20" rx="7" ry="2.3"/><circle class="f o" cx="22.5" cy="13.2" r="5"/><path class="e" d="M19.6 31 C19.9 28.5 21 26.5 21.6 24.2"/><path class="e" d="M19.4 12.2 A3.3 3.3 0 0 1 22.2 9.8"/>',
  2: '<path class="f o" d="M13 33.5 C13 28 14.6 23.5 18.6 20.8 C16.6 20.8 14.4 22.4 12.6 25.4 C11.2 22 12.8 17.2 17 13.2 L16.2 8 L20.4 10.8 C22 9.7 24.2 9.2 26.6 9.8 C32.4 11.4 34.6 18.4 33 25.4 C32.4 28.6 32.2 31 32.2 33.5 Z"/><circle class="e" cx="21.6" cy="15.2" r="1.1"/><path class="e" d="M27 12 C29.6 15 30.8 19.5 29.8 25.5"/><path class="e" d="M13.6 24.6 L15.4 24.2"/><path class="e" d="M17.4 28.5 C20 27.5 22.5 27.5 24.8 28.4"/>',
  3: '<path class="f o" d="M17 33.5 C17.6 29 20.2 27 20.2 24.2 H24.8 C24.8 27 27.4 29 28 33.5 Z"/><ellipse class="f o" cx="22.5" cy="24.2" rx="7.2" ry="2"/><path class="f o" d="M22.5 8.6 C28 12 29.8 17.4 27.2 22 C26 23.6 19 23.6 17.8 22 C15.2 17.4 17 12 22.5 8.6 Z"/><circle class="f o" cx="22.5" cy="6.4" r="2.2"/><path class="e" d="M21.4 12.4 L25.2 17.2"/><path class="e" d="M24.6 11.6 C26.6 14.4 26.8 17.4 25.6 19.8"/>',
  4: '<path class="f o" d="M15.2 17 L14 33.5 H31 L29.8 17 Z"/><rect class="f o" x="12.8" y="14.2" width="19.4" height="3.4" rx=".8"/><path class="f o" d="M12.8 14.2 V8 H17.4 V10.8 H20.4 V8 H24.6 V10.8 H27.6 V8 H32.2 V14.2 Z"/><path class="e" d="M19 19.5 V31 M22.5 19.5 V31 M26 19.5 V31"/><path class="e" d="M13.6 12.4 H31.4"/>',
  5: '<path class="f o" d="M14 33.5 C15 29 17.2 25.6 16.2 21.2 H28.8 C27.8 25.6 30 29 31 33.5 Z"/><rect class="f o" x="12.6" y="18.2" width="19.8" height="3.4" rx=".9"/><path class="f o" d="M12.6 18.2 L8.4 10.4 L14 15.4 L15.6 7.8 L19.2 14.6 L22.5 6.4 L25.8 14.6 L29.4 7.8 L31 15.4 L36.6 10.4 L32.4 18.2 Z"/><circle class="f o" cx="8.2" cy="9.4" r="1.7"/><circle class="f o" cx="15.6" cy="6.6" r="1.7"/><circle class="f o" cx="22.5" cy="5.2" r="1.7"/><circle class="f o" cx="29.4" cy="6.6" r="1.7"/><circle class="f o" cx="36.8" cy="9.4" r="1.7"/><path class="e" d="M19.6 24 C19.8 27.2 18.8 29.6 18.4 31.4"/>',
  6: '<path class="f o" d="M15 33.5 C15 29 17.4 26 17 22.4 H28 C27.6 26 30 29 30 33.5 Z"/><path class="f o" d="M12.4 22.4 C11.4 15.4 16 11.6 22.5 11.6 C29 11.6 33.6 15.4 32.6 22.4 Z"/><rect class="f o" x="21" y="2.4" width="3" height="9.8" rx=".6"/><rect class="f o" x="18" y="5.2" width="9" height="3" rx=".6"/><path class="e" d="M16.2 19.8 C16.4 16.8 18.2 14.8 20.8 14"/><path class="e" d="M20.2 25 C20.4 28 19.4 30 19 31.6"/>'
};
const chxPiece = t => '<svg viewBox="0 0 45 45" aria-hidden="true">' + CHX_BASE + CHX_ART[t] + "</svg>";
const chxPc = p => '<span class="chx-pc ' + (p > 0 ? "w" : "b") + '">' + chxPiece(Math.abs(p)) + "</span>";

/* ----- small control icons ----- */
const CHX_ICO = {
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 L13 8 L4 13.5 Z" fill="currentColor"/></svg>',
  undo: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5 L3 7 L6.5 10.5"/><path d="M3.5 7 H9.5 A3.5 3.5 0 0 1 9.5 14 H6"/></svg>',
  restart: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8 A5 5 0 1 1 11.2 4.2"/><path d="M13.2 2 V5 H10.2"/></svg>',
  flip: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 5.5 H13 M10.5 3 L13 5.5 L10.5 8"/><path d="M13.5 10.5 H3 M5.5 8 L3 10.5 L5.5 13"/></svg>',
  flag: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 14 V2.5"/><path d="M3.5 3 H12 L10 6 L12 9 H3.5" fill="currentColor" fill-opacity=".35"/></svg>',
  draw: '<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8 L4.5 5 L8 6.5 L11.5 5 L14.5 8"/><path d="M4.5 5 V11 L7 13 L9 11.5 L11.5 13 L11.5 5"/></svg>'
};

/* ----- the lonely king in the window (left panel art) ----- */
const CHX_SCENE =
  '<svg viewBox="0 0 180 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
  '<defs><linearGradient id="chxg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a241b"/><stop offset="1" stop-color="#0b0908"/></linearGradient>' +
  '<radialGradient id="chxg2" cx=".72" cy=".25" r=".6"><stop offset="0" stop-color="#8d8672" stop-opacity=".55"/><stop offset="1" stop-color="#8d8672" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="chxg3" cx=".5" cy=".5" r=".75"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient></defs>' +
  '<rect width="180" height="130" fill="url(#chxg1)"/><rect width="180" height="130" fill="url(#chxg2)"/>' +
  '<g fill="#6f6a58" fill-opacity=".38" stroke="#1a1612" stroke-width="2"><rect x="108" y="8" width="26" height="30"/><rect x="136" y="8" width="26" height="30"/><rect x="108" y="40" width="26" height="30"/><rect x="136" y="40" width="26" height="30"/></g>' +
  '<path d="M96 76 L116 76 L146 130 L70 130 Z" fill="#8d8672" fill-opacity=".1"/>' +
  '<g transform="translate(22 22) scale(2.1)" fill="#0a0806" stroke="#3a3326" stroke-width=".9">' +
  '<rect x="21" y="2.4" width="3" height="9.8"/><rect x="18" y="5.2" width="9" height="3"/>' +
  '<path d="M12.4 22.4 C11.4 15.4 16 11.6 22.5 11.6 C29 11.6 33.6 15.4 32.6 22.4 Z"/>' +
  '<path d="M15 33.5 C15 29 17.4 26 17 22.4 H28 C27.6 26 30 29 30 33.5 Z"/>' +
  '<rect x="10.5" y="33" width="24" height="4" rx="1.2"/><rect x="8" y="36.5" width="29" height="4.5" rx="1.2"/></g>' +
  '<rect y="104" width="180" height="26" fill="#000" fill-opacity=".4"/><rect width="180" height="130" fill="url(#chxg3)"/></svg>';

/* ----- the sound of a move: restrained, and silent when the OS sound effects are off ----- */
function chxSound(kind) {
  if (!chxCfg().sound) return;
  if (kind === "move") blip(300, 0.05, "triangle", 0.05);
  else if (kind === "capture") {
    blip(170, 0.08, "square", 0.05);
    setTimeout(() => blip(120, 0.07, "triangle", 0.04), 40);
  } else if (kind === "castle") {
    blip(300, 0.05, "triangle", 0.05);
    setTimeout(() => blip(380, 0.05, "triangle", 0.05), 70);
  } else if (kind === "check") blip(95, 0.28, "sawtooth", 0.04);
  else if (kind === "end") {
    blip(70, 0.5, "sine", 0.08);
    setTimeout(() => blip(55, 0.6, "sine", 0.06), 220);
  }
}

/* Builds the search worker from the engine's own source, so it works on file:// and needs no extra file. */
function chxWorker() {
  try {
    const src =
      "const E=(" + chessEngineFactory.toString() + ")();" +
      "onmessage=function(e){var d=e.data,r=null;try{var p=new E.Pos();p.setFen(d.fen);d.moves.forEach(function(m){p.make(m)});r=E.think(p,d.level,1);}catch(err){r={error:String(err)}}postMessage({id:d.id,result:r});};";
    const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
    const w = new Worker(url);
    w._url = url;
    return w;
  } catch (e) {
    return null;
  }
}

APPS.chess = {
  title: "CHESS.EXE",
  short: "Chess",
  icon: "chess",
  w: 1000,
  h: 664,
  single: true,
  build(win) {
    const E = CHX;
    const cfg = chxCfg();
    const pos = new E.Pos();

    /* ----- game state ----- */
    let mode = cfg.mode, diff = cfg.diff, humanSide = cfg.side === "black" ? -1 : 1;
    let started = false, result = null, claim = "", note = "", noteT = 0;
    let hist = [], keys = [], startFen = E.START_FEN, lastMove = 0;
    let sel = -1, targets = [], pending = null, flipped = false, focusI = 60;
    let thinking = false, token = 0, worker = null, usedWorker = false, drawPrompt = false, resignArm = 0, menuOpen = "";
    const timers = [];

    /* ----- DOM ----- */
    const root = h("div", { class: "chx" });
    const cells = [];
    const selMode = h("select", { class: "chx-sel", "aria-label": "Mode" },
      h("option", { value: "cpu" }, "vs Computer"), h("option", { value: "two" }, "Two Players"));
    const selDiff = h("select", { class: "chx-sel", "aria-label": "Difficulty" },
      h("option", { value: "easy" }, "Easy"), h("option", { value: "medium" }, "Medium"), h("option", { value: "hard" }, "Hard"));
    const selSide = h("select", { class: "chx-sel", "aria-label": "Play as" },
      h("option", { value: "white" }, "White"), h("option", { value: "black" }, "Black"));
    selMode.value = mode; selDiff.value = diff; selSide.value = cfg.side;

    const btn = (cls, ico, label, fn) =>
      h("button", { class: "chx-btn " + cls, type: "button", onclick: fn, html: (ico ? CHX_ICO[ico] : "") + "<span>" + label + "</span>" });
    const bNew = btn("pri", "play", "New Game", () => startGame());
    const bUndo = btn("", "undo", "Undo Move", () => undo());
    const bRestart = btn("", "restart", "Restart", () => restart());
    const bFlip = btn("", "flip", "Flip Board", () => flip());
    const bResign = btn("", "flag", "Resign", () => resign());
    const bDraw = btn("", "draw", "Offer Draw", () => offerDraw());
    const bStart = btn("start", "play", "Start Game", () => startGame());

    const menuBar = h("div", { class: "chx-menu", role: "menubar" });
    const filesTop = h("div", { class: "chx-files" }), filesBot = h("div", { class: "chx-files" });
    const ranksL = h("div", { class: "chx-ranks" }), ranksR = h("div", { class: "chx-ranks" });
    const board = h("div", { class: "chx-board", role: "grid", "aria-label": "Chess board" });
    const bwrap = h("div", { class: "chx-bwrap" },
      h("i"), filesTop, h("i"), ranksL, board, ranksR, h("i"), filesBot, h("i"));
    const center = h("section", { class: "chx-center" }, bwrap);

    for (let i = 0; i < 64; i++) {
      const c = h("button", {
        class: "chx-sq", type: "button", tabindex: i === focusI ? "0" : "-1", role: "gridcell",
        onclick: () => clickSq(i),
        onkeydown: e => keySq(e, i)
      });
      cells.push(c);
      board.append(c);
    }

    const turnDot = h("i", { class: "chx-dot2" });
    const turnTxt = h("span", {});
    const statTxt = h("div", { class: "chx-stat", "aria-live": "polite" });
    const claimBtn = h("button", { class: "chx-btn chx-claim", type: "button", onclick: () => claimDraw(), html: CHX_ICO.draw + "<span>Claim Draw</span>" });
    const promptBox = h("div", { class: "chx-prompt" });
    const histBox = h("div", { class: "chx-hist scroll", "aria-label": "Move history" });
    const capW = h("span", { class: "chx-capl" }), capB = h("span", { class: "chx-capl" });

    const panel = (title, ...kids) => h("section", { class: "chx-panel" }, h("div", { class: "chx-h" }, title), ...kids);
    const left = h("aside", { class: "chx-left" },
      h("div", { class: "chx-art" }, h("div", { html: CHX_SCENE }), h("div", { class: "chx-logo" }, h("b", {}, "CHESS.EXE"), h("small", {}, "v1.0"))),
      h("div", { class: "chx-ctl" }, bNew, bUndo, bRestart, bFlip, bResign, bDraw),
      h("div", { class: "chx-quote" }, "\u201CSome games", h("br"), "are never truly over.\u201D"));
    const right = h("aside", { class: "chx-right" },
      panel("GAME SETUP",
        h("label", { class: "chx-row" }, h("span", {}, "Mode:"), selMode),
        h("label", { class: "chx-row" }, h("span", {}, "Difficulty:"), selDiff),
        h("label", { class: "chx-row" }, h("span", {}, "Play as:"), selSide),
        bStart),
      panel("GAME INFO",
        h("div", { class: "chx-info" }, h("div", { class: "chx-turn" }, turnDot, turnTxt), statTxt, claimBtn, promptBox),
        h("div", { class: "chx-photo", "aria-hidden": "true" })),
      panel("MOVE HISTORY", histBox),
      panel("CAPTURED PIECES",
        h("div", { class: "chx-capbox scroll" },
          h("div", { class: "chx-cap" }, h("b", {}, "White:"), capW),
          h("div", { class: "chx-cap" }, h("b", {}, "Black:"), capB))));

    const modal = h("div", { class: "chx-modal", hidden: true });
    root.append(menuBar, h("div", { class: "chx-main" }, left, center, right), modal);
    win.body.append(root);

    /* ----- helpers ----- */
    const sqAt = i => {
      const row = i >> 3, col = i & 7;
      return flipped ? row * 8 + (7 - col) : (7 - row) * 8 + col;
    };
    const sideName = s => (s === 1 ? "White" : "Black");
    const canMove = () => started && !result && !thinking && !drawPrompt && (mode === "two" || pos.turn === humanSide);
    const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const say = (t, ms) => {
      note = t;
      clearTimeout(noteT);
      noteT = later(() => { note = ""; renderStatus(); }, ms || 3200);
      renderStatus();
    };
    const save2 = () => save();

    /* ----- end-of-game detection ----- */
    function finish(r) {
      result = r;
      sel = -1; targets = []; pending = null; drawPrompt = false; thinking = false; claim = "";
      cancelThinking();
      chxSound("end");
    }

    function evaluateEnd() {
      claim = "";
      if (result) return;
      const st = pos.status();
      if (st.checkmate) {
        finish({ kind: "mate", winner: -pos.turn, text: "Checkmate. " + sideName(-pos.turn) + " wins.", sub: "The board falls silent." });
        return;
      }
      if (st.stalemate) { finish({ kind: "stalemate", winner: 0, text: "Stalemate. The game is drawn.", sub: "Nothing left to move." }); return; }
      if (st.insufficient) { finish({ kind: "insufficient", winner: 0, text: "Draw. Insufficient material.", sub: "Neither side can mate." }); return; }
      const reps = keys.filter(k => k === keys[keys.length - 1]).length;
      if (reps >= 5) { finish({ kind: "auto", winner: 0, text: "Draw. Fivefold repetition.", sub: "" }); return; }
      if (pos.half >= 150) { finish({ kind: "auto", winner: 0, text: "Draw. Seventy-five-move rule.", sub: "" }); return; }
      if (reps >= 3) claim = "threefold repetition";
      else if (pos.half >= 100) claim = "fifty-move rule";
    }

    /* ----- moves ----- */
    function doMove(m) {
      const side = pos.turn, to = (m >> 6) & 63, flag = m >>> 16;
      const cap = flag & E.F_EP ? -side * E.P : pos.b[to];
      const san = pos.san(m);
      pos.make(m);
      hist.push({ m, san, side, cap });
      keys.push(pos.repKey());
      lastMove = m; sel = -1; targets = []; pending = null; drawPrompt = false; note = "";
      evaluateEnd();
      const check = pos.inCheck(pos.turn);
      chxSound(result ? "end" : check ? "check" : flag & E.F_CASTLE ? "castle" : cap ? "capture" : "move");
      renderAll();
      if (!result && mode === "cpu" && pos.turn !== humanSide) computerTurn();
    }

    function clickSq(i) {
      focusI = i;
      if (!canMove() || pending) { renderBoard(); return; }
      const s = sqAt(i);
      if (sel >= 0) {
        const ms = targets.filter(m => ((m >> 6) & 63) === s);
        if (ms.length > 1) { pending = { moves: ms }; renderBoard(); return; }
        if (ms.length === 1) { doMove(ms[0]); return; }
      }
      if (pos.b[s] * pos.turn > 0) {
        sel = s;
        targets = pos.legalMoves().filter(m => (m & 63) === s);
      } else {
        sel = -1; targets = [];
      }
      renderBoard();
    }

    function keySq(e, i) {
      const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d === undefined) return;
      e.preventDefault();
      const r = (i >> 3) + (d === -8 ? -1 : d === 8 ? 1 : 0), c = (i & 7) + (d === -1 ? -1 : d === 1 ? 1 : 0);
      if (r < 0 || r > 7 || c < 0 || c > 7) return;
      focusI = r * 8 + c;
      renderBoard();
      cells[focusI].focus();
    }

    function choosePromotion(code) {
      if (!pending) return;
      const m = pending.moves.find(x => ((x >> 12) & 7) === code);
      pending = null;
      if (m) doMove(m);
      else renderBoard();
    }

    /* ----- the computer ----- */
    function cancelThinking() {
      token++;
      thinking = false;
      if (worker) { worker.terminate(); if (worker._url) URL.revokeObjectURL(worker._url); worker = null; }
    }

    function searchLocal(req) {
      const p = new E.Pos();
      p.setFen(req.fen);
      req.moves.forEach(m => p.make(m));
      return E.think(p, req.level, 0.5);
    }

    function askEngine(my) {
      return new Promise(res => {
        const req = { id: my, fen: startFen, moves: hist.map(x => x.m), level: diff };
        if (!worker) worker = chxWorker();
        if (worker) {
          worker.onmessage = ev => { if (ev.data && ev.data.id === my) { usedWorker = true; res(ev.data.result); } };
          worker.onerror = () => { worker = null; res(searchLocal(req)); };
          worker.postMessage(req);
        } else {
          later(() => res(searchLocal(req)), 30);
        }
      });
    }

    function computerTurn() {
      if (!started || result || thinking) return;
      if (claim && E.evaluate(pos) <= -150) {
        finish({ kind: "claim", winner: 0, text: "Draw claimed by the machine (" + claim + ").", sub: "" });
        renderAll();
        return;
      }
      thinking = true;
      const my = ++token;
      renderStatus(); renderControls(); renderBoard();
      const t0 = Date.now();
      askEngine(my).then(r => {
        if (my !== token) return;
        later(() => {
          if (my !== token) return;
          thinking = false;
          const legal = pos.legalMoves();
          let m = r && r.move;
          if (!m || !legal.includes(m)) {
            console.error("CHESS.EXE: engine returned no legal move", r);
            m = legal[(Math.random() * legal.length) | 0];
          }
          if (m) doMove(m);
          else renderAll();
        }, Math.max(0, 450 - (Date.now() - t0)));
      });
    }

    /* ----- game control ----- */
    function beginGame(fen) {
      cancelThinking();
      startFen = fen;
      pos.setFen(fen);
      hist = []; keys = [pos.repKey()]; result = null; claim = ""; note = "";
      sel = -1; targets = []; pending = null; drawPrompt = false; lastMove = 0; resignArm = 0;
      started = true;
      evaluateEnd();
      renderAll();
      if (!result && mode === "cpu" && pos.turn !== humanSide) computerTurn();
    }

    function startGame() {
      mode = selMode.value; diff = selDiff.value;
      humanSide = selSide.value === "black" ? -1 : 1;
      cfg.mode = mode; cfg.diff = diff; cfg.side = selSide.value;
      save2();
      flipped = mode === "cpu" && humanSide === -1;
      beginGame(E.START_FEN);
    }

    function restart() {
      if (!started) return;
      flipped = mode === "cpu" && humanSide === -1;
      beginGame(E.START_FEN);
    }

    function minPlies() { return mode === "cpu" && humanSide === -1 ? 1 : 0; }
    function canUndo() {
      if (!started) return false;
      if (result && (result.kind === "resign" || result.kind === "agreed" || result.kind === "claim")) return true;
      return hist.length > minPlies();
    }

    function undo() {
      if (!canUndo()) return;
      cancelThinking();
      if (result && (result.kind === "resign" || result.kind === "agreed" || result.kind === "claim")) {
        result = null;
        evaluateEnd();
        say("Result withdrawn. The game goes on.");
        renderAll();
        if (!result && mode === "cpu" && pos.turn !== humanSide) computerTurn();
        return;
      }
      result = null;
      const pop = () => { pos.undo(); hist.pop(); keys.pop(); };
      pop();
      if (mode === "cpu") while (pos.turn !== humanSide && hist.length > 0) pop();
      lastMove = hist.length ? hist[hist.length - 1].m : 0;
      sel = -1; targets = []; pending = null; drawPrompt = false; note = "";
      evaluateEnd();
      renderAll();
      if (!result && mode === "cpu" && pos.turn !== humanSide) computerTurn();
    }

    function flip() { flipped = !flipped; renderBoard(); renderLabels(); }

    function resign() {
      if (!started || result) return;
      if (!resignArm || Date.now() - resignArm > 3500) {
        resignArm = Date.now();
        renderControls();
        later(() => { resignArm = 0; renderControls(); }, 3600);
        return;
      }
      resignArm = 0;
      const side = mode === "cpu" ? humanSide : pos.turn;
      finish({ kind: "resign", winner: -side, text: sideName(side) + " resigns. " + sideName(-side) + " wins.", sub: "" });
      renderAll();
    }

    function offerDraw() {
      if (!started || result || thinking) return;
      if (mode === "two") { drawPrompt = true; sel = -1; targets = []; renderAll(); return; }
      const mine = -humanSide;
      const ev = pos.turn === mine ? E.evaluate(pos) : -E.evaluate(pos);
      const limit = diff === "easy" ? 50 : diff === "medium" ? 0 : -30;
      if (ev <= limit) {
        finish({ kind: "agreed", winner: 0, text: "Draw agreed.", sub: "The machine accepts." });
        renderAll();
      } else {
        say("The machine declines your offer.");
      }
    }

    function answerDraw(accept) {
      drawPrompt = false;
      if (accept) finish({ kind: "agreed", winner: 0, text: "Draw agreed.", sub: "" });
      else say("Draw declined.");
      renderAll();
    }

    function claimDraw() {
      if (!started || result || !claim) return;
      finish({ kind: "claim", winner: 0, text: "Draw claimed (" + claim + ").", sub: "" });
      renderAll();
    }

    /* ----- rendering ----- */
    function renderLabels() {
      const fs = flipped ? "hgfedcba" : "abcdefgh", rs = flipped ? "12345678" : "87654321";
      const f = [...fs].map(c => "<span>" + c + "</span>").join(""), r = [...rs].map(c => "<span>" + c + "</span>").join("");
      filesTop.innerHTML = f; filesBot.innerHTML = f; ranksL.innerHTML = r; ranksR.innerHTML = r;
    }

    function renderBoard() {
      const inChk = started && pos.inCheck(pos.turn), ksq = pos.ksq[pos.turn === 1 ? 0 : 1];
      const lmFrom = lastMove ? lastMove & 63 : -1, lmTo = lastMove ? (lastMove >> 6) & 63 : -1;
      const hints = cfg.hints;
      const dest = new Map();
      targets.forEach(m => dest.set((m >> 6) & 63, m));
      const play = canMove();
      root.classList.toggle("play", play);
      for (let i = 0; i < 64; i++) {
        const s = sqAt(i), p = pos.b[s], c = cells[i];
        const isDest = hints && sel >= 0 && dest.has(s);
        const capture = isDest && (p !== 0 || (dest.get(s) >>> 16 & E.F_EP));
        let cls = "chx-sq " + (((s >> 3) + (s & 7)) & 1 ? "lt" : "dk");
        if (s === sel) cls += " sel";
        if (s === lmFrom || s === lmTo) cls += " lm";
        if (inChk && s === ksq) cls += " chk";
        if (isDest) cls += capture ? " tgt cap" : " tgt";
        c.className = cls;
        const key = p + "|" + (isDest && !capture ? 1 : 0);
        if (c._k !== key) {
          c._k = key;
          c.innerHTML = p ? chxPc(p) : isDest && !capture ? '<i class="chx-hint"></i>' : "";
        }
        c.setAttribute("aria-label", E.sqName(s) + (p ? ", " + (p > 0 ? "white " : "black ") + CHX_NAMES[Math.abs(p)] : ", empty"));
        c.dataset.sq = E.sqName(s);
        c.tabIndex = i === focusI ? 0 : -1;
      }
      const old = board.querySelector(".chx-promo");
      if (old) old.remove();
      if (pending) {
        const side = pos.turn;
        const opts = [[E.Q, "Queen"], [E.R, "Rook"], [E.B, "Bishop"], [E.N, "Knight"]];
        board.append(
          h("div", { class: "chx-promo", role: "dialog", "aria-label": "Choose promotion piece" },
            h("div", {}, h("b", {}, "PROMOTE PAWN TO"),
              h("div", { class: "chx-pchoice" },
                ...opts.map(([code, name]) =>
                  h("button", { type: "button", class: "chx-pbtn", "data-promo": name.toLowerCase(), "aria-label": name, onclick: () => choosePromotion(code), html: chxPc(side * code) + "<span>" + name + "</span>" }))),
              h("button", { type: "button", class: "chx-pcancel", onclick: () => { pending = null; renderBoard(); } }, "Cancel"))));
      }
    }

    function capturedHtml(by) {
      const arr = hist.filter(x => x.side === by && x.cap).map(x => x.cap).sort((a, b) => Math.abs(b) - Math.abs(a));
      const vals = [0, 1, 3, 3, 5, 9, 0];
      const mat = hist.reduce((t, x) => t + (x.cap ? (x.side === by ? 1 : 0) * vals[Math.abs(x.cap)] : 0), 0);
      return { arr, mat };
    }

    function renderCaptured() {
      const w = capturedHtml(1), b = capturedHtml(-1);
      const adv = w.mat - b.mat;
      const fill = (el, d, plus) => {
        el.innerHTML = d.arr.length ? d.arr.map(p => '<span class="chx-ci ' + (p > 0 ? "w" : "b") + '">' + chxPiece(Math.abs(p)) + "</span>").join("") + (plus > 0 ? '<em class="chx-plus">+' + plus + "</em>" : "") : "\u2014";
      };
      fill(capW, w, adv); fill(capB, b, -adv);
    }

    function renderHistory() {
      let html = "";
      for (let i = 0; i < hist.length; i += 2) {
        const cur = k => (k === hist.length - 1 ? " cur" : "");
        html += '<div class="chx-mv"><span class="n">' + (i / 2 + 1) + ".</span><span class=\"m" + cur(i) + '">' + hist[i].san + "</span>" +
          (hist[i + 1] ? '<span class="m' + cur(i + 1) + '">' + hist[i + 1].san + "</span>" : "<span></span>") + "</div>";
      }
      histBox.innerHTML = html;
      histBox.scrollTop = histBox.scrollHeight;
    }

    function renderStatus() {
      const t = pos.turn;
      turnDot.className = "chx-dot2 " + (t === 1 ? "w" : "b");
      turnTxt.textContent = !started ? "Turn: \u2014" : result ? "Game over" : "Turn: " + sideName(t) + (mode === "cpu" ? (t === humanSide ? " (you)" : " (machine)") : "");
      let s, sub = "";
      if (!started) s = "Ready";
      else if (result) { s = result.text; sub = result.sub; }
      else if (note) s = note;
      else if (thinking) s = "Opponent is thinking\u2026";
      else if (drawPrompt) s = sideName(t) + " offers a draw.";
      else if (pos.inCheck(t)) s = "Check! " + sideName(t) + " must respond.";
      else s = mode === "cpu" ? (t === humanSide ? "Your move." : "Waiting\u2026") : sideName(t) + " to move.";
      statTxt.innerHTML = "";
      statTxt.append(h("span", { class: "chx-s1" + (result ? " end" : thinking ? " think" : "") }, s));
      if (sub) statTxt.append(h("span", { class: "chx-s2" }, sub));
      if (!result && claim && !drawPrompt) statTxt.append(h("span", { class: "chx-s2" }, "Draw claim available: " + claim + "."));
      claimBtn.hidden = !(started && !result && claim);
      promptBox.innerHTML = "";
      if (drawPrompt && !result) {
        promptBox.append(
          h("div", {}, sideName(t) + " offers a draw. " + sideName(-t) + ", do you accept?"),
          h("div", { class: "chx-pbtns" },
            h("button", { type: "button", class: "chx-btn", "data-act": "accept-draw", onclick: () => answerDraw(true) }, "Accept"),
            h("button", { type: "button", class: "chx-btn", "data-act": "decline-draw", onclick: () => answerDraw(false) }, "Decline")));
      }
    }

    function renderControls() {
      const live = started && !result;
      bUndo.disabled = !canUndo();
      bRestart.disabled = !started;
      bResign.disabled = !live;
      bDraw.disabled = !live || thinking;
      const lab = bResign.querySelector("span");
      const armed = resignArm && Date.now() - resignArm <= 3500;
      lab.textContent = armed ? "Confirm Resign?" : "Resign";
      bResign.classList.toggle("armed", !!armed);
      selSide.disabled = selMode.value === "two";
      selDiff.disabled = selMode.value === "two";
      root.classList.toggle("thinking", thinking);
    }

    function renderAll() {
      renderBoard(); renderHistory(); renderCaptured(); renderStatus(); renderControls(); renderLabels();
    }

    selMode.addEventListener("change", renderControls);

    /* ----- menus, help ----- */
    const closeModal = () => { modal.hidden = true; modal.innerHTML = ""; };
    function showModal(title, ...kids) {
      modal.innerHTML = "";
      modal.append(h("div", { class: "chx-mbox", role: "dialog", "aria-label": title },
        h("div", { class: "chx-h" }, title), ...kids,
        h("button", { type: "button", class: "chx-btn chx-mclose", onclick: closeModal }, "Close")));
      modal.hidden = false;
      const cb = modal.querySelector(".chx-mclose");
      if (cb) cb.focus();
    }
    const MENUS = {
      File: [
        ["New Game", () => startGame()],
        ["Restart", () => restart(), () => !started],
        ["Close CHESS.EXE", () => closeWin(win)]
      ],
      Game: [
        ["Undo Move", () => undo(), () => !canUndo()],
        ["Flip Board", () => flip()],
        ["Resign", () => resign(), () => !started || !!result],
        ["Offer Draw", () => offerDraw(), () => !started || !!result || thinking],
        ["Claim Draw", () => claimDraw(), () => !(started && !result && claim)]
      ],
      Options: [
        ["Show legal moves", () => { cfg.hints = !cfg.hints; save2(); renderBoard(); }, null, () => cfg.hints],
        ["Sound", () => { cfg.sound = !cfg.sound; save2(); }, null, () => cfg.sound]
      ],
      Help: [
        ["How to play", () => showModal("HOW TO PLAY",
          h("div", { class: "chx-mtxt" },
            h("p", {}, "Press Start Game. Click a piece to see where it can go, then click the destination."),
            h("p", {}, "Castle by moving the king two squares. Capture en passant by moving a pawn diagonally behind a pawn that just advanced two squares."),
            h("p", {}, "A pawn reaching the far rank is promoted: choose Queen, Rook, Bishop or Knight."),
            h("p", {}, "A draw can be claimed after threefold repetition or fifty moves without a capture or pawn move. Fivefold repetition and seventy-five moves end the game on their own.")))],
        ["About CHESS.EXE", () => showModal("ABOUT", h("div", { class: "chx-mtxt" }, h("p", {}, "CHESS.EXE v1.0"), h("p", {}, "Full rules. A computer opponent that lives entirely in this machine. No network, no accounts."), h("p", { class: "dim" }, "Some games are never truly over.")))]
      ]
    };
    function renderMenu() {
      menuBar.innerHTML = "";
      Object.keys(MENUS).forEach(name => {
        const wrap = h("div", { class: "chx-mi" + (menuOpen === name ? " open" : "") },
          h("button", { type: "button", class: "chx-mb", "aria-haspopup": "true", "aria-expanded": String(menuOpen === name),
            onclick: e => { e.stopPropagation(); menuOpen = menuOpen === name ? "" : name; renderMenu(); } }, name));
        if (menuOpen === name) {
          wrap.append(h("div", { class: "chx-dd", role: "menu" },
            ...MENUS[name].map(([label, fn, dis, chk]) =>
              h("button", { type: "button", role: "menuitem", class: "chx-di", disabled: !!(dis && dis()),
                onclick: e => { e.stopPropagation(); menuOpen = ""; renderMenu(); fn(); } },
                h("span", { class: "k" }, chk ? (chk() ? "\u2713" : "") : ""), label))));
        }
        menuBar.append(wrap);
      });
    }
    root.addEventListener("pointerdown", e => {
      if (menuOpen && !e.target.closest(".chx-mi")) { menuOpen = ""; renderMenu(); }
    });
    root.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if (!modal.hidden) closeModal();
      else if (pending) { pending = null; renderBoard(); }
      else if (menuOpen) { menuOpen = ""; renderMenu(); }
    });

    /* ----- layout: the board fits whatever size the window is ----- */
    const fit = () => {
      const w = root.clientWidth;
      if (!w) return;
      const narrow = w < 780;
      root.classList.toggle("narrow", narrow);
      const lab = 30;
      const avail = narrow ? Math.min(w - 24, 560) - 2 * lab : Math.min(center.clientWidth, center.clientHeight) - 2 * lab - 8;
      root.style.setProperty("--sq", Math.max(28, Math.min(88, Math.floor(avail / 8))) + "px");
    };
    const ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
    if (ro) { ro.observe(root); ro.observe(center); }

    /* an occasional flicker of the board lamp (skipped when the OS or the user asks for less motion) */
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flick = () => {
      later(flick, 22000 + Math.random() * 30000);
      if (still || win.min || win.el.classList.contains("inactive")) return;
      board.classList.add("flick");
      later(() => board.classList.remove("flick"), 380);
    };
    if (!still) later(flick, 18000);

    renderMenu();
    renderLabels();
    renderAll();
    fit();
    later(fit, 60);

    return {
      focus() { cells[focusI] && cells[focusI].focus({ preventScroll: true }); },
      close() {
        cancelThinking();
        timers.forEach(clearTimeout);
        if (ro) ro.disconnect();
      },
      /* read-only snapshot, plus a position loader. Both exist so the game can be tested end to end. */
      debug: {
        state: () => ({ started, usedWorker, result: result && result.kind, resultText: result && result.text, thinking, mode, diff, humanSide, flipped, claim, drawPrompt, fen: pos.toFen(), moves: hist.map(x => x.san), plies: hist.length }),
        legal: () => pos.legalMoves().map(m => pos.uci(m)),
        load(fen, o) {
          o = o || {};
          mode = o.mode || "two"; diff = o.diff || diff; humanSide = o.side === "black" ? -1 : 1;
          selMode.value = mode; selDiff.value = diff; selSide.value = humanSide === 1 ? "white" : "black";
          flipped = !!o.flipped;
          beginGame(fen);
        }
      }
    };
  }
};
