# Worn & Read

Worn & Read is a United Kingdom catalogue of public figures: what they wear in films and in public, the brands they represent, what they read, what they eat, and where they go. Shop links are affiliate links. Unconfirmed claims stay visible and are marked **Unconfirmed**.

The live site is https://bizwizone-cyber.github.io/worn-and-read/.

The starter record holds 22 people, 45 pieces, 45 appearances, 13 books, 5 ambassadorships, 3 meals and 3 journeys. Twenty-one people have a photograph. One piece does (the Rolex Submariner ref. 6538). Everything else is still a placeholder drawing.

## Stack

Next.js 16 (App Router), TypeScript and Tailwind. `output: "export"` in `next.config.ts` writes a static site to `out/`. There is no server at runtime. The GitHub Pages project site is served under the base path `/worn-and-read` (`trailingSlash: true`, so each route is a directory with `index.html`).

The browser receives HTML and a small amount of JavaScript: the theme switcher, search filters, and the ad slot (which does nothing until an AdSense id is set).

Node 22 is what the Pages workflow installs. Use that locally as well.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://127.0.0.1:43123. Dev uses the seed file unless you set `DATA_SOURCE`.

```bash
npm test
npm run build
```

`npm run build` is the static export. It writes `out/`. `npm start` is not how this site is hosted.

`.env.example` lists every variable. Copy it to `.env.local` for local work. Do not commit `.env.local`. Do not put the Supabase service-role key, a database password, or a publishable key value in the README or in a committed env file. Name the variable and paste the value only on your machine or in the workflow.

| Variable | What it does |
| --- | --- |
| `DATA_SOURCE` | `seed` forces `src/data/seed`. `supabase` reads Postgres. Unset: dev and a build with no credentials use the seed. A production build (`NODE_ENV=production`) uses Supabase when both URL and key are set. |
| `NEXT_PUBLIC_SITE_URL` | Public address, no trailing slash. On GitHub Pages this is `https://bizwizone-cyber.github.io/worn-and-read`. |
| `NEXT_PUBLIC_BASE_PATH` | Path prefix. `/worn-and-read` for the project site. Empty when a custom domain serves the site at the host root. |
| `NEXT_PUBLIC_SUPABASE_URL` | Public project URL, `https://<project-ref>.supabase.co`. The live ref is `wawugumjzqbqoorbqlta`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable key, or the legacy anon JWT. Safe to expose to the browser. Not the service-role key. |
| `AMAZON_UK_TAG` | Amazon.co.uk Associates tag. Defaults to `webspace01-21` when unset. |
| `AMAZON_US_TAG` | Amazon.com tag. Blank means US links are not tagged. |
| `AWIN_PUBLISHER_ID` | Awin publisher id. Blank means Awin links stay as the plain retailer URL. |
| `AWIN_MERCHANT_<RETAILER>` | Awin merchant id for one retailer slug. See `.env.example` for the slugs that exist. |
| `RAKUTEN_SITE_ID` | Rakuten (LinkShare) site id. Blank means no Rakuten wrapping. |
| `SKIMLINKS_PUBLISHER_ID` | Skimlinks publisher id. Blank means no Skimlinks wrapping. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | AdSense publisher id, `ca-pub-...`. Blank shows labelled placeholders. |
| `NEXT_PUBLIC_ADSENSE_SLOT_LEADERBOARD` | Slot id for the unit under the header. |
| `NEXT_PUBLIC_ADSENSE_SLOT_INFEED` | Slot id for the unit between story rows. |
| `NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE` | Slot id for the unit between sections. |
| `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR` | Slot id for the desktop sidebar rectangle. |

## Architecture

Three layers, and templates do not reach past the data layer:

| Layer | Where |
| --- | --- |
| Themes and tokens | `src/app/globals.css` (`data-theme`: `editorial`, `luxury`, `minimal`) |
| Templates | `src/app` (routes) and `src/components` |
| Data | `src/data` |

`getCatalog()` in `src/data/index.ts` is the only read the pages use. It picks a repository from `resolveDataSource()` (`src/data/source.ts`), loads a `RawCatalog`, and `assembleCatalog()` (`src/data/assemble.ts`) turns foreign keys into the objects the templates render. The seed repository reads `src/data/seed/catalog.ts` (images in `images.ts`, ambassadorships, meals and journeys in `life.ts`). The Supabase repository (`src/data/supabase-repository.ts`) selects the same shape. A missing new table comes back empty, so an old database does not crash the build.

