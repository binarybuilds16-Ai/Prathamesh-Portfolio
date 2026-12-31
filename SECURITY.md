# Security & Privacy Posture

- **Zero Backend Attack Surface**: No admin panel, no login sessions, no database, no file writes, and no client-side analytics trackers. All content lives in version-controlled code (`src/lib/seed-data.ts`).
- **HTTP Security Headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`, and strict `Content-Security-Policy` (`connect-src 'self'`, `'unsafe-eval'` removed in production) configured in `next.config.ts` and `vercel.json`.
- **Safe Rendering**: All external links are sanitized via `sanitizeHref()`, JSON-LD is escaped via `safeJsonLd()`, and Markdown renders into React elements without `dangerouslySetInnerHTML`.
- **Privacy Defaults**: No residential address, private phone number, confidential clinical trial data, participant data, or unverified CGPA values are published.
- **Contact Privacy**: `/contact` composes an email draft directly in the visitor's email client—no third-party form collection.
