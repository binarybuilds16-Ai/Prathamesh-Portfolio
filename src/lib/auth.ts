import crypto from "crypto";
import { cookies } from "next/headers";
import {
  createSupabaseServerAuthClient,
  isSupabasePublicConfigured,
} from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "ps_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getSessionSecret(): string | null {
  if (
    process.env.ADMIN_SESSION_SECRET &&
    process.env.ADMIN_SESSION_SECRET.length >= 16
  ) {
    return process.env.ADMIN_SESSION_SECRET;
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0) {
    return crypto
      .createHash("sha256")
      .update(process.env.ADMIN_PASSWORD)
      .digest("hex");
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return crypto
    .createHash("sha256")
    .update("dev-only-local-secret-change-in-prod")
    .digest("hex");
}

export function isAdminAuthConfigured(): boolean {
  if (isSupabasePublicConfigured()) return true;
  if (process.env.NODE_ENV === "production") {
    return Boolean(
      process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0
    );
  }
  return true;
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  const expected =
    configured && configured.length > 0
      ? configured
      : process.env.NODE_ENV === "production"
        ? ""
        : "admin-dev-2026";

  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("Admin session secret is not configured.");
  }
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({ sub: "owner", exp }),
    "utf-8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token?: string | null): boolean {
  if (!token) return false;
  const secret = getSessionSecret();
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as {
      sub?: string;
      exp?: number;
    };
    if (parsed.sub !== "owner" || !parsed.exp) return false;
    return parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  // Prefer Supabase Auth + owner allowlist (+ MFA when enrolled) when configured
  if (isSupabasePublicConfigured()) {
    try {
      const supabase = await createSupabaseServerAuthClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const { data: ownerRow } = await supabase
            .from("admin_users")
            .select("user_id")
            .eq("user_id", user.id)
            .maybeSingle();
          if (ownerRow) {
            const { data: aal } =
              await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
            if (!aal || aal.nextLevel !== "aal2" || aal.currentLevel === "aal2") {
              return true;
            }
          }
        }
      }
    } catch {
      // Fall through to signed cookie check
    }
  }

  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
