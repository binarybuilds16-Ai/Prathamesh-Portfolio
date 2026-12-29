import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/cms-store";
import { profileSchema } from "@/lib/validation";
import type { ContactEnquiry, SiteSettings } from "@/types/portfolio";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const store = await readStore();
  return NextResponse.json(store);
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { profile?: unknown; siteSettings?: Partial<SiteSettings> };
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
    nextStore = {
      ...nextStore,
      siteSettings: {
        ...nextStore.siteSettings,
        ...body.siteSettings,
      },
    };
  }

  const saved = await writeStore(nextStore);
  return NextResponse.json(saved);
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    enquiryId?: string;
    status?: ContactEnquiry["status"];
    deleteEnquiryId?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const store = await readStore();
  let enquiries = [...store.enquiries];

  if (body.deleteEnquiryId) {
    enquiries = enquiries.filter((e) => e.id !== body.deleteEnquiryId);
  } else if (body.enquiryId && body.status) {
    enquiries = enquiries.map((e) =>
      e.id === body.enquiryId ? { ...e, status: body.status! } : e
    );
  } else {
    return NextResponse.json({ error: "Invalid patch request." }, { status: 400 });
  }

  const saved = await writeStore({ ...store, enquiries });
  return NextResponse.json(saved);
}
