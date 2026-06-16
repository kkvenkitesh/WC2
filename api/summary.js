// Vercel serverless function: POST /api/summary
// Holds OPENAI_API_KEY server-side. Generates a one-paragraph match summary.
// In-memory cache keyed by match identity + scoreline so a given final result
// is summarised once per warm instance (resets on cold start / redeploy).

const cache = new Map();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST only" });
    return;
  }

  const { team1, team2, s1, s2, ctx, scorers, key } = req.body || {};
  if (team1 == null || team2 == null || s1 == null || s2 == null) {
    res.status(400).json({ error: "missing match fields" });
    return;
  }

  const cacheKey = `${team1}|${team2}|${s1}-${s2}`;
  if (cache.has(cacheKey)) {
    res.status(200).json({ text: cache.get(cacheKey), cached: true });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    res.status(200).json({ text: `${team1} ${s1}-${s2} ${team2}.`, note: "OPENAI_API_KEY not set on server" });
    return;
  }

  const prompt = `Write one tight paragraph, max 55 words, no preamble or markdown, summarising this World Cup 2026 match: ${team1} ${s1} - ${s2} ${team2}, ${ctx || ""}. Scorers: ${scorers || "none"}.`;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 160,
        messages: [
          { role: "system", content: "You are a concise football match reporter." },
          { role: "user", content: prompt },
        ],
      }),
    });
    const d = await r.json();
    if (d.error) {
      res.status(200).json({ text: "Summary unavailable: " + (d.error.message || "API error") });
      return;
    }
    const text = (d.choices && d.choices[0] && d.choices[0].message.content || "").trim() || "Summary unavailable.";
    cache.set(cacheKey, text);
    res.status(200).json({ text });
  } catch (e) {
    res.status(200).json({ text: "Summary unavailable (server/network error)." });
  }
}
