import {
  MessageFlags,
  type ChatInputCommandInteraction,
} from "discord.js";
import { getUserLink } from "../../storage/db.js";

export async function handleMe(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  if (!interaction.inGuild() || !interaction.guildId) {
    await interaction.reply({
      content: "This command must be used in a server.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const link = getUserLink(interaction.guildId, interaction.user.id);

  if (!link) {
    await interaction.reply({
      content:
        "You haven't verified an ENS name in this server yet. Run `/verify <your-ens>` to start.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const verifiedDate = new Date(link.verifiedAt).toISOString().slice(0, 10);
  await interaction.reply({
    content: `You're verified as \`${link.ensName}\` (Discord handle \`${link.discordUsername}\`) since ${verifiedDate}.`,
    flags: MessageFlags.Ephemeral,
  });
}
