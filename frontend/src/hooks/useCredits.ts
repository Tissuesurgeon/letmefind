"use client";

import { useCallback, useEffect, useState } from "react";
import {
  useAccount,
  useReadContract,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

import {
  CREDIT_PACK_PRICE,
  REGISTRY_ADDRESS,
  registryAbi,
} from "@/lib/wagmi";

type TxStatus = "idle" | "pending" | "success" | "error";

export function useCredits() {
  const { address, isConnected } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();
  const [status, setStatus] = useState<TxStatus>("idle");
  const [error, setError] = useState("");

  const {
    data: creditsData,
    isLoading,
    refetch,
  } = useReadContract({
    address: REGISTRY_ADDRESS || undefined,
    abi: registryAbi,
    functionName: "creditsOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(REGISTRY_ADDRESS && address),
      refetchInterval: 8_000,
    },
  });

  const receipt = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (receipt.isSuccess) {
      void refetch();
    }
  }, [receipt.isSuccess, refetch]);

  const effectiveStatus: TxStatus =
    status === "pending" && receipt.isSuccess
      ? "success"
      : status === "pending" && receipt.isError
        ? "error"
        : status;

  const credits = creditsData !== undefined ? Number(creditsData) : null;

  const buyCredits = useCallback(async () => {
    if (!isConnected || !address) {
      setError("Connect your wallet to buy credits");
      setStatus("error");
      return undefined;
    }
    if (!REGISTRY_ADDRESS) {
      setError("Registry address not configured");
      setStatus("error");
      return undefined;
    }
    try {
      setStatus("pending");
      setError("");
      setTxHash(undefined);
      const hash = await writeContractAsync({
        address: REGISTRY_ADDRESS,
        abi: registryAbi,
        functionName: "buyCredits",
        value: CREDIT_PACK_PRICE,
      });
      setTxHash(hash);
      return hash;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Buy credits failed";
      setError(message);
      setStatus("error");
      return undefined;
    }
  }, [address, isConnected, writeContractAsync]);

  const spendCredit = useCallback(async (): Promise<`0x${string}` | undefined> => {
    if (!isConnected || !address) {
      setError("Connect your wallet to search");
      setStatus("error");
      return undefined;
    }
    if (!REGISTRY_ADDRESS) {
      setError("Registry address not configured");
      setStatus("error");
      return undefined;
    }
    if (credits !== null && credits < 1) {
      setError("No credits — exchange 0.5 MON for 10 credits");
      setStatus("error");
      return undefined;
    }
    try {
      setStatus("pending");
      setError("");
      setTxHash(undefined);
      const hash = await writeContractAsync({
        address: REGISTRY_ADDRESS,
        abi: registryAbi,
        functionName: "spendCredit",
      });
      setTxHash(hash);
      return hash;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Spend credit failed";
      setError(message);
      setStatus("error");
      return undefined;
    }
  }, [address, credits, isConnected, writeContractAsync]);

  const reset = useCallback(() => {
    setStatus("idle");
    setError("");
    setTxHash(undefined);
  }, []);

  return {
    credits,
    isLoading,
    buyCredits,
    spendCredit,
    refetch,
    reset,
    status: effectiveStatus,
    hash: txHash,
    error: error || (receipt.error ? receipt.error.message : ""),
    receiptPending: Boolean(txHash) && receipt.isLoading,
    receiptSuccess: receipt.isSuccess,
  };
}
