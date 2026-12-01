import { rawCatalog } from "@/data/seed/catalog";
import type { CatalogRepository } from "@/data/repository";

export const seedRepository: CatalogRepository = {
  source: "seed",
  async loadRaw() {
    return rawCatalog;
  },
};
