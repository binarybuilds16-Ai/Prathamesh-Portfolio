import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore, StorageUnavailableError, writeStore } from "@/lib/cms-store";
import { isSameOriginRequest } from "@/lib/security";
import {
  enquiryPatchSchema,
  profileSchema,
  siteSettingsSchema,
} from "@/lib/validation";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await readStore();
  return NextResponse.json(store);
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { profile?: unknown; siteSettings?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const store = await readStore();
  let nextStore = { ...store };

  if (body.profile) {
    const parsed = profileSchema.safeParse(body.profile);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data." },
        { status: 400 }
      );
    }
    nextStore = { ...nextStore, profile: parsed.data };
  }

  if (body.siteSettings) {
    const parsedSettings = siteSettingsSchema.safeParse(body.siteSettings);
    if (!parsedSettings.success) {
      return NextResponse.json(
        { error: parsedSettings.error.issues[0]?.message || "Invalid site settings." },
        { status: 400 }
      );
    }
    nextStore = {
      ...nextStore,
      siteSettings: parsedSettings.data,
    };
  }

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

export async function PATCH(request: Request) {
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
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = enquiryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid patch request." }, { status: 400 });
  }

  const store = await readStore();
  const patch = parsed.data;
  const enquiries =
    "deleteEnquiryId" in patch
      ? store.enquiries.filter((e) => e.id !== patch.deleteEnquiryId)
      : store.enquiries.map((e) =>
          e.id === patch.enquiryId ? { ...e, status: patch.status } : e
        );

  try {
    const saved = await writeStore({ ...store, enquiries });
    return NextResponse.json(saved);
  } catch (error) {
    if (error instanceof StorageUnavailableError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    throw error;
  }
}
