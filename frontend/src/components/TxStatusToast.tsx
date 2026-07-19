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
      className="fixed bottom-6 right-6 z-50 w-[min(100%-2rem,22rem)] rounded-xl border border-white/10 bg-ink-soft p-4 shadow-panel"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">
            {status === "pending" && "Transaction pending…"}
            {status === "success" && "Research saved on-chain"}
            {status === "error" && "Transaction failed"}
          </p>
          {status === "success" && hash && (
            <a
              href={explorerTxUrl(hash)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-xs text-accent-soft underline-offset-2 hover:underline"
            >
              View on MonadVision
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
          className="text-muted hover:text-white"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
