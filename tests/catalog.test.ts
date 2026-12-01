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

test("watch photographs are the exact reference under a commercial free licence, or absent", () => {
  const watches = rawCatalog.items.filter((item) => item.categorySlug === "watches");
  const pictured = watches.filter((item) => item.image);
  assert.deepEqual(
    pictured.map((item) => item.slug),
    ["rolex-submariner-6538"],
  );
  for (const item of pictured) {
    const image = item.image;
    assert.ok(image);
    assert.equal(image.source, "commons");
    assert.match(image.src, /^\/images\/items\/.+\.jpg$/);
    assert.ok(existsSync(`public${image.src}`));
    assert.match(image.licence, /^(CC0|CC BY|CC BY-SA|Public domain)/);
    assert.doesNotMatch(image.licence, /NC|ND/);
    assert.ok(image.creator);
    assert.match(image.sourceUrl, /^https:\/\/commons\.wikimedia\.org\//);
    assert.ok(image.attribution.length > 0);
  }
  for (const slug of [
    "heuer-monaco-1133b",
    "omega-seamaster-diver-300m-22208000",
    "omega-seamaster-planet-ocean-29005091",
    "roger-federer-rolex",
  ]) {
    assert.equal(watches.find((item) => item.slug === slug)?.image ?? null, null);
  }
});

test("archive pieces do not pretend to be for sale", () => {
  const archives = catalog.items.filter((item) => item.retailStatus === "archive");
  assert.ok(archives.length > 0);
  for (const item of archives) {
    assert.equal(item.links.length, 0);
  }
});
