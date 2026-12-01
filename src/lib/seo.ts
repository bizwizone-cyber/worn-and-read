import { site } from "@/config/site";

/** img src for a hosted file or an absolute affiliate-feed URL. */
export function publicSrc(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  const path = src.startsWith("/") ? src : `/${src}`;
  return `${site.basePath}${path}`;
}

/** Absolute URL for JSON-LD and other metadata. */
export function assetUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  const path = src.startsWith("/") ? src : `/${src}`;
  return `${site.url}${path}`;
}

export function absolute(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const isFile = /\.[a-z0-9]+$/i.test(normalized);
  const withSlash = isFile || normalized.endsWith("/") ? normalized : `${normalized}/`;
  return `${site.url}${withSlash}`;
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  };
}
