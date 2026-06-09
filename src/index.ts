import {
  Client,
  Events,
  GatewayIntentBits,
  Interaction,
} from "discord.js";
import { config } from "./config.js";
import { handlers } from "./discord/commands.js";

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, (c) => {
  console.log(`[bot] ready as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction: Interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const handler = handlers[interaction.commandName];
  if (!handler) {
    console.warn(`[bot] no handler for command: ${interaction.commandName}`);
    return;
  }

  try {
    await handler(interaction);
  } catch (err) {
    console.error(`[bot] handler error for /${interaction.commandName}:`, err);
    const errorMessage = "Something went wrong. Please try again.";
    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({ content: errorMessage });
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    } catch {
      // ignore secondary failure
    }
  }
});

client.login(config.discordToken);
