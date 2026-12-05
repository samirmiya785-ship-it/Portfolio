# Sameer Miya — Portfolio (React + Express)

```
frontend/  Vite + React (loader 00→100, circle cursor, dark theme)
backend/   Express API: POST /api/contact (MongoDB + email), GET /api/health
```

## Run locally
```bash
cd backend  && cp .env.example .env && npm install && npm run dev   # :5000
cd frontend && npm install && npm run dev                           # :5173 (proxies /api)
```
The contact form works with no keys (it logs the message). Add MONGODB_URI and/or SMTP_* in `.env` to store and email messages.

## Deploy
**Backend → Render** (New Web Service, root `backend`, build `npm install`, start `npm start`). Set environment variables in Render rather than committing secrets. Set `CLIENT_ORIGIN` to the exact frontend origin. `TRUST_PROXY_HOPS` defaults to `0`; set it to `1` only when the service is reachable exclusively through exactly one trusted proxy.
**Frontend → Vercel** (root `frontend`, framework Next.js). The production build reads `VITE_API_URL` from `frontend/.env.production`; update it to the deployed backend origin (no trailing slash). The backend must expose `/api/health` and `/api/contact`.

## Edit content
All text, projects and tags live in `frontend/src/data.js`. Drop real screenshots in `frontend/public/img/`.
