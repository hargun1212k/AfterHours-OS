"use strict";

/* ---------- Wallpapers & canvas rendering ---------- */

const WALLS = ["The Yard", "Dusk Field", "Overcast", "Midnight Yard"];

function rng(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WS = { lampOff: false, wdim: false };

const FONT = {
  ":": ["000", "010", "000", "010", "000"],
  V: ["101", "101", "101", "101", "010"],
  "-": ["000", "000", "111", "000", "000"],
  "0": ["111", "101", "101", "101", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "3": ["111", "001", "111", "001", "111"]
};

const WPAL = [
  { sky: ["#e4dac0", "#cfc3a2"], fld: ["#9aa62c", "#3d4812"], ink: "#0c0b09", cap: "#d9cfb6", title: "#0c0b09", disc: "rgba(255,250,235,.5)" },
  { sky: ["#ebb06d", "#c4623a"], fld: ["#808c26", "#2e360d"], ink: "#0c0b09", cap: "#e3d3b2", title: "#1a0b06", disc: "rgba(255,230,175,.6)" },
  { sky: ["#c2bdaa", "#928e7e"], fld: ["#6c7a35", "#262d10"], ink: "#0c0b09", cap: "#d6ccb4", title: "#0c0b09", disc: "rgba(255,255,255,.3)" },
  { sky: ["#1a1612", "#0b0907"], fld: ["#2a3410", "#0d1005"], ink: "#050403", cap: "#cfc4a8", title: "#d9cfb6", disc: "rgba(242,234,208,.92)" }
];

let NOISE = null;

function noiseTile() {
  if (NOISE) return NOISE;
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const x = c.getContext("2d");
  const im = x.createImageData(160, 160);
  for (let k = 0; k < im.data.length; k += 4) {
    const v = Math.random() * 255;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v;
    im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return (NOISE = c);
}

function ornFrame(x, X, Y, w, hh) {
  const g = x.createLinearGradient(X, Y, X + w, Y + hh);
  g.addColorStop(0, "#d1ca58");
  g.addColorStop(0.5, "#8a8530");
  g.addColorStop(1, "#bcb64c");

  x.fillStyle = "rgba(0,0,0,.6)";
  x.fillRect(X + 1, Y + 1.5, w + 1, hh + 1);
  x.lineJoin = "round";
  x.strokeStyle = g;
  x.lineWidth = 2.3;
  x.strokeRect(X, Y, w, hh);
  x.lineWidth = 0.6;
  x.strokeRect(X + 3, Y + 3, w - 6, hh - 6);

  x.fillStyle = g;
  [
    [X, Y],
    [X + w, Y],
    [X, Y + hh],
    [X + w, Y + hh]
  ].forEach(([cx, cy]) => {
    x.beginPath();
    x.arc(cx, cy, 2.1, 0, 7);
    x.fill();
    x.strokeStyle = "#14130a";
    x.lineWidth = 0.5;
    x.beginPath();
    x.arc(cx, cy, 1.1, 0, 7);
    x.stroke();
  });

  for (let k = -2; k <= 2; k++) {
    x.beginPath();
    x.ellipse(X + w / 2 + k * 4.2, Y - 1.5 - (2 - Math.abs(k)) * 0.9, 2, 0.9, k * 0.45, 0, 7);
    x.fill();
  }
  x.beginPath();
  x.ellipse(X + w / 2, Y + hh + 1.8, 2.6, 1.3, 0, 0, 7);
  x.fill();
  [
    [-1, 0],
    [1, 0]
  ].forEach(([d]) => {
    x.beginPath();
    x.ellipse(X + w / 2 + d * 7, Y + hh + 1, 2, 0.8, d * 0.4, 0, 7);
    x.fill();
  });

  x.fillStyle = "#070605";
  x.fillRect(X + 4, Y + 4, w - 8, hh - 8);
}

function frameFace(x, X, Y, w, hh, kind) {
  const ix = X + 4;
  const iy = Y + 4;
  const iw = w - 8;
  const ih = hh - 8;

  x.save();
  x.beginPath();
  x.rect(ix, iy, iw, ih);
  x.clip();

  if (kind === "drape") {
    const g = x.createLinearGradient(0, iy, 0, iy + ih);
    g.addColorStop(0, "#d03a22");
    g.addColorStop(1, "#6e120c");
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(ix + iw * 0.42, iy + 1);
    x.bezierCurveTo(ix + iw * 0.28, iy + ih * 0.3, ix + iw * 0.26, iy + ih * 0.7, ix + iw * 0.36, iy + ih);
    x.lineTo(ix + iw * 0.64, iy + ih);
    x.bezierCurveTo(ix + iw * 0.72, iy + ih * 0.6, ix + iw * 0.68, iy + ih * 0.25, ix + iw * 0.56, iy + 1);
    x.closePath();
    x.fill();

    x.strokeStyle = "rgba(20,0,0,.5)";
    x.lineWidth = 0.4;
    for (let k = 0; k < 7; k++) {
      x.beginPath();
      x.moveTo(ix + iw * (0.38 + k * 0.04), iy + 2);
      x.lineTo(ix + iw * (0.36 + k * 0.05), iy + ih);
      x.stroke();
    }
  } else {
    const g = x.createRadialGradient(ix + iw / 2, iy + ih * 0.45, 1, ix + iw / 2, iy + ih * 0.45, ih * 0.7);
    g.addColorStop(0, kind === "grin" ? "#c8602a" : "#b4552b");
    g.addColorStop(1, "#1a0a06");
    x.fillStyle = g;
    x.fillRect(ix, iy, iw, ih);

    x.fillStyle = "#0b0706";
    x.beginPath();
    x.ellipse(ix + iw / 2, iy + ih * 0.4, iw * 0.4, ih * 0.42, 0, 0, 7);
    x.fill();

    const fg = x.createLinearGradient(ix, iy, ix + iw, iy + ih);
    fg.addColorStop(0, "#e08a4c");
    fg.addColorStop(1, "#8e3a1c");
    x.fillStyle = fg;
    x.beginPath();
    x.ellipse(ix + iw / 2 + (kind === "grin" ? 0 : 2), iy + ih * 0.5, iw * 0.27, ih * 0.31, kind === "grin" ? 0 : 0.25, 0, 7);
    x.fill();

    x.fillStyle = "#120807";
    [-1, 1].forEach(d => {
      x.beginPath();
      x.ellipse(ix + iw / 2 + d * iw * 0.11 + (kind === "grin" ? 0 : 2), iy + ih * 0.45, iw * 0.06, ih * 0.035, 0, 0, 7);
      x.fill();
    });

    if (kind === "grin") {
      x.fillStyle = "#120807";
      x.beginPath();
      x.moveTo(ix + iw * 0.3, iy + ih * 0.62);
      x.quadraticCurveTo(ix + iw / 2, iy + ih * 0.82, ix + iw * 0.7, iy + ih * 0.62);
      x.quadraticCurveTo(ix + iw / 2, iy + ih * 0.7, ix + iw * 0.3, iy + ih * 0.62);
      x.fill();
      x.strokeStyle = "#efe3c4";
      x.lineWidth = 0.5;
      x.beginPath();
      x.moveTo(ix + iw * 0.33, iy + ih * 0.65);
      x.quadraticCurveTo(ix + iw / 2, iy + ih * 0.78, ix + iw * 0.67, iy + ih * 0.65);
      x.stroke();
    } else {
      x.strokeStyle = "#d9906a";
      x.lineWidth = 1.1;
      x.beginPath();
      x.moveTo(ix + iw * 0.08, iy + ih * 0.2);
      x.quadraticCurveTo(ix + iw * 0.3, iy + ih * 0.3, ix + iw * 0.42, iy + ih * 0.52);
      x.stroke();
    }
  }
  x.restore();
}

let WIMG = null;

function wallImg() {
  if (!WIMG) {
    WIMG = new Image();
    WIMG.onload = () => {
      try {
        repaintWall();
      } catch (e) {}
    };
    WIMG.src = S && S.story && S.story.gone ? ASSETS.wall2 : WALL;
  }
  return WIMG.complete && WIMG.naturalWidth ? WIMG : null;
}

function paintWall0(cv, i, opt) {
  opt = opt || WS;
  const x = cv.getContext("2d");
  const im = wallImg();
  cv.width = 1672;
  cv.height = 862;
  x.fillStyle = "#050403";
  x.fillRect(0, 0, 1672, 862);
  if (!im) return;

  x.save();
  try {
    x.filter = ["", "sepia(.35) saturate(1.3)", "grayscale(.8)", "brightness(.55) contrast(1.2)"][i % 4] || "none";
  } catch (e) {}
  x.drawImage(im, 0, 0, 1672, 862);
  x.restore();

  if (opt.lampOff || opt.wdim) {
    x.fillStyle = "rgba(3,2,1,.82)";
    x.fillRect(784, 669, 115, 99);
  }
}

function paintWall(cv, i, opt) {
  paintWall0(cv, i, opt);
}
