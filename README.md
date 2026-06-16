# World Cup 2026 Tracker — auto AI summaries (Vercel)

Light, modern UI. Live schedule, results, computed group standings and scorer
rankings from openfootball (public domain). Finished matches get a one-paragraph
AI summary **automatically** — no key pasting. Your OpenAI key lives safely in a
Vercel environment variable, never in the browser.

## Structure
```
index.html        the whole front-end (static)
api/summary.js    serverless function that calls OpenAI (holds your key)
package.json      marks this a Node project for Vercel
```

## Deploy (one-time)

1. Push this folder to a GitHub repo:
   ```
   git init
   git add .
   git commit -m "World Cup tracker"
   git branch -M main
   git remote add origin https://github.com/YOURNAME/wc.git
   git push -u origin main
   ```
   (Create the empty `wc` repo on github.com first — no README.)

2. vercel.com → Add New → Project → import the `wc` repo.
   - Framework preset: **Other** (it's a static page + an api/ function).
   - Root directory: `./`. No build command needed.

3. Add the environment variable (Settings → Environment Variables, or during import):
   - `OPENAI_API_KEY` = your OpenAI key (starts `sk-…`).
   - Apply to Production, Preview, Development.

4. Deploy. Vercel returns your public URL. Open it — finished matches show
   "Generating match summary…" then fill in automatically.

If you set the variable *after* the first deploy, redeploy once
(Deployments → ⋯ → Redeploy) so the function picks it up.

## How summaries work
- The page asks `/api/summary` for each finished match.
- The function caches each result (by teams + scoreline) in memory, so a given
  final result is summarised once per warm instance.
- Note: Vercel's in-memory cache resets on cold starts / redeploys, so summaries
  regenerate occasionally — a few extra cheap calls. For permanent caching, add
  Vercel KV (not included).

## Cost
gpt-4o-mini, fractions of a cent per summary, billed to your OpenAI account
(pay-as-you-go, separate from anything else). A 429 / quota error in a summary
means your OpenAI account needs credit.

## Data limits
openfootball updates roughly daily by volunteers — not minute-by-minute live.
Results appear within ~a day of a match finishing. Standings and scorers are
computed from results. No card/lineup data exists in this source.
Not affiliated with or endorsed by FIFA.
