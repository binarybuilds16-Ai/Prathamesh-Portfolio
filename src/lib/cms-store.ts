import fs from "fs/promises";
import path from "path";
import { INITIAL_SEED_DATA } from "@/lib/seed-data";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import type {
  Activity,
  Certification,
  CmsCollectionKey,
  CmsStore,
  ContactEnquiry,
  Education,
  Experience,
  GalleryItem,
  JournalPost,
  Profile,
  Publication,
  ResearchProject,
  ResumeVersion,
  SiteSettings,
  Skill,
  TechProject,
} from "@/types/portfolio";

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

export function getStorageMode(): "supabase" | "readonly-seed" | "local-json" {
  if (isSupabaseConfigured()) return "supabase";
  return process.env.VERCEL === "1" ? "readonly-seed" : "local-json";
}

function isReadOnlyFsError(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return code === "EROFS" || code === "EACCES" || code === "EPERM";
}

const TABLE_MAP: Record<CmsCollectionKey, string> = {
  experiences: "experiences",
  education: "education",
  researchProjects: "research_projects",
  publications: "publications",
  certifications: "certifications",
  skills: "skills",
  techProjects: "tech_projects",
  activities: "activities",
  galleryItems: "gallery_items",
  journalPosts: "journal_posts",
  resumeVersions: "resume_versions",
};

function snakeToCamel(key: string): string {
  return key.replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase());
}

function camelToSnake(key: string): string {
  return key.replace(/[A-Z]/g, (ch) => `_${ch.toLowerCase()}`);
}

function mapRowFromDb<T>(row: Record<string, unknown>): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === "created_at") continue;
    if (k === "updated_at") {
      out.updatedAt = v;
      continue;
    }
    out[snakeToCamel(k)] = v;
  }
  return out as T;
}

function mapItemToDb(item: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(item)) {
    if (v === undefined) continue;
    if (k === "updatedAt" || k === "createdAt") continue;
    out[camelToSnake(k)] = v;
  }
  return out;
}

