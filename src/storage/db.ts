import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { config } from "../config.js";

mkdirSync(dirname(config.dbPath), { recursive: true });

const db = new Database(config.dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS guild_config (
    guild_id TEXT PRIMARY KEY,
    verified_role_id TEXT
  );

  CREATE TABLE IF NOT EXISTS user_links (
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    ens_name TEXT NOT NULL,
    discord_username TEXT NOT NULL,
    verified_at INTEGER NOT NULL,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE INDEX IF NOT EXISTS user_links_ens_idx ON user_links(ens_name);
`);

export type GuildConfig = {
  guildId: string;
  verifiedRoleId: string | null;
};

export type UserLink = {
  guildId: string;
  userId: string;
  ensName: string;
  discordUsername: string;
  verifiedAt: number;
};

const getGuildConfigStmt = db.prepare<[string], { guild_id: string; verified_role_id: string | null }>(
  "SELECT guild_id, verified_role_id FROM guild_config WHERE guild_id = ?",
);

const upsertGuildConfigStmt = db.prepare<[string, string | null]>(
  `INSERT INTO guild_config (guild_id, verified_role_id)
   VALUES (?, ?)
   ON CONFLICT(guild_id) DO UPDATE SET verified_role_id = excluded.verified_role_id`,
);

const upsertUserLinkStmt = db.prepare<[string, string, string, string, number]>(
  `INSERT INTO user_links (guild_id, user_id, ens_name, discord_username, verified_at)
   VALUES (?, ?, ?, ?, ?)
   ON CONFLICT(guild_id, user_id) DO UPDATE SET
     ens_name = excluded.ens_name,
     discord_username = excluded.discord_username,
     verified_at = excluded.verified_at`,
);

const getUserLinkStmt = db.prepare<[string, string], {
  guild_id: string;
  user_id: string;
  ens_name: string;
  discord_username: string;
  verified_at: number;
}>(
  "SELECT guild_id, user_id, ens_name, discord_username, verified_at FROM user_links WHERE guild_id = ? AND user_id = ?",
);

export function getGuildConfig(guildId: string): GuildConfig {
  const row = getGuildConfigStmt.get(guildId);
  if (!row) return { guildId, verifiedRoleId: null };
  return { guildId: row.guild_id, verifiedRoleId: row.verified_role_id };
}

export function setVerifiedRole(guildId: string, roleId: string | null): void {
  upsertGuildConfigStmt.run(guildId, roleId);
}

export function linkUserToEns(args: {
  guildId: string;
  userId: string;
  ensName: string;
  discordUsername: string;
}): void {
  upsertUserLinkStmt.run(
    args.guildId,
    args.userId,
    args.ensName,
    args.discordUsername,
    Date.now(),
  );
}

export function getUserLink(guildId: string, userId: string): UserLink | null {
  const row = getUserLinkStmt.get(guildId, userId);
  if (!row) return null;
  return {
    guildId: row.guild_id,
    userId: row.user_id,
    ensName: row.ens_name,
    discordUsername: row.discord_username,
    verifiedAt: row.verified_at,
  };
}
