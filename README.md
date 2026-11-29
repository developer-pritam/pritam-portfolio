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

## Notes (reel cheat sheets) and their thumbnails

A note is one JSON file in `src/content/notes/<slug>.json` (schema: `notes` in `src/content.config.ts`), served at
`/blog/<slug>`. The reel pipeline writes it; the link is what a reel's comment → DM sends.

**For the AI writing a note, every time:**

1. Write the JSON. `title` ≤ 60 characters and written the way people search for it. `intro` is one or two plain lines.
   `description` (≤ 170 characters) when the intro is too long for a search result. `tags` 2–3. Every point traces to
   a link in `sources`; quotes only when word-for-word.
2. Set `cover`: `big` is the number the video promises ("18", "10", "5"; max 4 characters) and `label` the thing it
   counts ("mistakes", "rules", "founder stories"; max 24 characters). No number in the video → pick the one word that
   names the topic as `big`'s label and use the item count.
3. Draw the thumbnail: `npm run og` → `media/og/<slug>.png` (1200×630). It is the picture shown when the link is
   shared (WhatsApp, LinkedIn, X, Instagram DM) and the card cover on `/blog`. **Open the PNG and look at it**: the
   title fits in at most three lines, nothing is cut off, the number and label read at a glance. If the title wraps
   badly, shorten the title, don't shrink the text. `npm run og -- --all` redraws every note after a design change.
4. `"unlisted": true` until the reel is posted (the link works; the note stays out of `/blog`, RSS, the sitemap and
   search). Add `video.youtube` / `video.instagram` and remove `unlisted` once it is posted.
5. `npm run media` (uploads the thumbnail to the media bucket and updates `src/data/media.json`; commit that file),
   then `npm run deploy`, then check `https://developerpritam.com/blog/<slug>` loads and its `og:image` URL returns 200.

The thumbnail design lives in `scripts/og-notes.mjs` (sky panel with the number, title on the dot grid, photo + name +
DP logo). Thumbnails, project videos and posters are not in git: they live on Cloudflare R2
(`media.developerpritam.com`, bucket `pritam-portfolio-media`) and `src/data/media.json` lists them.
