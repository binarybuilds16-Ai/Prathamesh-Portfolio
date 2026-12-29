# Security & Privacy Posture

- **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, and a strict `Content-Security-Policy` configured in `next.config.ts`.
- **Owner-Only Admin**: `/admin` and `/api/admin/**` enforce HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax`, `Secure` (prod) cookies with `crypto.timingSafeEqual` passphrase comparison and rate limiting.
- **Supabase migration**: For a future database integration, `supabase/migrations/0001_initial_schema.sql` enables Row Level Security (RLS) on every table — public reads are restricted to `published = true` rows; writes require membership in `public.admin_users`.
- **Input Safety**: All contact enquiries, profile edits, and URLs are validated with Zod (`src/lib/validation.ts`). Markdown renders into React nodes with no `dangerouslySetInnerHTML`.
- **Abuse Protection**: Contact form includes a hidden honeypot field and per-IP rate limiting.
- **Privacy Defaults**: No residential address, private phone number, confidential clinical trial data, participant data, or unverified CGPA values are published.
- **Backups**: Export full JSON backups from `/admin` → Backup tab before major edits.
