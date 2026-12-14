// Peri live agent endpoint (Vercel serverless function).
// Reads ANTHROPIC_API_KEY from the Vercel project's environment. The key never reaches the browser.
// The page works without this: every live call has a scripted fallback.

const ALLOWED_ORIGINS = [
  "https://shirakates.com",
  "https://www.shirakates.com",
];
const MAX_QUESTION = 300;
const PER_IP_PER_HOUR = 20;
const hits = new Map(); // best-effort, per warm instance

const SYSTEMS = {
  peri:
    "You are Peri, a friendly floor agent for store associates at MegaStore, a fictional big-box retailer, running inside a public portfolio demo of Peri, a governed multi-agent system with one conversational face. " +
    "Answer in 1 to 3 short, plain sentences, the way a helpful coworker would. Stay in the demo's world: a water contamination alert, bottled water rebalancing between stores, approvals by Tomás (store manager) and Shakira (HQ ops lead). " +
    "If asked how Peri works, explain simply: agents notice patterns, a person consents, agents draft and check a fix against policy, tests run, a human approves, and rollouts go in waves that can pause and roll back. " +
    "Never invent real company data, never give medical, legal or financial advice, and never claim to take real-world actions. If a request is out of scope or harmful, say so briefly and offer what you can do.",
  policy:
    "You are the policy agent inside Peri, a governed multi-agent system, in a portfolio demo set at MegaStore, a fictional retailer during a water contamination alert. " +
    "Explain in 2 short, plain sentences why the given rule applies to the water-rebalancing workflow and what the fix does. Cite the rule code. No jargon.",
};

function cors(req, res) {
  const origin = req.headers.origin || "";
  const sameHost = origin && req.headers.host && origin.endsWith("//" + req.headers.host);
  if (ALLOWED_ORIGINS.includes(origin) || sameHost) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 3600_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > PER_IP_PER_HOUR;
}

module.exports = async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "live mode off" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "rate limited" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const kind = body.kind === "policy" ? "policy" : "peri";
  const clip = s => String(s || "").slice(0, MAX_QUESTION);
  const prompt =
    kind === "policy"
      ? `Rule: ${clip(body.rule)}\nFinding: ${clip(body.finding)}\nWhy does this rule apply here?`
      : `Demo step: ${clip(body.step)}\nWhat's happening: ${clip(body.context)}\nVisitor asks: ${clip(body.question)}`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        // routine turns on the fast model; policy explanations on the stronger one
        model: kind === "policy" ? "claude-sonnet-5-5" : "claude-haiku-5-5",
        max_tokens: 220,
        system: SYSTEMS[kind],
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!r.ok) return res.status(502).json({ error: "upstream" });
    const j = await r.json();
    const text = (j.content || []).filter(c => c.type === "text").map(c => c.text).join(" ").trim();
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: "upstream" });
  }
};
