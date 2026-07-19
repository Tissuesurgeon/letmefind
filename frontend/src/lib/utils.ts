import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function truncateAddress(address: string, size = 4): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 2 + size)}…${address.slice(-size)}`;
}

export function explorerTxUrl(hash: string): string {
  const base =
    process.env.NEXT_PUBLIC_MONAD_EXPLORER || "https://testnet.monadvision.com";
  return `${base.replace(/\/$/, "")}/tx/${hash}`;
}

export function explorerAddressUrl(address: string): string {
  const base =
    process.env.NEXT_PUBLIC_MONAD_EXPLORER || "https://testnet.monadvision.com";
  return `${base.replace(/\/$/, "")}/address/${address}`;
}
