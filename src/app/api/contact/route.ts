import { NextResponse } from "next/server";
import { addContactEnquiry, StorageUnavailableError } from "@/lib/cms-store";
import { sendEnquiryAlert } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { isSameOriginRequest } from "@/lib/security";
import { contactEnquirySchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Cross-origin request rejected." },
      { status: 403 }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rate = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many enquiries sent. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid form data." },
      { status: 400 }
    );
  }

  // Silently accept honeypot hits without storing or emailing spam
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const payload = {
    name: parsed.data.name,
    email: parsed.data.email,
    organization: parsed.data.organization || undefined,
    subject: parsed.data.subject,
    message: parsed.data.message,
  };

  let savedToDb = false;
  try {
    await addContactEnquiry(payload);
    savedToDb = true;
  } catch (error) {
    if (!(error instanceof StorageUnavailableError)) {
      throw error;
    }
  }

  const alert = await sendEnquiryAlert(payload);

  // Succeed if either Supabase/local storage OR Resend email alert succeeded
  if (!savedToDb && !alert.sent) {
    return NextResponse.json(
      {
        error:
          "Enquiry delivery is not yet connected on this deployment. Please email salunkheprathamesh.work@gmail.com directly.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { ok: true, saved: savedToDb, emailed: alert.sent },
    { status: 201 }
  );
}
