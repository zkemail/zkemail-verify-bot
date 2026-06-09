/**
 * Registers slash commands with Discord.
 *
 * - If DISCORD_DEV_GUILD_ID is set, registers per-guild (instant, dev-friendly).
 * - Otherwise, registers globally (may take up to an hour to propagate).
 *
 * Run after any command-shape change:
 *   tsx scripts/register-commands.ts
 */
import { REST, Routes } from "discord.js";
import { config } from "../src/config.js";
import { commandDefinitions } from "../src/discord/commands.js";

const rest = new REST().setToken(config.discordToken);

const route = config.discordDevGuildId
  ? Routes.applicationGuildCommands(
      config.discordClientId,
      config.discordDevGuildId,
    )
  : Routes.applicationCommands(config.discordClientId);

console.log(
  `[register] uploading ${commandDefinitions.length} commands ` +
    `(${config.discordDevGuildId ? `guild ${config.discordDevGuildId}` : "global"})…`,
);

const result = await rest.put(route, { body: commandDefinitions });
const count = Array.isArray(result) ? result.length : 0;
console.log(`[register] done — ${count} commands registered.`);
