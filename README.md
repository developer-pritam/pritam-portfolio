# pritam-portfolio

Personal site for Pritam Kumar ("Developer Pritam"). Astro 7, static output, served from Cloudflare Workers static assets.

Theme: a dark transit map. Each discipline is a line (`src/data/site.ts → lines`), each project a station
(`src/content/work/*.md`), cross-discipline projects are interchanges (`alsoOn`), unfinished work is drawn dashed.
Cards show the project's brag-video poster (hover to play) or a screenshot from `public/shots/`.

## Commands

```sh
nvm use              # Node 24 (see .nvmrc)
npm install
npm run dev          # http://localhost:4321
npm run check        # type-check .astro files
npm run build        # syncs videos, then builds to dist/
npm run deploy       # build + wrangler deploy
node scripts/og.mjs  # regenerate public/og-default.png
node scripts/shots.mjs [id …]  # capture poster screenshots of live sites into public/shots/
```

## Structure

| Path | What |
|---|---|
| `src/data/site.ts` | Name, links, stats, certifications, timeline. One place to edit facts. |
| `src/content/work/*.md` | One file per project ("part"). Frontmatter is validated by `src/content.config.ts`. |
| `src/content/archive/archive.json` | Older projects listed on `/lab`. |
| `src/pages/` | `/` (map + cards), `/work/[slug]`, `/lingopanda`, `/apps`, `/games`, `/lab`, `/now`, `/uses`, `/resume`, `/colophon`, `/contact`, `404`, `robots.txt`, `llms.txt`. |
| `src/styles/global.css` | Design tokens (dark default, light toggle) and shared styles. |
| `src/lib/media.ts` | Picks each card's poster/video: explicit `image` → brag poster → `public/shots/<id>.png`. |
| `media/brag/<slug>/` | Brag videos (working files are gitignored; only `brag.mp4`, `brag.jpg`, `share-copy.txt` are published). |
| `research/` | Research notes. Gitignored: contains private details. |

## Publishing rules

- **Private products** (ProxyLens, PromptDeploy, Marriage Biodata, SQL Actually, TrainCheck, …): describe features only. The content schema rejects a `stack` field unless `visibility: public`.
- **Company work**: approach and outcome only. No internal hostnames, IDs, costs, vendor details, colleague names or learner data.
- Every entry needs at least one checkable `spec` (a number, a date, a version) and, where available, `live` and `repo` links.

## Media

`npm run build` runs `scripts/sync-media.mjs`, which copies final video files from `media/brag/<slug>/` into `public/media/brag/<slug>/`. `public/media/` is gitignored, so deploys currently run from this machine. For CI deploys, move the videos to R2 or Cloudflare Stream and point `BragVideo.astro` at them.

## To confirm before launch

- Canonical email (`site.ts` uses the one on the current resume).
- Whether `global-iam` (Pingohub) should stay public on GitHub; the entry links it.
- Replace `public/og-default.png` with a designed version once the look is final.
