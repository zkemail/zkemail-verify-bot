import "dotenv/config";

function required(name: string, value: string | undefined): string {
  if (!value || value.length === 0) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export const config = {
  discordToken: required("DISCORD_TOKEN", process.env.DISCORD_TOKEN),
  discordClientId: required("DISCORD_CLIENT_ID", process.env.DISCORD_CLIENT_ID),
  discordDevGuildId: process.env.DISCORD_DEV_GUILD_ID || undefined,
  rpcUrl: process.env.RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
  chainId: Number(process.env.CHAIN_ID || "11155111"),
  discordVerifierAddress:
    process.env.DISCORD_VERIFIER_ADDRESS ||
    "0x3BFCF7604AD737d5a151434B6495ec551Aae054e",
  ensZkEmailUrl: process.env.ENS_ZK_EMAIL_URL || "https://ens.zk.email",
  dbPath: process.env.DB_PATH || "./data/bot.db",
} as const;
