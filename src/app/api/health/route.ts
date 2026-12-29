import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/cms-store";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: isSupabaseConfigured() ? "supabase" : "local-json",
    timestamp: new Date().toISOString(),
  });
}
