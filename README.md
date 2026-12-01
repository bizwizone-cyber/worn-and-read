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

A production build uses Supabase when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. Set `DATA_SOURCE=seed` to force the file in `src/data/seed`, which is also what `npm run dev` uses when you do not choose otherwise. The publishable key is the value the client expects. The legacy anon JWT works in the same variable if you prefer it.

The schema is `supabase/migrations/20260101120000_init.sql`, then `supabase/migrations/20261201160000_hosted_images.sql`, then `supabase/migrations/20261201170000_fix_item_images.sql`. The last one drops unused item columns (`image_path`, `image_source`, `image_attribution`, `image_creator`) left by an earlier draft. The site reads `image_url` and the credit columns. `supabase/seed.sql` is generated from the same catalogue and can be run more than once: each row updates on its slug or link key. Image columns may be null. The pages then keep the placeholder drawing.

On the Supabase project:

1. Run the migration.
2. Run `supabase/seed.sql`.
3. Build with the URL and key in the environment. `npm run build` then reads Supabase. `DATA_SOURCE=seed npm run build` stays offline.

Row Level Security is enabled on every catalogue table. `anon` and `authenticated` may select. They have no insert, update, or delete grant, and there is no write policy. Do not use the service role key in the site.

Search still runs in the app after the rows are loaded at build time. The migration adds `pg_trgm` indexes so a later SQL search can use them without a redesign of the pages.

## Deploy

`NEXT_PUBLIC_SITE_URL` is the public address of the site, with no trailing slash. `NEXT_PUBLIC_BASE_PATH` is the path prefix. Leave the base path empty when a custom domain serves the site at the host root. For the GitHub Pages project site set:

```bash
NEXT_PUBLIC_SITE_URL=https://bizwizone-cyber.github.io/worn-and-read
NEXT_PUBLIC_BASE_PATH=/worn-and-read
```

Pages are generated with a trailing slash so GitHub Pages can serve each `index.html`.

The Amazon tag is already `webspace01-21`. Set `AMAZON_UK_TAG` only to replace it.

**GitHub Pages.** Enable Pages with GitHub Actions as the source. The **Publish static site** workflow runs on every push to `main`, from the Actions tab, and when a `repository_dispatch` of type `rebuild` is sent. It builds from Supabase with the project URL, the publishable key, the Amazon tag, and the Pages base path. After the catalogue changes in Supabase, send that dispatch (or run the workflow by hand) to publish the new data.

**Vercel, Netlify, Cloudflare Pages.** Build command `npm run build`, output directory `out`. Set the Supabase URL and key, `NEXT_PUBLIC_SITE_URL`, and leave `NEXT_PUBLIC_BASE_PATH` empty for a root domain. `netlify.toml` publishes `out`.

## Before you call it finished in public

- Set the production URL and rebuild so the sitemap is not localhost.
- Replace search URLs with exact product URLs, and ASINs, where you have them. Put the ASIN in `externalId` if you want it recorded. The helper will still add the tag.
- Add Awin, Rakuten or Skimlinks ids when those accounts exist. No page edits.
- Prices are indicative. Update `priceMinor` and `priceVerified` when you have a figure you trust, or leave the price off.
- Photographs are self-hosted under `public/images/`. Each one records the author, licence, licence URL, source page and credit in `src/data/seed/images.ts`. Commercial use is required: public domain, CC0, CC BY or CC BY-SA. Not NC, not ND, and not a film still.
- Read an Unconfirmed row before you repeat it.
