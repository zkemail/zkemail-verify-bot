import {
  GuildMember,
  MessageFlags,
  type ChatInputCommandInteraction,
} from "discord.js";
import { isDiscordHandleVerified } from "../../chain/verifier.js";
import {
  getGuildConfig,
  linkUserToEns,
} from "../../storage/db.js";
import {
  firstTimeVerifyMessage,
  rpcErrorMessage,
} from "../messages.js";
import {
  getCanonicalDiscordUsername,
  normalizeEnsName,
} from "../util.js";

export async function handleVerify(
  interaction: ChatInputCommandInteraction,
): Promise<void> {
  if (!interaction.inGuild() || !interaction.guildId) {
    await interaction.reply({
      content: "This command must be used in a server.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const rawEns = interaction.options.getString("ens", true);
  const ensName = normalizeEnsName(rawEns);
  if (!ensName) {
    await interaction.reply({
      content: `❌ \`${rawEns}\` doesn't look like a valid ENS name.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const discordUsername = getCanonicalDiscordUsername(interaction.user.username);

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const result = await isDiscordHandleVerified(ensName, discordUsername);

  if (!result.ok && result.reason === "rpc_error") {
    await interaction.editReply({ content: rpcErrorMessage() });
    console.error("[verify] rpc_error:", result.message);
    return;
  }

  if (!result.ok) {
    await interaction.editReply({
      content: firstTimeVerifyMessage({ ensName, discordUsername }),
    });
    return;
  }

  // Verified. Grant role if configured.
  const guildConfig = getGuildConfig(interaction.guildId);
  let roleNote = "";

  if (guildConfig.verifiedRoleId) {
    try {
      const member =
        interaction.member instanceof GuildMember
          ? interaction.member
          : await interaction.guild?.members.fetch(interaction.user.id);
      if (member) {
        await member.roles.add(guildConfig.verifiedRoleId);
        roleNote = `\nRole <@&${guildConfig.verifiedRoleId}> granted.`;
      } else {
        roleNote = "\n⚠️ Verified, but I couldn't fetch your guild member object to assign the role.";
      }
    } catch (err) {
      console.error("[verify] role add failed:", err);
      roleNote =
        "\n⚠️ Verified, but I couldn't assign the role. Make sure my role is above the verified role in this server's role list.";
    }
  } else {
    roleNote =
      "\n_No verified role configured yet — ask an admin to run `/verify-config role`._";
  }

  linkUserToEns({
    guildId: interaction.guildId,
    userId: interaction.user.id,
    ensName,
    discordUsername,
  });

  await interaction.editReply({
    content: `✅ Verified! \`${ensName}\` is linked to your Discord handle \`${discordUsername}\` via a ZK proof.${roleNote}`,
  });
}