Editorial is the default theme: white page, serif headlines (Fraunces), sans body (Outfit). Luxury and Minimal override the same CSS variables. The header switcher writes `data-theme` and stores it in the browser. Change the default on `<html>` in `src/app/layout.tsx`.

Folder map:

```
src/app/                  routes, layout, globals.css
src/components/           header, cards, AdSlot, buy box, image
src/config/               site URL, ads, affiliate network config
src/data/                 getCatalog, assemble, seed, Supabase
src/lib/                  affiliate URLs, ambassador sentences, SEO helpers
public/images/            self-hosted AVIF, WebP and JPEG
supabase/migrations/      SQL, in timestamp order
supabase/seed.sql         generated catalogue, idempotent upserts
.github/workflows/pages.yml
```

Routes: `/`, `/people`, `/pieces` (Wears), `/ambassadorships`, `/books` (Reads), `/eats`, `/goes`, `/search`, `/disclosure`, and `/person/[slug]`, `/item/[slug]`, `/book/[slug]`, `/brand/[slug]`, `/category/[slug]`, `/appearance/[slug]`. Person pages jump to Wears, Ambassador For, Reads, Eats and Goes.

## Supabase

Project ref `wawugumjzqbqoorbqlta`, region `eu-west-2`, free plan. The dashboard URL is `https://supabase.com/dashboard/project/wawugumjzqbqoorbqlta`.

Free projects pause after a period of inactivity. The API then fails and a Pages build that reads Supabase fails with it. In the dashboard, open the project and choose Restore. Restoring can take a few minutes. Do not create a second project to "replace" this one. The workflow and the seed are pointed at this ref.

Tables:

| Table | Holds |
| --- | --- |
| `people`, `brands`, `categories`, `items`, `books` | The catalogue. Image columns are nullable. |
| `appearances` | A person wore or used an item, with occasion, date and source. |
| `book_recommendations` | A person recommended a book. |
| `ambassadorships` | A public ambassador, partner, or face-of role: person, brand, title, start year, end year, source. |
| `meals` | A restaurant, dish, or product (`kind`). |
| `journeys` | A place, hotel, or destination (`kind`). |
| `affiliate_links` | Shop URLs without network tags. The app adds tags at build time. |
| `retailers`, `media_sources`, `occasion_types`, `person_relations` | Lookups and links between people. |

Row Level Security is on. `anon` and `authenticated` may `select`. They cannot insert, update, delete, truncate, or hold references or trigger rights. There is no write policy. The site must never use the service-role key. `life_sections` revokes those writes on `ambassadorships`, `meals` and `journeys`. The same revoke was also applied on the live database as a one-off named `life_sections_revoke_writes`. A fresh database only needs the file in this repo. Do not run that extra name again.

Migrations, in order:

1. `supabase/migrations/20260101120000_init.sql` creates the catalogue and the `pg_trgm` indexes.
2. `supabase/migrations/20261201160000_hosted_images.sql` adds `image_url`, `image_alt`, `image_credit`, `image_licence`, `image_licence_url`, `image_author`, `image_source_url` on people, items, books and brands.
3. `supabase/migrations/20261201170000_fix_item_images.sql` drops an earlier draft on `items` (`image_path`, `image_source`, `image_attribution`, `image_creator` and `items_image_empty_check`). On a fresh database those objects are absent and the drops do nothing. It then sets the Submariner photograph if that row already exists.
4. `supabase/migrations/20261201180000_life_sections.sql` creates ambassadorships, meals and journeys, enables RLS, and revokes writes.

To add a migration, create `supabase/migrations/<timestamp>_<name>.sql` with a timestamp later than the last file. Apply it in the Supabase SQL editor, or with the Supabase connector's `apply_migration` call. That call needs the SQL as a literal string in the request. It does not read a file path from the repo. Then, if the catalogue rows changed, regenerate and run the seed, and rebuild the site.

`supabase/seed.sql` is generated. Do not edit it by hand.

```bash
npm run export-seed
```

The seed is idempotent: each row updates on its slug or link key. Run the migrations first, then the seed. Running the seed again does not duplicate rows.

Known advisor warning: `pg_trgm` is installed in the `public` schema (`create extension if not exists pg_trgm` in the init migration). Supabase's database linter flags extensions in `public`. The trigram indexes on names depend on it. Moving the extension is a separate change. Leave it until that change is planned. It does not block the site.

