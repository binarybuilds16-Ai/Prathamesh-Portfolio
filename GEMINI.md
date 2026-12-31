# GEMINI.md — Context for Gemini Coding Agents

Follow all rules in [AGENTS.md](./AGENTS.md).

## Architecture Overview
- Next.js App Router (`src/app/**`) statically built as a fast, zero-backend digital résumé and portfolio.
- Single source of truth for all content: `src/lib/seed-data.ts` (read via `src/lib/cms-store.ts`).
- Interactive résumé builder: `src/components/ResumeBuilder.tsx` supporting 7 tailored CV views and ATS-friendly print/PDF export.
- Theme tokens: CSS `color-scheme: light dark` and `light-dark()` custom properties in `src/app/globals.css`.
- Contact form: direct `mailto:` draft composer with one-click copy email (`src/components/ContactForm.tsx`)—no server-side storage or database.
