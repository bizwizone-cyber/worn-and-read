import assert from "node:assert/strict";
import test from "node:test";
import { AMAZON_UK_TAG_DEFAULT, defaultAffiliateConfig, type AffiliateConfig } from "../src/config/affiliates";
import { buildAffiliateHref } from "../src/lib/affiliate";

const config: AffiliateConfig = {
  defaultRegion: "GB",
  amazon: {
    GB: {
      hosts: ["amazon.co.uk", "www.amazon.co.uk"],
      tagParam: "tag",
      tag: "webspace01-21",
    },
    US: {
      hosts: ["amazon.com", "www.amazon.com"],
      tagParam: "tag",
      tag: "",
    },
  },
  awin: {
    publisherId: "12345",
    clickBase: "https://www.awin1.com/cread.php",
    merchants: { waterstones: "9876" },
  },
  rakuten: {
    siteId: "site",
    clickBase: "https://click.linksynergy.com/deeplink",
    merchants: { nike: "mid" },
  },
  skimlinks: {
    publisherId: "skim",
    clickBase: "https://go.skimresources.com/",
  },
};

test("Amazon.co.uk receives the UK tag and replaces any existing tag", () => {
  const built = buildAffiliateHref(
    {
      network: "amazon",
      region: "GB",
      retailerSlug: "amazon-uk",
      destinationUrl: "https://www.amazon.co.uk/s?k=monaco&tag=someone-else-21",
    },
    config,
  );
  const url = new URL(built.href);
  assert.equal(built.tracked, true);
  assert.equal(url.searchParams.get("tag"), "webspace01-21");
  assert.equal(url.searchParams.get("k"), "monaco");
});

test("an unset US tag does not invent a placeholder on the URL", () => {
  const built = buildAffiliateHref(
    {
      network: "amazon",
      region: "US",
      retailerSlug: "amazon-us",
      destinationUrl: "https://www.amazon.com/s?k=monaco",
    },
    config,
  );
  assert.equal(built.tracked, false);
  assert.equal(new URL(built.href).searchParams.get("tag"), null);
});

test("Awin wraps only when publisher and merchant exist", () => {
  const ready = buildAffiliateHref(
    {
      network: "awin",
      region: "GB",
      retailerSlug: "waterstones",
      destinationUrl: "https://www.waterstones.com/books/search/term/wild",
    },
    config,
  );
  assert.equal(ready.tracked, true);
  assert.match(ready.href, /awinmid=9876/);
  assert.match(ready.href, /awinaffid=12345/);

  const missing = buildAffiliateHref(
    {
      network: "awin",
      region: "GB",
      retailerSlug: "nike",
      destinationUrl: "https://www.nike.com/gb/",
    },
    config,
  );
  assert.equal(missing.tracked, false);
  assert.equal(missing.href, "https://www.nike.com/gb/");
});

test("Rakuten and Skimlinks are config-only", () => {
  const rakuten = buildAffiliateHref(
    {
      network: "rakuten",
      region: "GB",
      retailerSlug: "nike",
      destinationUrl: "https://www.nike.com/gb/w?q=jordan",
    },
    config,
  );
  assert.match(rakuten.href, /linksynergy/);
  const skim = buildAffiliateHref(
    {
      network: "skimlinks",
      region: "GB",
      retailerSlug: "selfridges",
      destinationUrl: "https://www.selfridges.com/",
    },
    config,
  );
  assert.match(skim.href, /skimresources/);
});

test("the shipped default UK tag is the owner's Associates ID unless overridden", () => {
  assert.equal(AMAZON_UK_TAG_DEFAULT, "webspace01-21");
  assert.equal(
    defaultAffiliateConfig.amazon.GB.tag,
    process.env.AMAZON_UK_TAG?.trim() || AMAZON_UK_TAG_DEFAULT,
  );
});
