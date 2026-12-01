import type { Catalog, RawCatalog } from "@/data/types";

/**
 * The only thing templates depend on. Seed files and Supabase both return a
 * RawCatalog; assembleCatalog turns it into the read model.
 */
export interface CatalogRepository {
  readonly source: "seed" | "supabase";
  loadRaw(): Promise<RawCatalog>;
}
export type { Catalog };
