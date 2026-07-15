import type { TextBasedChannel } from "discord.js";
import type { Intensity } from "./intensity.js";

export type PromptType = "truth" | "dare";

export interface Prompt {
  id: string;
  type: PromptType;
  intensity: Intensity;
  text: string;
  tags: string[];
  minPlayers?: number;
}

export interface GuildConfig {
  guildId: string;
  enabled: boolean;
  maxIntensity: Intensity;
  allowedRoleIds: string[];
}

export type SessionStatus = "lobby" | "active" | "ended";

export interface SessionPlayer {
  userId: string;
  displayName: string;
  skipsUsed: number;
  score: number;
  consented: boolean;
}

export interface Session {
  id: string;
  guildId: string;
  channelId: string;
  hostId: string;
  status: SessionStatus;
  intensity: Intensity;
  players: SessionPlayer[];
  turnIndex: number;
  currentPrompt: Prompt | null;
  rerollsUsedThisTurn: number;
  recentPromptIds: string[];
  messageId: string | null;
  createdAt: number;
  turnStartedAt: number | null;
}

export function isNsfwChannel(channel: TextBasedChannel | null): boolean {
  if (!channel || !("nsfw" in channel)) return false;
  return Boolean(channel.nsfw);
}
