OTP Signup App (Vite + React)

This small app shows a Signup flow that requests an SMS OTP and a Verify flow that checks the code.

Quick local setup (Windows PowerShell):

```powershell
npm install
copy .env.example .env
# edit .env if you need to override values for local testing
npm run dev
```

Vite dev proxy
- Local development uses a Vite proxy (see `vite.config.js`) so the client can call `/api/*` and Vite forwards to the upstream `VITE_PROXY_TARGET`.
- Keep `VITE_API_URL=/api` in `.env` for local dev.

Security and Vercel deployment (recommended)
-------------------------------------------
For production you should NOT embed the OTP API key into the frontend. Instead do the following:

1) Add a serverless proxy (already included in this repo)
- File: `api/verifications.js` — this is a Vercel serverless function that forwards requests to the OTP provider using a server-side secret.
- The client calls relative endpoints like `/api/verifications` and `/api/verifications?code=1234`.

2) Configure Vercel Environment Variables (in Project Settings -> Environment Variables)
- Add the following variables for your Vercel project (set values in the Vercel dashboard):
  - `OTP_KEY` (REQUIRED) — your real OTP API key (kept secret)
  - `OTP_API_BASE` (optional) — default is `https://api.otp.dev/v1`
  - `OTP_SENDER` (optional) — default sender id
  - `OTP_TEMPLATE` (optional) — default template id
  - `OTP_CODE_LENGTH` (optional) — default code length (4)
  - `VITE_API_URL` — set to `/api` so the client calls the serverless proxy

3) Deploy to Vercel
- Push your code to GitHub.
- Import the project in Vercel (or connect repo) and deploy.
- Vercel will build the client (Vite) and deploy serverless functions under `/api/*`.

4) Test the deployed app
- Use the deployed URL and go through the Signup -> Verify flow. The client will call `/api/verifications` and the serverless function will attach `X-OTP-Key` from `process.env.OTP_KEY` and forward to the provider.

Notes & extras
- The file `api/verifications.js` already forwards GET and POST for `/verifications` and returns upstream responses. It is minimal but sufficient for basic usage.
- For production consider rate limiting, logging, monitoring, and rotating the `OTP_KEY` regularly.
- If you want, I can add server-side defaults for sender/template and validate input in the serverless function before forwarding.

If you want help wiring Vercel environment variables or want me to also add server-side validation and rate limiting, tell me which and I'll add it.
