export interface EnquiryEmailPayload {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.length > 0);
}

/**
 * Sends a contact enquiry notification email via Resend REST API.
 * Safe to call even when RESEND_API_KEY is unset (returns sent: false).
 */
export async function sendEnquiryAlert(
  enquiry: EnquiryEmailPayload
): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const toEmail =
    process.env.CONTACT_NOTIFY_EMAIL || "salunkheprathamesh.work@gmail.com";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Portfolio Alerts <onboarding@resend.dev>";

  const html = `
    <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;color:#111318;">
      <h2 style="margin:0 0 12px;">New Portfolio Enquiry</h2>
      <p style="margin:0 0 6px;"><strong>From:</strong> ${escapeHtml(enquiry.name)} (${escapeHtml(enquiry.email)})</p>
      ${enquiry.organization ? `<p style="margin:0 0 6px;"><strong>Organization:</strong> ${escapeHtml(enquiry.organization)}</p>` : ""}
      <p style="margin:0 0 12px;"><strong>Subject:</strong> ${escapeHtml(enquiry.subject)}</p>
      <div style="padding:14px 16px;background:#f4f5f7;border-radius:12px;white-space:pre-wrap;line-height:1.5;">${escapeHtml(enquiry.message)}</div>
    </div>
  `.trim();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: enquiry.email,
        subject: `[Portfolio] ${enquiry.subject}`,
        html,
        text: `From: ${enquiry.name} (${enquiry.email})\n${enquiry.organization ? `Organization: ${enquiry.organization}\n` : ""}Subject: ${enquiry.subject}\n\n${enquiry.message}`,
      }),
    });

    if (!res.ok) {
      return { sent: false, reason: `Resend HTTP ${res.status}` };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "Resend network error" };
  }
}
