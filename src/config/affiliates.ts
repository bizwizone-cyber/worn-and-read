/**
 * Affiliate networks and regions live here, not in the templates.
 *
 * Amazon.co.uk uses AMAZON_UK_TAG at build time, falling back to the owner's
 * Associates tracking ID. Other regions and networks stay inactive until their
 * values are set, then the same product data starts emitting tracked URLs.
 */

export const AMAZON_UK_TAG_DEFAULT = "webspace01-21";

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

export type AmazonMarket = {
  /** Hostnames this market owns, without a scheme. */
  hosts: string[];
  tagParam: string;
  tag: string;
};

export type AffiliateConfig = {
  defaultRegion: string;
  amazon: Record<string, AmazonMarket>;
  awin: {
    publisherId: string;
    /** Retailer slug → Awin merchant id (awinmid). */
    merchants: Record<string, string>;
    clickBase: string;
  };
  rakuten: {
    siteId: string;
    /** Retailer slug → Rakuten advertiser mid. */
    merchants: Record<string, string>;
    clickBase: string;
  };
  skimlinks: {
    publisherId: string;
    clickBase: string;
  };
};

export const defaultAffiliateConfig: AffiliateConfig = {
  defaultRegion: "GB",
  amazon: {
    GB: {
      hosts: ["amazon.co.uk", "www.amazon.co.uk", "amzn.to", "www.amzn.to"],
      tagParam: "tag",
      tag: env("AMAZON_UK_TAG") || AMAZON_UK_TAG_DEFAULT,
    },
    US: {
      hosts: ["amazon.com", "www.amazon.com"],
      tagParam: "tag",
      // Empty until AMAZON_US_TAG is set. Unset markets are not tagged.
      tag: env("AMAZON_US_TAG"),
    },
  },
  awin: {
    publisherId: env("AWIN_PUBLISHER_ID"),
    clickBase: "https://www.awin1.com/cread.php",
    merchants: {
      waterstones: env("AWIN_MERCHANT_WATERSTONES"),
      "watches-of-switzerland": env("AWIN_MERCHANT_WATCHES_OF_SWITZERLAND"),
      goldsmiths: env("AWIN_MERCHANT_GOLDSMITHS"),
      "mr-porter": env("AWIN_MERCHANT_MR_PORTER"),
      nike: env("AWIN_MERCHANT_NIKE"),
      flannels: env("AWIN_MERCHANT_FLANNELS"),
      selfridges: env("AWIN_MERCHANT_SELFRIDGES"),
      adidas: env("AWIN_MERCHANT_ADIDAS"),
      uniqlo: env("AWIN_MERCHANT_UNIQLO"),
      "john-lewis": env("AWIN_MERCHANT_JOHN_LEWIS"),
    },
  },
  rakuten: {
    siteId: env("RAKUTEN_SITE_ID"),
    clickBase: "https://click.linksynergy.com/deeplink",
    merchants: {
      // Example: "watches-of-switzerland": env("RAKUTEN_MID_WATCHES_OF_SWITZERLAND"),
    },
  },
  skimlinks: {
    publisherId: env("SKIMLINKS_PUBLISHER_ID"),
    clickBase: "https://go.skimresources.com/",
  },
};

export const disclosure = {
  short:
    "Affiliate link. As an Amazon Associate we earn from qualifying purchases. The retailer sets the live price in GBP.",
  amazon:
    "Worn & Read is a participant in the Amazon Services LLC Associates Programme, an affiliate advertising programme designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.co.uk. As an Amazon Associate we earn from qualifying purchases.",
  general:
    "Some links on this site are affiliate links. If you buy through them we may earn a fee, at no extra cost to you. Links for other retailers stay direct until an affiliate network such as Awin, Rakuten or Skimlinks is configured.",
  prices:
    "Prices shown in pounds sterling are indicative, not a live quote, unless a row is marked as a confirmed price. Availability and the amount you pay are set by the retailer.",
} as const;
