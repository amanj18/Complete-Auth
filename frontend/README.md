# Frontend

The frontend is a React/Vite application.

## Local development

Install dependencies, copy `.env.example` to `.env`, then start Vite:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_BACKEND_URL` to the backend URL. For local development, the example
uses `http://localhost:5000`.

## Vercel

Set the project root directory to `frontend`, build with `npm run build`, and use
`dist` as the output directory. Set `VITE_BACKEND_URL` to
`https://complete-auth-rj5k.onrender.com` in the Vercel project environment
variables and redeploy. Production builds ignore localhost values and use this
Render URL as a fallback. See the [project README](../README.md) for backend
and database deployment instructions.
