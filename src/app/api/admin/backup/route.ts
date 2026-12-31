import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore, StorageUnavailableError, writeStore } from "@/lib/cms-store";
import { isSameOriginRequest } from "@/lib/security";
import {
  activitySchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  galleryItemSchema,
  journalPostSchema,
  profileSchema,
  publicationSchema,
  researchSchema,
  resumeVersionSchema,
  siteSettingsSchema,
  skillSchema,
  techProjectSchema,
} from "@/lib/validation";
import type { CmsStore } from "@/types/portfolio";

const backupSchema = z.object({
  version: z.number().int().min(1).optional(),
  updatedAt: z.string().optional(),
  profile: profileSchema,
  experiences: z.array(experienceSchema),
  education: z.array(educationSchema),
  researchProjects: z.array(researchSchema),
  publications: z.array(publicationSchema),
  certifications: z.array(certificationSchema),
  skills: z.array(skillSchema),
  techProjects: z.array(techProjectSchema),
  activities: z.array(activitySchema),
  galleryItems: z.array(galleryItemSchema),
  journalPosts: z.array(journalPostSchema),
  resumeVersions: z.array(resumeVersionSchema),
  siteSettings: siteSettingsSchema,
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await readStore();
  return new NextResponse(JSON.stringify(store, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="prathamesh-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON backup file." }, { status: 400 });
  }

  const parsed = backupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Backup JSON failed schema validation." },
      { status: 400 }
    );
  }

  const existing = await readStore();
  const nextStore: CmsStore = {
    ...existing,
    ...parsed.data,
    version: parsed.data.version ?? existing.version,
    updatedAt: new Date().toISOString(),
  };

  try {
    const saved = await writeStore(nextStore);
    return NextResponse.json(saved);
  } catch (error) {
    if (error instanceof StorageUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
