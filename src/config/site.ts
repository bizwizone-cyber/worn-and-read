export const site = {
  name: "Worn & Read",
  tagline: "What they wore, where they wore it, and the books they passed on.",
  description:
    "A United Kingdom catalogue of watches, clothes, shoes and books, tied to the films, courts, stages and carpets where public figures wore or recommended them.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:43123").replace(/\/$/, ""),
  locale: "en-GB",
  regionName: "United Kingdom",
  currency: "GBP",
} as const;
