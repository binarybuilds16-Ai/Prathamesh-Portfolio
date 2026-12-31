import { NextResponse } from "next/server";
import { getStorageMode } from "@/lib/cms-store";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: getStorageMode(),
    timestamp: new Date().toISOString(),
  });
}
