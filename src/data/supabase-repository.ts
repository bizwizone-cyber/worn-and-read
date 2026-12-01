import { createClient } from "@supabase/supabase-js";
import type { CatalogRepository } from "@/data/repository";
import type {
  DatePrecision,
  HostedImage,
  JourneyKind,
  LinkKind,
  MealKind,
  PriceKind,
  RawCatalog,
  RetailStatus,
  Role,
} from "@/data/types";

/**
 * Same RawCatalog shape as the seed file. Swap with DATA_SOURCE=supabase and
 * a rebuild. Row Level Security on the project should allow public read.
 */
type Row = Record<string, unknown>;

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `${name} is required when DATA_SOURCE=supabase. The site is still building from seed data until both NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.`,
    );
  }
  return value;
}

async function table(name: string): Promise<Row[]> {
  const supabase = createClient(
    required("NEXT_PUBLIC_SUPABASE_URL"),
    required("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  );
  const { data, error } = await supabase.from(name).select("*");
  if (error) {
    throw new Error(`Supabase read failed for ${name}: ${error.message}`);
  }
  return (data ?? []) as Row[];
}

/** New tables are empty until the owner applies the migration. */
async function tableOptional(name: string): Promise<Row[]> {
  try {
    return await table(name);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (
      message.includes("does not exist") ||
      message.includes("Could not find") ||
      message.includes("schema cache")
    ) {
      return [];
    }
    throw error;
  }
}

function str(row: Row, key: string): string {
  const value = row[key];
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Expected text column ${key}`);
  }
  return value;
}

function strNull(row: Row, key: string): string | null {
  const value = row[key];
  if (value == null) return null;
  return String(value);
}

function numNull(row: Row, key: string): number | null {
  const value = row[key];
  if (value == null) return null;
  return Number(value);
}

function bool(row: Row, key: string): boolean {
  return Boolean(row[key]);
}

/** Missing columns, or a null url, keep the placeholder. A partial row still renders. */
function readImage(row: Row, altFallback: string): HostedImage | null {
  const url = strNull(row, "image_url");
  if (!url) return null;
  return {
    url,
    alt: strNull(row, "image_alt") || altFallback,
    credit: strNull(row, "image_credit") || "",
    licence: strNull(row, "image_licence") || "",
    licenceUrl: strNull(row, "image_licence_url") || "",
    author: strNull(row, "image_author") || "",
    sourceUrl: strNull(row, "image_source_url") || "",
  };
}

export const supabaseRepository: CatalogRepository = {
  source: "supabase",
  async loadRaw(): Promise<RawCatalog> {
    const [
      people,
      brands,
      categories,
      retailers,
      sources,
      items,
      appearances,
      links,
      books,
      recommendations,
      relations,
      occasions,
      ambassadorships,
      meals,
      journeys,
    ] = await Promise.all([
      table("people"),
      table("brands"),
      table("categories"),
      table("retailers"),
      table("media_sources"),
      table("items"),
      table("appearances"),
      table("affiliate_links"),
      table("books"),
      table("book_recommendations"),
      table("person_relations"),
      table("occasion_types"),
      tableOptional("ambassadorships"),
      tableOptional("meals"),
      tableOptional("journeys"),
    ]);

    const personSlug = new Map(people.map((row) => [Number(row.id), str(row, "slug")]));
    const brandSlug = new Map(brands.map((row) => [Number(row.id), str(row, "slug")]));
    const categorySlug = new Map(categories.map((row) => [Number(row.id), str(row, "slug")]));
    const retailerSlug = new Map(retailers.map((row) => [Number(row.id), str(row, "slug")]));
    const sourceSlug = new Map(sources.map((row) => [Number(row.id), str(row, "slug")]));
    const itemSlug = new Map(items.map((row) => [Number(row.id), str(row, "slug")]));
    const bookSlug = new Map(books.map((row) => [Number(row.id), str(row, "slug")]));

    const idSlug = (map: Map<number, string>, value: unknown, label: string) => {
      if (value == null) return null;
      const slug = map.get(Number(value));
      if (!slug) throw new Error(`Missing ${label} id ${String(value)}`);
      return slug;
    };

    return {
      occasions: occasions
        .map((row) => ({
          slug: str(row, "slug"),
          label: str(row, "label"),
          sortOrder: Number(row.sort_order),
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder),
      people: people.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        sortName: str(row, "sort_name"),
        role: str(row, "role") as Role,
        bio: str(row, "bio"),
        birthYear: numNull(row, "birth_year"),
        deathYear: numNull(row, "death_year"),
        nationality: str(row, "nationality"),
        featured: bool(row, "featured"),
        verified: bool(row, "verified"),
        hue: Number(row.portrait_hue ?? 20),
        image: readImage(row, str(row, "name")),
      })),
      brands: brands.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        blurb: str(row, "blurb"),
        country: str(row, "country"),
        verified: bool(row, "verified"),
        image: readImage(row, str(row, "name")),
      })),
      categories: categories.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        blurb: str(row, "blurb"),
        sortOrder: Number(row.sort_order),
      })),
      retailers: retailers.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        website: str(row, "website"),
        region: str(row, "region"),
        defaultNetwork: str(row, "default_network"),
        blurb: str(row, "blurb"),
      })),
      sources: sources.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        url: str(row, "url"),
        kind: str(row, "kind"),
      })),
      items: items.map((row) => ({
        slug: str(row, "slug"),
        name: str(row, "name"),
        brandSlug: idSlug(brandSlug, row.brand_id, "brand"),
        categorySlug: idSlug(categorySlug, row.category_id, "category") as string,
        summary: str(row, "summary"),
        description: str(row, "description"),
        retailStatus: str(row, "retail_status") as RetailStatus,
        featured: bool(row, "featured"),
        verified: bool(row, "verified"),
        hue: Number(row.hue ?? 20),
        image: readImage(row, str(row, "name")),
      })),
      appearances: appearances.map((row) => ({
        slug: str(row, "slug"),
        personSlug: idSlug(personSlug, row.person_id, "person") as string,
        itemSlug: idSlug(itemSlug, row.item_id, "item") as string,
        occasion: str(row, "occasion_type"),
        title: str(row, "title"),
        context: str(row, "context"),
        occurredOn: strNull(row, "occurred_on"),
        datePrecision: str(row, "date_precision") as DatePrecision,
        place: strNull(row, "place"),
        sourceSlug: idSlug(sourceSlug, row.media_source_id, "source"),
        sourceNote: strNull(row, "source_note"),
        verified: bool(row, "verified"),
      })),
      links: links.map((row) => ({
        id: String(row.id),
        itemSlug: idSlug(itemSlug, row.item_id, "item"),
        bookSlug: idSlug(bookSlug, row.book_id, "book"),
        retailerSlug: idSlug(retailerSlug, row.retailer_id, "retailer") as string,
        region: str(row, "region"),
        network: str(row, "network"),
        destinationUrl: str(row, "destination_url"),
        externalId: strNull(row, "external_id"),
        merchantId: strNull(row, "merchant_id"),
        priceMinor: numNull(row, "price_minor"),
        currency: str(row, "currency"),
        priceKind: str(row, "price_kind") as PriceKind,
        priceVerified: bool(row, "price_verified"),
        linkKind: str(row, "link_kind") as LinkKind,
        label: str(row, "label"),
        verified: bool(row, "verified"),
      })),
      books: books.map((row) => ({
        slug: str(row, "slug"),
        title: str(row, "title"),
        author: str(row, "author"),
        year: numNull(row, "published_year"),
        summary: str(row, "summary"),
        featured: bool(row, "featured"),
        verified: bool(row, "verified"),
        hue: Number(row.hue ?? 20),
        image: readImage(row, str(row, "title")),
      })),
      recommendations: recommendations.map((row) => ({
        bookSlug: idSlug(bookSlug, row.book_id, "book") as string,
        personSlug: idSlug(personSlug, row.person_id, "person") as string,
        context: str(row, "context"),
        quote: strNull(row, "quote"),
        recommendedOn: strNull(row, "recommended_on"),
        datePrecision: str(row, "date_precision") as DatePrecision,
        sourceSlug: idSlug(sourceSlug, row.media_source_id, "source"),
        verified: bool(row, "verified"),
      })),
      relations: relations.map((row) => ({
        a: idSlug(personSlug, row.person_a_id, "person") as string,
        b: idSlug(personSlug, row.person_b_id, "person") as string,
        reason: str(row, "reason"),
      })),
      ambassadorships: ambassadorships.map((row) => ({
        slug: str(row, "slug"),
        personSlug: idSlug(personSlug, row.person_id, "person") as string,
        brandSlug: idSlug(brandSlug, row.brand_id, "brand") as string,
        title: str(row, "title"),
        summary: str(row, "summary"),
        startYear: numNull(row, "start_year"),
        endYear: numNull(row, "end_year"),
        sourceSlug: idSlug(sourceSlug, row.media_source_id, "source"),
        verified: bool(row, "verified"),
      })),
      meals: meals.map((row) => ({
        slug: str(row, "slug"),
        personSlug: idSlug(personSlug, row.person_id, "person") as string,
        name: str(row, "name"),
        kind: str(row, "kind") as MealKind,
        place: strNull(row, "place"),
        summary: str(row, "summary"),
        sourceSlug: idSlug(sourceSlug, row.media_source_id, "source"),
        verified: bool(row, "verified"),
      })),
      journeys: journeys.map((row) => ({
        slug: str(row, "slug"),
        personSlug: idSlug(personSlug, row.person_id, "person") as string,
        name: str(row, "name"),
        kind: str(row, "kind") as JourneyKind,
        place: strNull(row, "place"),
        summary: str(row, "summary"),
        sourceSlug: idSlug(sourceSlug, row.media_source_id, "source"),
        verified: bool(row, "verified"),
      })),
    };
  },
};