## Deploy

`.github/workflows/pages.yml` is **Publish static site**. It runs on every push to `main`, from the Actions tab (`workflow_dispatch`), and on a `repository_dispatch` of type `rebuild`.

GitHub Pages must use **GitHub Actions** as the source (Settings, Pages). A "deploy from a branch" source will not run this workflow's deploy job.

The workflow checks out the repo, runs `npm ci` and `npm run build` on Node 22, and uploads `out/`. The build sets:

- `DATA_SOURCE=supabase`
- `NEXT_PUBLIC_SUPABASE_URL` (the public project URL)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key, written in the workflow file, not a GitHub Actions secret)
- `AMAZON_UK_TAG=webspace01-21`
- `NEXT_PUBLIC_SITE_URL=https://bizwizone-cyber.github.io/worn-and-read`
- `NEXT_PUBLIC_BASE_PATH=/worn-and-read`

Those values are in the workflow YAML today. There is no Actions secret or variable the job reads. If you move the publishable key into a repository variable, change the workflow in the same commit. Do not add the service-role key.

Pages are baked at build time. Editing a row in Supabase does not change the live site until the next successful workflow run. After a data change, push an empty commit to `main`, or open Actions, choose **Publish static site**, and run it. A `repository_dispatch` of type `rebuild` does the same.

```bash
git commit --allow-empty -m "Rebuild GitHub Pages."
git push origin main
```

## Affiliates

`buildAffiliateHref` in `src/lib/affiliate.ts` is the only place a tracking parameter is added. Seed URLs are the plain retailer address.

Amazon.co.uk gets `tag=webspace01-21` unless `AMAZON_UK_TAG` overrides it. The tag is not stored in the database.

`src/config/affiliates.ts` holds the other networks. Each stays off while its value is blank, and the button keeps the plain URL:

| Network | Turn it on |
| --- | --- |
| Amazon.com | Set `AMAZON_US_TAG`. |
| Awin | Set `AWIN_PUBLISHER_ID` and `AWIN_MERCHANT_<RETAILER>` for that retailer slug. |
| Rakuten | Set `RAKUTEN_SITE_ID` and a merchant id on the link or in the Rakuten merchant map. |
| Skimlinks | Set `SKIMLINKS_PUBLISHER_ID` and set that link's network to `skimlinks`. |

Shop links use `rel="sponsored nofollow noopener"`. The Associates disclosure, including the UK programme wording, is in the footer and on `/disclosure`.

`retailStatus: "archive"` means no shop link (a costume or a one-off). `linkKind` of `similar` or `search` must stay on links that are not the original object.

## Ads

`src/components/ad-slot.tsx` renders four placements from `src/config/ads.ts`: leaderboard under the header, in-feed between story rows, in-article between sections, and a desktop sidebar rectangle. Each box has a fixed minimum height so the page does not jump when an ad arrives. The script loads only when the slot is near the viewport. Every unit is labelled **Advertisement**. Slots are not placed beside the buy buttons.

Until `NEXT_PUBLIC_ADSENSE_CLIENT` (`ca-pub-...`) and the matching `NEXT_PUBLIC_ADSENSE_SLOT_*` id are both set, the slot stays a labelled placeholder. Set them in `.env.local` for a local build, and in the Pages workflow env if they should appear on the live site. A client id with an empty slot id still shows the placeholder.

`ads.txt` is not in this repo. AdSense looks for it at the host root, `https://bizwizone-cyber.github.io/ads.txt`, not under `/worn-and-read/`. A file in `public/` is published under the base path, so it will not satisfy that check. Put `ads.txt` on the user site root (a separate Pages site for `bizwizone-cyber.github.io`) when the publisher id exists. The line is `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` with the numeric id from the `ca-pub-` value.

## Content and image rules

- No film stills, frames, posters, or promotional images from a film or television show.
- Photographs must be free for commercial use: public domain, CC0, CC BY, or CC BY-SA. Wikimedia Commons is the source of the pictures in the repo. No NC licence. No ND licence.
- No images from a retailer or a brand site. No Amazon product images. No copyrighted book covers. No logos used as product photography.
- A later watch photograph may come from an affiliate product feed (Awin or Rakuten), which licences the image to affiliates. Nothing in the catalogue uses that yet. Do not hotlink a feed image until that path exists.
- Say "brand ambassador", "partner", or "face of". Do not write "endorse" or "endorsement" in the interface or in new copy. The table is `ambassadorships`.
- Credits sit on the page: author, licence, licence URL, source page, and a note if the file was cropped. Store them. Do not drop them.

