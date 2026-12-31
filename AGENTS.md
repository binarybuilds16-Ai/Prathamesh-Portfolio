# AGENTS.md — Repository Guardrails

## Identity & Content Rules (STRICT)
- Full name: **Prathamesh Dattatraya Salunkhe** (`Prathamesh Salunkhe`)
- Highest qualification: **M.Pharm – Pharmaceutical Quality Assurance** (Bharati Vidyapeeth College of Pharmacy, Kolhapur).
- **Never** add MBA or D. Y. Patil Vidyapeeth anywhere in code, seed data, metadata, or copy.
- **Never** invent credentials, dates, CGPA values, patent grant status, journal indexing, or author roles.
- Keep `researchProjects[].findingsPublished` set to `false` by default until explicitly approved by the owner.
- Never generate or substitute a fictional portrait photograph.
- Never expose confidential clinical trial data, participant details, residential address, private phone number, or API keys.

## Architecture Decisions
- This site is intentionally a **static/zero-backend digital résumé & portfolio** with **no admin panel, auth system, or database**.
- All content updates are made directly in `src/lib/seed-data.ts` (and assets in `public/assets/`) through Git and coding agents.

## Technical Conventions
- Run `pnpm typecheck`, `pnpm test`, and `pnpm build` before finalizing changes.
- Keep all external links sanitized through `sanitizeHref()` in `src/lib/validation.ts`.
- Never use `dangerouslySetInnerHTML` for user-authored content (use `MarkdownContent` and `safeJsonLd` for JSON-LD).

## Repository & Git Workflow
- Remote repository: `https://github.com/binarybuilds16-Ai/Prathamesh-Portfolio`
- Push every completed, verified update to `origin/main` after `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.
