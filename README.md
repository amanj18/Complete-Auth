# Complete Auth

React/Vite frontend with an Express/MongoDB authentication API.

## Run locally

1. Install the backend dependencies from the repository root:

   ```powershell
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the MongoDB, JWT, and SMTP values.
3. Install the frontend dependencies and set its API URL:

   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

4. In another terminal at the repository root, start the backend:

   ```powershell
   npm run dev
   ```

The frontend runs at `http://localhost:5173`; the backend defaults to port `5000`.

## Deploy the backend to Render

Create a Render Web Service connected to this repository. Leave **Root Directory**
blank, set the build command to `npm install`, and the start command to
`npm start`.

Add these environment variables in Render:

- `NODE_ENV=production`
- `MONGO_DB_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — a long, random secret
- `FRONTEND_ORIGINS` — the frontend origin, for example
  `https://your-project.vercel.app`. Separate multiple exact origins with commas.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SENDER_EMAIL` — required
  for email verification and password-reset emails.

Render supplies `PORT`. Do not commit `.env` or put secrets in frontend variables.
Free Render services sleep when idle and can take about a minute to wake.

## Deploy the frontend to Vercel

Import the same repository into Vercel and set **Root Directory** to `frontend`.
Use `npm run build` as the build command and `dist` as the output directory.
The included `frontend/vercel.json` rewrites app routes to the SPA entry point.

Set `VITE_BACKEND_URL` to your Render service URL, without a trailing slash, in
Vercel's project environment variables, then redeploy. The frontend uses this
setting for both the auth context and Redux API and falls back to
`https://complete-auth-rj5k.onrender.com` in production if the setting is
missing or points to localhost.
