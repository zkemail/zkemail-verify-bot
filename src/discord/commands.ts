import {
  SlashCommandBuilder,
  PermissionFlagsBits,
  type ChatInputCommandInteraction,
} from "discord.js";
import { handleVerify } from "./commands/verify.js";
import { handleVerifyConfig } from "./commands/verifyConfig.js";
import { handleWhois } from "./commands/whois.js";
import { handleMe } from "./commands/me.js";

export type SlashHandler = (
  interaction: ChatInputCommandInteraction,
) => Promise<void>;

export const commandDefinitions = [
  new SlashCommandBuilder()
    .setName("verify")
    .setDescription("Verify that you own an ENS name with a ZK-verified Discord handle")
    .addStringOption((opt) =>
      opt
        .setName("ens")
        .setDescription("Your ENS name, e.g. vitalik.eth")
        .setRequired(true),
    )
    .toJSON(),
  new SlashCommandBuilder()
    .setName("verify-config")
    .setDescription("Configure the verification bot for this server")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false)
    .addSubcommand((sub) =>
      sub
        .setName("role")
        .setDescription("Set the role granted on successful verification")
        .addRoleOption((opt) =>
          opt
            .setName("role")
            .setDescription("Role to grant")
            .setRequired(true),
        ),
    )
    .toJSON(),
  new SlashCommandBuilder()
    .setName("whois")
    .setDescription("Show the ENS name linked to a user via this bot")
    .addUserOption((opt) =>
      opt
        .setName("user")
        .setDescription("The user to look up")
        .setRequired(true),
    )
    .toJSON(),
  new SlashCommandBuilder()
    .setName("me")
    .setDescription("Show your linked ENS name in this server")
    .toJSON(),
];

export const handlers: Record<string, SlashHandler> = {
  verify: handleVerify,
  "verify-config": handleVerifyConfig,
  whois: handleWhois,
  me: handleMe,
};
