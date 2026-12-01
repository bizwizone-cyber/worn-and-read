import { assembleCatalog } from "@/data/assemble";
import type { CatalogRepository } from "@/data/repository";
import { seedRepository } from "@/data/seed-repository";
import type { Book, Catalog, Item, Person } from "@/data/types";

export async function getRepository(): Promise<CatalogRepository> {
  const source = process.env.DATA_SOURCE?.trim() || "seed";
  if (source === "supabase") {
    const { supabaseRepository } = await import("@/data/supabase-repository");
    return supabaseRepository;
  }
  if (source !== "seed") {
    throw new Error(`Unknown DATA_SOURCE "${source}". Use "seed" or "supabase".`);
  }
  return seedRepository;
}

let pending: Promise<Catalog> | null = null;

export function getCatalog(): Promise<Catalog> {
  if (!pending) {
    pending = getRepository().then(async (repository) => assembleCatalog(await repository.loadRaw()));
  }
  return pending;
}

export async function getPerson(slug: string): Promise<Person | null> {
  const catalog = await getCatalog();
  return catalog.people.find((person) => person.slug === slug) ?? null;
}

export async function getItem(slug: string): Promise<Item | null> {
  const catalog = await getCatalog();
  return catalog.items.find((item) => item.slug === slug) ?? null;
}

export async function getBook(slug: string): Promise<Book | null> {
  const catalog = await getCatalog();
  return catalog.books.find((book) => book.slug === slug) ?? null;
}

export async function getBrand(slug: string) {
  const catalog = await getCatalog();
  const brand = catalog.brands.find((entry) => entry.slug === slug);
  if (!brand) return null;
  const items = catalog.items.filter((item) => item.brand?.slug === slug);
  const people = new Map<string, Person>();
  for (const item of items) {
    for (const wearer of item.people) {
      const person = catalog.people.find((entry) => entry.slug === wearer.slug);
      if (person) people.set(person.slug, person);
    }
  }
  return { brand, items, people: [...people.values()] };
}

export async function getCategory(slug: string) {
  const catalog = await getCatalog();
  const category = catalog.categories.find((entry) => entry.slug === slug);
  if (!category) return null;
  return {
    category,
    items: catalog.items.filter((item) => item.category.slug === slug),
  };
}

export async function getAppearance(slug: string) {
  const catalog = await getCatalog();
  const appearance = catalog.appearances.find((entry) => entry.slug === slug);
  if (!appearance) return null;
  const item = catalog.items.find((entry) => entry.slug === appearance.item.slug) ?? null;
  const person = catalog.people.find((entry) => entry.slug === appearance.person.slug) ?? null;
  const related = catalog.appearances
    .filter((entry) => entry.slug !== slug && entry.occasion === appearance.occasion)
    .slice(0, 4);
  return { appearance, item, person, related };
}
