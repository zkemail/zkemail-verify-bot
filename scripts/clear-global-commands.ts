/**
 * Clears all GLOBAL Discord slash commands for this bot.
 *
 * Use case: during development you sometimes register globally (when
 * DISCORD_DEV_GUILD_ID is unset), then switch to per-guild registration (when
 * it's set). The global commands stick around and show up as duplicates in
 * any guild the bot joins. Run this once to wipe them; guild commands are
 * untouched.
 *
 * Usage:
 *   npm run clear-globals
 */
import { REST, Routes } from "discord.js";
import { config } from "../src/config.js";

const rest = new REST().setToken(config.discordToken);

console.log(
  `[clear-globals] clearing global commands for application ${config.discordClientId}…`,
);

await rest.put(Routes.applicationCommands(config.discordClientId), {
  body: [],
});

console.log("[clear-globals] done. Guild-scoped commands are unaffected.");