To add a person, item, book, appearance, ambassadorship, meal, or journey, edit `src/data/seed/catalog.ts` or `src/data/seed/life.ts`. Keep slugs stable. They are the URLs.

- `verified: false` shows **Unconfirmed**.
- Prices are integer pence. `999` and `GBP` display as £9.99. `priceVerified: false` unless you have checked the live price.
- Leave `quote` null unless you have the person's words.
- An ambassadorship needs a public announcement that the role is ambassador, partner, or face of the brand, plus a source.

Then:

```bash
npm run export-seed
npm run build
```

Apply any new migration, run `supabase/seed.sql`, and rebuild Pages so the live site picks it up.

Image pipeline. Frames are 800 by 1000 (4:5). For each photograph, commit three siblings under `public/images/people/` or `public/images/items/`:

- `<slug>.avif`
- `<slug>.webp`
- `<slug>.jpg`

`CatalogueImage` points `src` at the JPEG path (`/images/.../<slug>.jpg`). It serves AVIF, then WebP, then JPEG, and prefixes `NEXT_PUBLIC_BASE_PATH`. Record the credit in `src/data/seed/images.ts` (`url`, `alt`, `author`, `licence`, `licenceUrl`, `sourceUrl`, `credit`). A null image keeps the placeholder drawing. Crop or pad onto one background. Do not letterbox a film still and call it a product photo.

## Troubleshooting

**`workflow_dispatch` returns 403.** The GitHub token used by the cloud agent cannot call the workflow dispatch API (`Resource not accessible by integration`). The workflow file allows `workflow_dispatch`. A person can run it from the Actions tab. From the agent, push an empty commit to `main` instead. The same 403 applies to enabling Pages and to closing a pull request.

**Base path.** A link or an image that starts with `/` and does not go through Next's `<Link>` or `publicSrc()` (`src/lib/seo.ts`) is requested at the host root and 404s on GitHub Pages. Local dev with an empty base path hides this. Build with `NEXT_PUBLIC_BASE_PATH=/worn-and-read` before calling a Pages change done. Trailing slashes are required. `/person/roger-federer` redirects to `/person/roger-federer/`.

**`apply_migration` and files.** The Supabase connector applies the SQL you pass in the call. It will not open `supabase/migrations/...` by path. Paste the file contents. `DROP ... IF EXISTS` in `fix_item_images.sql` is safe to re-run. Creating a table that already exists is not, unless the statement says `if not exists`.

**Pages deploy 404.** The usual cause is Pages still set to deploy from a branch, or the workflow ran before Pages was switched to GitHub Actions. The deploy step says to enable Pages.

**Build reads an empty or paused database.** `DATA_SOURCE=supabase` with a paused project fails the build. Restore the project, or build locally with `DATA_SOURCE=seed` to check templates only. That local build is not what GitHub Pages publishes.

**Legacy image columns.** An early draft added `image_source` and `items_image_empty_check` on `items`. The current seed writes `image_licence` and does not set `image_source`, so that check rejected the Submariner row. `fix_item_images.sql` removes the draft. Do not add those columns back.

## Roadmap

- AdSense publisher id (`ca-pub-...`) and the four slot ids. Placeholders stay until then. Add `ads.txt` at the host root, not under `/worn-and-read/`.
- Turn on Awin, Rakuten, Skimlinks, or an Amazon.com tag when those accounts exist. No page edits.
- Photographs for the other pieces. One of 45 items has one. Same licence rules. Affiliate-feed images are the intended source for current watches once a feed is connected.
- A custom domain at the host root. Set `NEXT_PUBLIC_SITE_URL` to that origin and leave `NEXT_PUBLIC_BASE_PATH` empty, then rebuild.
- Regions outside the UK. The affiliate config already has a slot for Amazon.com. Prices and retailers are UK-only today.
- Close pull request 1 if it is still open: https://github.com/bizwizone-cyber/worn-and-read/pull/1. It is the old `image_source` draft. The photograph and the current columns are already on `main`. Merging it would put `items_image_empty_check` back. The agent token cannot close it (403).
