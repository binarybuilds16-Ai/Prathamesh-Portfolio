# Deployment Guide (GitHub + Vercel)

## Zero-Config Production Deployment

1. Push updates to `main` on `https://github.com/binarybuilds16-Ai/Prathamesh-Portfolio`.
2. Vercel automatically builds and deploys the site from `main`.
3. Optional environment variable in Vercel Project Settings:
   - `NEXT_PUBLIC_SITE_URL` — canonical URL (e.g. `https://prathamesh-portfolio-psi-swart.vercel.app`)
4. No database, auth secrets, or admin configuration are required.
5. Verify `/api/health` returns `{"status":"ok","mode":"digital-resume"}`.
