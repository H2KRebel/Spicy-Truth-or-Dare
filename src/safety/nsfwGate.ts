import type { GuildMember, TextBasedChannel } from "discord.js";
import { isNsfwChannel, type GuildConfig } from "../game/types.js";

export type GateResult = { ok: true } | { ok: false; reason: string };

export function assertNsfwChannel(channel: TextBasedChannel | null): GateResult {
  if (!isNsfwChannel(channel)) {
    return {
      ok: false,
      reason:
        "This bot only runs in age-restricted (NSFW) channels. Mark the channel as NSFW and try again.",
    };
  }
  return { ok: true };
}

export function assertGuildEnabled(config: GuildConfig | undefined): GateResult {
  if (!config?.enabled) {
    return {
      ok: false,
      reason: "Consent & Chaos is not enabled here. An admin must run `/setup enable`.",
    };
  }
  return { ok: true };
}

export function assertAllowedRole(
  member: GuildMember | null,
  config: GuildConfig,
): GateResult {
  if (config.allowedRoleIds.length === 0) return { ok: true };
  if (!member) {
    return { ok: false, reason: "Could not verify your roles." };
  }
  const hasRole = config.allowedRoleIds.some((id) => member.roles.cache.has(id));
  if (!hasRole) {
    return {
      ok: false,
      reason: "You need an allowed role to play in this server.",
    };
  }
  return { ok: true };
}

export const CONSENT_COPY =
  "By joining you confirm you are **18+**, consent to adult content, and can skip any prompt. Play only with people who also consent.";
