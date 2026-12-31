import { NextResponse } from "next/server";
import type { ZodTypeAny } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteCollectionItem,
  readStore,
  StorageUnavailableError,
  upsertCollectionItem,
  writeStore,
} from "@/lib/cms-store";
import { isSameOriginRequest } from "@/lib/security";
import {
  activitySchema,
  certificationSchema,
  educationSchema,
  experienceSchema,
  galleryItemSchema,
  journalPostSchema,
  orderedIdsSchema,
  publicationSchema,
  researchSchema,
  resumeVersionSchema,
  skillSchema,
  techProjectSchema,
} from "@/lib/validation";
import type { CmsCollectionKey } from "@/types/portfolio";

const COLLECTION_SCHEMAS: Record<CmsCollectionKey, ZodTypeAny> = {
  experiences: experienceSchema,
  education: educationSchema,
  researchProjects: researchSchema,
  publications: publicationSchema,
  certifications: certificationSchema,
  skills: skillSchema,
  techProjects: techProjectSchema,
  activities: activitySchema,
  galleryItems: galleryItemSchema,
  journalPosts: journalPostSchema,
  resumeVersions: resumeVersionSchema,
};

function asCollectionKey(value: string): CmsCollectionKey | null {
  return Object.prototype.hasOwnProperty.call(COLLECTION_SCHEMAS, value)
    ? (value as CmsCollectionKey)
    : null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  const key = asCollectionKey(collection);
  if (!key) {
    return NextResponse.json({ error: "Unknown collection." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    // Support bulk reorder when `orderedIds` is provided
    if ("orderedIds" in body) {
      const parsedOrder = orderedIdsSchema.safeParse(body);
      if (!parsedOrder.success) {
        return NextResponse.json(
          { error: parsedOrder.error.issues[0]?.message || "Invalid orderedIds." },
          { status: 400 }
        );
      }
      const store = await readStore();
      const ids = parsedOrder.data.orderedIds;
      const list = [...store[key]] as Array<{ id: string; sortOrder?: number }>;
      const reordered = list.map((item) => {
        const idx = ids.indexOf(item.id);
        return idx >= 0 ? { ...item, sortOrder: idx + 1 } : item;
      });
      const saved = await writeStore({ ...store, [key]: reordered });
      return NextResponse.json(saved);
    }

    const parsed = COLLECTION_SCHEMAS[key].safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid entry payload." },
        { status: 400 }
      );
    }

    const saved = await upsertCollectionItem(
      key,
      parsed.data as unknown as Parameters<typeof upsertCollectionItem>[1]
    );
    return NextResponse.json(saved);
  } catch (error) {
    if (error instanceof StorageUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { collection } = await context.params;
  const key = asCollectionKey(collection);
  if (!key) {
    return NextResponse.json({ error: "Unknown collection." }, { status: 400 });
  }

  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id param." }, { status: 400 });
  }

  try {
    const saved = await deleteCollectionItem(key, id);
    return NextResponse.json(saved);
  } catch (error) {
    if (error instanceof StorageUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
