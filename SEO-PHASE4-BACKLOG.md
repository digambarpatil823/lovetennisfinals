# Love Tennis Finals — Phase 4 SEO Backlog
## Long-term Tennis History Features

This document describes deferred features in priority order.
None of these are auto-generated. Each item requires deliberate,
quality-first implementation.

---

## Priority 1 — Individual Year Pages

### What
One page per tournament per year, e.g.:
  /australian-open/2024.html
  /wimbledon/2023.html

### Why
Highest search volume opportunity. Queries like:
  "2024 Australian Open final"
  "Who won Wimbledon 2019"
  "French Open 2008 women's singles champion"

All have real search demand and currently return no page from this site.

### How (proposed)
- Write a build script (Node.js or Python) that reads each tournament JSON
  and writes one static HTML file per year per tournament.
- Each year page shows all five categories for that year in a simple table.
- Reuse tournament.css for styling. No new JS framework needed.
- Each page gets its own <title>, <meta description>, canonical, and
  BreadcrumbList structured data.

### Volume
4 tournaments × ~59 years = ~236 pages.
All content is already in the JSON files. No new data needed.

### Guard rails
- Only generate pages for years that have at least Men's Singles AND
  Women's Singles records. Skip incomplete years.
- Do not generate a page for 2020 Wimbledon (cancelled); redirect to
  the main wimbledon.html page instead.

---

## Priority 2 — Tournament Honours / Records Pages

### What
One summary page per tournament listing all Open Era singles champions,
e.g.: /australian-open/champions.html

### Why
Targets queries like:
  "Australian Open men's singles champions list"
  "All Wimbledon women's singles winners"
  "French Open champions history"

These are informational queries high in the search funnel.
They also make good featured snippet candidates (ordered lists).

### How (proposed)
- Build script reads singles records from JSON.
- Renders two HTML tables (Men's Singles, Women's Singles) sorted by year.
- Adds a "players with multiple titles" summary section — computed from
  the data, so no statistics need to be invented.
- One page per tournament = 4 new pages total.

---

## Priority 3 — Player Profile Pages

### What
One page per player who has reached at least one Grand Slam singles final,
e.g.: /players/novak-djokovic.html

### Why
Very high search volume. Queries like:
  "Djokovic Grand Slam titles"
  "Serena Williams Wimbledon record"
  "Federer US Open finals"

### How (proposed)
- Aggregate all singles records across all four tournament JSONs by player name.
- For each player: list their finals record (tournament, year, result, opponent, score).
- Do NOT invent statistics. Only show what is in the archive data.
- Add Person structured data (schema.org/Person) with sameAs links to Wikipedia
  where available.

### Volume estimate
Players who have reached at least one Grand Slam singles final in the Open Era:
roughly 150–200 unique names. Even 50 well-constructed player pages would
provide significant value.

### Guard rails
- Only generate a player page if the player has at least 2 finals appearances
  across the dataset. Single-appearance players can be referenced from year pages.
- Do not use AI to fill in biographical information. Only archive data.
- Each player page should have a minimum of 3–4 factual sentences plus
  their finals table. This keeps content meaningful, not thin.

---

## Priority 4 — Advanced Player Comparisons

### What
Side-by-side comparison pages or a comparison tool.
e.g.: /compare/djokovic-vs-federer.html

### Why
"Djokovic vs Federer Grand Slam" is a commonly searched comparison.
A static comparison page for top rivalries can rank well.

### How (proposed)
- Identify top 10–15 rivalry pairs from the data (players who faced each
  other in multiple Grand Slam finals).
- Generate static rivalry pages with head-to-head final records.
- Only generate pages where there is at least 2 head-to-head final
  meetings in the data.

### Guard rails
- Strictly derive all data from the archive. No external statistics.
- These pages have higher risk of thin content if the rivalry data is sparse.
  Review manually before publishing.

---

## Priority 5 — Historical Statistics and Insights

### What
Pages like:
  "Most Grand Slam Singles Titles — Open Era"
  "Youngest Grand Slam Finals Champions"
  "Nations with the most Grand Slam titles"

### Why
These "list" pages target featured snippets and People Also Ask boxes.

### How (proposed)
- Compute from JSON data only.
- Write prose explanations around each table.
- Needs careful fact-checking before publishing.

### Guard rails
- Only publish statistics that can be directly computed from the
  archive data with 100% confidence.
- Youngest/oldest records require birth date data not currently in the
  JSON — do not add this category until birth dates are verified and added.

---

## Implementation approach (recommended)

Build a simple static site generator script:

  tools/generate.js  (or generate.py)

It reads all data/*.json files and writes static HTML pages into
a /dist/ output folder (or directly into the repo root).

The script should be:
  - Idempotent (re-run safely)
  - Producing only valid HTML
  - Validatable (pipe output through html-validate or similar)

GitHub Actions can run this script on push to main, so the generated
pages are always in sync with the JSON data.

This approach avoids a runtime framework while keeping content fresh.

---

## URL migration note

Current URLs use .html extensions (e.g. australian-open.html).
If year pages and player pages are added, a directory structure is cleaner:

  /australian-open/          (index page)
  /australian-open/2024/     (year page)
  /players/djokovic/         (player page)

GitHub Pages does not support 301 redirects natively.
To migrate, move hosting to Netlify or Cloudflare Pages where
_redirects files or netlify.toml can serve proper 301s:

  /australian-open.html   ->  /australian-open/   301

Do not migrate URLs without having the redirect rules in place first.

---

## Files this phase will add

| File pattern                              | Count   | Notes                        |
|-------------------------------------------|---------|------------------------------|
| /australian-open/[year].html              | ~60     | Build-generated              |
| /french-open/[year].html                  | ~59     | Build-generated              |
| /wimbledon/[year].html                    | ~59     | Build-generated              |
| /us-open/[year].html                      | ~59     | Build-generated              |
| /australian-open/champions.html           | 1       | Manually reviewed            |
| /french-open/champions.html               | 1       | Manually reviewed            |
| /wimbledon/champions.html                 | 1       | Manually reviewed            |
| /us-open/champions.html                   | 1       | Manually reviewed            |
| /players/[name].html                      | 50–200  | Build-generated, QA required |
| tools/generate.js                         | 1       | Build script                 |
| .github/workflows/generate-pages.yml      | 1       | CI/CD automation             |

---

Prepared as part of the SEO roadmap implementation.
Await owner approval before beginning any Phase 4 work.
