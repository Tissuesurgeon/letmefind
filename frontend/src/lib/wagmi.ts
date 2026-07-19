import { cookieStorage, createConfig, createStorage, http, injected } from "wagmi";

import { monadTestnet } from "./chain";

/**
 * Prefer EIP-6963 discovered wallets (MetaMask, Rabby, etc.).
 * Keep a single injected() fallback for browsers that only expose window.ethereum.
 *
 * SSR: cookie storage + initialState from the root layout (see wagmi SSR guide).
 * Do not mark this module "use client" — the config is shared with the server layout.
 */
export const config = createConfig({
  chains: [monadTestnet],
  connectors: [
    injected({
      shimDisconnect: true,
      unstable_shimAsyncInject: true,
    }),
  ],
  multiInjectedProviderDiscovery: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  transports: {
    [monadTestnet.id]: http(
      process.env.NEXT_PUBLIC_MONAD_RPC_URL || "https://testnet-rpc.monad.xyz",
    ),
  },
});

/** Monad Testnet HotelSearchRegistry (credits + saveSearch). */
const DEPLOYED_REGISTRY =
  "0x8795D28d1665ABe53578343365776DD93E6FB0B5" as `0x${string}`;

export const REGISTRY_ADDRESS = (process.env
  .NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS ||
  DEPLOYED_REGISTRY) as `0x${string}`;

/** 0.5 MON pack price (native wei). */
export const CREDIT_PACK_PRICE = BigInt("500000000000000000");
export const CREDIT_PACK_SIZE = 10;

export const registryAbi = [
  {
    type: "function",
    name: "buyCredits",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "spendCredit",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    type: "function",
    name: "creditsOf",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "PACK_PRICE",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "PACK_CREDITS",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "saveSearch",
    stateMutability: "nonpayable",
    inputs: [
      { name: "destination", type: "string" },
      { name: "budget", type: "uint256" },
      { name: "recommendedHotel", type: "string" },
      { name: "confidence", type: "uint256" },
      { name: "searchHash", type: "bytes32" },
    ],
    outputs: [],
  },
  {
    type: "event",
    name: "CreditsPurchased",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "creditsAdded", type: "uint256", indexed: false },
      { name: "paid", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CreditSpent",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "remaining", type: "uint256", indexed: false },
    ],
  },
  {
    type: "function",
    name: "isSpendSettled",
    stateMutability: "view",
    inputs: [{ name: "spendTxHash", type: "bytes32" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "refundCredit",
    stateMutability: "nonpayable",
    inputs: [
      { name: "user", type: "address" },
      { name: "spendTxHash", type: "bytes32" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "settleSpend",
    stateMutability: "nonpayable",
    inputs: [{ name: "spendTxHash", type: "bytes32" }],
    outputs: [],
  },
  {
    type: "event",
    name: "CreditRefunded",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "spendTxHash", type: "bytes32", indexed: true },
      { name: "remaining", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "CreditSettled",
    inputs: [{ name: "spendTxHash", type: "bytes32", indexed: true }],
  },
  {
    type: "event",
    name: "SearchSaved",
    inputs: [
      { name: "user", type: "address", indexed: true },
      { name: "searchHash", type: "bytes32", indexed: true },
      { name: "destination", type: "string", indexed: false },
      { name: "recommendedHotel", type: "string", indexed: false },
      { name: "confidence", type: "uint256", indexed: false },
    ],
  },
] as const;
