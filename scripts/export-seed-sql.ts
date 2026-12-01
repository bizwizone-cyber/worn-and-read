import { writeFileSync } from "node:fs";
import { rawCatalog } from "../src/data/seed/catalog";

function text(value: string | null | undefined): string {
  if (value == null) return "null";
  return `'${value.replaceAll("'", "''")}'`;
}

function bool(value: boolean): string {
  return value ? "true" : "false";
}

function num(value: number | null): string {
  return value == null ? "null" : String(value);
}

function date(value: string | null): string {
  return value == null ? "null" : `${text(value)}::date`;
}

const lines: string[] = [
  "-- Generated from src/data/seed/catalog.ts. Do not edit by hand.",
  "-- Regenerate with: npm run export-seed",
  "begin;",
];

for (const occasion of rawCatalog.occasions) {
  lines.push(
    `insert into public.occasion_types (slug, label, sort_order) values (${text(occasion.slug)}, ${text(occasion.label)}, ${occasion.sortOrder});`,
  );
}

for (const category of rawCatalog.categories) {
  lines.push(
    `insert into public.categories (slug, name, blurb, sort_order) values (${text(category.slug)}, ${text(category.name)}, ${text(category.blurb)}, ${category.sortOrder});`,
  );
}

for (const brand of rawCatalog.brands) {
  lines.push(
    `insert into public.brands (slug, name, blurb, country, verified) values (${text(brand.slug)}, ${text(brand.name)}, ${text(brand.blurb)}, ${text(brand.country)}, ${bool(brand.verified)});`,
  );
}

for (const person of rawCatalog.people) {
  lines.push(
    `insert into public.people (slug, name, sort_name, role, bio, birth_year, death_year, nationality, featured, verified, portrait_hue) values (${text(person.slug)}, ${text(person.name)}, ${text(person.sortName)}, ${text(person.role)}, ${text(person.bio)}, ${num(person.birthYear)}, ${num(person.deathYear)}, ${text(person.nationality)}, ${bool(person.featured)}, ${bool(person.verified)}, ${person.hue});`,
  );
}

for (const retailer of rawCatalog.retailers) {
  lines.push(
    `insert into public.retailers (slug, name, website, region, default_network, blurb) values (${text(retailer.slug)}, ${text(retailer.name)}, ${text(retailer.website)}, ${text(retailer.region)}, ${text(retailer.defaultNetwork)}, ${text(retailer.blurb)});`,
  );
}

for (const source of rawCatalog.sources) {
  lines.push(
    `insert into public.media_sources (slug, name, url, kind) values (${text(source.slug)}, ${text(source.name)}, ${text(source.url)}, ${text(source.kind)});`,
  );
}

for (const item of rawCatalog.items) {
  const brand = item.brandSlug
    ? `(select id from public.brands where slug = ${text(item.brandSlug)})`
    : "null";
  lines.push(
    `insert into public.items (slug, name, brand_id, category_id, summary, description, retail_status, featured, verified, hue) values (${text(item.slug)}, ${text(item.name)}, ${brand}, (select id from public.categories where slug = ${text(item.categorySlug)}), ${text(item.summary)}, ${text(item.description)}, ${text(item.retailStatus)}, ${bool(item.featured)}, ${bool(item.verified)}, ${item.hue});`,
  );
}

for (const book of rawCatalog.books) {
  lines.push(
    `insert into public.books (slug, title, author, published_year, summary, featured, verified, hue) values (${text(book.slug)}, ${text(book.title)}, ${text(book.author)}, ${num(book.year)}, ${text(book.summary)}, ${bool(book.featured)}, ${bool(book.verified)}, ${book.hue});`,
  );
}

for (const appearance of rawCatalog.appearances) {
  const source = appearance.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(appearance.sourceSlug)})`
    : "null";
  lines.push(
    `insert into public.appearances (slug, person_id, item_id, occasion_type, title, context, occurred_on, date_precision, place, media_source_id, source_note, verified) values (${text(appearance.slug)}, (select id from public.people where slug = ${text(appearance.personSlug)}), (select id from public.items where slug = ${text(appearance.itemSlug)}), ${text(appearance.occasion)}, ${text(appearance.title)}, ${text(appearance.context)}, ${date(appearance.occurredOn)}, ${text(appearance.datePrecision)}, ${text(appearance.place)}, ${source}, ${text(appearance.sourceNote)}, ${bool(appearance.verified)});`,
  );
}

for (const link of rawCatalog.links) {
  const item = link.itemSlug ? `(select id from public.items where slug = ${text(link.itemSlug)})` : "null";
  const book = link.bookSlug ? `(select id from public.books where slug = ${text(link.bookSlug)})` : "null";
  lines.push(
    `insert into public.affiliate_links (item_id, book_id, retailer_id, region, network, destination_url, external_id, merchant_id, price_minor, currency, price_kind, price_verified, link_kind, label, verified) values (${item}, ${book}, (select id from public.retailers where slug = ${text(link.retailerSlug)}), ${text(link.region)}, ${text(link.network)}, ${text(link.destinationUrl)}, ${text(link.externalId)}, ${text(link.merchantId)}, ${num(link.priceMinor)}, ${text(link.currency)}, ${text(link.priceKind)}, ${bool(link.priceVerified)}, ${text(link.linkKind)}, ${text(link.label)}, ${bool(link.verified)});`,
  );
}

for (const row of rawCatalog.recommendations) {
  const source = row.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(row.sourceSlug)})`
    : "null";
  lines.push(
    `insert into public.book_recommendations (book_id, person_id, context, quote, recommended_on, date_precision, media_source_id, verified) values ((select id from public.books where slug = ${text(row.bookSlug)}), (select id from public.people where slug = ${text(row.personSlug)}), ${text(row.context)}, ${text(row.quote)}, ${date(row.recommendedOn)}, ${text(row.datePrecision)}, ${source}, ${bool(row.verified)});`,
  );
}

for (const relation of rawCatalog.relations) {
  lines.push(
    `insert into public.person_relations (person_a_id, person_b_id, reason) values ((select id from public.people where slug = ${text(relation.a)}), (select id from public.people where slug = ${text(relation.b)}), ${text(relation.reason)});`,
  );
}

lines.push("commit;");
lines.push("");

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n"));
console.log(`Wrote supabase/seed.sql (${lines.length} lines)`);
