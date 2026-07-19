"use client";

import { useEffect, useMemo, useState } from "react";
import type { Connector } from "wagmi";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { monadTestnet } from "@/lib/chain";
import { truncateAddress } from "@/lib/utils";

/** Prefer EIP-6963 wallets; keep generic Injected as last-resort fallback. */
function rankConnectors(connectors: readonly Connector[]): Connector[] {
  const seen = new Set<string>();
  const unique = connectors.filter((c) => {
    const key = `${c.uid}:${c.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const discovered = unique.filter((c) => c.id !== "injected");
  if (discovered.length > 0) {
    return discovered.sort((a, b) => a.name.localeCompare(b.name));
  }
  return unique;
}

function formatConnectError(err: unknown): string {
  if (!(err instanceof Error)) return "Failed to connect wallet";
  const msg = err.message || "";
  if (/rejected|denied|4001/i.test(msg)) return "Connection rejected in wallet";
  if (/Provider not found|No provider/i.test(msg)) {
    return "No wallet found. Install MetaMask and refresh.";
  }
  if (/already connected/i.test(msg)) {
    return "Wallet already connected — try disconnecting in the extension first.";
  }
  return msg.length > 160 ? `${msg.slice(0, 160)}…` : msg;
}

export function WalletButton() {
  const { address, isConnected, chainId, connector: activeConnector } =
    useAccount();
  const { connectAsync, connectors, isPending, error, reset } = useConnect();
  const { disconnectAsync, isPending: disconnecting } = useDisconnect();
  const { switchChainAsync, isPending: switching } = useSwitchChain();
  const [open, setOpen] = useState(false);
  const [connectError, setConnectError] = useState("");

  const wallets = useMemo(() => rankConnectors(connectors), [connectors]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleConnect(connector: Connector) {
    setConnectError("");
    reset();
    try {
      // Do NOT pass chainId here — MetaMask rejects connect if the chain
      // isn't added yet. Connect first, then switch/add Monad.
      const result = await connectAsync({ connector });
      setOpen(false);
      if (result.chainId !== monadTestnet.id) {
        try {
          await switchChainAsync({ chainId: monadTestnet.id });
        } catch {
          // User can switch later via the badge; connect itself succeeded.
        }
      }
    } catch (err) {
      setConnectError(formatConnectError(err));
    }
  }

  async function onPrimaryClick() {
    setConnectError("");
    if (wallets.length === 0) {
      setConnectError("No browser wallet detected. Install MetaMask.");
      return;
    }
    if (wallets.length === 1) {
      await handleConnect(wallets[0]!);
      return;
    }
    setOpen((v) => !v);
  }

  if (isConnected && address) {
    const wrongNetwork = chainId !== monadTestnet.id;
    return (
      <div className="flex items-center gap-2">
        {wrongNetwork && (
          <button
            type="button"
            onClick={() => void switchChainAsync({ chainId: monadTestnet.id })}
            disabled={switching}
            className="rounded border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-mono text-[11px] lowercase tracking-wide text-amber-200"
          >
            {switching ? "switching…" : "→ switch to monad"}
          </button>
        )}
        <button
          type="button"
          onClick={() => void disconnectAsync()}
          disabled={disconnecting}
          className="rounded border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[11px] lowercase tracking-wide text-white transition hover:bg-white/[0.08]"
          title={
            activeConnector
              ? `${address} · ${activeConnector.name}`
              : address
          }
        >
          {truncateAddress(address)}
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-50 flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={() => void onPrimaryClick()}
        className="btn-secondary h-10 px-4 font-mono text-xs lowercase"
      >
        {isPending ? "connecting…" : "→ connect"}
      </button>

      {open && wallets.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Close wallet menu"
            className="fixed inset-0 z-[60] cursor-default bg-black/20"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full z-[70] mt-2 min-w-[14rem] overflow-hidden rounded border border-white/15 bg-ink-soft shadow-panel">
            <p className="border-b border-white/10 px-3 py-2 font-mono text-[11px] lowercase tracking-wide text-muted">
              // choose wallet
            </p>
            <ul className="py-1">
              {wallets.map((connector) => (
                <li key={connector.uid}>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => void handleConnect(connector)}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-white transition hover:bg-white/[0.06] disabled:opacity-50"
                  >
                    {connector.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={connector.icon}
                        alt=""
                        className="h-5 w-5 rounded"
                      />
                    ) : (
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-white/10 text-[10px]">
                        {connector.name.slice(0, 1)}
                      </span>
                    )}
                    <span>{connector.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {(connectError || error) && (
        <span className="max-w-[16rem] text-right text-[10px] text-rose-300">
          {connectError || error?.message}
        </span>
      )}
    </div>
  );
}
