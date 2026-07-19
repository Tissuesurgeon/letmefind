# Deploy

## Recommended production layout

| Service | Platform | How |
|---------|----------|-----|
| Backend API | **Railway** | Docker (`backend/Dockerfile`) |
| Frontend | **Vercel** | Native Next.js (`frontend/`, not Docker) |

Vercel does not run custom Dockerfiles for Next.js apps — use the platform builder. Railway runs the API container. Optional: also host the frontend on Railway via `frontend/Dockerfile`.

Local smoke test both images:

```bash
docker compose up --build
```

---

## Backend → Railway

1. New Railway project → **Empty service** → connect this repo.
2. **Root Directory:** leave **empty** (repository root). Do **not** set it to `backend`.
3. **Dockerfile path:** `backend/Dockerfile` (also set in [`backend/railway.toml`](../backend/railway.toml)).
4. Set variables (same names as root `.env`):

| Variable | Notes |
|----------|--------|
| `QWEN_API_KEY` | Required for cloud LLM (set `OLLAMA_ENABLED=false`) |
| `EXTRACT_LLM_PROVIDER` | `qwen` |
| `LLM_PROVIDER` | `qwen` (or `auto` if you also run Ollama elsewhere) |
| `OLLAMA_ENABLED` | `false` on Railway |
| `TAVILY_API_KEY` | Required for live research |
| `MONAD_RPC_URL` | `https://testnet-rpc.monad.xyz` |
| `HOTEL_REGISTRY_ADDRESS` | Deployed registry |
| `DEPLOYER_PRIVATE_KEY` | Owner key for refund/settle (keep secret) |
| `CORS_ORIGINS` | Your Vercel origin(s), comma-separated, e.g. `https://letmefind.vercel.app` |

5. Generate a public domain; health check is `GET /health`.
6. Copy the public API URL into the frontend as `NEXT_PUBLIC_API_URL`.

> **Why:** Railway’s build context is the Root Directory. With Root Directory empty, `COPY backend/requirements.txt` resolves correctly. If Root Directory is `backend` while the Dockerfile still copies `backend/requirements.txt`, the build fails with `requirements.txt: not found`.

Local image (from **repo root**):

```bash
docker build -f backend/Dockerfile -t letmefind-api .
docker run --rm -p 8000:8000 --env-file .env -e OLLAMA_ENABLED=false letmefind-api
```

---

## Frontend → Vercel

1. Import the Git repo in Vercel.
2. **Root Directory:** `frontend`
3. Framework: Next.js (uses [`frontend/vercel.json`](../frontend/vercel.json)).
4. Environment variables (Production + Preview):

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | `https://your-api.up.railway.app` |
| `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS` | Registry address |
| `NEXT_PUBLIC_MONAD_RPC_URL` | `https://testnet-rpc.monad.xyz` |
| `NEXT_PUBLIC_MONAD_CHAIN_ID` | `10143` |
| `NEXT_PUBLIC_MONAD_EXPLORER` | `https://testnet.monadvision.com` |

5. Deploy. Then set Railway `CORS_ORIGINS` to the Vercel URL (and preview URLs if needed).

Do **not** commit secrets. Prefer Vercel/Railway dashboards over baking keys into images.

---

## Frontend → Railway (optional Docker)

If you prefer not to use Vercel:

1. Root Directory: `frontend`
2. Uses [`frontend/Dockerfile`](../frontend/Dockerfile) + [`frontend/railway.toml`](../frontend/railway.toml)
3. Set Docker **build args** / variables for all `NEXT_PUBLIC_*` (baked at build time).

```bash
cd frontend
docker build -t letmefind-web \
  --build-arg NEXT_PUBLIC_API_URL=https://your-api.up.railway.app \
  --build-arg NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS=0x... \
  .
```

---

## Backend (local without Docker)

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# loads repo-root ../.env automatically
uvicorn main:app --host 0.0.0.0 --port 8000
```

Configure the **same** env vars as Railway. Without Tavily, research returns no hotels. Without any LLM, agents fall back to heuristics.

```bash
# Local Granite (optional)
ollama pull granite4.1:8b
ollama serve
```

---

## Frontend (local without Docker)

```bash
cd frontend
npm install
npm run build
npm start
```

Next.js loads the **repo-root** `.env` via `next.config.ts`.

---

## Contracts (Monad Testnet)

```bash
cd contracts
forge install foundry-rs/forge-std
forge test
forge script script/Deploy.s.sol \
  --rpc-url https://testnet-rpc.monad.xyz \
  --broadcast \
  --private-key $DEPLOYER_PRIVATE_KEY
```

Update:

1. `contracts/deployments/monad-testnet.json`
2. Root `.env` → `HOTEL_REGISTRY_ADDRESS` and `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS`

### Search credits

The registry sells prepaid search credits:

| Action | Cost |
|--------|------|
| `buyCredits()` | Exactly **0.5 MON** → **+10** credits |
| `spendCredit()` | Burns **1** credit (required before each Find) |

`POST /api/search` requires `walletAddress` + `spendTxHash` and verifies a `CreditSpent` log from that wallet. Users with 0 credits must buy a pack before searching.

Faucet: https://faucet.monad.xyz
