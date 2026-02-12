# Minimal React OAuth (implicit flow)

This is a minimal Vite + React TypeScript single-file SPA demonstrating an OAuth implicit (id_token token) login flow.

Requirements
- Node 18+ (recommended)

Env
# Minimal React OAuth (implicit flow)

This repository is a minimal Vite + React + TypeScript single-file SPA demonstrating an OAuth implicit (id_token token) login flow.

Requirements
- Node 18+ (recommended)

Environment
Create a `.env` file in the project root with these variables (example provided in `.env.sample`):

VITE_OAUTH_CLIENT_ID=your_client_id_here
VITE_OAUTH_AUTHORITY=https://your-idp.example.com:443
VITE_OAUTH_REDIRECT_URI=http://localhost:5173/callback

Run locally

```bash
npm install
npm run dev   # open http://localhost:5173
```

Build

```bash
npm run build
```

Notes
- The app uses the implicit OIDC flow: tokens are returned in the URL fragment and parsed in the browser.
- For production, prefer Authorization Code flow with a backend and PKCE for better security.
- The app stores tokens and the user profile in `sessionStorage`.

Project structure

```
.
├─ .env                 # your local env (ignored by git)
├─ .env.sample          # example env values
├─ .gitignore
├─ .nvmrc               # recommended Node version
├─ index.html
├─ package.json
├─ tsconfig.json
├─ README.md
├─ dist/                # build output (gitignored)
└─ src/
	├─ App.tsx           # single-file app with implicit OIDC handling
	├─ main.tsx          # React entry
	└─ env.d.ts          # import.meta.env typings
```

Files of interest
- `src/App.tsx` — app UI and implicit flow handling (login, parse id_token, display profile, logout)
- `src/main.tsx` — app entry
- `.env` / `.env.sample` — provide `VITE_OAUTH_CLIENT_ID`, `VITE_OAUTH_AUTHORITY`, `VITE_OAUTH_REDIRECT_URI`

Security reminder
- Implicit flow is suitable for simple frontend apps and demos. For production use, prefer Authorization Code + PKCE with a backend.
