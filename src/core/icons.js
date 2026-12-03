"use strict";

/* ---------- Vector & raster icon registry ---------- */

const IK = "#0b0a08";
const IC_ = "#d9cfb6";
const IR = "#b5482a";
const IO = "#9aa231";
const IG = "#b0a444";

const BATH =
  "M20 4.5L21.5 1.5L22.2 5C26 3.2 31 3 38 5.2C35.8 6 34.8 7.8 34.6 10.4C33.2 9 31.6 8.8 30 9.4C29.8 11 28.8 12.4 27.4 13.2C26.2 12.2 24.8 12.2 23.6 13L20 18Z";
const PG = `<path d="M6 2.5h8.5L19 7v14.5H6z" fill="${IK}"/><path d="M14.5 2.5V7H19"/>`;

const VI = {
  folder: {
    b: `<path d="M2.5 6.5A1.5 1.5 0 0 1 4 5h4.8l2 2.3H20A1.5 1.5 0 0 1 21.5 8.800v9.200A1.5 1.5 0 0 1 20 19.500H4A1.5 1.5 0 0 1 2.500 18z" fill="${IK}"/><path d="M2.500 10.500h19" stroke="${IR}"/>`
  },
  folderOpen: {
    b: `<path d="M2.500 6.500A1.500 1.500 0 0 1 4 5h4.800l2 2.300H19v2.500" fill="${IK}"/><path d="M5 10h17l-2.200 8.800a1.500 1.500 0 0 1-1.500 1.200H4z" fill="${IK}" stroke="${IR}"/>`
  },
  folderStar: {
    b: `<path d="M2.500 6.500A1.500 1.500 0 0 1 4 5h4.800l2 2.300H20A1.500 1.500 0 0 1 21.500 8.800v9.200A1.500 1.500 0 0 1 20 19.500H4A1.500 1.500 0 0 1 2.500 18z" fill="${IK}"/><path d="M12 10.500l1.200 2.500 2.700.3-2 1.800.6 2.700-2.500-1.400-2.500 1.400.6-2.700-2-1.800 2.700-.3z" fill="${IO}" stroke="none"/>`
  },
  notes: {
    b: PG + `<path d="M9 11.500h7M9 14.500h7M9 17.500h4"/><circle cx="16.500" cy="18" r="1.200" fill="${IR}" stroke="none"/>`
  },
  txt: {
    b: PG + `<path d="M9 11.500h7M9 14.500h7M9 17.500h4"/>`
  },
  file: { b: PG },
  terminal: {
    b: `<rect x="2.500" y="4.500" width="19" height="15" rx="2" fill="${IK}"/><path d="M6.500 9.500l3 2.500-3 2.500" stroke="${IO}"/><path d="M11.500 15h5" stroke="${IO}"/>`
  },
  music: {
    b: `<circle cx="12" cy="12" r="9.500" fill="${IK}"/><circle cx="12" cy="12" r="7" opacity=".45"/><circle cx="12" cy="12" r="4.600" opacity=".35"/><circle cx="12" cy="12" r="3" fill="${IR}" stroke="none"/><circle cx="12" cy="12" r=".9" fill="${IK}" stroke="none"/><path d="M5.500 7.500a8 8 0 0 1 4-3" stroke="#fff" opacity=".5"/>`
  },
  calendar: {
    b: `<rect x="3.500" y="5" width="17" height="15.500" rx="1.500" fill="${IK}"/><path d="M3.500 9.500h17M8 3v4M16 3v4"/><path d="M4 5.500h16v4H4z" fill="${IR}" stroke="none" opacity=".85"/><circle cx="8" cy="13.500" r=".9" fill="${IO}" stroke="none"/><circle cx="12" cy="13.500" r=".9" fill="${IO}" stroke="none"/><circle cx="16" cy="13.500" r=".9" fill="${IO}" stroke="none"/><circle cx="8" cy="17" r=".9" fill="${IO}" stroke="none"/><circle cx="12" cy="17" r=".9" fill="${IO}" stroke="none"/>`
  },
  ai: {
    b: `<path d="M12 2.500c-4 0-7 3-7 7.500v3c0 2-1 3.500-2.500 5.500h19C18 16.500 17 15 17 13v-3c0-4.500-3-7.500-5-7.500z" fill="${IK}"/><ellipse cx="12" cy="10.500" rx="3.600" ry="4.200" fill="#000" stroke="none"/><circle class="eye" cx="10.300" cy="10.500" r=".9" fill="${IO}" stroke="none"/><circle class="eye" cx="13.700" cy="10.500" r=".9" fill="${IO}" stroke="none"/>`
  },
  settings: {
    b: `<circle cx="12" cy="12" r="6.200" fill="${IK}"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100" stroke-width="2.600" stroke-linecap="butt"/><circle cx="12" cy="12" r="2.200" fill="${IR}" stroke="none"/>`
  },
  grave: {
    b: `<path d="M6 21.500V9a6 6 0 0 1 12 0v12.500z" fill="${IK}"/><path d="M12 8v7M9.500 11h5"/><path d="M3 21.500h18" stroke="${IR}"/>`
  },
  trash: {
    b: `<path d="M5 7h14l-1.200 13.500H6.200z" fill="${IK}"/><path d="M3.500 7h17M9 7V4.500h6V7M10 10.500v6M14 10.500v6"/>`
  },
  img: {
    b: `<rect x="3" y="3" width="18" height="18" rx="1.500" fill="${IK}" stroke="${IG}"/><rect x="6" y="6" width="12" height="12" fill="#000" stroke="${IC_}" stroke-width=".8"/><path d="M6 16l4-4 3 3 2-2 3 3" stroke="${IR}"/><circle cx="15.500" cy="9.500" r="1.200" fill="${IO}" stroke="none"/>`
  },
  audio: {
    b: PG + `<path d="M12.500 17V10.500l3-.8V16" stroke="${IO}"/><circle cx="11" cy="17" r="1.400" fill="${IO}" stroke="none"/>`
  },
  video: {
    b: `<rect x="3" y="5" width="18" height="14" rx="2" fill="${IK}"/><path d="M10 9l5 3-5 3z" fill="${IR}" stroke="none"/>`
  },
  zip: {
    b: PG + `<path d="M11.500 3v2M11.500 6v2M11.500 9v2" stroke="${IG}"/><rect x="10" y="12" width="3" height="4" rx=".6" fill="${IO}" stroke="none"/>`
  },
  code: {
    b: `<rect x="2.500" y="4" width="19" height="16" rx="2" fill="${IK}"/><path d="M9 9l-3 3 3 3M15 9l3 3-3 3" stroke="${IO}"/><path d="M13 8l-2 8" stroke="${IR}"/>`
  },
  user: {
    b: `<circle cx="12" cy="8" r="3.600" fill="${IK}"/><path d="M4.500 20.500c.8-4.500 4-6.500 7.500-6.500s6.700 2 7.500 6.500z" fill="${IK}"/>`
  },
  log: {
    b: PG + `<path d="M9 11h7M9 14h5" /><path d="M11.500 17h1" stroke="${IR}" stroke-width="2.200"/>`
  },
  room: {
    b: `<rect x="3" y="3" width="18" height="18" rx="1.500" fill="${IK}" stroke="${IG}"/><path d="M6.500 12c2-3.200 9-3.200 11 0-2 3.200-9 3.200-11 0z" stroke="${IC_}"/><circle cx="12" cy="12" r="1.800" fill="${IR}" stroke="none"/>`
  },
  sigil: {
    b: `<path d="M12 2.500L21 20H3z" fill="${IK}" stroke="${IG}"/><path d="M7.500 13.500c2-2.600 7-2.600 9 0-2 2.600-7 2.600-9 0z" stroke="${IC_}"/><circle cx="12" cy="13.500" r="1.300" fill="${IR}" stroke="none"/>`,
    sw: 1.2
  },
  logo: {
    b: `<path d="M12 2l9 10-9 10-9-10z" fill="${IK}" stroke="${IG}"/><path d="M8.800 15.500L12 8.200l3.200 7.300M9.800 13.300h4.400" stroke="${IC_}"/>`
  },
  bat: {
    raw: 1,
    v: "0 0 40 20",
    b: `<g fill="#120d0b" stroke="#000" stroke-width=".5"><path d="${BATH}"/><path transform="matrix(-1 0 0 1 40 0)" d="${BATH}"/></g><circle cx="18.800" cy="6.200" r=".5" fill="${IR}"/><circle cx="21.200" cy="6.200" r=".5" fill="${IR}"/>`
  },
  hood: {
    raw: 1,
    v: "0 0 24 28",
    b: `<path d="M12 1C6 1 3 6 3 12c0 3-1 6-2.500 9L1 27h22l-.5-6C21 18 21 15 21 12 21 6 18 1 12 1z" fill="#14120e" stroke="${IC_}" stroke-width="1"/><ellipse cx="12" cy="11" rx="5" ry="6.500" fill="#000"/><ellipse class="eye" cx="9.800" cy="10.500" rx="1.100" ry=".7" fill="${IO}"/><ellipse class="eye" cx="14.200" cy="10.500" rx="1.100" ry=".7" fill="${IO}"/>`
  },
  pc: {
    raw: 1,
    v: "0 0 32 28",
    b: `<rect x="4" y="2" width="24" height="18" rx="2" fill="#14120e" stroke="${IC_}"/><rect x="7" y="5" width="18" height="12" rx="1" fill="#000"/><path d="M2 22h28v4H2z" fill="#14120e" stroke="${IC_}"/>`
  },
  min: { u: 1, v: "0 0 12 12", b: '<path d="M2.500 8.500h7"/>' },
  max: { u: 1, v: "0 0 12 12", b: '<rect x="2.500" y="2.500" width="7" height="7"/>' },
  rest: { u: 1, v: "0 0 12 12", b: '<rect x="2.500" y="4" width="5.500" height="5.500"/><path d="M4.500 4V2.500H10V8H8.500"/>' },
  cls: { u: 1, v: "0 0 12 12", b: '<path d="M2.500 2.500l7 7M9.500 2.500l-7 7"/>' },
  chk: { u: 1, v: "0 0 12 12", b: '<path d="M2 6.500l2.500 2.500L10 3.500"/>' },
  play: { u: 1, f: 1, v: "0 0 12 12", b: '<path d="M3.500 1.800l6.500 4.200-6.500 4.200z"/>' },
  pause: { u: 1, f: 1, v: "0 0 12 12", b: '<rect x="2.500" y="1.800" width="2.600" height="8.400"/><rect x="6.900" y="1.800" width="2.600" height="8.400"/>' },
  next: { u: 1, f: 1, v: "0 0 12 12", b: '<path d="M2 2l5.500 4L2 10zM8.500 2h1.800v8H8.500z"/>' },
  prev: { u: 1, f: 1, v: "0 0 12 12", b: '<path d="M10 2L4.500 6 10 10zM1.700 2h1.800v8H1.700z"/>' },
  vol: { u: 1, v: "0 0 16 16", b: '<path d="M2.500 6.500h2.500L8.500 3.500v9L5 9.500H2.500z" fill="currentColor"/><path d="M11 5.500a3.500 3.500 0 0 1 0 5M13 3.500a6.200 6.200 0 0 1 0 9"/>' },
  mute: { u: 1, v: "0 0 16 16", b: '<path d="M2.500 6.500h2.500L8.500 3.500v9L5 9.500H2.500z" fill="currentColor"/><path d="M11 6l4 4M15 6l-4 4"/>' },
  wifi: { u: 1, v: "0 0 16 16", b: '<path d="M2 6.500a9 9 0 0 1 12 0M4.200 9a6 6 0 0 1 7.600 0M6.500 11.500a3 3 0 0 1 3 0"/><circle cx="8" cy="13" r=".8" fill="currentColor"/>' },
  bell: { u: 1, v: "0 0 16 16", b: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.200 1.500H2.800z"/><path d="M6.500 14h3"/>' },
  up: { u: 1, v: "0 0 12 12", b: '<path d="M2.500 7.500L6 4l3.500 3.500"/>' },
  send: { u: 1, v: "0 0 12 12", b: '<path d="M1.500 1.500l9 4.500-9 4.500 1.800-4.500z"/>' },
  plus: { u: 1, v: "0 0 12 12", b: '<path d="M6 2v8M2 6h8"/>' }
};

const GEAR = (() => {
  let d = "";
  const n = 8;
  const cx = 24;
  const cy = 24;
  const p = (r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.2832;
    const pts = [p(15, a - 0.2), p(19.5, a - 0.12), p(19.5, a + 0.12), p(15, a + 0.2)];
    d += (k ? "L" : "M") + pts.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L");
  }
  return d + "Z";
})();

const PGR = `<path d="M11 5h19l9 9v29H11z" fill="url(#gParch)" stroke="#2a1d08" stroke-width="1.3"/><path d="M30 5v9h9" fill="#c8ae74" stroke="#2a1d08" stroke-width="1"/><path d="M11 38c4 1 7-1 11 0s9 1 17-1" stroke="#7a5a28" stroke-opacity=".35" fill="none"/>`;
const FOLD = `<path d="M5 14a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#gLeather)" stroke="#0c0503" stroke-width="1.3"/><path d="M5 20h38" stroke="#000" stroke-opacity=".45"/><path d="M5.500 21h37" stroke="#d6b45a" stroke-opacity=".45"/>`;
const EYEFR = k =>
  `<rect x="6" y="6" width="36" height="36" rx="2" fill="url(#gGold)" stroke="#2b1c05" stroke-width="1.2"/><rect x="11" y="11" width="26" height="26" fill="#0a0806" stroke="#2b1c05"/>` +
  k;

Object.assign(VI, {
  folder: {
    raw: 1,
    v: "0 0 48 48",
    b:
      FOLD +
      `<rect x="20" y="26" width="8" height="10" rx="1.600" fill="url(#gGold)" stroke="#2b1c05" stroke-width=".9"/><circle cx="24" cy="30.500" r="1.400" fill="#1e1205"/><path d="M34 11v11l3.500-2.300L41 22V11z" fill="url(#gBlood)" stroke="#2a0504" stroke-width=".8"/>`
  },
  folderOpen: {
    raw: 1,
    v: "0 0 48 48",
    b: `<path d="M5 14a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v8H5z" fill="#2c130c" stroke="#0c0503" stroke-width="1.3"/><path d="M3 24h42l-4 17H7z" fill="url(#gLeather)" stroke="#0c0503" stroke-width="1.3"/><path d="M4 25h40" stroke="#d6b45a" stroke-opacity=".5"/>`
  },
  folderStar: {
    raw: 1,
    v: "0 0 48 48",
    b:
      FOLD +
      `<path d="M24 24l2.400 4.800 5.300.8-3.800 3.700.9 5.300-4.800-2.500-4.800 2.500.9-5.300-3.800-3.700 5.300-.8z" fill="url(#gGold)" stroke="#2b1c05" stroke-width=".8"/>`
  },
  notes: {
    raw: 1,
    v: "0 0 48 48",
    b:
      PGR +
      `<path d="M16 21h18M16 26h18M16 31h12" stroke="#3a2a14" stroke-width="1.400" stroke-linecap="round"/><circle cx="32" cy="35" r="3.600" fill="#8c1410" opacity=".8"/><path d="M32 37v5" stroke="#8c1410" stroke-width="1.600" stroke-linecap="round"/>`
  },
  txt: {
    raw: 1,
    v: "0 0 48 48",
    b: PGR + `<path d="M16 21h18M16 26h18M16 31h12" stroke="#3a2a14" stroke-width="1.400" stroke-linecap="round"/>`
  },
  file: { raw: 1, v: "0 0 48 48", b: PGR },
  log: {
    raw: 1,
    v: "0 0 48 48",
    b:
      PGR +
      `<path d="M16 22h18M16 28h10" stroke="#3a2a14" stroke-width="1.400" stroke-linecap="round"/><path d="M15 36l20-4" stroke="#a01c12" stroke-width="2" stroke-linecap="round"/>`
  },
  audio: {
    raw: 1,
    v: "0 0 48 48",
    b:
      PGR +
      `<path d="M22 34V22l9-2v11" stroke="#3a2a14" stroke-width="1.800" fill="none" stroke-linecap="round"/><circle cx="19.500" cy="34" r="3" fill="#3a2a14"/><circle cx="28.500" cy="31" r="3" fill="#3a2a14"/>`
  },
  zip: {
    raw: 1,
    v: "0 0 48 48",
    b:
      PGR +
      `<path d="M24 5v4M24 12v4M24 19v4" stroke="#5a4012" stroke-width="2"/><rect x="21" y="25" width="6" height="9" rx="1.500" fill="url(#gGold)" stroke="#2b1c05"/>`
  },
  code: {
    raw: 1,
    v: "0 0 48 48",
    b:
      PGR +
      `<path d="M20 22l-5 5 5 5M28 22l5 5-5 5" stroke="#3a2a14" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  },
  video: {
    raw: 1,
    v: "0 0 48 48",
    b: `<rect x="5" y="10" width="38" height="28" rx="3" fill="url(#gIron)" stroke="#0c0b0a" stroke-width="1.300"/><path d="M20 17l11 7-11 7z" fill="url(#gBlood)" stroke="#2a0504"/>`
  },
  img: {
    raw: 1,
    v: "0 0 48 48",
    b: EYEFR(
      `<ellipse cx="24" cy="25" rx="6" ry="8" fill="#a8502a"/><path d="M16 37c1-6 4-8 8-8s7 2 8 8z" fill="#2a1a12"/><ellipse cx="21.500" cy="23.500" rx="1.400" ry=".8" fill="#ff3b2a"/><ellipse cx="26.500" cy="23.500" rx="1.400" ry=".8" fill="#ff3b2a"/>`
    )
  },
  room: {
    raw: 1,
    v: "0 0 48 48",
    b: EYEFR(
      `<path d="M14 24c4-6 16-6 20 0-4 6-16 6-20 0z" fill="#e8e0d0" stroke="#000"/><circle cx="24" cy="24" r="4" fill="#a8261c"/><circle cx="24" cy="24" r="1.600" fill="#000"/>`
    )
  },
  user: {
    raw: 1,
    v: "0 0 48 48",
    b: `<circle cx="24" cy="24" r="19" fill="#0a0908" stroke="url(#gGold)" stroke-width="2.500"/><circle cx="24" cy="19" r="6" fill="#3a352e"/><path d="M11 38c2-8 7-10 13-10s11 2 13 10z" fill="#3a352e"/>`
  },
  terminal: {
    raw: 1,
    v: "0 0 48 48",
    b: `<rect x="5" y="7" width="38" height="28" rx="4" fill="url(#gIron)" stroke="#0c0b0a" stroke-width="1.300"/><rect x="9" y="11" width="30" height="20" rx="2.400" fill="url(#gGlass)" stroke="#031006"/><path d="M13 17l5 3.500-5 3.500" stroke="#052a0a" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 25h8" stroke="#052a0a" stroke-width="2" stroke-linecap="round"/><path d="M12 13h12" stroke="#fff" stroke-opacity=".28" stroke-width="1.400" stroke-linecap="round"/><path d="M17 35h14l2 6H15z" fill="url(#gIron)" stroke="#0c0b0a"/><circle cx="38" cy="33" r="1.100" fill="#e0301c"/>`
  },
  music: {
    raw: 1,
    v: "0 0 48 48",
    b: `<circle cx="24" cy="24" r="19" fill="#0e0d0c" stroke="#47443d" stroke-width="1.200"/><circle cx="24" cy="24" r="15.500" fill="none" stroke="#cdbf9a" stroke-opacity=".14"/><circle cx="24" cy="24" r="12" fill="none" stroke="#cdbf9a" stroke-opacity=".1"/><circle cx="24" cy="24" r="9" fill="none" stroke="#cdbf9a" stroke-opacity=".08"/><path d="M10 15a16 16 0 0 1 12-8" stroke="#fff" stroke-opacity=".3" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M38 33a16 16 0 0 1-12 8" stroke="#fff" stroke-opacity=".14" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="24" cy="24" r="6.800" fill="url(#gBlood)" stroke="#2a0504"/><circle cx="24" cy="24" r="1.300" fill="#0a0908"/>`
  },
  ai: {
    raw: 1,
    v: "0 0 48 48",
    b: `<ellipse cx="24" cy="24" rx="17" ry="20" fill="#0a0908" stroke="url(#gGold)" stroke-width="3"/><path d="M24 9c-6 0-10 5-10 12v4c0 3-2 6-4 8h28c-2-2-4-5-4-8v-4c0-7-4-12-10-12z" fill="url(#gHood)" stroke="#4a463e" stroke-width=".8"/><ellipse cx="24" cy="21" rx="5.200" ry="6.400" fill="#000"/><circle cx="21.700" cy="21" r="3.400" fill="url(#gEye)"/><circle cx="26.300" cy="21" r="3.400" fill="url(#gEye)"/><circle class="eye" cx="21.700" cy="21" r="1" fill="#eef59a"/><circle class="eye" cx="26.300" cy="21" r="1" fill="#eef59a"/>`
  },
  calendar: {
    raw: 1,
    v: "0 0 48 48",
    b: `<rect x="8" y="9" width="32" height="32" rx="2.500" fill="url(#gParch)" stroke="#2a1d08" stroke-width="1.300"/><path d="M8 11.500A2.500 2.500 0 0 1 10.500 9h27a2.500 2.500 0 0 1 2.500 2.500V18H8z" fill="url(#gBlood)" stroke="#2a0504" stroke-width=".9"/><rect x="15" y="5" width="3" height="8" rx="1.500" fill="url(#gGold)" stroke="#2b1c05" stroke-width=".7"/><rect x="30" y="5" width="3" height="8" rx="1.500" fill="url(#gGold)" stroke="#2b1c05" stroke-width=".7"/><text x="24" y="36.500" text-anchor="middle" font-family="Pirata One,Georgia,serif" font-size="16" fill="#2a1208">13</text><circle cx="24" cy="31.500" r="8.800" fill="none" stroke="#a01c12" stroke-width="1.300" stroke-dasharray="42 9"/>`
  },
  settings: {
    raw: 1,
    v: "0 0 48 48",
    b: `<path d="${GEAR}" fill="url(#gGold)" stroke="#2b1c05" stroke-width="1.200" stroke-linejoin="round"/><circle cx="24" cy="24" r="9.500" fill="none" stroke="#2b1c05" stroke-opacity=".5"/><circle cx="24" cy="24" r="5.200" fill="#0a0806" stroke="#2b1c05"/><path d="M12 14a14 14 0 0 1 8-6" stroke="#fff" stroke-opacity=".35" stroke-width="1.600" fill="none" stroke-linecap="round"/>`
  },
  grave: {
    raw: 1,
    v: "0 0 48 48",
    b: `<path d="M9 43V20a15 15 0 0 1 30 0v23z" fill="url(#gStone)" stroke="#0c0b09" stroke-width="1.300"/><path d="M24 14v14M18 20h12" stroke="#1a1814" stroke-width="2.200" stroke-linecap="round"/><path d="M14 36l4-3-1-4 4-2" stroke="#1a1814" stroke-opacity=".6" fill="none"/><path d="M6 43h36" stroke="#2c3310" stroke-width="3" stroke-linecap="round"/><path d="M8 43l1-4 2 4M37 43l1-5 2 5" stroke="#7c8a26" stroke-width="1.300" fill="none"/>`
  },
  trash: {
    raw: 1,
    v: "0 0 48 48",
    b: `<path d="M12 14h24l-2 28H14z" fill="url(#gIron)" stroke="#0c0b0a" stroke-width="1.300"/><path d="M9 14h30" stroke="#a8a496" stroke-width="3" stroke-linecap="round"/><path d="M19 10h10v4H19z" fill="url(#gIron)" stroke="#0c0b0a"/><path d="M19 20v17M24 20v17M29 20v17" stroke="#000" stroke-opacity=".5" stroke-width="1.200"/>`
  }
});

document.documentElement.style.setProperty("--startimg", `url("${ASSETS.start}")`);

/* Bind mockup PNG desktop & taskbar icons */
Object.entries({
  files: "folder",
  notes: "notes",
  terminal: "terminal",
  music: "music",
  vormir: "ai",
  calendar: "calendar",
  settings: "settings",
  graveyard: "grave"
}).forEach(([k, n]) => {
  const [w, h, u] = ASSETS.ic[k];
  VI[n] = { raw: 1, v: `0 0 ${w} ${h}`, b: `<image href="${u}" width="${w}" height="${h}"/>` };
  if (ASSETS.tk[k]) {
    const [w2, h2, u2] = ASSETS.tk[k];
    VI[n + "_tk"] = { raw: 1, v: `0 0 ${w2} ${h2}`, b: `<image href="${u2}" width="${w2}" height="${h2}"/>` };
  }
});

/* Custom VORMIR sigil icon override */
VI.ai = {
  raw: 1,
  v: "0 0 56 44",
  b: `<path d="M18 23L12 12 9 14 6 6 3 9 1 2C3 14 8 21 14 27z" fill="#5a4626" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M18 27L10 21 8 25 3 19 2 24 .5 18C2 26 8 31 15 31z" fill="#3b2c16" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M18.500 31L12 31 10 35 6 32 5 37C9 37 15 36 19 33z" fill="#241a0d" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M14 22L8 14M13 27L6 22M5 7L7 12" stroke="#8a1a10" stroke-width=".8" fill="none" opacity=".85"/><path d="M3 9l1 5M9 14l1 4" stroke="#b5482a" stroke-width=".6" opacity=".6"/><g transform="translate(56 0) scale(-1 1)"><path d="M18 23L12 12 9 14 6 6 3 9 1 2C3 14 8 21 14 27z" fill="#5a4626" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M18 27L10 21 8 25 3 19 2 24 .5 18C2 26 8 31 15 31z" fill="#3b2c16" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M18.500 31L12 31 10 35 6 32 5 37C9 37 15 36 19 33z" fill="#241a0d" stroke="#0d0804" stroke-width="1" stroke-linejoin="round"/><path d="M14 22L8 14M13 27L6 22M5 7L7 12" stroke="#8a1a10" stroke-width=".8" fill="none" opacity=".85"/><path d="M3 9l1 5M9 14l1 4" stroke="#b5482a" stroke-width=".6" opacity=".6"/></g><circle cx="28" cy="25" r="11.500" fill="#d8c993" stroke="#0d0804" stroke-width="1.600"/><path d="M16.500 28a11.500 11.500 0 0 0 23 0c-3 5.500-8 8-11.500 8S19.500 33.500 16.500 28z" fill="#6b4a1e" opacity=".55"/><path d="M17.500 22l5 2M16.500 27l5-1.500M38.500 22l-5 2M39.500 27l-5-1.500M22 15l2.500 5M34 15l-2.500 5M20 33l3-4M36 33l-3-4" stroke="#a31810" stroke-width=".9" stroke-linecap="round" opacity=".9"/><circle cx="28" cy="25" r="7" fill="#7c120b" stroke="#0d0804" stroke-width="1"/><circle cx="28" cy="25" r="5" fill="none" stroke="#d2402a" stroke-width=".7" opacity=".9"/><ellipse cx="28" cy="25" rx="1.600" ry="5.200" fill="#050302"/><circle cx="25.800" cy="22.600" r="1" fill="#fff0d8" opacity=".85"/><path d="M16.500 22C19 13 37 13 39.500 22 36 17 20 17 16.500 22z" fill="#14100a" stroke="#0d0804" stroke-width=".8"/><path d="M30 36.500c.3 2 .6 3.500.2 5.500-.3 1.200-1.800 1.200-2 0-.2-2 .6-3.600 1.800-5.500z" fill="#8a0f08" stroke="#0d0804" stroke-width=".5"/><path d="M23 36c0 1.500.2 2.500-.1 3.600" stroke="#8a0f08" stroke-width="1.200" stroke-linecap="round"/>`
};
VI.ai_tk = VI.ai;

/* ---------- Archive file-type icons ----------
   16x16 pixel grids in the aged-paper palette, shared by My Files and the Graveyard.
   Each glyph also gets a "_x" variant: faded, with a small grave-marker tag, for deleted files. */
const FTP = {
  k: "#15110c", // ink outline
  p: "#d9ccaa", // aged paper
  w: "#efe5c8", // paper highlight
  m: "#bfb08a", // paper mid
  s: "#9c8f6c", // paper shade
  c: "#3a362f", // faded charcoal
  C: "#5a5444", // charcoal light
  o: "#7a8244", // muted olive
  O: "#565c2f", // olive dark
  r: "#8c4a32", // muted rust
  t: "#b59a63", // manila
  T: "#8d7646" // manila shade
};

const FTG = {
  text: [
    "................",
    "...kkkkkkk......",
    "...kpppppkk.....",
    "...kpppppkmk....",
    "...kpppppkkkk...",
    "...kpppppppsk...",
    "...kpccccccsk...",
    "...kpppppppsk...",
    "...kpccccccsk...",
    "...kpppppppsk...",
    "...kpcccccpsk...",
    "...kpppppppsk...",
    "...kpccccppsk...",
    "...kssssssssk...",
    "...kkkkkkkkkk...",
    "................"
  ],
  file: [
    "................",
    "...kkkkkkk......",
    "...kpppppkk.....",
    "...kpppppkmk....",
    "...kpppppkkkk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kssssssssk...",
    "...kkkkkkkkkk...",
    "................"
  ],
  code: [
    "................",
    "...kkkkkkk......",
    "...kpppppkk.....",
    "...kpppppkmk....",
    "...kpppppkkkk...",
    "...kpppppppsk...",
    "...kpppppppsk...",
    "...kppOppOpsk...",
    "...kpOppppOsk...",
    "...kppOppOpsk...",
    "...kpppppppsk...",
    "...kpccccppsk...",
    "...kpppppppsk...",
    "...kssssssssk...",
    "...kkkkkkkkkk...",
    "................"
  ],
  image: [
    "................",
    "................",
    "..kkkkkkkkkkkk..",
    "..kwwwwwwwwwwk..",
    "..kwCCCCCCwCwk..",
    "..kwCCCCCCCCwk..",
    "..kwCCCCCCCCwk..",
    "..kwCCooCCCCwk..",
    "..kwoooooooowk..",
    "..kwOOOOOOOOwk..",
    "..kwccccccccwk..",
    "..kwwwwwwwwwwk..",
    "..kssssssssssk..",
    "..kkkkkkkkkkkk..",
    "................",
    "................"
  ],
  audio: [
    "................",
    "................",
    "................",
    ".kkkkkkkkkkkkkk.",
    ".kcccccccccccck.",
    ".kcppppppppprck.",
    ".kcOOOOOOOOOOck.",
    ".kcpcccpppcppck.",
    ".kcckkkkkkkkcck.",
    ".kcckCwppwCkcck.",
    ".kcckwCppCwkcck.",
    ".kcckkkkkkkkcck.",
    ".kcccccccccccck.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................"
  ],
  video: [
    "................",
    "................",
    "................",
    ".kkkkkkkkkkkkkk.",
    ".kcwcwcwcwcwcwk.",
    ".kcccccccccccck.",
    ".kcppppppppppck.",
    ".kcppprppppppck.",
    ".kcppprrpppppck.",
    ".kcppprppppppck.",
    ".kcppppppppppck.",
    ".kcccccccccccck.",
    ".kcwcwcwcwcwcwk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................"
  ],
  archive: [
    "................",
    "................",
    "................",
    "..kkkkkkkkkkkk..",
    "..kttttOOttttk..",
    "..kttttOOttttk..",
    "..kTTTTOOTTTTk..",
    "..kttttOOttttk..",
    "..kttttrrttttk..",
    "..kttttrrttttk..",
    "..kttttOOttttk..",
    "..kTTTTOOTTTTk..",
    "..kkkkkkkkkkkk..",
    "................",
    "................",
    "................"
  ],
  folder: [
    "................",
    "................",
    "................",
    ".kkkkkk.........",
    ".kttttkkkkkkkkk.",
    ".kwwwwwwwwwwwwk.",
    ".kttttttttttttk.",
    ".kttttttttttttk.",
    ".kttOOOOOOOOttk.",
    ".kttOwwwwwwOttk.",
    ".kttOOOOOOOOttk.",
    ".kttttttttttttk.",
    ".kTTTTTTTTTTTTk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................"
  ],
  folderStar: [
    "................",
    "................",
    "................",
    ".kkkkkk.........",
    ".kttttkkkkkkkkk.",
    ".kwwwwwwwwwwwwk.",
    ".kttttttttttttk.",
    ".kttttttrtttttk.",
    ".kttttrrrrrtttk.",
    ".ktttttrrrttttk.",
    ".ktttttrtrttttk.",
    ".kttttttttttttk.",
    ".kTTTTTTTTTTTTk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................"
  ],
  grave: [
    "................",
    ".....kkkkkk.....",
    "....kmmmmmmk....",
    "...kmmmmmmmmk...",
    "...kmmmmmmmmk...",
    "...kmmmccmmmk...",
    "...kmccccccmk...",
    "...kmmmccmmmk...",
    "...kmmmccmmmk...",
    "...kmmmccmmmk...",
    "...kmmmmmmmmk...",
    "...kssssssssk...",
    "...kssssssssk...",
    "..kkkkkkkkkkkk..",
    "..oOooOoOooOoo..",
    "................"
  ]
};
/* CHESS.EXE: a lone king */
FTG.chess = [
  "................",
  ".......kk.......",
  "......kppk......",
  ".....kkppkk.....",
  ".....kppppk.....",
  ".....kkppkk.....",
  "......kppk......",
  "....kkkppkkk....",
  "...kppppppppk...",
  "...kppsppsppk...",
  "....kppppppk....",
  ".....kppppk.....",
  "....kppppppk....",
  "...kppppppppk...",
  "...kssssssssk...",
  "...kkkkkkkkkk..."
];

function ftBody(rows, ox = 0, oy = 0) {
  let s = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const ch = row[x];
      let n = 1;
      while (x + n < row.length && row[x + n] === ch) n++;
      if (ch !== "." && FTP[ch]) s += `<rect x="${x + ox}" y="${y + oy}" width="${n}" height="1" fill="${FTP[ch]}"/>`;
      x += n;
    }
  });
  return s;
}

