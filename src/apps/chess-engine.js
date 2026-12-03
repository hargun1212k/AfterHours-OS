"use strict";

/* ---------- CHESS.EXE engine ----------
   Complete chess rules plus a local computer opponent. No DOM access, no network:
   it runs on the main thread or, for the strong levels, inside a Web Worker (the UI builds the worker
   from chessEngineFactory.toString()). It also loads in Node, which is how the rules are perft-tested.

   Squares: 0..63, a1 = 0, h1 = 7, a8 = 56, h8 = 63.   Pieces: 1..6 = P N B R Q K, white positive, black negative.
   Moves are ints:  from | to << 6 | promo << 12 | flags << 16   (flags: 1 castle, 2 en passant, 4 double push). */

function chessEngineFactory() {
  "use strict";

  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const F_CASTLE = 1, F_EP = 2, F_DOUBLE = 4;
  const MATE = 30000, INF = 32000;
  const FILES = "abcdefgh";
  const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  const sqName = s => FILES[s & 7] + ((s >> 3) + 1);
  const parseSq = n => FILES.indexOf(n[0]) + (parseInt(n[1], 10) - 1) * 8;

  /* ----- precomputed geometry ----- */
  const KN = [], KG = [], BR = [], RR = [];
  for (let s = 0; s < 64; s++) {
    const f = s & 7, r = s >> 3;
    const kn = [], kg = [];
    [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].forEach(([df, dr]) => {
      const nf = f + df, nr = r + dr;
      if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) kn.push(nr * 8 + nf);
    });
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (!df && !dr) continue;
        const nf = f + df, nr = r + dr;
        if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) kg.push(nr * 8 + nf);
      }
    }
    KN.push(Int8Array.from(kn));
    KG.push(Int8Array.from(kg));
    const rays = dirs =>
      dirs.map(([df, dr]) => {
        const a = [];
        let nf = f + df, nr = r + dr;
        while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
          a.push(nr * 8 + nf);
          nf += df;
          nr += dr;
        }
        return Int8Array.from(a);
      });
    BR.push(rays([[1, 1], [1, -1], [-1, 1], [-1, -1]]));
    RR.push(rays([[1, 0], [-1, 0], [0, 1], [0, -1]]));
  }

  /* castling rights removed when a piece moves from / to a square */
  const CM = new Int8Array(64).fill(15);
  CM[0] = 13; CM[7] = 14; CM[4] = 12; CM[56] = 7; CM[63] = 11; CM[60] = 3;

  /* ----- zobrist keys (two 32-bit halves) ----- */
  let seed = 0x9e3779b9 | 0;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed | 0;
  };
  const ZPL = new Int32Array(13 * 64), ZPH = new Int32Array(13 * 64);
  const ZCL = new Int32Array(16), ZCH = new Int32Array(16);
  const ZEL = new Int32Array(8), ZEH = new Int32Array(8);
  for (let i = 0; i < ZPL.length; i++) { ZPL[i] = rnd(); ZPH[i] = rnd(); }
  for (let i = 0; i < 16; i++) { ZCL[i] = rnd(); ZCH[i] = rnd(); }
  for (let i = 0; i < 8; i++) { ZEL[i] = rnd(); ZEH[i] = rnd(); }
  const ZSL = rnd(), ZSH = rnd();

  const CAP = 4096; /* plies of undo history */

  class Pos {
    constructor() {
      this.b = new Int8Array(64);
      this.turn = 1;
      this.castle = 0;
      this.ep = -1;
      this.half = 0;
      this.full = 1;
      this.ksq = [4, 60];
      this.sp = 0;
      this.lo = 0;
      this.hi = 0;
      this.uM = new Int32Array(CAP);
      this.uC = new Int8Array(CAP);
      this.uCas = new Int8Array(CAP);
      this.uEp = new Int8Array(CAP);
      this.uHalf = new Int16Array(CAP);
      this.uLo = new Int32Array(CAP);
      this.uHi = new Int32Array(CAP);
      this._buf = new Int32Array(320);
      this.setFen(START_FEN);
    }

    /* ----- setup / export ----- */
    setFen(fen) {
      const parts = fen.trim().split(/\s+/);
      const rows = parts[0].split("/");
      if (rows.length !== 8) throw new Error("Bad FEN: expected 8 ranks");
      this.b.fill(0);
      let wk = 0, bk = 0;
      for (let i = 0; i < 8; i++) {
        let f = 0;
        for (const ch of rows[i]) {
          if (ch >= "1" && ch <= "8") {
            f += +ch;
          } else {
            const t = "pnbrqk".indexOf(ch.toLowerCase()) + 1;
            if (!t || f > 7) throw new Error("Bad FEN: piece " + ch);
            const sq = (7 - i) * 8 + f;
            const white = ch === ch.toUpperCase();
            this.b[sq] = white ? t : -t;
            if (t === K) {
              if (white) { this.ksq[0] = sq; wk++; } else { this.ksq[1] = sq; bk++; }
            }
            f++;
          }
        }
        if (f !== 8) throw new Error("Bad FEN: rank length");
      }
      if (wk !== 1 || bk !== 1) throw new Error("Bad FEN: each side needs exactly one king");
      this.turn = parts[1] === "b" ? -1 : 1;
      const c = parts[2] || "-";
      this.castle = (c.includes("K") ? 1 : 0) | (c.includes("Q") ? 2 : 0) | (c.includes("k") ? 4 : 0) | (c.includes("q") ? 8 : 0);
      this.ep = parts[3] && parts[3] !== "-" ? parseSq(parts[3]) : -1;
      this.half = parseInt(parts[4] || "0", 10) || 0;
      this.full = parseInt(parts[5] || "1", 10) || 1;
      this.sp = 0;
      this.computeHash();
      return this;
    }

    toFen() {
      let s = "";
      for (let r = 7; r >= 0; r--) {
        let e = 0;
        for (let f = 0; f < 8; f++) {
          const p = this.b[r * 8 + f];
          if (!p) { e++; continue; }
          if (e) { s += e; e = 0; }
          const ch = "pnbrqk"[Math.abs(p) - 1];
          s += p > 0 ? ch.toUpperCase() : ch;
        }
        if (e) s += e;
        if (r) s += "/";
      }
      const c = (this.castle & 1 ? "K" : "") + (this.castle & 2 ? "Q" : "") + (this.castle & 4 ? "k" : "") + (this.castle & 8 ? "q" : "");
      return s + " " + (this.turn === 1 ? "w" : "b") + " " + (c || "-") + " " + (this.ep >= 0 ? sqName(this.ep) : "-") + " " + this.half + " " + this.full;
    }

    computeHash() {
      let lo = 0, hi = 0;
      for (let s = 0; s < 64; s++) {
        const p = this.b[s];
        if (p) { lo ^= ZPL[(p + 6) * 64 + s]; hi ^= ZPH[(p + 6) * 64 + s]; }
      }
      if (this.turn === -1) { lo ^= ZSL; hi ^= ZSH; }
      lo ^= ZCL[this.castle]; hi ^= ZCH[this.castle];
      if (this.ep >= 0) { lo ^= ZEL[this.ep & 7]; hi ^= ZEH[this.ep & 7]; }
      this.lo = lo;
      this.hi = hi;
    }

    /* ----- attacks ----- */
    isAttacked(sq, by) {
      const b = this.b, f = sq & 7;
      if (by === 1) {
        if (f > 0 && sq >= 9 && b[sq - 9] === P) return true;
        if (f < 7 && sq >= 7 && b[sq - 7] === P) return true;
      } else {
        if (f < 7 && sq <= 54 && b[sq + 9] === -P) return true;
        if (f > 0 && sq <= 56 && b[sq + 7] === -P) return true;
      }
      const kn = KN[sq];
      for (let i = 0; i < kn.length; i++) if (b[kn[i]] === by * N) return true;
      const kg = KG[sq];
      for (let i = 0; i < kg.length; i++) if (b[kg[i]] === by * K) return true;
      const br = BR[sq];
      for (let d = 0; d < br.length; d++) {
        const ray = br[d];
        for (let i = 0; i < ray.length; i++) {
          const p = b[ray[i]];
          if (p) { if (p === by * B || p === by * Q) return true; break; }
        }
      }
      const rr = RR[sq];
      for (let d = 0; d < rr.length; d++) {
        const ray = rr[d];
        for (let i = 0; i < ray.length; i++) {
          const p = b[ray[i]];
          if (p) { if (p === by * R || p === by * Q) return true; break; }
        }
      }
      return false;
    }

    inCheck(side) {
      return this.isAttacked(this.ksq[side === 1 ? 0 : 1], -side);
    }

    /* ----- pseudo-legal move generation into buf; returns the count ----- */
    gen(buf, capsOnly) {
      const b = this.b, side = this.turn;
      let n = 0;
      for (let s = 0; s < 64; s++) {
        const p = b[s];
        if (p * side <= 0) continue;
        const t = p * side;
        if (t === P) {
          const f = s & 7, r = s >> 3, d = side * 8;
          const promoRank = side === 1 ? 6 : 1, startRank = side === 1 ? 1 : 6;
          const one = s + d;
          if (b[one] === 0) {
            if (r === promoRank) {
              buf[n++] = s | (one << 6) | (Q << 12);
              if (!capsOnly) {
                buf[n++] = s | (one << 6) | (R << 12);
                buf[n++] = s | (one << 6) | (B << 12);
                buf[n++] = s | (one << 6) | (N << 12);
              }
            } else if (!capsOnly) {
              buf[n++] = s | (one << 6);
              if (r === startRank && b[one + d] === 0) buf[n++] = s | ((one + d) << 6) | (F_DOUBLE << 16);
            }
          }
          for (let df = -1; df <= 1; df += 2) {
            const nf = f + df;
            if (nf < 0 || nf > 7) continue;
            const to = one + df, c = b[to];
            if (c * side < 0) {
              if (r === promoRank) {
                buf[n++] = s | (to << 6) | (Q << 12);
                buf[n++] = s | (to << 6) | (R << 12);
                buf[n++] = s | (to << 6) | (B << 12);
                buf[n++] = s | (to << 6) | (N << 12);
              } else {
                buf[n++] = s | (to << 6);
              }
            } else if (c === 0 && to === this.ep && b[to - d] === -side * P) {
              buf[n++] = s | (to << 6) | (F_EP << 16);
            }
          }
        } else if (t === N) {
          const kn = KN[s];
          for (let i = 0; i < kn.length; i++) {
            const to = kn[i], c = b[to];
            if (c * side > 0) continue;
            if (capsOnly && c === 0) continue;
            buf[n++] = s | (to << 6);
          }
        } else if (t === K) {
          const kg = KG[s];
          for (let i = 0; i < kg.length; i++) {
            const to = kg[i], c = b[to];
            if (c * side > 0) continue;
            if (capsOnly && c === 0) continue;
            buf[n++] = s | (to << 6);
          }
          if (!capsOnly) {
            const home = side === 1 ? 0 : 56;
            if (s === home + 4) {
              const kb = side === 1 ? 1 : 4, qb = side === 1 ? 2 : 8;
              if ((this.castle & kb) && b[home + 5] === 0 && b[home + 6] === 0 && b[home + 7] === side * R &&
                  !this.isAttacked(s, -side) && !this.isAttacked(home + 5, -side) && !this.isAttacked(home + 6, -side)) {
                buf[n++] = s | ((home + 6) << 6) | (F_CASTLE << 16);
              }
              if ((this.castle & qb) && b[home + 3] === 0 && b[home + 2] === 0 && b[home + 1] === 0 && b[home] === side * R &&
                  !this.isAttacked(s, -side) && !this.isAttacked(home + 3, -side) && !this.isAttacked(home + 2, -side)) {
                buf[n++] = s | ((home + 2) << 6) | (F_CASTLE << 16);
              }
            }
          }
        } else {
          const diag = t === B || t === Q, orth = t === R || t === Q;
          for (let pass = 0; pass < 2; pass++) {
            const rays = pass === 0 ? (diag ? BR[s] : null) : orth ? RR[s] : null;
            if (!rays) continue;
            for (let d = 0; d < rays.length; d++) {
              const ray = rays[d];
              for (let i = 0; i < ray.length; i++) {
                const to = ray[i], c = b[to];
                if (c === 0) {
                  if (!capsOnly) buf[n++] = s | (to << 6);
                } else {
                  if (c * side < 0) buf[n++] = s | (to << 6);
                  break;
                }
              }
            }
          }
        }
      }
      return n;
    }

    /* ----- make / undo (pseudo-legal moves) ----- */
    make(m) {
      const b = this.b, side = this.turn;
      const from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >>> 16;
      const piece = b[from];
      let cap = b[to];
      const sp = this.sp++;
      this.uM[sp] = m;
      this.uCas[sp] = this.castle;
      this.uEp[sp] = this.ep;
      this.uHalf[sp] = this.half;
      this.uLo[sp] = this.lo;
      this.uHi[sp] = this.hi;
      let lo = this.lo, hi = this.hi, i;
      if (this.ep >= 0) { lo ^= ZEL[this.ep & 7]; hi ^= ZEH[this.ep & 7]; }
      lo ^= ZCL[this.castle]; hi ^= ZCH[this.castle];
      i = (piece + 6) * 64 + from; lo ^= ZPL[i]; hi ^= ZPH[i];
      b[from] = 0;
      if (flag & F_EP) {
        const cs = to - 8 * side;
        cap = b[cs];
        b[cs] = 0;
        i = (cap + 6) * 64 + cs; lo ^= ZPL[i]; hi ^= ZPH[i];
      } else if (cap !== 0) {
        i = (cap + 6) * 64 + to; lo ^= ZPL[i]; hi ^= ZPH[i];
      }
      this.uC[sp] = cap;
      const placed = promo ? side * promo : piece;
      b[to] = placed;
      i = (placed + 6) * 64 + to; lo ^= ZPL[i]; hi ^= ZPH[i];
      if (flag & F_CASTLE) {
        const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1, rook = side * R;
        b[rf] = 0;
        b[rt] = rook;
        i = (rook + 6) * 64 + rf; lo ^= ZPL[i]; hi ^= ZPH[i];
        i = (rook + 6) * 64 + rt; lo ^= ZPL[i]; hi ^= ZPH[i];
      }
      if (piece === K * side) this.ksq[side === 1 ? 0 : 1] = to;
      this.castle &= CM[from] & CM[to];
      this.ep = flag & F_DOUBLE ? from + 8 * side : -1;
      this.half = piece * side === P || cap !== 0 ? 0 : this.half + 1;
      if (side === -1) this.full++;
      this.turn = -side;
      lo ^= ZSL; hi ^= ZSH;
      lo ^= ZCL[this.castle]; hi ^= ZCH[this.castle];
      if (this.ep >= 0) { lo ^= ZEL[this.ep & 7]; hi ^= ZEH[this.ep & 7]; }
      this.lo = lo;
      this.hi = hi;
    }

    undo() {
      const sp = --this.sp, b = this.b, m = this.uM[sp];
      const from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >>> 16;
      const side = -this.turn;
      this.turn = side;
      this.castle = this.uCas[sp];
      this.ep = this.uEp[sp];
      this.half = this.uHalf[sp];
      this.lo = this.uLo[sp];
      this.hi = this.uHi[sp];
      if (side === -1) this.full--;
      const cap = this.uC[sp];
      const piece = promo ? side * P : b[to];
      b[from] = piece;
      if (flag & F_EP) {
        b[to] = 0;
        b[to - 8 * side] = cap;
      } else {
        b[to] = cap;
      }
      if (flag & F_CASTLE) {
        const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1;
        b[rt] = 0;
        b[rf] = side * R;
      }
      if (piece === K * side) this.ksq[side === 1 ? 0 : 1] = from;
    }

    /* ----- legality ----- */
    legalMoves() {
      const buf = this._buf, n = this.gen(buf, false), out = [], me = this.turn;
      for (let i = 0; i < n; i++) {
        const m = buf[i];
        this.make(m);
        if (!this.isAttacked(this.ksq[me === 1 ? 0 : 1], this.turn)) out.push(m);
        this.undo();
      }
      return out;
    }

    hasLegal() {
      const buf = this._buf, n = this.gen(buf, false), me = this.turn;
      for (let i = 0; i < n; i++) {
        this.make(buf[i]);
        const ok = !this.isAttacked(this.ksq[me === 1 ? 0 : 1], this.turn);
        this.undo();
        if (ok) return true;
      }
      return false;
    }

    findMove(from, to, promo) {
      for (const m of this.legalMoves()) {
        if ((m & 63) === from && ((m >> 6) & 63) === to && ((m >> 12) & 7) === (promo || 0)) return m;
      }
      return 0;
    }

    perft(depth) {
      if (depth === 0) return 1;
      const buf = new Int32Array(320), n = this.gen(buf, false), me = this.turn;
      let total = 0;
      for (let i = 0; i < n; i++) {
        this.make(buf[i]);
        if (!this.isAttacked(this.ksq[me === 1 ? 0 : 1], this.turn)) total += depth === 1 ? 1 : this.perft(depth - 1);
        this.undo();
      }
      return total;
    }

    /* ----- game-state queries ----- */
    insufficient() {
      const b = this.b;
      let minors = 0, knights = 0;
      const bishops = [0, 0]; /* bishops on light / dark squares */
      for (let s = 0; s < 64; s++) {
        const t = Math.abs(b[s]);
        if (!t || t === K) continue;
        if (t === P || t === R || t === Q) return false;
        minors++;
        if (t === N) knights++;
        else bishops[((s >> 3) + (s & 7)) & 1]++;
      }
      if (minors <= 1) return true;
      return knights === 0 && (bishops[0] === 0 || bishops[1] === 0); /* only same-coloured bishops */
    }

    status() {
      const check = this.inCheck(this.turn), has = this.hasLegal();
      return { check, legal: has, checkmate: check && !has, stalemate: !check && !has, insufficient: this.insufficient() };
    }

    /* Position identity for repetition: board, side, castling, and the en-passant square only if a capture is legal. */
    repKey() {
      let s = "";
      for (let i = 0; i < 64; i++) s += this.b[i] ? String.fromCharCode(this.b[i] + 80) : ".";
      let ep = "-";
      if (this.ep >= 0) {
        for (const m of this.legalMoves()) {
          if (m >>> 16 & F_EP) { ep = sqName(this.ep); break; }
        }
      }
      return s + (this.turn === 1 ? "w" : "b") + this.castle + ep;
    }

    isRepetition() {
      const end = this.sp, lim = Math.max(0, end - this.half);
      for (let i = end - 2; i >= lim; i -= 2) if (this.uLo[i] === this.lo && this.uHi[i] === this.hi) return true;
      return false;
    }

    /* ----- notation ----- */
    uci(m) {
      const promo = (m >> 12) & 7;
      return sqName(m & 63) + sqName((m >> 6) & 63) + (promo ? "pnbrqk"[promo - 1] : "");
    }

    san(m) {
      const b = this.b, from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >>> 16;
      const t = Math.abs(b[from]);
      let s;
      if (flag & F_CASTLE) {
        s = to > from ? "O-O" : "O-O-O";
      } else {
        const isCap = b[to] !== 0 || !!(flag & F_EP);
        s = "";
        if (t === P) {
          if (isCap) s += FILES[from & 7] + "x";
        } else {
          s += "PNBRQK"[t - 1];
          let amb = false, sameFile = false, sameRank = false;
          for (const o of this.legalMoves()) {
            if (o === m) continue;
            const of = o & 63;
            if (((o >> 6) & 63) === to && Math.abs(b[of]) === t) {
              amb = true;
              if ((of & 7) === (from & 7)) sameFile = true;
              if ((of >> 3) === (from >> 3)) sameRank = true;
            }
          }
          if (amb) {
            if (!sameFile) s += FILES[from & 7];
            else if (!sameRank) s += (from >> 3) + 1;
            else s += FILES[from & 7] + ((from >> 3) + 1);
          }
          if (isCap) s += "x";
        }
        s += sqName(to);
        if (promo) s += "=" + "PNBRQK"[promo - 1];
      }
      this.make(m);
      if (this.inCheck(this.turn)) s += this.hasLegal() ? "+" : "#";
      this.undo();
      return s;
    }
  }

  /* =========================== evaluation =========================== */
  const VAL = [0, 100, 320, 330, 500, 900, 0];
  const PST = [
    null,
    /* pawn */ [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    /* knight */ [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    /* bishop */ [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    /* rook */ [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    /* queen */ [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20]
  ];
  const KMID = [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20];
  const KEND = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50];

  /* Static score from the side to move's point of view, in centipawns. */
  function evaluate(pos) {
    const b = pos.b;
    let sc = 0, npm = 0, bw = 0, bb = 0, minors = 0, others = 0;
    for (let s = 0; s < 64; s++) {
      const p = b[s];
      if (!p) continue;
      const t = p > 0 ? p : -p;
      if (t === K) continue;
      const v = VAL[t] + PST[t][p > 0 ? s ^ 56 : s];
      sc += p > 0 ? v : -v;
      if (t !== P) npm += VAL[t];
      if (t === B) { if (p > 0) bw++; else bb++; }
      if (t === N || t === B) minors++;
      else others++;
    }
    if (others === 0 && minors <= 1) return 0; /* dead draw: nothing can mate */
    const end = npm <= 2600;
    const tab = end ? KEND : KMID;
    sc += tab[pos.ksq[0] ^ 56] - tab[pos.ksq[1]];
    if (bw >= 2) sc += 30;
    if (bb >= 2) sc -= 30;
    return pos.turn === 1 ? sc : -sc;
  }

  /* =========================== search =========================== */
  const LEVELS = {
    easy: { depth: 1, time: 200, noise: 90, blunder: 0.25 },
    medium: { depth: 3, time: 700, noise: 14, blunder: 0 },
    hard: { depth: 8, time: 2200, noise: 0, blunder: 0 }
  };

  const TT_SIZE = 1 << 17, TT_MASK = TT_SIZE - 1;
  const ttLo = new Int32Array(TT_SIZE), ttHi = new Int32Array(TT_SIZE), ttScore = new Int32Array(TT_SIZE);
  const ttMove = new Int32Array(TT_SIZE), ttDepth = new Int8Array(TT_SIZE), ttFlag = new Int8Array(TT_SIZE);
  const bufs = Array.from({ length: 128 }, () => new Int32Array(320));
  const scs = Array.from({ length: 128 }, () => new Int32Array(320));
  const killer1 = new Int32Array(128), killer2 = new Int32Array(128);
  const histT = new Int32Array(8192);

  function thinkEasy(pos, legal, cfg) {
    if (Math.random() < cfg.blunder) return { move: legal[(Math.random() * legal.length) | 0], score: 0, depth: 0, nodes: 0 };
    let best = legal[0], bs = -Infinity;
    for (const m of legal) {
      pos.make(m);
      let sc;
      if (!pos.hasLegal()) sc = pos.inCheck(pos.turn) ? MATE : 0;
      else sc = -evaluate(pos);
      pos.undo();
      sc += (Math.random() * 2 - 1) * cfg.noise;
      if (sc > bs) { bs = sc; best = m; }
    }
    return { move: best, score: Math.round(bs), depth: 1, nodes: legal.length };
  }

  /* level: "easy" | "medium" | "hard".  scale shrinks the time budget (used when no worker is available). */
  function think(pos, level, scale) {
    const cfg = LEVELS[level] || LEVELS.medium;
    const legal = pos.legalMoves();
    if (!legal.length) return { move: null, score: 0, depth: 0, nodes: 0 };
    if (legal.length === 1) return { move: legal[0], score: 0, depth: 0, nodes: 0 };
    if (level === "easy") return thinkEasy(pos, legal, cfg);

    let nodes = 0, aborted = false;
    const deadline = Date.now() + cfg.time * (scale || 1);
    killer1.fill(0); killer2.fill(0); histT.fill(0);

    function scoreMove(m, ttm, ply) {
      if (m === ttm) return 1e7;
      const from = m & 63, to = (m >> 6) & 63, promo = (m >> 12) & 7, flag = m >>> 16, b = pos.b;
      const v = b[to];
      if (v !== 0 || flag & F_EP) return 1e6 + ((flag & F_EP) ? P : Math.abs(v)) * 100 - Math.abs(b[from]);
      if (promo) return 9e5 + promo;
      if (m === killer1[ply]) return 8e5;
      if (m === killer2[ply]) return 7e5;
      return histT[(pos.turn === 1 ? 0 : 4096) + (from << 6) + to];
    }

    function qsearch(alpha, beta, ply) {
      if (aborted) return 0;
      if ((++nodes & 2047) === 0 && Date.now() > deadline) { aborted = true; return 0; }
      const stand = evaluate(pos);
      if (ply >= 90 || stand >= beta) return stand;
      if (stand > alpha) alpha = stand;
      const buf = bufs[ply], sco = scs[ply], n = pos.gen(buf, true), b = pos.b;
      for (let i = 0; i < n; i++) {
        const m = buf[i], to = (m >> 6) & 63, v = Math.abs(b[to]);
        sco[i] = (m >>> 16 & F_EP ? P : v) * 100 - Math.abs(b[m & 63]) + ((m >> 12) & 7 ? 800 : 0);
      }
      for (let i = 0; i < n; i++) {
        let bi = i;
        for (let j = i + 1; j < n; j++) if (sco[j] > sco[bi]) bi = j;
        if (bi !== i) { const tm = buf[i], ts = sco[i]; buf[i] = buf[bi]; sco[i] = sco[bi]; buf[bi] = tm; sco[bi] = ts; }
        const m = buf[i], to = (m >> 6) & 63, promo = (m >> 12) & 7;
        const victim = m >>> 16 & F_EP ? P : Math.abs(b[to]);
        if (!promo && stand + VAL[victim] + 200 < alpha) continue; /* delta pruning */
        pos.make(m);
        if (pos.isAttacked(pos.ksq[pos.turn === 1 ? 1 : 0], pos.turn)) { pos.undo(); continue; }
        const sc = -qsearch(-beta, -alpha, ply + 1);
        pos.undo();
        if (aborted) return 0;
        if (sc >= beta) return sc;
        if (sc > alpha) alpha = sc;
      }
      return alpha;
    }

    function negamax(depth, alpha, beta, ply) {
      if (aborted) return 0;
      if (ply > 0 && (pos.half >= 100 || pos.isRepetition())) return 0;
      const inChk = pos.inCheck(pos.turn);
      if (inChk && ply < 50) depth++;
      if (depth <= 0 || ply >= 100) return qsearch(alpha, beta, ply);
      if ((++nodes & 2047) === 0 && Date.now() > deadline) { aborted = true; return 0; }

      const alpha0 = alpha, idx = pos.lo & TT_MASK;
      let ttm = 0;
      if (ttFlag[idx] && ttLo[idx] === pos.lo && ttHi[idx] === pos.hi) {
        ttm = ttMove[idx];
        if (ply > 0 && ttDepth[idx] >= depth) {
          let sc = ttScore[idx];
          if (sc > MATE - 200) sc -= ply;
          else if (sc < -MATE + 200) sc += ply;
          const f = ttFlag[idx];
          if (f === 1 || (f === 2 && sc >= beta) || (f === 3 && sc <= alpha)) return sc;
        }
      }

      const buf = bufs[ply], sco = scs[ply], n = pos.gen(buf, false);
      for (let i = 0; i < n; i++) sco[i] = scoreMove(buf[i], ttm, ply);
      let legalCount = 0, best = -INF, bestMove = 0;
      for (let i = 0; i < n; i++) {
        let bi = i;
        for (let j = i + 1; j < n; j++) if (sco[j] > sco[bi]) bi = j;
        if (bi !== i) { const tm = buf[i], ts = sco[i]; buf[i] = buf[bi]; sco[i] = sco[bi]; buf[bi] = tm; sco[bi] = ts; }
        const m = buf[i];
        pos.make(m);
        if (pos.isAttacked(pos.ksq[pos.turn === 1 ? 1 : 0], pos.turn)) { pos.undo(); continue; }
        legalCount++;
        const sc = -negamax(depth - 1, -beta, -alpha, ply + 1);
        pos.undo();
        if (aborted) return 0;
        if (sc > best) {
          best = sc;
          bestMove = m;
          if (sc > alpha) {
            alpha = sc;
            if (alpha >= beta) {
              if (!pos.b[(m >> 6) & 63] && !(m >>> 16 & F_EP) && !((m >> 12) & 7)) {
                if (killer1[ply] !== m) { killer2[ply] = killer1[ply]; killer1[ply] = m; }
                const hi = (pos.turn === 1 ? 0 : 4096) + ((m & 63) << 6) + ((m >> 6) & 63);
                histT[hi] = Math.min(histT[hi] + depth * depth, 500000);
              }
              break;
            }
          }
        }
      }
      if (!legalCount) return inChk ? -MATE + ply : 0;
      let flag = 1;
      if (best <= alpha0) flag = 3;
      else if (best >= beta) flag = 2;
      let st = best;
      if (st > MATE - 200) st += ply;
      else if (st < -MATE + 200) st -= ply;
      ttLo[idx] = pos.lo; ttHi[idx] = pos.hi; ttScore[idx] = st; ttMove[idx] = bestMove;
      ttDepth[idx] = Math.min(depth, 100); ttFlag[idx] = flag;
      return best;
    }

    let best = legal[0], bestScore = 0, reached = 0;
    let order = legal.slice();
    for (let d = 1; d <= cfg.depth; d++) {
      let iterBest = null, iterScore = -INF, adjBest = -INF;
      /* previous best first, then captures by value */
      order.sort((a, b2) => (b2 === best) - (a === best) || scoreMove(b2, 0, 0) - scoreMove(a, 0, 0));
      const results = [];
      let alpha = -INF;
      for (const m of order) {
        pos.make(m);
        const full = cfg.noise > 0;
        const sc = -negamax(d - 1, -INF, full ? INF : -alpha, 1);
        pos.undo();
        if (aborted) break;
        results.push([m, sc]);
        const adj = sc + (cfg.noise ? (Math.random() * 2 - 1) * cfg.noise : 0);
        if (adj > adjBest) { adjBest = adj; iterBest = m; iterScore = sc; }
        if (!full && sc > alpha) alpha = sc;
      }
      if (aborted) break;
      best = iterBest;
      bestScore = iterScore;
      reached = d;
      order = results.map(r => r[0]);
      if (Math.abs(bestScore) > MATE - 100) break;
    }
    return { move: best, score: bestScore, depth: reached, nodes };
  }

  return {
    Pos, START_FEN, think, evaluate, sqName, parseSq, LEVELS,
    from: m => m & 63, to: m => (m >> 6) & 63, promo: m => (m >> 12) & 7, flag: m => m >>> 16,
    F_CASTLE, F_EP, F_DOUBLE, P, N, B, R, Q, K, MATE
  };
}

if (typeof module !== "undefined" && module.exports) module.exports = chessEngineFactory;
