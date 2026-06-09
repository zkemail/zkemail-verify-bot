/**
 * Manual sanity check for the on-chain read.
 *
 * Usage:
 *   tsx scripts/test-verifier.ts <ens-name> <discord-username>
 *
 * Example:
 *   tsx scripts/test-verifier.ts vitalik.eth vitalik
 *
 * Returns true/false based on whether a ZK proof has been submitted to the
 * Sepolia Discord LinkHandleEntrypoint binding the handle to the ENS name.
 */
import { isDiscordHandleVerified } from "../src/chain/verifier.js";

const [, , ensName, discordUsername] = process.argv;
if (!ensName || !discordUsername) {
  console.error("Usage: tsx scripts/test-verifier.ts <ens-name> <discord-username>");
  process.exit(1);
}

const result = await isDiscordHandleVerified(ensName, discordUsername);
console.log(JSON.stringify({ ensName, discordUsername, result }, null, 2));
