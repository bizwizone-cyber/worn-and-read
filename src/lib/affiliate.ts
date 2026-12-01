import {
  defaultAffiliateConfig,
  type AffiliateConfig,
  type AmazonMarket,
} from "@/config/affiliates";

export type AffiliateTarget = {
  network: string;
  region: string;
  destinationUrl: string;
  retailerSlug: string;
  /** Optional per-link merchant id. Config merchants are used when this is empty. */
  merchantId?: string | null;
};

export type BuiltAffiliateLink = {
  href: string;
  tracked: boolean;
  network: string;
  region: string;
};

function hostname(url: URL): string {
  return url.hostname.toLowerCase();
}

function marketForHost(
  host: string,
  config: AffiliateConfig,
): { region: string; market: AmazonMarket } | null {
  for (const [region, market] of Object.entries(config.amazon)) {
    if (market.hosts.some((candidate) => candidate.toLowerCase() === host)) {
      return { region, market };
    }
  }
  return null;
}

function withQueryParam(url: URL, key: string, value: string): string {
  url.searchParams.set(key, value);
  return url.toString();
}

function direct(target: AffiliateTarget): BuiltAffiliateLink {
  return {
    href: target.destinationUrl,
    tracked: false,
    network: target.network,
    region: target.region,
  };
}

/**
 * Single outbound builder. Templates call this and never append tags themselves.
 * Pass a config in tests; pages use the default, which reads env at build time.
 */
export function buildAffiliateHref(
  target: AffiliateTarget,
  config: AffiliateConfig = defaultAffiliateConfig,
): BuiltAffiliateLink {
  let url: URL;
  try {
    url = new URL(target.destinationUrl);
  } catch {
    return direct(target);
  }

  if (target.network === "direct") {
    return direct(target);
  }

  if (target.network === "amazon") {
    const matched = marketForHost(hostname(url), config);
    const regional = config.amazon[target.region];
    const market = matched?.market ?? regional;
    const region = matched?.region ?? target.region;
    if (!market?.tag) {
      return { ...direct(target), region };
    }
    return {
      href: withQueryParam(url, market.tagParam, market.tag),
      tracked: true,
      network: "amazon",
      region,
    };
  }

  if (target.network === "awin") {
    const merchant = target.merchantId || config.awin.merchants[target.retailerSlug] || "";
    if (!config.awin.publisherId || !merchant) return direct(target);
    const href = `${config.awin.clickBase}?awinmid=${encodeURIComponent(merchant)}&awinaffid=${encodeURIComponent(config.awin.publisherId)}&ued=${encodeURIComponent(target.destinationUrl)}`;
    return { href, tracked: true, network: "awin", region: target.region };
  }

  if (target.network === "rakuten") {
    const merchant = target.merchantId || config.rakuten.merchants[target.retailerSlug] || "";
    if (!config.rakuten.siteId || !merchant) return direct(target);
    const href = `${config.rakuten.clickBase}?id=${encodeURIComponent(config.rakuten.siteId)}&mid=${encodeURIComponent(merchant)}&murl=${encodeURIComponent(target.destinationUrl)}`;
    return { href, tracked: true, network: "rakuten", region: target.region };
  }

  if (target.network === "skimlinks") {
    if (!config.skimlinks.publisherId) return direct(target);
    const href = `${config.skimlinks.clickBase}?id=${encodeURIComponent(config.skimlinks.publisherId)}&xs=1&url=${encodeURIComponent(target.destinationUrl)}`;
    return { href, tracked: true, network: "skimlinks", region: target.region };
  }

  return direct(target);
}
