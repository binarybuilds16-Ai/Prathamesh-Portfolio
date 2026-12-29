# Prathamesh Salunkhe — Personal Portfolio & Professional Platform

Production-ready portfolio, interactive résumé builder, Binary Builds showcase, and private CMS dashboard for **Prathamesh Dattatraya Salunkhe** (`Clinical Research – Trainee`, Bliss GVS Pharma Ltd.; `M.Pharm – Pharmaceutical Quality Assurance`).

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 with Apple-inspired light / dark / system color tokens (`color-scheme` + `light-dark()`)
- **UI & Motion**: Lucide icons, Motion (`prefers-reduced-motion` aware)
- **Validation**: Zod + React Hook Form
- **Data / CMS**: Dual-mode store — ready for **Supabase PostgreSQL, Auth & Storage** (`supabase/migrations/0001_initial_schema.sql`), with a zero-config local JSON fallback (`data/cms-store.json`) for instant local operation
- **Testing & CI**: Vitest, Playwright, GitHub Actions

## Local Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Visit `http://localhost:3000`.

### Admin Dashboard (`/admin`)

- In local development when `ADMIN_PASSWORD` is unset, the temporary passphrase is `admin-dev-2026`.
- In production, you **must** set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` (or connect Supabase Auth with owner allowlist + MFA).

## Scripts

- `pnpm typecheck` — TypeScript strict check
- `pnpm test` — Vitest content integrity & security unit tests
- `pnpm build` — Production Next.js build
- `pnpm test:e2e` — Playwright smoke tests

## Content Integrity Rules

- **M.Pharm** is the highest qualification. Do not add MBA or D. Y. Patil Vidyapeeth.
- Keep **B.Pharm CGPA** unpublished until explicitly verified.
- Keep **unpublished research findings** private (`findingsPublished: false`) until approved.
- Keep **patent publications** clearly labeled as published (not claimed as granted).
- Only use **user-provided photographs** for personal identity.

See [DEPLOYMENT.md](./DEPLOYMENT.md) and [SECURITY.md](./SECURITY.md) for hosting and hardening instructions.
