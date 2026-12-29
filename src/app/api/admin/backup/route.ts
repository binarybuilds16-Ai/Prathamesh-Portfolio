import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStore, writeStore } from "@/lib/cms-store";
import type { CmsStore } from "@/types/portfolio";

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
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Partial<CmsStore>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON backup file." }, { status: 400 });
  }

  if (!body.profile || !Array.isArray(body.experiences) || !Array.isArray(body.publications)) {
    return NextResponse.json(
      { error: "Backup JSON is missing required portfolio sections." },
      { status: 400 }
    );
  }

  const saved = await writeStore(body as CmsStore);
  return NextResponse.json(saved);
}
