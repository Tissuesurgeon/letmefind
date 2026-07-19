"use client";

import { useCallback, useState } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";

import { prepareSave } from "@/lib/api";
import { REGISTRY_ADDRESS, registryAbi } from "@/lib/wagmi";
import type { RankedHotel, SearchRequest } from "@/types";

type TxStatus = "idle" | "pending" | "success" | "error";

export function useSaveResearch() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [hash, setHash] = useState<`0x${string}` | undefined>();
  const [status, setStatus] = useState<TxStatus>("idle");
  const [error, setError] = useState<string>("");

  const receipt = useWaitForTransactionReceipt({ hash });

  const effectiveStatus: TxStatus =
    status === "pending" && receipt.isSuccess
      ? "success"
      : status === "pending" && receipt.isError
        ? "error"
        : status;

  const save = useCallback(
    async (query: SearchRequest, hotel: RankedHotel) => {
      if (!isConnected || !address) {
        setError("Connect your wallet to save research");
        setStatus("error");
        return;
      }
      if (!REGISTRY_ADDRESS) {
        setError("Registry address not configured (NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS)");
        setStatus("error");
        return;
      }

      try {
        setStatus("pending");
        setError("");
        setHash(undefined);

        const prepared = await prepareSave({
          address,
          query,
          hotel,
        });

        const txHash = await writeContractAsync({
          address: REGISTRY_ADDRESS,
          abi: registryAbi,
          functionName: "saveSearch",
          args: [
            prepared.destination,
            BigInt(prepared.budget),
            prepared.recommendedHotel,
            BigInt(prepared.confidence),
            prepared.searchHash,
          ],
        });
        setHash(txHash);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Wallet rejected or tx failed";
        setError(message);
        setStatus("error");
      }
    },
    [address, isConnected, writeContractAsync],
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setError("");
    setHash(undefined);
  }, []);

  return {
    save,
    reset,
    status: effectiveStatus,
    hash,
    error: error || (receipt.error ? receipt.error.message : ""),
    isConnected,
  };
}
