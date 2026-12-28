# Profile generator — structure and daily use

This repository generates Haithm Al-Akhali's GitHub profile README from
contribution-square-inspired SVG cards. Everything is plain Node.js with **zero
runtime dependencies** (Node.js 24 LTS or newer; enforced by `package.json`
`engines` and the workflow). No frameworks, no image services.

## Card order (README.md)

| # | Slug (asset filename) | Content |
|---|---|---|
| 01 | `header` | Typography-first editorial identity: large two-line serif name, conventional full name, four positioning roles, engineering philosophy statement, Sana’a University · Yemen · UTC+3 meta (no portrait or pixel-art visualization) |
| 02 | `about` | Simulated `git log` biography with a drawn gold trunk line |
| 03 | `stack` | 29 verified technologies in 7 domains, local brand marks on dark chips |
| 04 | `stats` | Authentic public GitHub stats + 1-square-per-contribution mosaic (green = real GitHub daily level) |
| 05 | `languages` | 100-square language-byte grid (1 square = 1%) with legend + methodology notes |
| 06 | `activity` | Lifetime / annual / streak tiles + 2026 and 2025 heatmaps from the real contribution calendar |
| 07 | `projects` | Four image-free project cards + “Also Built” strip (Itqan, Restaurant, Online Store) |
| 08 | `research` | Preprint card (explicitly not peer-reviewed) + public artifacts ledger |
| 09 | `links` | Six verified link tiles, followed by a clickable HTML anchor row |
| 10 | `footer` | `$ git push origin main` → square progress → “Everything up-to-date.” |

Both themes of every card are generated and committed:

```
assets/dark/<slug>.svg    # GitHub dark canvas (#0D1117)
assets/light/<slug>.svg   # warm-paper light canvas
```

README.md embeds them with `<picture>`:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/dark/header.svg?v=XXXXXXXX" />
  <img src="assets/light/header.svg?v=YYYYYYYY" alt="…" width="860" />
</picture>
```

`?v=` is the first 8 hex characters of the SVG's SHA-256, so GitHub's image
proxy refreshes only when an asset actually changes. Days with no content
change produce a byte-identical README and no commits.

SVG images are not clickable on GitHub, so the six primary destinations also
appear as a clickable HTML anchor row (`<p align="center">` with `<a href>`
links) after Card 09 (GitHub, LinkedIn, Portfolio, ORCID, Kaggle, Email).

## Where content lives (edit these, never generated output)

- `docs/README.template.md` — README structure and placeholders.
- `scripts/config/profile.js` — all verified copy, links, projects, research,
  stack categories, language grouping rules and card metadata.
- `scripts/cards/*.js` — one renderer per card.
- `scripts/lib/tokens.js` — design tokens (palettes, typography, layout).
- `data/portrait.json` — retained approved portrait artifact, kept intact for
  provenance (not rendered by Card 01; do not edit by hand).

Generated files (rewritten by the generator): `README.md`, `assets/dark/*.svg`,
`assets/light/*.svg`, `data/github-stats.json`, `data/languages.json`,
`data/contributions.json`.

## Regenerate locally

```powershell
npm run generate              # refresh GitHub data + render cards + README
npm run generate:offline      # use committed data snapshots only (no network)
node scripts/generate.js --only=header,about
node scripts/generate.js --quiet
```

`GITHUB_TOKEN` is optional locally; it raises GitHub API rate limits. It is
read from the environment only and never written to disk or logged.

`--only=<slug,...>` renders only the selected cards' dark and light SVGs; it
never rewrites `README.md` or the other cards. Unknown or empty selections exit
with status 2.

Snapshots in `data/` make generation reproducible offline. Each dataset is
refreshed independently; on failure the previous committed snapshot is kept.
If nothing meaningful changed, snapshots are not rewritten (the log reports
`unchanged`, keeping the original `fetched_at`; no daily churn). The committed
snapshots were captured on **2026-12-19**; the first authorized workflow run
(not triggered during remediation) is expected to refresh them.

Legacy dossier content that is not shown on the ten cards (full case-study
notes, credentials and archive links) is preserved in
`docs/legacy-content.md`.

## Validate

```powershell
npm run validate
```

Checks include: all 20 SVGs exist and are well-formed; width/height/viewBox and
dark/light parity; no scripts/styles/images/external references/event handlers;
SMIL animation contract (`begin="0s"`, `fill="freeze"`, valid `keyTimes`);
README structure, picture order, per-asset hashes, six-link HTML anchor row;
data-snapshot consistency (totals, streaks, bytes, retained portrait grid);
Card 01 typography-first contract (no portrait/pixel-grid visualization); GitHub
Actions workflow shape, Node-24 action pins, 10-minute timeout and permissions;
and a secrets scan covering `scripts/`, `data/`, `assets/`, `.github/`, `docs/`,
`README.md`, `package.json` and `.gitignore` (only `.git/`, `node_modules/` and
local `previews/` are excluded). Exit code is non-zero on any failure.

## Retained portrait assets (not rendered on Card 01)

Card 01 is typography-first and intentionally does not render the portrait.
The previously approved `data/portrait.json`, `scripts/lib/portrait.js`, and
local portrait tools remain in the repository untouched for provenance and
compatibility; they are not used by the current Card 01 renderer. If you ever
need to regenerate the retained artifact:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/tools/sample-photo.ps1 -PhotoPath "<path-to-your-photo.jpg>"
node scripts/tools/build-portrait.js --out=data/portrait.json
```

Replace `<path-to-your-photo.jpg>` with the path to your own source photo
(keep the quotes if it contains spaces). The default crop window in
`sample-photo.ps1` is tuned for the retained portrait; pass `-CropX`, `-CropY`,
`-CropW` and `-CropH` to match a different photo's dimensions.

`sample-photo.ps1` (Windows/System.Drawing) crops and down-samples the source
photo to 4× subpixels; `build-portrait.js` decontaminates the white fringe,
quantizes to k=12, runs deterministic cleanup and a source-validated facial
feature layer, and writes `data/portrait.json`. The source photo itself never
enters the repository. `scripts/lib/portrait.js` adapts the darkest cluster for
the dark theme only.

## Previews (local Chrome, optional)

`previews/` is gitignored and contains per-card PNGs, mid-animation frames,
and theme overviews. They were rendered from the committed SVGs in real Chrome
with transparent backgrounds. To re-render after editing, use any headless
Chrome screenshot flow against the SVG files — the generator itself does not
require a browser.
