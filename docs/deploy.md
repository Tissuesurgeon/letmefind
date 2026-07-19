# Deploy LetMeFind (Railway + Vercel)

Production layout:

| Piece | Platform | Build |
|-------|----------|--------|
| API (`backend/`) | [Railway](https://railway.app) | Docker — `backend/Dockerfile` |
| Web (`frontend/`) | [Vercel](https://vercel.com) | Native Next.js — root `frontend` |

Deploy the **API first**, then the frontend, then wire CORS.

```text
GitHub repo
   ├─ Railway  →  https://<api>.up.railway.app
   └─ Vercel   →  https://<app>.vercel.app
         │              │
         └──── CORS + NEXT_PUBLIC_API_URL ────┘
```

---

## Prerequisites

- GitHub repo with this project pushed
- [Railway](https://railway.app) account
- [Vercel](https://vercel.com) account
- Monad Testnet registry deployed (or use the address in `contracts/deployments/monad-testnet.json`)
- API keys: `QWEN_API_KEY`, `TAVILY_API_KEY`
- Registry owner key for refunds/settles: `DEPLOYER_PRIVATE_KEY` (keep secret)

Local smoke test (optional):

```bash
# from repo root
docker compose up --build
```

---

## 1. Backend on Railway

### Create the service

1. Railway → **New Project** → **Deploy from GitHub** → select this repo.
2. Add a service (or use the one Railway creates from the repo).
3. Open the service → **Settings**:

| Setting | Value |
|---------|--------|
| **Root Directory** | **Leave empty** (repository root) |
| **Builder** | Dockerfile |
| **Dockerfile path** | `backend/Dockerfile` |

[`backend/railway.toml`](../backend/railway.toml) already sets `dockerfilePath = "backend/Dockerfile"`.

### Why Root Directory must be empty

The Dockerfile copies `backend/requirements.txt` from the **repo root** context:

```dockerfile
COPY backend/requirements.txt .
COPY backend/ .
```

If Root Directory is set to `backend`, Docker looks for `backend/requirements.txt` inside `backend/` and fails with:

```text
"/requirements.txt": not found
```

### Environment variables

Service → **Variables** → add:

| Variable | Example / notes |
|----------|-----------------|
| `OLLAMA_ENABLED` | `false` |
| `LLM_PROVIDER` | `qwen` |
| `EXTRACT_LLM_PROVIDER` | `qwen` |
| `QWEN_API_KEY` | DashScope / Model Studio key |
| `QWEN_BASE_URL` | `https://dashscope-intl.aliyuncs.com/compatible-mode/v1` |
| `QWEN_CHAT_MODEL` | `qwen-max` |
| `TAVILY_API_KEY` | Required for live hotel research |
| `MONAD_RPC_URL` | `https://testnet-rpc.monad.xyz` |
| `HOTEL_REGISTRY_ADDRESS` | `0x…` registry on Monad Testnet |
| `DEPLOYER_PRIVATE_KEY` | Owner key (`0x…`) — refund / settle |
| `CORS_ORIGINS` | Set **after** Vercel deploy (step 3) |

Railway injects `PORT`; the container listens on it automatically.

### Public URL + health

1. **Settings → Networking → Generate Domain**
2. Confirm health: `GET https://<your-api>.up.railway.app/health` → `{"status":"ok"}` (or similar)
3. Copy the public API base URL (no trailing slash), e.g. `https://letmefind-api.up.railway.app`

### Redeploy

Push to the connected branch, or use **Deploy** in the Railway UI after changing variables.

---

## 2. Frontend on Vercel

### Create the project

1. Vercel → **Add New…** → **Project** → import the same GitHub repo.
2. Configure:

| Setting | Value |
|---------|--------|
| **Framework Preset** | Next.js |
| **Root Directory** | `frontend` |
| **Node.js Version** | `24.x` (via `engines` in `frontend/package.json`) |
| **Install Command** | `npm ci --legacy-peer-deps` (from [`frontend/vercel.json`](../frontend/vercel.json)) |
| **Build Command** | `npm run build` |

Do **not** use the frontend Dockerfile on Vercel — Vercel builds Next.js natively.

### Environment variables

**Project → Settings → Environment Variables** — enable for **Production** (and Preview if you use preview URLs):

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | `https://your-api.up.railway.app` (must include `https://`, no trailing slash) |
| `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS` | Same registry as Railway |
| `NEXT_PUBLIC_MONAD_RPC_URL` | `https://testnet-rpc.monad.xyz` |
| `NEXT_PUBLIC_MONAD_CHAIN_ID` | `10143` |
| `NEXT_PUBLIC_MONAD_EXPLORER` | `https://testnet.monadvision.com` |

`NEXT_PUBLIC_*` values are baked in at **build** time. After changing them, trigger a **Redeploy**.

### Deploy

1. Deploy → wait for success.
2. Open the Vercel URL (e.g. `https://letmefind.vercel.app`).
3. Copy that origin for CORS.

---

## 3. Connect the two (CORS)

On Railway, set:

```text
CORS_ORIGINS=https://letmefind.vercel.app
```

Multiple origins (production + previews):

```text
CORS_ORIGINS=https://letmefind.vercel.app,https://letmefind-git-main-you.vercel.app
```

Redeploy or restart the Railway service so the API picks up the new value.

Checklist:

- [ ] `GET /health` on Railway succeeds  
- [ ] Vercel loads the site  
- [ ] Browser network tab: `/api/...` calls go to the Railway host  
- [ ] No CORS errors in the console  
- [ ] Wallet can connect to Monad Testnet and call the registry  

---

## Quick reference

### Railway (API)

```text
Root Directory:     (empty)
Dockerfile:         backend/Dockerfile
Health check:       /health
Secrets:            QWEN_API_KEY, TAVILY_API_KEY, DEPLOYER_PRIVATE_KEY
Public config:      HOTEL_REGISTRY_ADDRESS, CORS_ORIGINS, LLM_* 
```

### Vercel (web)

```text
Root Directory:     frontend
Framework:          Next.js
Required:           NEXT_PUBLIC_API_URL → Railway URL
Required:           NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS
```

### Local Docker (same image as Railway)

```bash
# from repo root
docker build -f backend/Dockerfile -t letmefind-api .
docker run --rm -p 8000:8000 --env-file .env \
  -e OLLAMA_ENABLED=false \
  -e CORS_ORIGINS=http://localhost:3000 \
  letmefind-api
```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `requirements.txt: not found` on Railway | Clear **Root Directory**; Dockerfile path = `backend/Dockerfile` |
| API builds but `/health` fails | Check deploy logs; ensure `PORT` is unset/overridden only by Railway; confirm process is `uvicorn` |
| Invalid rewrite / `destination` does not start with `http` | `NEXT_PUBLIC_API_URL` must be a full URL like `https://….up.railway.app`. The unused `/backend-api` rewrite was removed so a bad value no longer fails the build. |
| Frontend calls `localhost:8000` in production | Set `NEXT_PUBLIC_API_URL` on Vercel and **redeploy** |
| CORS blocked | Add exact Vercel origin(s) to Railway `CORS_ORIGINS` (scheme + host, no path) |
| Vercel `ERESOLVE` / `use-sync-external-store` peer warnings | Already handled via `overrides` + `npm ci --legacy-peer-deps` in `frontend/`. Confirm Root Directory is `frontend`. |
| Vercel `Node.js Version 20.x is deprecated` | Set `"engines": { "node": "24.x" }` in `frontend/package.json` (already done). In Vercel → Settings → General → Node.js Version, pick **24.x** if the dashboard override is still on 20. |
| Vercel install shows only `npm warn deprecated …` | Those are **warnings**, not the failure. Scroll to the end for `Error:` / `ELIFECYCLE` / prerender lines. |
| Prerender / `TypeError` on `/` during `next build` | Fixed via wagmi SSR (`cookieStorage` + `cookieToInitialState` in the root layout). Redeploy after pulling latest. |
| Search returns no hotels | `TAVILY_API_KEY` missing/invalid |
| LLM / ranking weak or empty | `QWEN_API_KEY` + `OLLAMA_ENABLED=false` |
| Credit spend / refund fails | `HOTEL_REGISTRY_ADDRESS` + `DEPLOYER_PRIVATE_KEY` must match the deployed owner |
| Wallet wrong network | Chain ID `10143` (Monad Testnet); faucet: https://faucet.monad.xyz |

---

## Optional: frontend on Railway instead of Vercel

Prefer Vercel for Next.js. If you host the UI on Railway:

1. New Railway service  
2. **Root Directory:** `frontend`  
3. Dockerfile: `frontend/Dockerfile`  
4. Pass `NEXT_PUBLIC_*` as **Docker build args** (they are compiled into the client)  

```bash
cd frontend
docker build -t letmefind-web \
  --build-arg NEXT_PUBLIC_API_URL=https://your-api.up.railway.app \
  --build-arg NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS=0x... \
  .
```

---

## Related

- Env template: [`.env.example`](../.env.example)
- Contract deploy: `contracts/` + `forge script` (see [README](../README.md))
- Architecture: [`docs/architecture.md`](architecture.md)
