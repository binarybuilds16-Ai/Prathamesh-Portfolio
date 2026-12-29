import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteCollectionItem,
  readStore,
  upsertCollectionItem,
  writeStore,
} from "@/lib/cms-store";
import type { CmsCollectionKey } from "@/types/portfolio";

const ALLOWED_COLLECTIONS = new Set<CmsCollectionKey>([
  "experiences",
  "education",
  "researchProjects",
  "publications",
  "certifications",
  "skills",
  "techProjects",
  "activities",
  "galleryItems",
  "journalPosts",
  "resumeVersions",
]);

function asCollectionKey(value: string): CmsCollectionKey | null {
  return ALLOWED_COLLECTIONS.has(value as CmsCollectionKey)
    ? (value as CmsCollectionKey)
    : null;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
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

  // Support bulk reorder when `orderedIds` is provided
  if (Array.isArray(body.orderedIds)) {
    const store = await readStore();
    const ids = body.orderedIds as string[];
    const list = [...store[key]] as Array<{ id: string; sortOrder?: number }>;
    const reordered = list.map((item) => {
      const idx = ids.indexOf(item.id);
      return idx >= 0 ? { ...item, sortOrder: idx + 1 } : item;
    });
    const saved = await writeStore({ ...store, [key]: reordered });
    return NextResponse.json(saved);
  }

  if (!body.id || typeof body.id !== "string") {
    return NextResponse.json(
      { error: "Item id is required." },
      { status: 400 }
    );
  }

  const saved = await upsertCollectionItem(
    key,
    body as unknown as Parameters<typeof upsertCollectionItem>[1]
  );
  return NextResponse.json(saved);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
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

  const saved = await deleteCollectionItem(key, id);
  return NextResponse.json(saved);
}
