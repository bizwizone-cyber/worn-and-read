import type { MetadataRoute } from "next";
import { getCatalog } from "@/data";
import { absolute } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  const paths = [
    "/",
    "/search",
    "/people",
    "/pieces",
    "/books",
    "/brands",
    "/ambassadorships",
    "/eats",
    "/goes",
    "/disclosure",
    ...catalog.people.map((person) => `/person/${person.slug}`),
    ...catalog.items.map((item) => `/item/${item.slug}`),
    ...catalog.books.map((book) => `/book/${book.slug}`),
    ...catalog.brands.map((brand) => `/brand/${brand.slug}`),
    ...catalog.categories.map((category) => `/category/${category.slug}`),
    ...catalog.appearances.map((appearance) => `/appearance/${appearance.slug}`),
  ];
  return paths.map((path) => ({
    url: absolute(path),
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
