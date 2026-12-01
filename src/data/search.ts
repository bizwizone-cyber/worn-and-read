import type { Catalog } from "@/data/types";

export type SearchType = "person" | "item" | "book" | "appearance" | "brand" | "ambassadorship" | "meal" | "journey";

export type SearchRecord = {
  id: string;
  type: SearchType;
  title: string;
  href: string;
  kicker: string;
  detail: string;
  haystack: string;
  personSlugs: string;
  brandSlugs: string;
  categorySlugs: string;
  occasions: string;
  hue: number;
  verified: boolean;
};

export type SearchFacets = {
  people: { slug: string; name: string }[];
  brands: { slug: string; name: string }[];
  categories: { slug: string; name: string }[];
  occasions: { slug: string; label: string }[];
};

function joinUnique(values: Array<string | null | undefined>): string {
  return [...new Set(values.filter((value): value is string => Boolean(value)))].join(" ");
}

function includesSlug(list: string, slug: string | undefined): boolean {
  if (!slug) return true;
  return list.split(" ").includes(slug);
}

export function buildSearchIndex(catalog: Catalog): {
  records: SearchRecord[];
  facets: SearchFacets;
} {
  const records: SearchRecord[] = [];

  for (const person of catalog.people) {
    records.push({
      id: `person-${person.slug}`,
      type: "person",
      title: person.name,
      href: `/person/${person.slug}`,
      kicker: person.nationality,
      detail: person.bio,
      haystack: `${person.name} ${person.nationality} ${person.bio} ${person.role}`.toLowerCase(),
      personSlugs: person.slug,
      brandSlugs: joinUnique(person.appearances.map((appearance) => appearance.brand?.slug)),
      categorySlugs: joinUnique(person.appearances.map((appearance) => appearance.category.slug)),
      occasions: joinUnique(person.appearances.map((appearance) => appearance.occasion)),
      hue: person.hue,
      verified: person.verified,
    });
  }

  for (const item of catalog.items) {
    const people = item.people.map((person) => person.name).join(" ");
    records.push({
      id: `item-${item.slug}`,
      type: "item",
      title: item.name,
      href: `/item/${item.slug}`,
      kicker: [item.category.name, item.brand?.name].filter(Boolean).join(" · "),
      detail: item.summary,
      haystack:
        `${item.name} ${item.summary} ${item.description} ${item.brand?.name ?? ""} ${item.category.name} ${people}`.toLowerCase(),
      personSlugs: joinUnique(item.people.map((person) => person.slug)),
      brandSlugs: item.brand?.slug ?? "",
      categorySlugs: item.category.slug,
      occasions: joinUnique(item.appearances.map((appearance) => appearance.occasion)),
      hue: item.hue,
      verified: item.verified,
    });
  }

  for (const book of catalog.books) {
    const people = book.recommendations.map((row) => row.person.name).join(" ");
    records.push({
      id: `book-${book.slug}`,
      type: "book",
      title: book.title,
      href: `/book/${book.slug}`,
      kicker: book.author,
      detail: book.summary,
      haystack: `${book.title} ${book.author} ${book.summary} ${people}`.toLowerCase(),
      personSlugs: joinUnique(book.recommendations.map((row) => row.person.slug)),
      brandSlugs: "",
      categorySlugs: "",
      occasions: "",
      hue: book.hue,
      verified: book.verified,
    });
  }

  for (const brand of catalog.brands) {
    records.push({
      id: `brand-${brand.slug}`,
      type: "brand",
      title: brand.name,
      href: `/brand/${brand.slug}`,
      kicker: brand.country,
      detail: brand.blurb,
      haystack: `${brand.name} ${brand.country} ${brand.blurb}`.toLowerCase(),
      personSlugs: "",
      brandSlugs: brand.slug,
      categorySlugs: "",
      occasions: "",
      hue: 30,
      verified: brand.verified,
    });
  }

  for (const row of catalog.ambassadorships) {
    records.push({
      id: `ambassador-${row.slug}`,
      type: "ambassadorship",
      title: `${row.person.name} · ${row.brand.name}`,
      href: `/person/${row.person.slug}#ambassador`,
      kicker: row.title,
      detail: row.summary,
      haystack: `${row.person.name} ${row.brand.name} ${row.title} ${row.summary}`.toLowerCase(),
      personSlugs: row.person.slug,
      brandSlugs: row.brand.slug,
      categorySlugs: "",
      occasions: "",
      hue: row.person.hue,
      verified: row.verified,
    });
  }

  for (const meal of catalog.meals) {
    records.push({
      id: `meal-${meal.slug}`,
      type: "meal",
      title: meal.name,
      href: `/person/${meal.person.slug}#eats`,
      kicker: meal.kind,
      detail: meal.summary,
      haystack: `${meal.name} ${meal.summary} ${meal.person.name} ${meal.place ?? ""}`.toLowerCase(),
      personSlugs: meal.person.slug,
      brandSlugs: "",
      categorySlugs: "",
      occasions: "",
      hue: meal.person.hue,
      verified: meal.verified,
    });
  }

  for (const journey of catalog.journeys) {
    records.push({
      id: `journey-${journey.slug}`,
      type: "journey",
      title: journey.name,
      href: `/person/${journey.person.slug}#goes`,
      kicker: journey.kind,
      detail: journey.summary,
      haystack: `${journey.name} ${journey.summary} ${journey.person.name} ${journey.place ?? ""}`.toLowerCase(),
      personSlugs: journey.person.slug,
      brandSlugs: "",
      categorySlugs: "",
      occasions: "",
      hue: journey.person.hue,
      verified: journey.verified,
    });
  }

  for (const appearance of catalog.appearances) {
    records.push({
      id: `appearance-${appearance.slug}`,
      type: "appearance",
      title: appearance.title,
      href: `/appearance/${appearance.slug}`,
      kicker: `${appearance.person.name} · ${appearance.occasionLabel}`,
      detail: `${appearance.item.name}. ${appearance.context}`,
      haystack:
        `${appearance.title} ${appearance.context} ${appearance.person.name} ${appearance.item.name} ${appearance.occasionLabel} ${appearance.place ?? ""}`.toLowerCase(),
      personSlugs: appearance.person.slug,
      brandSlugs: appearance.brand?.slug ?? "",
      categorySlugs: appearance.category.slug,
      occasions: appearance.occasion,
      hue: appearance.item.hue,
      verified: appearance.verified,
    });
  }

  return {
    records,
    facets: {
      people: catalog.people.map((person) => ({ slug: person.slug, name: person.name })),
      brands: catalog.brands
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "en-GB"))
        .map((brand) => ({ slug: brand.slug, name: brand.name })),
      categories: catalog.categories.map((category) => ({
        slug: category.slug,
        name: category.name,
      })),
      occasions: catalog.occasions.map((occasion) => ({
        slug: occasion.slug,
        label: occasion.label,
      })),
    },
  };
}

export type SearchQuery = {
  q?: string;
  type?: string;
  person?: string;
  brand?: string;
  category?: string;
  occasion?: string;
};

export function filterRecords(records: SearchRecord[], query: SearchQuery): SearchRecord[] {
  const needle = query.q?.trim().toLowerCase() ?? "";
  return records.filter((record) => {
    if (needle && !record.haystack.includes(needle) && !record.title.toLowerCase().includes(needle)) {
      return false;
    }
    if (query.type && query.type !== "all" && record.type !== query.type) return false;
    if (!includesSlug(record.personSlugs, query.person)) return false;
    if (!includesSlug(record.brandSlugs, query.brand)) return false;
    if (!includesSlug(record.categorySlugs, query.category)) return false;
    if (!includesSlug(record.occasions, query.occasion)) return false;
    return true;
  });
}
