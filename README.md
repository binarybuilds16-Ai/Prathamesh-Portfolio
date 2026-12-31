# Prathamesh Salunkhe — Digital Résumé & Portfolio

A fast, zero-backend digital résumé, interactive 7-variant CV builder, Binary Builds showcase, and research portfolio for **Prathamesh Dattatraya Salunkhe** (`Clinical Research – Trainee`, Bliss GVS Pharma Ltd.; `M.Pharm – Pharmaceutical Quality Assurance`).

Content is maintained directly in code (`src/lib/seed-data.ts`) via Git / coding agents—no admin panel, database, or environment secrets required.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 with dual light / dark / system color tokens (`color-scheme` + `light-dark()`)
- **Typography**: Self-hosted `@fontsource-variable` (Newsreader, Inter, JetBrains Mono)
- **3D & Motion**: Lazy-loaded Three.js WebGL2 centerpiece + compositor-only CSS scroll animations (`prefers-reduced-motion` aware)
- **Testing & CI**: Vitest, Playwright + `@axe-core/playwright`, GitHub Actions

## Local Development

```bash
pnpm install
pnpm dev
```

Visit `http://localhost:3000`.

## Scripts

- `pnpm typecheck` — TypeScript strict check
- `pnpm test` — Vitest content integrity & security unit tests
- `pnpm build` — Production Next.js build
- `pnpm test:e2e` — Playwright smoke & runway tests

## Content Integrity Rules

- **M.Pharm** is the highest qualification. Do not add MBA or D. Y. Patil Vidyapeeth.
- Keep **B.Pharm CGPA** unpublished until explicitly verified.
- Keep **unpublished research findings** private (`findingsPublished: false`) until approved.
- Keep **patent publications** clearly labeled as published (not claimed as granted).
- Only use **user-provided photographs** for personal identity.

See [DEPLOYMENT.md](./DEPLOYMENT.md) and [SECURITY.md](./SECURITY.md) for hosting and security headers.
