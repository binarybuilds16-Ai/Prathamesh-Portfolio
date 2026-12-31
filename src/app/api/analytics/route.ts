import { NextResponse } from "next/server";
import { z } from "zod";
import { recordPageView } from "@/lib/cms-store";

const payloadSchema = z.object({
  path: z.string().trim().min(1).max(160),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = payloadSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await recordPageView(parsed.data.path);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
