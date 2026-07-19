# LetMeFind

**Autonomous AI hotel search agent** for the Spark Hackathon.

Describe an ideal stay in plain English. LetMeFind plans the search, researches available sources, ranks options with explanations, and can save that research permanently on **Monad Testnet**. Prepaid **search credits** are purchased with native **MON**.

> Not a booking site. A delegated research agent with on-chain memory.

---

## Overview

LetMeFind transforms natural language requests into personalized hotel recommendations. Rather than requiring users to manually search multiple booking platforms and compare countless listings, it performs the research on the user’s behalf, analyzes available options, ranks them based on preferences, and explains why each recommendation is the best fit.

The system is designed around **delegated search**. Instead of acting as a conversational chatbot that simply answers questions, LetMeFind acts as an intelligent agent that completes a real-world task from start to finish.

For the hackathon MVP, the platform focuses exclusively on **hotel discovery**.

---

## Problem

Finding the right hotel often requires visiting multiple websites, applying filters repeatedly, comparing prices, reading reviews, checking amenities, and determining whether each option actually satisfies personal requirements.

Even with modern booking platforms, users still perform most of the research manually — especially with requirements such as:

- strict budgets
- reliable WiFi
- family-friendly accommodation
- business travel needs
- accessibility requirements
- proximity to attractions
- flexible cancellation policies

Users know what they want but rarely know where to find it efficiently. LetMeFind eliminates this manual research process.

---

## Solution

Users describe their ideal hotel in plain language:

> Find me a beachfront hotel in Bali for under $500 with breakfast, excellent WiFi, and a swimming pool.

Instead of navigating filters across booking websites, the AI understands the request, searches available hotel sources, compares options, ranks results according to the user’s priorities, and returns the most relevant recommendations with clear explanations.

---

## System architecture

Three specialized agents run in a single LangGraph pass:

```
User (natural language)
        ↓
   Planner Agent     → structured SearchRequest
        ↓
   Search Agent      → web research → Hotel[]
        ↓
   Ranking Agent     → scored + explained top matches
        ↓
 Recommendations UI
        ↓
 Save Research (optional) → Monad HotelSearchRegistry
```

Each agent has a single responsibility, making the overall system easier to understand, maintain, and extend.

### Planner Agent

Converts natural language into structured search criteria — destination, budget, travel dates (if provided), preferred amenities, accommodation preferences, and special requirements. Downstream components work with clean structured data rather than raw natural language.

### Search Agent

Performs the actual hotel research on the public web (not a proprietary booking API):

1. Generate multi-source search queries
2. Web search via Tavily (Booking, Agoda, Tripadvisor, Hotels.com, …)
3. Visit / extract pages (Tavily Extract + httpx fallback)
4. LLM hotel extraction into structured JSON
5. Deduplicate and normalize

It collects comprehensive, standardized information. It does **not** decide which hotel is best. There is no demo inventory — if research finds nothing, the API returns a clear “no hotels found” error.

### Ranking Agent

Scores how well each property satisfies the original request (budget compatibility, review quality, amenity match, location suitability, overall value), then produces a short human-readable explanation. Example:

> This hotel closely matches your requested budget, includes breakfast and a swimming pool, offers highly rated WiFi, and is located within walking distance of the beach.

Transparency builds trust; explanations are first-class in the UI.

### Recommendation engine

Rather than overwhelming users with hundreds of results, the platform presents only the strongest matches. Each recommendation typically includes hotel information, estimated price, rating, amenities, relevance score, explanation, and a direct booking reference.

---

## User experience

Talk to LetMeFind like a travel assistant:

> I need a hotel in Paris under $350 with great WiFi because I'll be working remotely.

The platform:

1. Understands the request  
2. Extracts search parameters  
3. Performs hotel research  
4. Compares available options  
5. Ranks the hotels  
6. Explains the recommendations  
7. Presents the best matches  

No multi-step filter forms. A connected wallet and search credits are required before research can run.

---

## Search credits

Research is prepaid with on-chain credits on Monad Testnet:

| Action | Rule |
|--------|------|
| Connect wallet | Monad Testnet (injected wallet / MetaMask) |
| Buy pack | Exactly **0.5 MON** → **+10** credits (`buyCredits`) |
| Find | Burns **1** credit (`spendCredit`) before research |
| Gate | 0 credits → buy a pack; API verifies `spendTxHash` |

Flow:

1. Connect wallet → `buyCredits` (0.5 MON) if needed  
2. Wallet `spendCredit` → `POST /api/search` (with `walletAddress` + `spendTxHash`) → agent pipeline → results  
3. Optional: wallet signs `saveSearch()` on Monad  
4. `GET /api/history` → credits balance + `getUserSearches`

