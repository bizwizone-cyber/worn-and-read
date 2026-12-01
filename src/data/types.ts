export type Role = "actor" | "athlete" | "musician" | "public-figure";

export type DatePrecision = "day" | "month" | "year" | "unknown";

export type RetailStatus = "retailed" | "similar-only" | "archive";

export type LinkKind = "exact" | "similar" | "search";

export type PriceKind = "indicative" | "rrp" | "live" | "unknown";

/** A self-hosted photograph. Absent fields mean the placeholder drawing stays. */
export type HostedImage = {
  /** Site path of the JPEG fallback, such as `/images/people/audrey-hepburn.jpg`. */
  url: string;
  alt: string;
  /** Attribution required by the licence, including the author and any adaptation. */
  credit: string;
  licence: string;
  licenceUrl: string;
  author: string;
  /** Page where the original file is published. */
  sourceUrl: string;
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
  image?: HostedImage | null;
};

export type RawBrand = {
  slug: string;
  name: string;
  blurb: string;
  country: string;
  verified: boolean;
  image?: HostedImage | null;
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
  image?: HostedImage | null;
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
  image?: HostedImage | null;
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

export type MealKind = "restaurant" | "dish" | "product";

export type JourneyKind = "place" | "hotel" | "destination";

export type RawAmbassadorship = {
  slug: string;
  personSlug: string;
  brandSlug: string;
  title: string;
  summary: string;
  startYear: number | null;
  endYear: number | null;
  sourceSlug: string | null;
  verified: boolean;
};

export type RawMeal = {
  slug: string;
  personSlug: string;
  name: string;
  kind: MealKind;
  place: string | null;
  summary: string;
  sourceSlug: string | null;
  verified: boolean;
};

export type RawJourney = {
  slug: string;
  personSlug: string;
  name: string;
  kind: JourneyKind;
  place: string | null;
  summary: string;
  sourceSlug: string | null;
  verified: boolean;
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
  ambassadorships: RawAmbassadorship[];
  meals: RawMeal[];
  journeys: RawJourney[];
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

export type Ambassadorship = RawAmbassadorship & {
  person: PersonRef;
  brand: BrandRef;
  source: SourceRef;
};

export type Meal = RawMeal & {
  person: PersonRef;
  source: SourceRef;
};

export type Journey = RawJourney & {
  person: PersonRef;
  source: SourceRef;
};

export type Person = RawPerson & {
  appearances: Appearance[];
  recommendations: BookRecommendation[];
  ambassadorships: Ambassadorship[];
  meals: Meal[];
  journeys: Journey[];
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
  ambassadorships: Ambassadorship[];
  meals: Meal[];
  journeys: Journey[];
};
