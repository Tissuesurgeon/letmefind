import type {
  CreditsResponse,
  HistoryResponse,
  SaveRequest,
  SaveResponse,
  SearchResponse,
} from "@/types";

/**
 * Hit FastAPI directly. Do not use the Next `/backend-api` rewrite for search —
 * long agent runs exceed the proxy idle timeout (socket hang up) even though
 * the backend still completes.
 */
function apiBase(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://127.0.0.1:8000"
  );
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${apiBase()}${path}`;
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Network request failed";
    throw new Error(
      `Cannot reach API at ${url}: ${message}. Is uvicorn running on port 8000?`,
    );
  }

  if (!res || typeof res.ok !== "boolean") {
    throw new Error(`Invalid response from API (${url})`);
  }

  if (!res.ok) {
    let detail = res.statusText || `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (typeof body?.detail === "string") detail = body.detail;
      else if (body?.detail != null) detail = JSON.stringify(body.detail);
      else detail = JSON.stringify(body);
    } catch {
      /* ignore */
    }
    throw new Error(typeof detail === "string" ? detail : "Request failed");
  }

  return res.json() as Promise<T>;
}

export function searchHotels(
  text: string,
  walletAddress: string,
  spendTxHash: string,
): Promise<SearchResponse> {
  return request<SearchResponse>("/api/search", {
    method: "POST",
    body: JSON.stringify({
      text,
      walletAddress,
      spendTxHash,
    }),
  });
}

export function fetchCredits(address: string): Promise<CreditsResponse> {
  return request<CreditsResponse>(`/api/credits/${encodeURIComponent(address)}`);
}

export function prepareSave(payload: SaveRequest): Promise<SaveResponse> {
  return request<SaveResponse>("/api/save", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchHistory(address: string): Promise<HistoryResponse> {
  return request<HistoryResponse>(
    `/api/history?address=${encodeURIComponent(address)}`,
  );
}
