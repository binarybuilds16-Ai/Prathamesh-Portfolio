import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: "digital-resume",
    timestamp: new Date().toISOString(),
  });
}
