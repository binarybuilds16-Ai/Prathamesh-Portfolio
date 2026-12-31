import fs from "fs/promises";
import path from "path";
import { INITIAL_SEED_DATA } from "@/lib/seed-data";
import type { CmsCollectionKey, CmsStore, ContactEnquiry } from "@/types/portfolio";

const STORE_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(STORE_DIR, "cms-store.json");

export class StorageUnavailableError extends Error {
  constructor(
    message = "Persistent storage is not configured on this serverless deployment. Connect Supabase PostgreSQL or email directly."
  ) {
    super(message);
    this.name = "StorageUnavailableError";
  }
}

export function getStorageMode(): "readonly-seed" | "local-json" {
  return process.env.VERCEL === "1" ? "readonly-seed" : "local-json";
}

function isReadOnlyFsError(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

async function ensureStoreFile(): Promise<void> {
  try {
    await fs.access(STORE_PATH);
  } catch {
    if (getStorageMode() === "readonly-seed") return;
    await fs.mkdir(STORE_DIR, { recursive: true });
    await fs.writeFile(STORE_PATH, JSON.stringify(INITIAL_SEED_DATA, null, 2), "utf-8");
  }
}

export async function readStore(): Promise<CmsStore> {
  try {
    await ensureStoreFile();
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<CmsStore>;
    return {
      ...INITIAL_SEED_DATA,
      ...parsed,
      profile: { ...INITIAL_SEED_DATA.profile, ...(parsed.profile ?? {}) },
      siteSettings: {
        ...INITIAL_SEED_DATA.siteSettings,
        ...(parsed.siteSettings ?? {}),
      },
      analytics: {
        ...INITIAL_SEED_DATA.analytics,
        ...(parsed.analytics ?? {}),
      },
    };
  } catch {
    return INITIAL_SEED_DATA;
  }
}

export async function writeStore(store: CmsStore): Promise<CmsStore> {
  if (getStorageMode() === "readonly-seed") {
    throw new StorageUnavailableError();
  }
  const next: CmsStore = {
    ...store,
    updatedAt: new Date().toISOString(),
  };
  try {
    await fs.mkdir(STORE_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(next, null, 2), "utf-8");
    await fs.rename(tmpPath, STORE_PATH);
    return next;
  } catch (error) {
    if (isReadOnlyFsError(error)) {
      throw new StorageUnavailableError();
    }
    throw error;
  }
}

export async function upsertCollectionItem<K extends CmsCollectionKey>(
  collection: K,
  item: CmsStore[K][number]
): Promise<CmsStore> {
  const store = await readStore();
  const list = [
    ...(store[collection] as unknown as Array<{ id: string } & Record<string, unknown>>),
  ];
  const incoming = item as unknown as { id: string } & Record<string, unknown>;
  const existingIdx = list.findIndex((entry) => entry.id === incoming.id);
  if (existingIdx >= 0) {
    list[existingIdx] = incoming;
  } else {
    list.push(incoming);
  }
  const updated = {
    ...store,
    [collection]: list,
  } as CmsStore;
  return writeStore(updated);
}

export async function deleteCollectionItem<K extends CmsCollectionKey>(
  collection: K,
  id: string
): Promise<CmsStore> {
  const store = await readStore();
  const list = (store[collection] as Array<{ id: string }>).filter(
    (entry) => entry.id !== id
  );
  const updated = {
    ...store,
    [collection]: list,
  } as CmsStore;
  return writeStore(updated);
}

export async function addContactEnquiry(
  input: Omit<ContactEnquiry, "id" | "status" | "createdAt">
): Promise<ContactEnquiry> {
  const store = await readStore();
  const enquiry: ContactEnquiry = {
    id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name,
    email: input.email,
    organization: input.organization,
    subject: input.subject,
    message: input.message,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  await writeStore({
    ...store,
    enquiries: [enquiry, ...store.enquiries].slice(0, 500),
  });
  return enquiry;
}

export async function recordPageView(rawPath: string): Promise<void> {
  if (getStorageMode() === "readonly-seed") return;
  const cleanPath = rawPath.split("?")[0].slice(0, 120) || "/";
  if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) return;
  try {
    const store = await readStore();
    const byPath = { ...store.analytics.byPath };
    byPath[cleanPath] = (byPath[cleanPath] ?? 0) + 1;
    const recentEvents = [
      { path: cleanPath, timestamp: new Date().toISOString() },
      ...store.analytics.recentEvents,
    ].slice(0, 40);
    await writeStore({
      ...store,
      analytics: {
        totalViews: store.analytics.totalViews + 1,
        byPath,
        recentEvents,
      },
    });
  } catch {
    // Non-fatal analytics failure
  }
}

export function sortPublished<T extends { published: boolean; sortOrder: number }>(
  items: T[]
): T[] {
  return [...items]
    .filter((item) => item.published)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
