# Deploy

## Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
# loads repo-root ../.env automatically
uvicorn main:app --host 0.0.0.0 --port 8000
```

Deploy anywhere that runs Python 3.12 (Railway, Fly, Render). Configure the **same** root env vars:

- `TAVILY_API_KEY` (required for live web research)
- `OLLAMA_*` and/or `QWEN_API_KEY` (LLM; Granite local then Qwen)
- `MONAD_RPC_URL`, `HOTEL_REGISTRY_ADDRESS`
- `CORS_ORIGINS` to your frontend origin
- `NEXT_PUBLIC_*` for the frontend build

```bash
# Local Granite
ollama pull granite4.1:8b
ollama serve
```

Without Tavily, research returns no hotels and `/api/search` responds 404 — there is no demo inventory. Without any LLM, agents fall back to heuristics.

## Frontend

```bash
cd frontend
npm install
npm run build
npm start
```

Next.js loads the **repo-root** `.env` via `next.config.ts` (do not use `frontend/.env.local`). Deploy to Vercel with root directory `frontend/` and inject the same env vars from the root `.env.example`.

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
