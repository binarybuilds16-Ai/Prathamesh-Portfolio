# GEMINI.md — Context for Gemini Coding Agents

Follow all rules in [AGENTS.md](./AGENTS.md).

## Architecture Overview
- Next.js App Router (`src/app/**`) with dynamic server rendering (`force-dynamic` on root layout) so CMS updates reflect immediately.
- Dual-mode CMS repository: `src/lib/cms-store.ts` (uses `data/cms-store.json` locally; Supabase schema & RLS in `supabase/migrations/0001_initial_schema.sql`).
- Interactive résumé builder: `src/components/ResumeBuilder.tsx` powered by a single verified profile source of truth.
- Theme tokens: CSS `color-scheme: light dark` and `light-dark()` custom properties in `src/app/globals.css`.
