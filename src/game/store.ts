import { clampIntensity } from "./intensity.js";
import type { GuildConfig, Session } from "./types.js";

const guildConfigs = new Map<string, GuildConfig>();
const sessionsByChannel = new Map<string, Session>();
const sessionsById = new Map<string, Session>();

export function getGuildConfig(guildId: string): GuildConfig {
  let config = guildConfigs.get(guildId);
  if (!config) {
    config = {
      guildId,
      enabled: false,
      maxIntensity: "spicy",
      allowedRoleIds: [],
    };
    guildConfigs.set(guildId, config);
  }
  return config;
}

export function updateGuildConfig(
  guildId: string,
  patch: Partial<Omit<GuildConfig, "guildId">>,
): GuildConfig {
  const current = getGuildConfig(guildId);
  const next: GuildConfig = {
    ...current,
    ...patch,
    guildId,
    maxIntensity: patch.maxIntensity
      ? clampIntensity(patch.maxIntensity, "explicit")
      : current.maxIntensity,
  };
  guildConfigs.set(guildId, next);
  return next;
}

export function getSessionByChannel(channelId: string): Session | undefined {
  return sessionsByChannel.get(channelId);
}

export function getSessionById(sessionId: string): Session | undefined {
  return sessionsById.get(sessionId);
}

export function saveSession(session: Session): void {
  sessionsById.set(session.id, session);
  sessionsByChannel.set(session.channelId, session);
}

export function deleteSession(session: Session): void {
  sessionsById.delete(session.id);
  const current = sessionsByChannel.get(session.channelId);
  if (current?.id === session.id) {
    sessionsByChannel.delete(session.channelId);
  }
}
