import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

/** Force-load repo-root .env so shell leftovers cannot hide the registry address. */
function loadRootEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  if (!fs.existsSync(envPath)) return;
  for (const raw of fs.readFileSync(envPath, "utf8").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadRootEnv();

const DEPLOYED_REGISTRY = "0x8795D28d1665ABe53578343365776DD93E6FB0B5";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const registryAddress =
  process.env.NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS ||
  process.env.HOTEL_REGISTRY_ADDRESS ||
  DEPLOYED_REGISTRY;
const monadRpc =
  process.env.NEXT_PUBLIC_MONAD_RPC_URL ||
  process.env.MONAD_RPC_URL ||
  "https://testnet-rpc.monad.xyz";
const monadExplorer =
  process.env.NEXT_PUBLIC_MONAD_EXPLORER || "https://testnet.monadvision.com";
const monadChainId = process.env.NEXT_PUBLIC_MONAD_CHAIN_ID || "10143";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Required for the frontend Dockerfile (Railway / container deploys).
  // Vercel also supports standalone builds.
  output: "standalone",
  env: {
    NEXT_PUBLIC_API_URL: apiUrl,
    NEXT_PUBLIC_HOTEL_REGISTRY_ADDRESS: registryAddress,
    NEXT_PUBLIC_MONAD_RPC_URL: monadRpc,
    NEXT_PUBLIC_MONAD_CHAIN_ID: monadChainId,
    NEXT_PUBLIC_MONAD_EXPLORER: monadExplorer,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  webpack: (config) => {
    const externals = config.externals ?? [];
    config.externals = Array.isArray(externals)
      ? [...externals, "pino-pretty", "lokijs", "encoding"]
      : externals;
    return config;
  },
  async rewrites() {
    return [
      {
        source: "/backend-api/:path*",
        destination: `${apiUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
