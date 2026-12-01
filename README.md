# Worn & Read

A United Kingdom catalogue of what public figures have worn and used, where they wore it, and which books they have recommended. Shop links are affiliate links. The first version is a static site, so it can go live on Vercel, Netlify, Cloudflare Pages or GitHub Pages without a server.

The starter record holds 22 people, 45 pieces, 45 appearances and 13 books. Confirmed entries cite a public source. Anything not pinned down is marked **Unconfirmed**. Pictures are original placeholder drawings, not press photographs. Prices in pounds, when shown, are indicative.

## Stack

Next.js (App Router), TypeScript and Tailwind. Pages are generated at build time (`output: "export"`), so the browser receives HTML and very little JavaScript: a theme switcher, and the search filters.

The layers stay separate:

| Layer | Where |
| --- | --- |
| Design tokens and themes | `src/app/globals.css` |
| Templates | `src/app` and `src/components` |
| Data access | `src/data` |

Templates call `getCatalog()`. They do not know whether the rows came from the seed file or from Postgres. Affiliate URLs are built only in `src/lib/affiliate.ts`.

shadcn/ui supplies the button, input, badge and separator. Themes restyle those components by changing the same CSS variables.

## Run it locally

```bash
npm install
npm run dev
```

Open http://127.0.0.1:43123

```bash
npm test
npm run build
```

`npm run build` writes the static site to `out/`.

## Pages

- `/` home: featured people, pieces, recent appearances, books
- `/search?q=` search, with filters for person, brand, category and occasion
- `/person/[slug]`, `/item/[slug]`, `/book/[slug]`
- `/brand/[slug]`, `/category/[slug]`, `/appearance/[slug]`
- `/disclosure` Amazon Associates wording and how the confirmed flag works

Every record links to the people, pieces, brands, books and appearances around it. Breadcrumbs sit on each page. Titles, descriptions, Open Graph and JSON-LD (Person, Product, Book, WebSite) are set per page. `sitemap.xml` and `robots.txt` are generated with the build.

## Themes

Editorial is the default. Luxury and Minimal use the same templates. The switcher in the header sets `data-theme` on the page and remembers the choice in the browser.

To change the default, set `data-theme` on `<html>` in `src/app/layout.tsx` to `editorial`, `luxury` or `minimal`. Colours and type live only in `src/app/globals.css`.

## Add or edit a record

Edit `src/data/seed/catalog.ts`. Keep slugs stable: they are the URLs.

- `verified: false` means the claim is not pinned. The page shows **Unconfirmed**.
- `retailStatus: "archive"` means there is no shop link. Do not add one for a costume or a one-off.
- `linkKind: "similar"` or `"search"` must stay on links that are not the original specimen.
- Leave `quote` null unless you have the person's actual words.
- Prices are integer pence. `999` and `GBP` display as £9.99. Set `priceVerified: false` unless you have checked the live price. Omit the price when you do not want to guess.

Then regenerate the SQL seed and rebuild:

```bash
npm run export-seed
npm run build
```

## Affiliate links

Amazon.co.uk links are tagged in one function, `buildAffiliateHref`. The default tag is `webspace01-21`. Override it at build time:

```bash
AMAZON_UK_TAG=your-tag-21 npm run build
```

The tag is not written into the seed URLs. Changing it does not require a template or a data edit.

Other regions and networks are already in `src/config/affiliates.ts` and `.env.example`. They do nothing until the value is set, and the buttons keep pointing at the retailer:

| Network | What to set |
| --- | --- |
| Amazon.com | `AMAZON_US_TAG` |
| Awin | `AWIN_PUBLISHER_ID` and `AWIN_MERCHANT_<RETAILER>` |
| Rakuten | `RAKUTEN_SITE_ID` and a merchant id on the link or in config |
| Skimlinks | `SKIMLINKS_PUBLISHER_ID`, and set that link's network to `skimlinks` |

A new retailer is a row in the seed plus, if it uses Awin, one merchant id in config. Pages do not change. Shop links use `rel="sponsored nofollow noopener"`.

The Associates disclosure, including the UK programme wording, is in the footer and on `/disclosure`.

## Database

v1 reads the seed file. The Postgres schema is `supabase/migrations/20260101120000_init.sql`. `supabase/seed.sql` is generated from the same seed and is safe to load after the migration.

On a Supabase project:

1. Run the migration (SQL editor or `supabase db push`).
2. Run `supabase/seed.sql`.
3. Build with:

```bash
DATA_SOURCE=supabase \
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY \
npm run build
```

Row Level Security is on. `anon` and `authenticated` can select, and cannot insert. The tables are a public catalogue, not private user data. The anon key is safe to expose for reads. Do not use the service role key in the site.

Search still runs in the app after the rows are loaded at build time. The migration adds `pg_trgm` indexes so a later SQL search can use them without a redesign of the pages.

## Deploy

Set `NEXT_PUBLIC_SITE_URL` to the real origin, with no trailing slash, before the production build. Canonical URLs, Open Graph and the sitemap use it. If you leave it unset, they point at localhost.

The Amazon tag is already the live Associates ID. Set `AMAZON_UK_TAG` only if you want a different one.

**Vercel.** Import the repository. Framework preset: Next.js. Add `NEXT_PUBLIC_SITE_URL`. Vercel runs `next build` and serves the static export.

**Netlify.** `netlify.toml` is included. Build command `npm run build`, publish directory `out`. Add the same environment variable.

**Cloudflare Pages.** Build command `npm run build`, output directory `out`, Node 22. Add `NEXT_PUBLIC_SITE_URL`.

**GitHub Pages.** Enable Pages with GitHub Actions as the source. Add a repository variable `SITE_URL` (for example `https://your-name.github.io` or your custom domain). Run the **Publish static site** workflow. The site is served from the root of the host. A project site in a subpath needs a `basePath` in `next.config.ts`, which this version does not set.

Then point the domain's DNS at the host.

## Before you call it finished in public

- Set the production URL and rebuild so the sitemap is not localhost.
- Replace search URLs with exact product URLs, and ASINs, where you have them. Put the ASIN in `externalId` if you want it recorded. The helper will still add the tag.
- Add Awin, Rakuten or Skimlinks ids when those accounts exist. No page edits.
- Prices are indicative. Update `priceMinor` and `priceVerified` when you have a figure you trust, or leave the price off.
- Swap placeholder drawings for licensed images by setting an image path later. The image component already lazy-loads a real `src` when one is provided.
- Read an Unconfirmed row before you repeat it.
