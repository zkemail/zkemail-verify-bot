import {
  MessageFlags,
  type ChatInputCommandInteraction,
} from "discord.js";
import { getUserLink } from "../../storage/db.js";

export async function handleWhois(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  if (!interaction.inGuild() || !interaction.guildId) {
    await interaction.reply({
      content: "This command must be used in a server.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const user = interaction.options.getUser("user", true);
  const link = getUserLink(interaction.guildId, user.id);

  if (!link) {
    await interaction.reply({
      content: `<@${user.id}> hasn't verified an ENS name in this server yet.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const verifiedDate = new Date(link.verifiedAt).toISOString().slice(0, 10);
  await interaction.reply({
    content: `<@${user.id}> verified \`${link.ensName}\` on ${verifiedDate} (Discord handle: \`${link.discordUsername}\`).`,
  });
}
