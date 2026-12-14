# Deployment Guide (Render + Vercel)

This repository is configured for a split deployment: FastAPI on Render and the Vite frontend on Vercel.

## 1. Deploy the API on Render

1. Create a new **Web Service** from this GitHub repository and select the `audit/production-readiness` branch (or merge the pull request first).
2. Use the repository's `render.yaml` Blueprint settings, or configure manually:
   - Root directory: `backend`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Health check path: `/api/health`
3. Create a managed PostgreSQL database. Use its **internal connection string** for `DATABASE_URL` when the API and database are in the same Render region. Do not use SQLite for production because the local filesystem on a free web service is ephemeral.
4. Set `SECRET_KEY` to a newly generated, high-entropy secret. Never reuse the value from the old tracked `.env` file.
5. Set `CORS_ORIGINS` to the exact Vercel origin, for example `https://your-project.vercel.app` (no trailing slash). Add a custom domain origin if you use one.
6. Deploy and verify `https://YOUR-RENDER-SERVICE.onrender.com/api/health` returns a healthy response.

## 2. Deploy the frontend on Vercel

1. Import the same GitHub repository into Vercel and select the intended branch.
2. Set the Root Directory to `frontend`.
3. Vercel should detect Vite. Build command: `npm run build`; output directory: `dist`.
4. Add the environment variable:
   - `VITE_API_BASE_URL=https://YOUR-RENDER-SERVICE.onrender.com/api`
5. Deploy. The frontend build embeds this public API URL; redeploy after changing it.

## 3. Verify the live application

- Open the Vercel URL and register a fresh test account.
- Confirm login, dashboard loading, transaction CRUD, budgets, reports, and AI endpoints.
- Use synthetic test data only. Do not upload real bank statements until security, privacy, backups, and access controls have been reviewed.
- Check browser DevTools Network/Console for CORS, 401, and 5xx errors.

## Security and persistence checklist

- Rotate the old JWT signing key immediately. Deleting `backend/.env` in a new commit does not erase the value from Git history; review and clean history before making the repository public.
- The repository currently contains a tracked SQLite database file. Review it for personal/financial records, back it up if needed, then remove it from Git in a separate reviewed change. The updated `.gitignore` does not untrack files already committed.
- Use managed PostgreSQL with automated backups for persistent production data.
- Keep provider credentials in Render/Vercel environment settings, never in source code.
- Render free web services may sleep when idle; the first request after inactivity can be slow. Confirm current provider pricing and limits before selecting paid resources.

## Important note

The deployment providers do not become connected to this ChatGPT session automatically. You must authorize the GitHub import and create the Render/Vercel projects in their dashboards. Never paste passwords, API keys, or database URLs into chat.