This is access to the agent — not a hotel booking fee. Testnet MON: [faucet.monad.xyz](https://faucet.monad.xyz).

---

## On-chain research records

Completed AI research can be permanently recorded on-chain via `HotelSearchRegistry`. Instead of temporary session data, users keep a verifiable history they own:

- destination and budget
- recommended hotel
- recommendation confidence
- timestamp
- search fingerprint (`searchHash`)

This is not a booking ledger. It is an immutable record of the AI’s completed work — a foundation for history, reusable searches, and portable travel preferences. No backend accounts or app database for saves.

---

## Design principles

| Principle | Meaning |
|-----------|---------|
| Natural language first | No complex filter UIs — describe what you need |
| Autonomous research | The agent compares listings so you don’t |
| Explainable recommendations | Every pick includes why |
| User ownership | Research can live on-chain under the user’s wallet |
| Modular agents | Same plan → research → rank pipeline for future domains |

---

## Future expansion

The MVP is hotels only, but the architecture supports additional domains without changing the overall workflow:

- Flight Search Agent  
- Apartment Search Agent  
- Restaurant Search Agent  
- Activity Discovery Agent  
- Travel Itinerary Agent  
- Visa Information Agent  

Each capability plugs into the same planning, research, and recommendation pipeline toward a general-purpose autonomous search platform.

---

## Conclusion

LetMeFind reimagines online hotel search by replacing manual comparison with autonomous AI research. It understands natural language, performs the research, evaluates options, and delivers transparent recommendations — with prepaid MON credits and verifiable on-chain ownership of the AI’s work.

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, Tailwind, Framer Motion, Wagmi + injected wallet |
| Backend | FastAPI, LangGraph, Tavily Search + Extract |
| LLMs | Race Ollama `granite4.1:8b` + Qwen (DashScope); first wins → heuristics |
| Contracts | Solidity, Foundry, Monad Testnet (`HotelSearchRegistry`) |

LLM routing (`LLM_PROVIDER=auto`): race local Granite and Qwen; use whichever responds first. If both fail, rule-based heuristics.

---

## Repository layout

```
letmefind/
├── frontend/          # Next.js app (/, /search, /history)
├── backend/           # FastAPI + LangGraph agents
├── contracts/         # HotelSearchRegistry (Foundry)
├── docs/              # architecture, deploy, demo
├── .env.example       # shared env template (no secrets)
└── PRODUCT.md / DESIGN.md
```

---

## Quick start

### 1. Environment

One root `.env` for backend, frontend, and contracts:

```bash
cp .env.example .env
```

Fill at least:

| Variable | Purpose |
|----------|---------|
| `TAVILY_API_KEY` | Live web research (required) |
| `QWEN_API_KEY` | Cloud LLM fallback (optional if Ollama is up) |
| `HOTEL_REGISTRY_ADDRESS` | After contract deploy |
| `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS` | Same address for the frontend |
| `DEPLOYER_PRIVATE_KEY` | Contract deploy only (`0x…`) |

Local LLM (recommended):

```bash
ollama pull granite4.1:8b
ollama serve
```

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Connect a Monad Testnet wallet ([faucet](https://faucet.monad.xyz)). Exchange **0.5 MON for 10 search credits**, then Find (each search burns 1 credit on-chain).

### 4. Contracts (optional)

```bash
cd contracts
forge install foundry-rs/forge-std
forge test
forge script script/Deploy.s.sol \
  --rpc-url https://testnet-rpc.monad.xyz \
  --broadcast \
  --private-key $DEPLOYER_PRIVATE_KEY
```

Copy the deployed address into root `.env` as `HOTEL_REGISTRY_ADDRESS` and `NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS`. See also `contracts/deployments/monad-testnet.json`.

**Credits:** `buyCredits()` payable requires exactly `0.5 ether` (0.5 MON) and adds 10 credits; `spendCredit()` burns 1 before each Find. The API verifies the spend transaction. If research fails (planner error, crash, or no hotels), the backend owner calls `refundCredit` and restores that credit; successful searches call `settleSpend` so the same spend cannot be reused.

---

## Demo query

```
Find me a hotel in Dubai under $600 with breakfast, fast WiFi and a swimming pool.
```

Suggested flow for judges: connect wallet → buy credits (0.5 MON) → Find → read Top Match explanation → save on-chain → open History (credits + saves).

---

## Docs

- [Architecture](docs/architecture.md)
- [Deploy (Railway + Vercel)](docs/deploy.md)
- [Demo script](docs/demo.md)
- [PRODUCT.md](PRODUCT.md) / [DESIGN.md](DESIGN.md)

---

## License

MIT
