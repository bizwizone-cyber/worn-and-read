export type Role = "actor" | "athlete" | "musician" | "public-figure";

export type DatePrecision = "day" | "month" | "year" | "unknown";

export type RetailStatus = "retailed" | "similar-only" | "archive";

export type LinkKind = "exact" | "similar" | "search";

export type PriceKind = "indicative" | "rrp" | "live" | "unknown";

/**
 * commons: a photograph we host, from Wikimedia Commons or another commercial-use
 * free licence (public domain, CC0, CC BY, CC BY-SA). Not NC, not ND.
 * affiliate_feed: a product image URL from an Awin or Rakuten feed, licensed to
 * affiliates. Unused until a feed is connected.
 */
export type ImageSource = "commons" | "affiliate_feed";

export type ItemImage = {
  /** Site path (`/images/...`) for Commons, or an https URL for an affiliate feed. */
  src: string;
  source: ImageSource;
  licence: string;
  licenceUrl: string | null;
  /** Shown with the picture. Commons credits name the photographer and the adaptation. */
  attribution: string;
  sourceUrl: string;
  creator: string | null;
};

export type RawPerson = {
  slug: string;
  name: string;
  sortName: string;
  role: Role;
  bio: string;
  birthYear: number | null;
  deathYear: number | null;
  nationality: string;
  featured: boolean;
  verified: boolean;
  hue: number;
};

export type RawBrand = {
  slug: string;
  name: string;
  blurb: string;
  country: string;
  verified: boolean;
};

export type RawCategory = {
  slug: string;
  name: string;
  blurb: string;
  sortOrder: number;
};

export type RawRetailer = {
  slug: string;
  name: string;
  website: string;
  region: string;
  defaultNetwork: string;
  blurb: string;
};

export type RawSource = {
  slug: string;
  name: string;
  url: string;
  kind: string;
};

export type RawItem = {
  slug: string;
  name: string;
  brandSlug: string | null;
  categorySlug: string;
  summary: string;
  description: string;
  retailStatus: RetailStatus;
  featured: boolean;
  verified: boolean;
  hue: number;
  image?: ItemImage | null;
};

export type RawAppearance = {
  slug: string;
  personSlug: string;
  itemSlug: string;
  occasion: string;
  title: string;
  context: string;
  occurredOn: string | null;
  datePrecision: DatePrecision;
  place: string | null;
  sourceSlug: string | null;
  sourceNote: string | null;
  verified: boolean;
};

export type RawLink = {
  id: string;
  itemSlug: string | null;
  bookSlug: string | null;
  retailerSlug: string;
  region: string;
  network: string;
  destinationUrl: string;
  externalId: string | null;
  merchantId: string | null;
  priceMinor: number | null;
  currency: string;
  priceKind: PriceKind;
  priceVerified: boolean;
  linkKind: LinkKind;
  label: string;
  verified: boolean;
};

export type RawBook = {
  slug: string;
  title: string;
  author: string;
  year: number | null;
  summary: string;
  featured: boolean;
  verified: boolean;
  hue: number;
};

export type RawRecommendation = {
  bookSlug: string;
  personSlug: string;
  context: string;
  quote: string | null;
  recommendedOn: string | null;
  datePrecision: DatePrecision;
  sourceSlug: string | null;
  verified: boolean;
};

export type RawRelation = {
  a: string;
  b: string;
  reason: string;
};

export type RawCatalog = {
  people: RawPerson[];
  brands: RawBrand[];
  categories: RawCategory[];
  retailers: RawRetailer[];
  sources: RawSource[];
  items: RawItem[];
  appearances: RawAppearance[];
  links: RawLink[];
  books: RawBook[];
  recommendations: RawRecommendation[];
  relations: RawRelation[];
  occasions: { slug: string; label: string; sortOrder: number }[];
};

export type PersonRef = {
  slug: string;
  name: string;
  role: Role;
  nationality: string;
  hue: number;
};

export type BrandRef = {
  slug: string;
  name: string;
};

export type CategoryRef = {
  slug: string;
  name: string;
};

export type SourceRef = {
  slug: string;
  name: string;
  url: string;
} | null;

export type AffiliateLink = RawLink & {
  retailerName: string;
};

export type Appearance = {
  slug: string;
  occasion: string;
  occasionLabel: string;
  title: string;
  context: string;
  occurredOn: string | null;
  datePrecision: DatePrecision;
  place: string | null;
  source: SourceRef;
  sourceNote: string | null;
  verified: boolean;
  person: PersonRef;
  item: { slug: string; name: string; hue: number };
  brand: BrandRef | null;
  category: CategoryRef;
};

export type BookRecommendation = {
  context: string;
  quote: string | null;
  recommendedOn: string | null;
  datePrecision: DatePrecision;
  source: SourceRef;
  verified: boolean;
  person: PersonRef;
  book: { slug: string; title: string; author: string; hue: number };
};

export type Person = RawPerson & {
  appearances: Appearance[];
  recommendations: BookRecommendation[];
  related: { person: PersonRef; reason: string }[];
};

export type Item = RawItem & {
  brand: (RawBrand & { slug: string }) | null;
  category: RawCategory;
  appearances: Appearance[];
  links: AffiliateLink[];
  people: PersonRef[];
};

export type Book = RawBook & {
  recommendations: BookRecommendation[];
  links: AffiliateLink[];
};

export type Catalog = {
  people: Person[];
  items: Item[];
  books: Book[];
  brands: RawBrand[];
  categories: RawCategory[];
  retailers: RawRetailer[];
  appearances: Appearance[];
  occasions: RawCatalog["occasions"];
};
