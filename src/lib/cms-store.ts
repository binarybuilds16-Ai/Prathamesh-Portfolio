import { INITIAL_SEED_DATA } from "@/lib/seed-data";
import type { CmsStore } from "@/types/portfolio";

export async function readStore(): Promise<CmsStore> {
  return INITIAL_SEED_DATA;
}

export function sortPublished<T extends { published: boolean; sortOrder: number }>(
  items: T[]
): T[] {
  return [...items]
    .filter((item) => item.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
