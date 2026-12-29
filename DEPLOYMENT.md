# Deployment Guide (GitHub + Vercel + Supabase)

## 1. Deploy to Vercel (Free Tier)

1. Push this repository to GitHub.
2. Import the repository into Vercel (`New Project`).
3. Set environment variables in Vercel Project Settings:
   - `ADMIN_PASSWORD` — strong unique passphrase (required in production)
   - `ADMIN_SESSION_SECRET` — random 64-character hex string
   - `NEXT_PUBLIC_SITE_URL` — your Vercel URL (e.g. `https://prathameshsalunkhe.vercel.app`)
4. Deploy. Verify `/api/health` returns `{"status":"ok"}`.

## 2. Connect Supabase (Recommended for Persistent Cloud CMS)

> Note: On serverless platforms like Vercel, local filesystem writes (`data/cms-store.json`) are ephemeral. Connect Supabase before using `/admin` for permanent production edits.

1. Create a free Supabase project.
2. Run `supabase/migrations/0001_initial_schema.sql` in the SQL Editor.
3. Create your owner account in Supabase Auth and **enable MFA (TOTP)**.
4. Insert your Auth user UUID into `public.admin_users`.
5. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Vercel environment variables.
