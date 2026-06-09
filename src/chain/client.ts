import { createPublicClient, http, type PublicClient } from "viem";
import { sepolia } from "viem/chains";
import { config } from "../config.js";

let cached: PublicClient | undefined;

export function getPublicClient(): PublicClient {
  if (cached) return cached;
  cached = createPublicClient({
    chain: sepolia,
    transport: http(config.rpcUrl),
  });
  return cached;
}
