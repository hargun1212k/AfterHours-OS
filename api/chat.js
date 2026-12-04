"use strict";

/* Vercel serverless function: forwards VORMIR chat to a public, keyless model endpoint.
   Runs server-side so the browser makes a same-origin call (no CORS, no key in the page).
   Several attempts across two models and a plain-text endpoint, so one slow or
   rate-limited upstream call does not turn into an offline reply. */
const UPSTREAM = "https://text.pollinations.ai/openai";
const PLAIN = "https://text.pollinations.ai/";
const MAX_MSGS = 24;
const MAX_CHARS = 8000;
const BUDGET_MS = 50000;

/* Local development (python -m http.server) has no /api, so the page calls this
   deployed function cross-origin. Only localhost origins are allowed. */
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const wait = ms => new Promise(r => setTimeout(r, ms));

async function timed(url, init, ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, Object.assign({}, init, { signal: ctl.signal }));
  } finally {
    clearTimeout(t);
  }
}

async function chatCall(model, msgs, ms) {
  const r = await timed(
    UPSTREAM,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model, messages: msgs }) },
    ms
  );
  if (!r.ok) throw new Error("upstream " + r.status);
  const j = await r.json();
  const text = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
  if (!text || !String(text).trim()) throw new Error("empty");
  return String(text);
}

/* Last resort: the plain GET endpoint with the conversation flattened into one prompt. */
async function plainCall(msgs, ms) {
  const sys = msgs.filter(m => m.role === "system").map(m => m.content).join("\n");
  const convo = msgs
    .filter(m => m.role !== "system")
    .slice(-6)
    .map(m => (m.role === "user" ? "User: " : "Assistant: ") + m.content)
    .join("\n")
    .slice(-3500);
  const url = PLAIN + encodeURIComponent(convo + "\nAssistant:") + (sys ? "?system=" + encodeURIComponent(sys.slice(0, 800)) : "");
  const r = await timed(url, { method: "GET" }, ms);
  if (!r.ok) throw new Error("plain " + r.status);
  const text = await r.text();
  if (!text.trim()) throw new Error("empty");
  return text;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const origin = req.headers && req.headers.origin;
  if (origin && LOCAL.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "POST only" }));
  }
  let clean;
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const msgs = Array.isArray(body.messages) ? body.messages.slice(-MAX_MSGS) : [];
    clean = msgs
      .filter(m => m && (m.role === "user" || m.role === "assistant" || m.role === "system") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  } catch (e) {
    clean = [];
  }
  if (!clean.length) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: "no messages" }));
  }

  const t0 = Date.now();
  const left = () => BUDGET_MS - (Date.now() - t0);
  const plan = [
    () => chatCall("openai", clean, 20000),
    () => chatCall("openai-fast", clean, 15000),
    () => chatCall("openai", clean, 15000),
    () => plainCall(clean, 15000),
    () => chatCall("openai-fast", clean, 12000)
  ];
  let text = "";
  for (let i = 0; i < plan.length && !text && left() > 3000; i++) {
    if (i) await wait(Math.min(800 * i, left() - 2500));
    try {
      text = await plan[i]();
    } catch (e) {
      text = "";
    }
  }
  if (!text) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: "upstream failed" }));
  }
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ text: text.trim() }));
};

module.exports.config = { maxDuration: 60 };
