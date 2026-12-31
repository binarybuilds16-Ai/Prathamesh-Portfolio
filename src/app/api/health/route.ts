import { NextResponse } from "next/server";
import { getStorageMode } from "@/lib/cms-store";
import { isResendConfigured } from "@/lib/email";
import { isSupabasePublicConfigured } from "@/lib/supabase/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: getStorageMode(),
    supabaseAuth: isSupabasePublicConfigured(),
    emailAlerts: isResendConfigured(),
    timestamp: new Date().toISOString(),
  });
}
