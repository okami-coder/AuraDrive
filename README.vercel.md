# Vercel deploy (static, no backend)

This project is configured for a **static/frontend-only** Vercel deployment.

## Deploy
1. Push this folder to GitHub (or use Vercel CLI).
2. In Vercel: **Add New Project** → import the repo.
3. Framework preset: **Other**.
4. Build command: *(none)*
5. Output directory: `public` (also set in `vercel.json`)
6. Deploy.

## Notes
- This deploys the static site only (no API/backend).
- Pages that depend on `/api/*` (fleet data loading, booking submission, contact/newsletter forms, login/register, dashboards/admin actions) will not work without a backend.
- The `server/` folder is leftover local backend code and is not used by the Vercel static deploy.