async function readSupabaseStore(): Promise<CmsStore | null> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) return null;

  try {
    const [
      profileRes,
      settingsRes,
      expRes,
      eduRes,
      resRes,
      pubRes,
      certRes,
      skillRes,
      projRes,
      actRes,
      galRes,
      postRes,
      cvRes,
      enqRes,
      analyticsRes,
    ] = await Promise.all([
      supabase.from("profile").select("*").eq("id", "primary").maybeSingle(),
      supabase.from("site_settings").select("*").eq("id", "primary").maybeSingle(),
      supabase.from("experiences").select("*").order("sort_order"),
      supabase.from("education").select("*").order("sort_order"),
      supabase.from("research_projects").select("*").order("sort_order"),
      supabase.from("publications").select("*").order("sort_order"),
      supabase.from("certifications").select("*").order("sort_order"),
      supabase.from("skills").select("*").order("sort_order"),
      supabase.from("tech_projects").select("*").order("sort_order"),
      supabase.from("activities").select("*").order("sort_order"),
      supabase.from("gallery_items").select("*").order("sort_order"),
      supabase.from("journal_posts").select("*").order("sort_order"),
      supabase.from("resume_versions").select("*"),
      supabase
        .from("contact_enquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase
        .from("analytics_events")
        .select("path,created_at")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

    const profileRow = profileRes.data
      ? mapRowFromDb<Partial<Profile> & { id?: string }>(
          profileRes.data as Record<string, unknown>
        )
      : undefined;
    if (profileRow) delete profileRow.id;

    const settingsRow = settingsRes.data
      ? mapRowFromDb<Partial<SiteSettings> & { id?: string }>(
          settingsRes.data as Record<string, unknown>
        )
      : undefined;
    if (settingsRow) delete settingsRow.id;

    const analyticsRows = (analyticsRes.data ?? []) as Array<{
      path: string;
      created_at: string;
    }>;
    const byPath: Record<string, number> = {};
    for (const row of analyticsRows) {
      byPath[row.path] = (byPath[row.path] ?? 0) + 1;
    }

    return {
      version: INITIAL_SEED_DATA.version,
      updatedAt: new Date().toISOString(),
      profile: { ...INITIAL_SEED_DATA.profile, ...(profileRow ?? {}) },
      siteSettings: {
        ...INITIAL_SEED_DATA.siteSettings,
        ...(settingsRow ?? {}),
      },
      experiences:
        expRes.data && expRes.data.length > 0
          ? expRes.data.map((r) => mapRowFromDb<Experience>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.experiences,
      education:
        eduRes.data && eduRes.data.length > 0
          ? eduRes.data.map((r) => mapRowFromDb<Education>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.education,
      researchProjects:
        resRes.data && resRes.data.length > 0
          ? resRes.data.map((r) =>
              mapRowFromDb<ResearchProject>(r as Record<string, unknown>)
            )
          : INITIAL_SEED_DATA.researchProjects,
      publications:
        pubRes.data && pubRes.data.length > 0
          ? pubRes.data.map((r) => mapRowFromDb<Publication>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.publications,
      certifications:
        certRes.data && certRes.data.length > 0
          ? certRes.data.map((r) =>
              mapRowFromDb<Certification>(r as Record<string, unknown>)
            )
          : INITIAL_SEED_DATA.certifications,
      skills:
        skillRes.data && skillRes.data.length > 0
          ? skillRes.data.map((r) => mapRowFromDb<Skill>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.skills,
      techProjects:
        projRes.data && projRes.data.length > 0
          ? projRes.data.map((r) => mapRowFromDb<TechProject>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.techProjects,
      activities:
        actRes.data && actRes.data.length > 0
          ? actRes.data.map((r) => mapRowFromDb<Activity>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.activities,
      galleryItems:
        galRes.data && galRes.data.length > 0
          ? galRes.data.map((r) => mapRowFromDb<GalleryItem>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.galleryItems,
      journalPosts:
        postRes.data && postRes.data.length > 0
          ? postRes.data.map((r) => mapRowFromDb<JournalPost>(r as Record<string, unknown>))
          : INITIAL_SEED_DATA.journalPosts,
      resumeVersions:
        cvRes.data && cvRes.data.length > 0
          ? cvRes.data.map((r) =>
              mapRowFromDb<ResumeVersion>(r as Record<string, unknown>)
            )
          : INITIAL_SEED_DATA.resumeVersions,
      enquiries: (enqRes.data ?? []).map((r) => ({
        ...mapRowFromDb<ContactEnquiry>(r as Record<string, unknown>),
        createdAt: String((r as Record<string, unknown>).created_at ?? ""),
      })),
      analytics: {
        totalViews: analyticsRows.length,
        byPath,
        recentEvents: analyticsRows.slice(0, 40).map((r) => ({
          path: r.path,
          timestamp: r.created_at,
        })),
      },
    };
  } catch {
    return null;
  }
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
  if (isSupabaseConfigured()) {
    const dbStore = await readSupabaseStore();
    if (dbStore) return dbStore;
  }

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

async function writeSupabaseStore(store: CmsStore): Promise<CmsStore> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) throw new StorageUnavailableError();

  const { error: profileError } = await supabase
    .from("profile")
    .upsert({ id: "primary", ...mapItemToDb(store.profile as unknown as Record<string, unknown>) });
  if (profileError) throw new Error(profileError.message);

  const { error: settingsError } = await supabase
    .from("site_settings")
    .upsert({
      id: "primary",
      ...mapItemToDb(store.siteSettings as unknown as Record<string, unknown>),
    });
  if (settingsError) throw new Error(settingsError.message);

  for (const [key, table] of Object.entries(TABLE_MAP) as Array<
    [CmsCollectionKey, string]
  >) {
    const items = store[key] as unknown as Array<Record<string, unknown>>;
    if (items.length > 0) {
      const { error } = await supabase
        .from(table)
        .upsert(items.map((item) => mapItemToDb(item)));
      if (error) throw new Error(`Failed syncing ${table}: ${error.message}`);
    }
  }

  return (await readSupabaseStore()) ?? store;
}

export async function writeStore(store: CmsStore): Promise<CmsStore> {
  if (isSupabaseConfigured()) {
    return writeSupabaseStore(store);
  }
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
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (!supabase) throw new StorageUnavailableError();
    const { error } = await supabase
      .from(TABLE_MAP[collection])
      .upsert(mapItemToDb(item as unknown as Record<string, unknown>));
    if (error) throw new Error(error.message);
    return (await readSupabaseStore()) ?? INITIAL_SEED_DATA;
  }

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
  return writeStore({
    ...store,
    [collection]: list,
  } as CmsStore);
}

export async function deleteCollectionItem<K extends CmsCollectionKey>(
  collection: K,
  id: string
): Promise<CmsStore> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (!supabase) throw new StorageUnavailableError();
    const { error } = await supabase
      .from(TABLE_MAP[collection])
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return (await readSupabaseStore()) ?? INITIAL_SEED_DATA;
  }

  const store = await readStore();
  const list = (store[collection] as Array<{ id: string }>).filter(
    (entry) => entry.id !== id
  );
  return writeStore({
    ...store,
    [collection]: list,
  } as CmsStore);
}

export async function addContactEnquiry(
  input: Omit<ContactEnquiry, "id" | "status" | "createdAt">
): Promise<ContactEnquiry> {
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

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (!supabase) throw new StorageUnavailableError();
    const { error } = await supabase.from("contact_enquiries").insert({
      id: enquiry.id,
      name: enquiry.name,
      email: enquiry.email,
      organization: enquiry.organization ?? null,
      subject: enquiry.subject,
      message: enquiry.message,
      status: enquiry.status,
    });
    if (error) throw new Error(error.message);
    return enquiry;
  }

  const store = await readStore();
  await writeStore({
    ...store,
    enquiries: [enquiry, ...store.enquiries].slice(0, 500),
  });
  return enquiry;
}

export async function recordPageView(rawPath: string): Promise<void> {
  const cleanPath = rawPath.split("?")[0].slice(0, 120) || "/";
  if (cleanPath.startsWith("/admin") || cleanPath.startsWith("/api")) return;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdminClient();
    if (!supabase) return;
    await supabase.from("analytics_events").insert({ path: cleanPath });
    return;
  }

  if (getStorageMode() === "readonly-seed") return;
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
