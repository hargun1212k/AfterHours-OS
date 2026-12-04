"use strict";

/* Vercel serverless function: forwards VORMIR chat to a public, keyless model endpoint.
   Runs server-side so the browser makes a same-origin call (no CORS, no key in the page). */
const UPSTREAM = "https://text.pollinations.ai/openai";
const MAX_MSGS = 24;
const MAX_CHARS = 8000;

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: "POST only" }));
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const msgs = Array.isArray(body.messages) ? body.messages.slice(-MAX_MSGS) : [];
    const clean = msgs
      .filter(m => m && (m.role === "user" || m.role === "assistant" || m.role === "system") && typeof m.content === "string")
      .map(m => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
    if (!clean.length) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: "no messages" }));
    }
    /* The free endpoint rate-limits bursts; retry a couple of times with a short wait. */
    let up = null;
    let text = "";
    for (let i = 0; i < 3 && !text; i++) {
      if (i) await new Promise(r => setTimeout(r, 1500 * i));
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 20000);
      try {
        up = await fetch(UPSTREAM, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ model: "openai", messages: clean }),
          signal: ctl.signal
        });
        const j = await up.json().catch(() => null);
        text = (j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
      } catch (e) {
        up = up || { ok: false, status: 504 };
      } finally {
        clearTimeout(t);
      }
    }
    up = up || { ok: false, status: 502 };
    if (!up.ok || !text) {
      res.statusCode = up.status === 429 ? 429 : 502;
      return res.end(JSON.stringify({ error: "upstream " + up.status }));
    }
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ text }));
  } catch (e) {
    res.statusCode = 502;
    res.end(JSON.stringify({ error: "upstream failed" }));
  }
};
