import type {
  AffiliateLink,
  Ambassadorship,
  Appearance,
  Book,
  BookRecommendation,
  Catalog,
  Item,
  Journey,
  Meal,
  Person,
  PersonRef,
  RawCatalog,
} from "@/data/types";

function must<T>(value: T | undefined, label: string): T {
  if (value === undefined) {
    throw new Error(`Catalogue reference missing: ${label}`);
  }
  return value;
}

export function assembleCatalog(raw: RawCatalog): Catalog {
  const peopleBySlug = new Map(raw.people.map((person) => [person.slug, person]));
  const brandsBySlug = new Map(raw.brands.map((brand) => [brand.slug, brand]));
  const categoriesBySlug = new Map(raw.categories.map((category) => [category.slug, category]));
  const itemsBySlug = new Map(raw.items.map((item) => [item.slug, item]));
  const booksBySlug = new Map(raw.books.map((book) => [book.slug, book]));
  const retailersBySlug = new Map(raw.retailers.map((retailer) => [retailer.slug, retailer]));
  const sourcesBySlug = new Map(raw.sources.map((source) => [source.slug, source]));
  const occasions = new Map(raw.occasions.map((occasion) => [occasion.slug, occasion]));

  const personRef = (slug: string): PersonRef => {
    const person = must(peopleBySlug.get(slug), `person ${slug}`);
    return {
      slug: person.slug,
      name: person.name,
      role: person.role,
      nationality: person.nationality,
      hue: person.hue,
    };
  };

  const sourceRef = (slug: string | null) => {
    if (!slug) return null;
    const source = must(sourcesBySlug.get(slug), `source ${slug}`);
    return { slug: source.slug, name: source.name, url: source.url };
  };

  const appearances: Appearance[] = raw.appearances.map((row) => {
    const item = must(itemsBySlug.get(row.itemSlug), `item ${row.itemSlug}`);
    const category = must(categoriesBySlug.get(item.categorySlug), `category ${item.categorySlug}`);
    const brand = item.brandSlug
      ? must(brandsBySlug.get(item.brandSlug), `brand ${item.brandSlug}`)
      : null;
    const occasion = must(occasions.get(row.occasion), `occasion ${row.occasion}`);
    return {
      slug: row.slug,
      occasion: row.occasion,
      occasionLabel: occasion.label,
      title: row.title,
      context: row.context,
      occurredOn: row.occurredOn,
      datePrecision: row.datePrecision,
      place: row.place,
      source: sourceRef(row.sourceSlug),
      sourceNote: row.sourceNote,
      verified: row.verified,
      person: personRef(row.personSlug),
      item: { slug: item.slug, name: item.name, hue: item.hue },
      brand: brand ? { slug: brand.slug, name: brand.name } : null,
      category: { slug: category.slug, name: category.name },
    };
  });

  const links: AffiliateLink[] = raw.links.map((link) => {
    const retailer = must(retailersBySlug.get(link.retailerSlug), `retailer ${link.retailerSlug}`);
    if (!link.itemSlug && !link.bookSlug) {
      throw new Error(`Affiliate link ${link.id} has no target`);
    }
    if (link.itemSlug) must(itemsBySlug.get(link.itemSlug), `item ${link.itemSlug}`);
    if (link.bookSlug) must(booksBySlug.get(link.bookSlug), `book ${link.bookSlug}`);
    return { ...link, retailerName: retailer.name };
  });

  const recommendations: BookRecommendation[] = raw.recommendations.map((row) => {
    const book = must(booksBySlug.get(row.bookSlug), `book ${row.bookSlug}`);
    return {
      context: row.context,
      quote: row.quote,
      recommendedOn: row.recommendedOn,
      datePrecision: row.datePrecision,
      source: sourceRef(row.sourceSlug),
      verified: row.verified,
      person: personRef(row.personSlug),
      book: { slug: book.slug, title: book.title, author: book.author, hue: book.hue },
    };
  });

  const appearancesForPerson = (slug: string) =>
    appearances.filter((appearance) => appearance.person.slug === slug);
  const appearancesForItem = (slug: string) =>
    appearances.filter((appearance) => appearance.item.slug === slug);

  const ambassadorships: Ambassadorship[] = raw.ambassadorships.map((row) => ({
    ...row,
    person: personRef(row.personSlug),
    brand: {
      slug: must(brandsBySlug.get(row.brandSlug), `brand ${row.brandSlug}`).slug,
      name: must(brandsBySlug.get(row.brandSlug), `brand ${row.brandSlug}`).name,
    },
    source: sourceRef(row.sourceSlug),
  }));

  const meals: Meal[] = raw.meals.map((row) => ({
    ...row,
    person: personRef(row.personSlug),
    source: sourceRef(row.sourceSlug),
  }));

  const journeys: Journey[] = raw.journeys.map((row) => ({
    ...row,
    person: personRef(row.personSlug),
    source: sourceRef(row.sourceSlug),
  }));

  const people: Person[] = raw.people
    .slice()
    .sort((a, b) => a.sortName.localeCompare(b.sortName, "en-GB"))
    .map((person) => ({
      ...person,
      appearances: appearancesForPerson(person.slug),
      recommendations: recommendations.filter((row) => row.person.slug === person.slug),
      ambassadorships: ambassadorships.filter((row) => row.person.slug === person.slug),
      meals: meals.filter((row) => row.person.slug === person.slug),
      journeys: journeys.filter((row) => row.person.slug === person.slug),
      related: raw.relations
        .filter((relation) => relation.a === person.slug || relation.b === person.slug)
        .map((relation) => ({
          person: personRef(relation.a === person.slug ? relation.b : relation.a),
          reason: relation.reason,
        })),
    }));

  const items: Item[] = raw.items.map((item) => {
    const itemAppearances = appearancesForItem(item.slug);
    const seen = new Set<string>();
    const wornBy: PersonRef[] = [];
    for (const appearance of itemAppearances) {
      if (seen.has(appearance.person.slug)) continue;
      seen.add(appearance.person.slug);
      wornBy.push(appearance.person);
    }
    return {
      ...item,
      brand: item.brandSlug ? must(brandsBySlug.get(item.brandSlug), item.brandSlug) : null,
      category: must(categoriesBySlug.get(item.categorySlug), item.categorySlug),
      appearances: itemAppearances,
      links: links.filter((link) => link.itemSlug === item.slug),
      people: wornBy,
    };
  });

  const books: Book[] = raw.books.map((book) => ({
    ...book,
    recommendations: recommendations.filter((row) => row.book.slug === book.slug),
    links: links.filter((link) => link.bookSlug === book.slug),
  }));

  return {
    people,
    items,
    books,
    brands: raw.brands,
    categories: raw.categories.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    retailers: raw.retailers,
    appearances,
    occasions: raw.occasions.slice().sort((a, b) => a.sortOrder - b.sortOrder),
    ambassadorships,
    meals,
    journeys,
  };
}
