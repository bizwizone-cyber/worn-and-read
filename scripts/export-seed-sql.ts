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

const imageColumns = [
  "image_url",
  "image_alt",
  "image_credit",
  "image_licence",
  "image_licence_url",
  "image_author",
  "image_source_url",
];

function imageValues(image: {
  url: string;
  alt: string;
  credit: string;
  licence: string;
  licenceUrl: string;
  author: string;
  sourceUrl: string;
} | null | undefined): string[] {
  return [
    text(image?.url ?? null),
    text(image?.alt ?? null),
    text(image?.credit ?? null),
    text(image?.licence ?? null),
    text(image?.licenceUrl ?? null),
    text(image?.author ?? null),
    text(image?.sourceUrl ?? null),
  ];
}

function upsert(table: string, columns: string[], values: string[], conflict: string): string {
  const conflictColumns = conflict.split(",").map((column) => column.trim());
  const updates = columns
    .filter((column) => !conflictColumns.includes(column))
    .map((column) => `${column} = excluded.${column}`)
    .join(", ");
  return `insert into public.${table} (${columns.join(", ")}) values (${values.join(", ")}) on conflict (${conflict}) do update set ${updates};`;
}

const lines: string[] = [
  "-- Generated from src/data/seed/catalog.ts. Do not edit by hand.",
  "-- Regenerate with: npm run export-seed",
  "-- Idempotent: running this again updates the same rows and does not duplicate them.",
  "begin;",
];

for (const occasion of rawCatalog.occasions) {
  lines.push(
    upsert(
      "occasion_types",
      ["slug", "label", "sort_order"],
      [text(occasion.slug), text(occasion.label), String(occasion.sortOrder)],
      "slug",
    ),
  );
}

for (const category of rawCatalog.categories) {
  lines.push(
    upsert(
      "categories",
      ["slug", "name", "blurb", "sort_order"],
      [text(category.slug), text(category.name), text(category.blurb), String(category.sortOrder)],
      "slug",
    ),
  );
}

for (const brand of rawCatalog.brands) {
  lines.push(
    upsert(
      "brands",
      ["slug", "name", "blurb", "country", "verified", ...imageColumns],
      [text(brand.slug), text(brand.name), text(brand.blurb), text(brand.country), bool(brand.verified), ...imageValues(brand.image)],
      "slug",
    ),
  );
}

for (const person of rawCatalog.people) {
  lines.push(
    upsert(
      "people",
      [
        "slug",
        "name",
        "sort_name",
        "role",
        "bio",
        "birth_year",
        "death_year",
        "nationality",
        "featured",
        "verified",
        "portrait_hue",
        ...imageColumns,
      ],
      [
        text(person.slug),
        text(person.name),
        text(person.sortName),
        text(person.role),
        text(person.bio),
        num(person.birthYear),
        num(person.deathYear),
        text(person.nationality),
        bool(person.featured),
        bool(person.verified),
        String(person.hue),
        ...imageValues(person.image),
      ],
      "slug",
    ),
  );
}

for (const retailer of rawCatalog.retailers) {
  lines.push(
    upsert(
      "retailers",
      ["slug", "name", "website", "region", "default_network", "blurb"],
      [
        text(retailer.slug),
        text(retailer.name),
        text(retailer.website),
        text(retailer.region),
        text(retailer.defaultNetwork),
        text(retailer.blurb),
      ],
      "slug",
    ),
  );
}

for (const source of rawCatalog.sources) {
  lines.push(
    upsert(
      "media_sources",
      ["slug", "name", "url", "kind"],
      [text(source.slug), text(source.name), text(source.url), text(source.kind)],
      "slug",
    ),
  );
}

for (const item of rawCatalog.items) {
  const brand = item.brandSlug
    ? `(select id from public.brands where slug = ${text(item.brandSlug)})`
    : "null";
  lines.push(
    upsert(
      "items",
      [
        "slug",
        "name",
        "brand_id",
        "category_id",
        "summary",
        "description",
        "retail_status",
        "featured",
        "verified",
        "hue",
        ...imageColumns,
      ],
      [
        text(item.slug),
        text(item.name),
        brand,
        `(select id from public.categories where slug = ${text(item.categorySlug)})`,
        text(item.summary),
        text(item.description),
        text(item.retailStatus),
        bool(item.featured),
        bool(item.verified),
        String(item.hue),
        ...imageValues(item.image),
      ],
      "slug",
    ),
  );
}

for (const book of rawCatalog.books) {
  lines.push(
    upsert(
      "books",
      ["slug", "title", "author", "published_year", "summary", "featured", "verified", "hue", ...imageColumns],
      [
        text(book.slug),
        text(book.title),
        text(book.author),
        num(book.year),
        text(book.summary),
        bool(book.featured),
        bool(book.verified),
        String(book.hue),
        ...imageValues(book.image),
      ],
      "slug",
    ),
  );
}

