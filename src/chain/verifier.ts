import { namehash } from "viem/ens";
import { getPublicClient } from "./client.js";
import { textRecordVerifierAbi } from "./abi.js";
import {
  DISCORD_TEXT_RECORD_KEY,
  DISCORD_VERIFIER_ADDRESS,
} from "./contracts.js";

export type VerificationResult =
  | { ok: true }
  | { ok: false; reason: "not_verified" | "rpc_error"; message?: string };

/**
 * True iff a valid ZK proof has been submitted linking `discordUsername` to `ensName`.
 *
 * Reads `verifyTextRecord` on the Sepolia Discord LinkHandleEntrypoint, which reads
 * from the entrypoint's own ZK-gated storage — not the ENS resolver. A plain
 * `resolver.setText(...)` call by the ENS owner is invisible to this check.
 */
export async function isDiscordHandleVerified(
  ensName: string,
  discordUsername: string,
): Promise<VerificationResult> {
  const client = getPublicClient();
  try {
    const node = namehash(ensName);
    const result = await client.readContract({
      address: DISCORD_VERIFIER_ADDRESS,
      abi: textRecordVerifierAbi,
      functionName: "verifyTextRecord",
      args: [node, DISCORD_TEXT_RECORD_KEY, discordUsername],
    });
    return result ? { ok: true } : { ok: false, reason: "not_verified" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, reason: "rpc_error", message };
  }
}
