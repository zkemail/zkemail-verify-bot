import { config } from "../config.js";

export function buildVerifyDeepLink(args: {
  ensName: string;
  discordUsername: string;
}): string {
  const params = new URLSearchParams({
    ens: args.ensName,
    platform: "discord",
    handle: args.discordUsername,
  });
  return `${config.ensZkEmailUrl}/verify?${params.toString()}`;
}

export function firstTimeVerifyMessage(args: {
  ensName: string;
  discordUsername: string;
}): string {
  const link = buildVerifyDeepLink(args);
  return [
    `❌ Your Discord handle \`${args.discordUsername}\` isn't verified on \`${args.ensName}\` yet.`,
    "",
    "**To verify (one-time, ~2 minutes):**",
    `1. Open ${link}`,
    `2. Connect the wallet that owns \`${args.ensName}\``,
    "3. Make sure you have a recent Discord password-reset email in your Gmail (or request one — it's free)",
    "4. Click \"Sign in with Google\" — we'll find the email and generate a ZK proof automatically",
    "5. Approve the on-chain transaction",
    "",
    `Then run \`/verify ${args.ensName}\` again here. You'll be verified instantly.`,
  ].join("\n");
}

export function rpcErrorMessage(): string {
  return [
    "⚠️ Something went wrong reading the verification on-chain.",
    "This usually means the Sepolia RPC is rate-limiting or down. Try again in a minute.",
  ].join("\n");
}
