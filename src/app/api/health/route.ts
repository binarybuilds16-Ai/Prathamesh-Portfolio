import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: "local-json",
    timestamp: new Date().toISOString(),
  });
}
