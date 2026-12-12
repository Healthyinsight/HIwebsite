# Article design: template, figures, hero images

Goal: every article looks designed without design work per article. The value
of HI is the source-critical verdict, so that goes first and visible; the
prose follows.

## What renders automatically

| Part | Comes from | You do |
|---|---|---|
| **The verdict** box at the top | `verdict` in `src/lib/articles.ts` (falls back to first TL;DR bullet) | Write one sentence |
| Evidence strength meter (3 segments) | `evidenceStrength`: `strong` / `mixed` / `early` | Pick one |
| "What it rests on" bar (syntheses, trials, observational, expert) | Study types of the article's sources in the Research Library (`hi-sources.json`) | Attach sources in Notion, `npm run sync:sources` |
| "How current" (year span, share from last 10 years) | Source years in the Research Library | Nothing |
| Key takeaways | `tldr` | 3 to 5 bullets |
| Section styling | `##` headings in the MDX body (see below) | Use the standard headings |
| Numbered steps | Any numbered list (`1.`, `2.` ...) | Write a normal numbered list |
| Header art | Contour lines generated from the slug, per pillar | Nothing |

### Standard headings and how they look

| Heading (starts with) | Treatment |
|---|---|
| `Here's the thing` | Plain prose |
| `Here's what to do` / `How to use it` | White "Protocol" card, numbered step circles. Newsletter block follows it |
| `What the research shows` / `The evidence` | "Evidence" label |
| `Why it works` / `How it works` | "Mechanism" label |
| `Avoid these mistakes` / `Common mistakes` | Cream "Pitfalls" card with × markers |
| `The bottom line` | Navy statement panel |
| `Sources` / `References` | Hidden when the Research Library has sources (the reference list replaces it) |

Any other heading renders as plain prose.

## Figures (charts from data, not images)

Write a code block with language `json` and a `"chart"` key. Works in MDX files
and in Notion code blocks (choose language JSON). Every figure takes `source`
(text), `sourceUrl` (link) or `cite` (Research Library id, links to the
reference list), plus an optional `caption` for caveats.

Key numbers:

```json
{
  "chart": "stats",
  "title": "Optional title",
  "data": [
    { "value": "0.7 s", "label": "faster on a timed sprint" },
    { "value": "+9%", "label": "free-throw accuracy" }
  ],
  "caption": "11 players, no control group.",
  "cite": "e8991184"
}
```

Recommended ranges (doses, targets):

```json
{
  "chart": "range",
  "title": "Carbohydrate per hour, by race length",
  "unit": "g/h",
  "max": 100,
  "data": [
    { "label": "1 to 2.5 hours", "min": 30, "max": 60 },
    { "label": "Over 2.5 hours", "min": 60, "max": 90, "note": "Glucose-fructose mix." }
  ],
  "source": "Sports nutrition review, 2019",
  "sourceUrl": "https://..."
}
```

Comparisons (effect sizes, percentages). Set `"highlight": true` on the bar
the point is about; the others fade:

```json
{
  "chart": "bar",
  "title": "Example only: replace with real data",
  "unit": "%",
  "data": [
    { "label": "Option A", "value": 7.2, "highlight": true },
    { "label": "Option B", "value": 3.0 }
  ],
  "cite": "<research library id>"
}
```

Rule: no figure without a source line. If the number is not in a source you
can point to, it is not a figure.

Use en-dashes (–) for ranges in values, never em-dashes.

## Hero images (optional)

Default is the generated contour art. Use a real image only for flagship
articles. Set it in `articles.ts`:

```ts
heroImage: { src: '/images/articles/race-day-nutrition.webp', alt: 'Short description' },
```

The page lays it over the pillar gradient at low opacity in luminosity mode,
so any image takes on the site palette.

### Style guide for AI-generated heroes

Locked, so every image looks like one series and nothing reads as stock or
"AI art":

- **Subject:** one physical object or material, close up, related to the
  topic (a gel sachet's torn edge, a folded race bib, salt crystals, a
  stopwatch face, chalk on a bar, a sleep mask on linen). Abstract textures
  are fine. No people, no faces, no hands, no bodies, no text, no logos.
- **Style:** editorial still-life photography, shallow depth of field, matte
  surfaces, soft single-source daylight from the side, lots of empty space on
  the left (the title sits there).
- **Colour:** deep navy and muted blue shadows, warm off-white highlights.
  Nothing saturated, no neon, no lime or teal.
- **Format:** 16:9, at least 1600 px wide, export as WebP under 300 KB.

Prompt template (replace the bracket):

> Editorial still-life photograph of [one object or material], close up,
> shallow depth of field, soft directional daylight from the right, matte
> textures, deep navy and muted steel-blue palette with warm off-white
> highlights, minimal composition with empty negative space on the left third,
> no people, no hands, no text, no logos, 16:9.

Reject an image if it has: glossy plastic look, perfect symmetry, glowing
edges, extra objects you did not ask for, or any lettering.

## 15-minute workflow per article

1. **Verdict (2 min).** One sentence a reader could act on. Add `verdict` and
   check `evidenceStrength` matches the sources.
2. **Sources (3 min).** Attach the sources in Notion, `npm run sync:sources`.
   The "What it rests on" bar fills itself.
3. **Headings (2 min).** Make sure the body uses the standard headings and
   the protocol is a numbered list.
4. **One figure (5 min).** Pick the single most important number or dose in
   the article and turn it into a `stats` or `range` block with its source.
   One good figure beats three.
5. **Hero (optional, 3 min).** Only for flagship pieces, using the prompt
   above.
6. **Check.** `npm run dev`, open the article on a phone width.
