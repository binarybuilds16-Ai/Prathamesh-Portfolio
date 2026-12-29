# Deployment Guide (GitHub + Vercel)

## 1. Deploy to Vercel (Free Tier)

1. Push this repository to GitHub.
2. Import the repository into Vercel (`New Project`).
3. Set environment variables in Vercel Project Settings:
   - `ADMIN_PASSWORD` — strong unique passphrase (required in production)
   - `ADMIN_SESSION_SECRET` — random 64-character hex string
   - `NEXT_PUBLIC_SITE_URL` — your Vercel URL (e.g. `https://prathameshsalunkhe.vercel.app`)
4. Deploy. Verify `/api/health` returns `{"status":"ok"}`.

## 2. CMS persistence

The app uses a local JSON store. To retain CMS edits and contact submissions, run the app with a writable persistent volume for `data/`. Vercel's serverless filesystem cannot provide this persistence. The included Supabase migration is a starting point for a future runtime integration.
