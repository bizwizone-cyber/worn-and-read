import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { assembleCatalog } from "../src/data/assemble";
import { rawCatalog } from "../src/data/seed/catalog";
import { buildSearchIndex, filterRecords } from "../src/data/search";
import { resolveDataSource } from "../src/data/source";
import { buildAffiliateHref } from "../src/lib/affiliate";

const catalog = assembleCatalog(rawCatalog);

test("the starter catalogue is large enough to browse", () => {
  assert.ok(catalog.people.length >= 15);
  assert.ok(catalog.items.length >= 40);
  assert.ok(catalog.books.length >= 10);
  assert.ok(catalog.appearances.length >= catalog.items.length);
});

test("search finds a watch, a person, and a book", () => {
  const { records } = buildSearchIndex(catalog);
  assert.ok(filterRecords(records, { q: "monaco" }).some((row) => row.href.includes("heuer-monaco")));
  assert.ok(filterRecords(records, { q: "diana" }).some((row) => row.type === "person"));
  assert.ok(filterRecords(records, { q: "crawdads" }).some((row) => row.type === "book"));
  const nike = filterRecords(records, { brand: "nike", type: "item" });
  assert.ok(nike.some((row) => row.title.includes("Jordan")));
});

test("every Amazon link is amazon.co.uk and receives the UK tag", () => {
  const amazon = rawCatalog.links.filter((link) => link.network === "amazon");
  assert.ok(amazon.length > 10);
  for (const link of amazon) {
    assert.match(link.destinationUrl, /^https:\/\/www\.amazon\.co\.uk\//);
    assert.equal(link.region, "GB");
    assert.equal(link.currency, "GBP");
    const built = buildAffiliateHref(link);
    assert.equal(new URL(built.href).searchParams.get("tag"), "webspace01-21");
  }
});

test("production builds prefer Supabase when credentials exist, otherwise the seed", () => {
  assert.equal(resolveDataSource({ NODE_ENV: "production" }), "seed");
  assert.equal(
    resolveDataSource({
      NODE_ENV: "production",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "publishable",
    }),
    "supabase",
  );
  assert.equal(
    resolveDataSource({
      NODE_ENV: "production",
      DATA_SOURCE: "seed",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "publishable",
    }),
    "seed",
  );
  assert.equal(resolveDataSource({ NODE_ENV: "development" }), "seed");
});

test("hosted photographs are commercial-use files, and missing ones stay empty", () => {
  const allowed = /^(Public domain|CC0|CC BY|CC BY-SA)/;
  const picturedPeople = rawCatalog.people.filter((person) => person.image);
  assert.equal(picturedPeople.length, 21);
  assert.equal(rawCatalog.people.find((person) => person.slug === "steve-mcqueen")?.image ?? null, null);
  const picturedItems = rawCatalog.items.filter((item) => item.image);
  assert.deepEqual(picturedItems.map((item) => item.slug), ["rolex-submariner-6538"]);
  assert.equal(rawCatalog.books.filter((book) => book.image).length, 0);
  assert.equal(rawCatalog.brands.filter((brand) => brand.image).length, 0);
  for (const image of [...picturedPeople, ...picturedItems].map((row) => row.image!)) {
    assert.match(image.licence, allowed);
    assert.doesNotMatch(image.licence, /NC|ND/);
    assert.match(image.url, /^\/images\/.+\.jpg$/);
    assert.match(image.sourceUrl, /^https:\/\//);
    assert.ok(image.author);
    assert.ok(image.credit);
    assert.ok(existsSync(`public${image.url}`));
    assert.ok(existsSync(`public${image.url.replace(/\.jpg$/, ".webp")}`));
    assert.ok(existsSync(`public${image.url.replace(/\.jpg$/, ".avif")}`));
  }
});

test("ambassadorships, meals, and journeys carry sources when confirmed", () => {
  assert.ok(catalog.ambassadorships.length >= 3);
  assert.ok(catalog.meals.length >= 2);
  assert.ok(catalog.journeys.length >= 2);
  for (const row of catalog.ambassadorships) {
    assert.ok(row.title.length > 0);
    assert.ok(row.brand.slug);
    if (row.verified) assert.ok(row.source);
  }
  for (const row of [...catalog.meals, ...catalog.journeys]) {
    if (row.verified) assert.ok(row.source);
  }
  const federer = catalog.people.find((person) => person.slug === "roger-federer");
  assert.ok(federer?.ambassadorships.some((row) => row.brand.slug === "rolex"));
});

test("archive pieces do not pretend to be for sale", () => {
  const archives = catalog.items.filter((item) => item.retailStatus === "archive");
  assert.ok(archives.length > 0);
  for (const item of archives) {
    assert.equal(item.links.length, 0);
  }
});
