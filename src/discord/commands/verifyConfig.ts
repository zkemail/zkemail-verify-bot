import {
  MessageFlags,
  type ChatInputCommandInteraction,
} from "discord.js";
import { setVerifiedRole } from "../../storage/db.js";

export async function handleVerifyConfig(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  if (!interaction.inGuild() || !interaction.guildId) {
    await interaction.reply({
      content: "This command must be used in a server.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const sub = interaction.options.getSubcommand(true);

  if (sub === "role") {
    const role = interaction.options.getRole("role", true);
    setVerifiedRole(interaction.guildId, role.id);
    await interaction.reply({
      content: `✅ Verified role set to <@&${role.id}>. Members who run \`/verify <ens>\` and pass the on-chain check will get this role.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.reply({
    content: `Unknown subcommand: ${sub}`,
    flags: MessageFlags.Ephemeral,
  });
}
