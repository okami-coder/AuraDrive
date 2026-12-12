# Vercel Deploy (Full-Stack: Static Frontend + Serverless API)

This project is configured for **full-stack Vercel deployment**:
- Static frontend served from `public/` (`outputDirectory: "public"` in `vercel.json`)
- Express backend routes (`/api/*`) served via Vercel Serverless Function (`api/index.js` -> `server/index.js`)

## Deploy
1. Push this repository to GitHub.
2. In Vercel: **Add New Project** -> import the `AuraDrive` repo.
3. Framework preset: **Other** (auto-detected from `vercel.json`).
4. Optional Environment Variables (for persistent Supabase storage):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Deploy.

## Notes
- Without Supabase environment variables, the API uses the built-in in-memory demo store (seeded vehicles and demo admin `admin@auradrive.ma` / `admin123`), which resets between serverless cold starts.
- Configure Supabase environment variables in Vercel Project Settings for persistent bookings, users, and fleet changes.
