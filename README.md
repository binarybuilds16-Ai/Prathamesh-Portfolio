# Prathamesh Salunkhe — Personal Portfolio & Professional Platform

Production-ready portfolio, interactive résumé builder, Binary Builds showcase, and private CMS dashboard for **Prathamesh Dattatraya Salunkhe** (`Clinical Research – Trainee`, Bliss GVS Pharma Ltd.; `M.Pharm – Pharmaceutical Quality Assurance`).

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 with light, dark, and system themes. The palette uses midnight `#151629`, cobalt `#344BB8`, and warm paper `#F6F0E8`.
- **UI & Motion**: Lucide icons, native CSS scroll timelines, and on-demand Three.js. The homepage provides chapter controls, a static poster, and a reduced-motion step mode.
- **Validation**: Zod + React Hook Form
- **Data / CMS**: File-backed CMS at `data/cms-store.json`. The Supabase migration is available for a future database integration.
- **Testing & CI**: Vitest, Playwright with axe-core, GitHub Actions

## Local Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Visit `http://localhost:3000`.

### Admin Dashboard (`/admin`)

- In local development when `ADMIN_PASSWORD` is unset, the temporary passphrase is `admin-dev-2026`.
- In production, you **must** set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.

## Scripts

- `pnpm typecheck` — TypeScript strict check
- `pnpm test` — Vitest content integrity & security unit tests
- `pnpm build` — Production Next.js build
- `pnpm test:e2e` — Playwright smoke, interaction, and accessibility tests against the running app at port 3000 (override with `PLAYWRIGHT_BASE_URL`)

## Content Integrity Rules

- **M.Pharm** is the highest qualification. Do not add MBA or D. Y. Patil Vidyapeeth.
- Keep **B.Pharm CGPA** unpublished until explicitly verified.
- Keep **unpublished research findings** private (`findingsPublished: false`) until approved.
- Keep **patent publications** clearly labeled as published (not claimed as granted).
- Only use **user-provided photographs** for personal identity.

See [DEPLOYMENT.md](./DEPLOYMENT.md) and [SECURITY.md](./SECURITY.md) for hosting and hardening instructions.
