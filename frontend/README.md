# MessInsight web app

Production-oriented React client for the MessInsight Express API. It uses cookie-based JWT sessions (`withCredentials`), a Vite dev proxy for frictionless local auth, and mirrors every backend route under `/api/*`.

## Prerequisites

- Node.js 18+
- MessInsight backend running (default `http://localhost:3000`)

## Install

```bash
cd frontend
npm install
```

## Environment variables

Copy `.env.example` to `.env` and adjust:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | **Leave empty in local dev** so requests stay on `http://localhost:5173/api` and the Vite proxy forwards cookies correctly. In production, set this to your API origin (no trailing slash). |
| `VITE_PROXY_TARGET` | Backend URL for the dev proxy (defaults to `http://localhost:3000`). |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay key; required for the late-registration checkout flow. |

Backend CORS: set `FRONTEND_ORIGIN` on the API (defaults to `http://localhost:5173`) when calling the API directly from a different origin.

## Scripts

```bash
npm run dev      # Vite dev server + /api proxy
npm run build    # Production bundle
npm run preview  # Preview the production build
npm run lint     # ESLint
```

## Architecture snapshot

```
src/
├── api/           # Axios client + resource modules
├── assets/
├── components/    # Shared UI + ErrorBoundary
├── components/ui/ # Design-system primitives
├── pages/         # Route-level screens (+ admin/)
├── layouts/       # Auth, student, admin shells
├── routes/        # Router table + guards
├── hooks/
├── context/       # Reserved (Zustand covers state today)
├── stores/        # Zustand (auth bootstrap + theme)
├── services/      # Razorpay loader, etc.
├── utils/
├── constants/
├── styles/
├── App.jsx
└── main.jsx
```
