"use client";

import { explorerTxUrl } from "@/lib/utils";

type Props = {
  status: "idle" | "pending" | "success" | "error";
  hash?: string;
  error?: string;
  onClose: () => void;
};

export function TxStatusToast({ status, hash, error, onClose }: Props) {
  if (status === "idle") return null;

  return (
    <div
      role="status"
      className="fixed bottom-6 right-6 z-50 w-[min(100%-2rem,22rem)] rounded border border-white/10 bg-ink-soft p-4 shadow-panel"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-tech mb-1.5">▸ tx</p>
          <p className="font-mono text-sm lowercase tracking-wide text-white">
            {status === "pending" && "transaction pending…"}
            {status === "success" && "research saved on-chain"}
            {status === "error" && "transaction failed"}
          </p>
          {status === "success" && hash && (
            <a
              href={explorerTxUrl(hash)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block font-mono text-xs text-accent-soft underline-offset-2 hover:underline"
            >
              ↗ view on monadvision
            </a>
          )}
          {status === "error" && (
            <p className="mt-1 text-xs leading-relaxed text-rose-300">
              {error || "Wallet rejected or the network returned an error."}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="font-mono text-muted hover:text-white"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