/* Grave-marker tag stamped on deleted files (bottom-right) */
const FTX = ["kkkkk", "kcwck", "kwwwk", "kcwck", "kkkkk"];

Object.keys(FTG).forEach(g => {
  const body = ftBody(FTG[g]);
  VI["ft_" + g] = { raw: 1, k: "ft", v: "0 0 16 16", b: `<g shape-rendering="crispEdges">${body}</g>` };
  VI["ft_" + g + "_x"] = {
    raw: 1,
    k: "ft dead",
    v: "0 0 16 16",
    b: `<g shape-rendering="crispEdges"><g opacity=".6">${body}</g>${ftBody(FTX, 11, 11)}</g>`
  };
});

function icon(n, cls) {
  if (cls && String(cls).includes("tk") && VI[n + "_tk"]) {
    return icon(n + "_tk", String(cls).replace("tk", ""));
  }
  const d = VI[n] || VI.file;
  const u = d.u ? "currentColor" : IC_;
  const body = d.raw
    ? d.b
    : `<g fill="${d.f ? "currentColor" : "none"}" stroke="${u}" stroke-width="${d.sw || (d.u ? 1.4 : 1.3)}" stroke-linejoin="round" stroke-linecap="round">${d.b}</g>`;
  return `<svg class="px vi ${d.k ? d.k + " " : ""}${cls || ""}" viewBox="${d.v || "0 0 24 24"}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
}

const ICW = { bat: [120, 60], hood: [84, 98], pc: [160, 140] };

const sized = (n, w, hh, cls) => {
  const s = icon(n, cls);
  return s.replace("<svg ", `<svg width="${w}" height="${hh}" `);
};

/* CHESS.EXE app icon: an aged bronze king on a worn plaque, same palette as the raster desktop icons */
VI.chess = {
  raw: 1,
  v: "0 0 56 60",
  b: `<path d="M5 57V23C5 7 16 3 28 3s23 4 23 20v34z" fill="#1a130c" stroke="#7d6a40" stroke-width="2.200" stroke-linejoin="round"/><path d="M9 54V23C9 11 17 7 28 7s19 4 19 16v31z" fill="none" stroke="#3d2f19" stroke-width="1"/><path d="M26.500 9h3v3.500H33v3h-3.500V20h-3v-4.500H23v-3h3.500z" fill="#8c7648" stroke="#0d0804" stroke-width=".9" stroke-linejoin="round"/><path d="M28 20c-7 0-9.500 6-6.500 10l-1.500 3h16l-1.500-3c3-4 .5-10-6.500-10z" fill="#7d6a40" stroke="#0d0804" stroke-width=".9" stroke-linejoin="round"/><path d="M28 20c7 0 9.500 6 6.500 10l1.500 3H28z" fill="#4a3a1e"/><path d="M21 33h14l3 13H18z" fill="#6f5c35" stroke="#0d0804" stroke-width=".9" stroke-linejoin="round"/><path d="M28 33h7l3 13H28z" fill="#3f3018"/><path d="M14 46h28v5.500H14z" fill="#7d6a40" stroke="#0d0804" stroke-width=".9" stroke-linejoin="round"/><path d="M28 46h14v5.500H28z" fill="#3f3018"/><path d="M23 22.500c-1.500 2-1 4 .5 5.500M22 36l-2 8" stroke="#b39a64" stroke-width=".8" stroke-linecap="round" opacity=".45" fill="none"/><path d="M16 22l9 14 5 15M37 12l-3 6" stroke="#7a1810" stroke-width=".9" stroke-linecap="round" fill="none" opacity=".85"/><path d="M12 55l3-1M40 25l2 4M20 12l3 1" stroke="#050302" stroke-width=".8" opacity=".7"/>`
};
VI.chess_tk = VI.chess;

/* Icon key for a file or folder. Pass dead = true for the Graveyard variant. */
function fileIcon(n, dead) {
  let k;
  if (n.type === "folder") {
    k = n.id === "important" ? "folderStar" : "folder";
  } else {
    const e = (n.name.split(".").pop() || "").toLowerCase();
    if (["png", "jpg", "jpeg", "gif"].includes(e)) k = "image";
    else if (["mp3", "wav", "ogg"].includes(e)) k = "audio";
    else if (["mp4", "mov"].includes(e)) k = "video";
    else if (["zip", "tar"].includes(e)) k = "archive";
    else if (["js", "ts", "json", "html", "css"].includes(e)) k = "code";
    else if (["txt", "md", "log"].includes(e)) k = "text";
    else k = "file";
  }
  return "ft_" + k + (dead ? "_x" : "");
}