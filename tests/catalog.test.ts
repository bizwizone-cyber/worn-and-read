import assert from "node:assert/strict";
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

test("archive pieces do not pretend to be for sale", () => {
  const archives = catalog.items.filter((item) => item.retailStatus === "archive");
  assert.ok(archives.length > 0);
  for (const item of archives) {
    assert.equal(item.links.length, 0);
  }
});
