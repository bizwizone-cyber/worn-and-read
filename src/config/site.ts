const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const configuredUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:43123").replace(
  /\/$/,
  "",
);
const origin =
  basePath && configuredUrl.endsWith(basePath)
    ? configuredUrl.slice(0, -basePath.length)
    : configuredUrl;

export const site = {
  name: "Worn & Read",
  tagline: "What they wore, where they wore it, and the books they passed on.",
  description:
    "A United Kingdom catalogue of watches, clothes, shoes and books, tied to the films, courts, stages and carpets where public figures wore or recommended them.",
  /** Path prefix for GitHub Pages project sites. Empty when the site is served at the host root. */
  basePath,
  /** Host origin without the project path. Next prefixes basePath onto this for metadata. */
  origin,
  /** Public URL of the site root, including basePath when one is set. No trailing slash. */
  url: `${origin}${basePath}`,
  locale: "en-GB",
  regionName: "United Kingdom",
  currency: "GBP",
} as const;