for (const appearance of rawCatalog.appearances) {
  const source = appearance.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(appearance.sourceSlug)})`
    : "null";
  lines.push(
    upsert(
      "appearances",
      [
        "slug",
        "person_id",
        "item_id",
        "occasion_type",
        "title",
        "context",
        "occurred_on",
        "date_precision",
        "place",
        "media_source_id",
        "source_note",
        "verified",
      ],
      [
        text(appearance.slug),
        `(select id from public.people where slug = ${text(appearance.personSlug)})`,
        `(select id from public.items where slug = ${text(appearance.itemSlug)})`,
        text(appearance.occasion),
        text(appearance.title),
        text(appearance.context),
        date(appearance.occurredOn),
        text(appearance.datePrecision),
        text(appearance.place),
        source,
        text(appearance.sourceNote),
        bool(appearance.verified),
      ],
      "slug",
    ),
  );
}

for (const link of rawCatalog.links) {
  const item = link.itemSlug ? `(select id from public.items where slug = ${text(link.itemSlug)})` : "null";
  const book = link.bookSlug ? `(select id from public.books where slug = ${text(link.bookSlug)})` : "null";
  lines.push(
    upsert(
      "affiliate_links",
      [
        "link_key",
        "item_id",
        "book_id",
        "retailer_id",
        "region",
        "network",
        "destination_url",
        "external_id",
        "merchant_id",
        "price_minor",
        "currency",
        "price_kind",
        "price_verified",
        "link_kind",
        "label",
        "verified",
      ],
      [
        text(link.id),
        item,
        book,
        `(select id from public.retailers where slug = ${text(link.retailerSlug)})`,
        text(link.region),
        text(link.network),
        text(link.destinationUrl),
        text(link.externalId),
        text(link.merchantId),
        num(link.priceMinor),
        text(link.currency),
        text(link.priceKind),
        bool(link.priceVerified),
        text(link.linkKind),
        text(link.label),
        bool(link.verified),
      ],
      "link_key",
    ),
  );
}

for (const row of rawCatalog.recommendations) {
  const source = row.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(row.sourceSlug)})`
    : "null";
  lines.push(
    upsert(
      "book_recommendations",
      [
        "book_id",
        "person_id",
        "context",
        "quote",
        "recommended_on",
        "date_precision",
        "media_source_id",
        "verified",
      ],
      [
        `(select id from public.books where slug = ${text(row.bookSlug)})`,
        `(select id from public.people where slug = ${text(row.personSlug)})`,
        text(row.context),
        text(row.quote),
        date(row.recommendedOn),
        text(row.datePrecision),
        source,
        bool(row.verified),
      ],
      "book_id, person_id",
    ),
  );
}

for (const relation of rawCatalog.relations) {
  const relationKey = [relation.a, relation.b].sort().join("|");
  lines.push(
    upsert(
      "person_relations",
      ["person_a_id", "person_b_id", "reason", "relation_key"],
      [
        `(select id from public.people where slug = ${text(relation.a)})`,
        `(select id from public.people where slug = ${text(relation.b)})`,
        text(relation.reason),
        text(relationKey),
      ],
      "relation_key",
    ),
  );
}

for (const row of rawCatalog.ambassadorships) {
  const source = row.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(row.sourceSlug)})`
    : "null";
  lines.push(
    upsert(
      "ambassadorships",
      ["slug", "person_id", "brand_id", "title", "summary", "start_year", "end_year", "media_source_id", "verified"],
      [
        text(row.slug),
        `(select id from public.people where slug = ${text(row.personSlug)})`,
        `(select id from public.brands where slug = ${text(row.brandSlug)})`,
        text(row.title),
        text(row.summary),
        num(row.startYear),
        num(row.endYear),
        source,
        bool(row.verified),
      ],
      "slug",
    ),
  );
}

for (const row of rawCatalog.meals) {
  const source = row.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(row.sourceSlug)})`
    : "null";
  lines.push(
    upsert(
      "meals",
      ["slug", "person_id", "name", "kind", "place", "summary", "media_source_id", "verified"],
      [
        text(row.slug),
        `(select id from public.people where slug = ${text(row.personSlug)})`,
        text(row.name),
        text(row.kind),
        text(row.place),
        text(row.summary),
        source,
        bool(row.verified),
      ],
      "slug",
    ),
  );
}

for (const row of rawCatalog.journeys) {
  const source = row.sourceSlug
    ? `(select id from public.media_sources where slug = ${text(row.sourceSlug)})`
    : "null";
  lines.push(
    upsert(
      "journeys",
      ["slug", "person_id", "name", "kind", "place", "summary", "media_source_id", "verified"],
      [
        text(row.slug),
        `(select id from public.people where slug = ${text(row.personSlug)})`,
        text(row.name),
        text(row.kind),
        text(row.place),
        text(row.summary),
        source,
        bool(row.verified),
      ],
      "slug",
    ),
  );
}

lines.push("commit;", "");

const target = new URL("../supabase/seed.sql", import.meta.url);
writeFileSync(target, lines.join("\n"));
console.log(`Wrote supabase/seed.sql (${lines.length} lines)`);
