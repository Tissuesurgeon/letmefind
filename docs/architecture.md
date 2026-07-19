# Architecture

LetMeFind is a linear AI hotel **web research** agent with on-chain persistence.

```
Browser (Next.js + Wagmi injected wallet)
  → POST /api/search (FastAPI)
      → Planner Agent (NL → SearchRequest)  [Granite/Qwen]
      → Search Agent (autonomous web research)
          → Query Generator
          → Web Search (Tavily, multi-source queries)
          → Page Fetcher (Tavily Extract + httpx fallback)
          → Hotel Extractor (Granite/Qwen structured JSON)
          → Deduplicator / Normalizer
      → Ranking Agent (scoring + explanations) [Granite/Qwen]
  → Recommendations UI
  → POST /api/save → wallet signs saveSearch()
  → HotelSearchRegistry on Monad Testnet
  → GET /api/history → eth_call getUserSearches
```

The Search Agent researches the public web like a human would: it decides where to search, visits pages, extracts comparable hotel facts, cites sources, and links out. It does **not** call a structured hotel booking API or scrape OTA HTML DOM templates.

## Agents

| Agent | Input | Output |
|-------|-------|--------|
| Planner | Natural language | `SearchRequest` |
| Search | `SearchRequest` | `Hotel[]` (multi-source, deduped) |
| Ranking | `Hotel[]` + query | `RankedHotel[]` (top 5) |

LangGraph wires a single pass: `START → planner → search → ranking → END`.

## Persistence

- Search results: in-memory cache only (keyed by `searchHash`)
- Saved research: Monad `HotelSearchRegistry`
- No database, no backend accounts

## LLM routing

`integrations/llm.chat_with_fallback`: **race Ollama (`granite4.1:8b`) + Qwen (DashScope)**; first success wins → else heuristics.

- `LLM_PROVIDER=auto` (default): run local and cloud together; take the faster reply
- `ollama` / `qwen` / `rules`: pin provider (rules = heuristics only)

## Failure modes

- Ollama down and no Qwen key → heuristic planner / extract / explanations
- Missing Tavily → no discovery → empty results → API 404
- Blocked / empty pages → skipped; pipeline continues
- Zero hotels after research → API 404 (no demo inventory)
- Missing registry address → history empty; save blocked in UI
