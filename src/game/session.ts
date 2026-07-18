import { randomUUID } from "node:crypto";
import { GAME } from "../config.js";
import { clampIntensity, type Intensity } from "./intensity.js";
import { drawPrompt } from "./prompts.js";
import { deleteSession, saveSession } from "./store.js";
import type { Prompt, PromptType, Session, SessionPlayer } from "./types.js";

/** How many recent prompt ids to remember per session before a prompt can repeat. */
const RECENT_PROMPT_MEMORY = 10;

export type ActionResult =
  | { ok: true; session: Session }
  | { ok: false; reason: string };

function ok(session: Session): ActionResult {
  return { ok: true, session };
}

function fail(reason: string): ActionResult {
  return { ok: false, reason };
}

/**
 * Create a lobby with the host already joined and consented — invoking
 * `/tod start` is an intentional, adult act, so the host counts as player one.
 */
export function createSession(input: {
  guildId: string;
  channelId: string;
  hostId: string;
  hostName: string;
  intensity: Intensity;
}): Session {
  const now = Date.now();
  const host: SessionPlayer = {
    userId: input.hostId,
    displayName: input.hostName,
    skipsUsed: 0,
    score: 0,
    consented: true,
  };
  const session: Session = {
    id: randomUUID(),
    guildId: input.guildId,
    channelId: input.channelId,
    hostId: input.hostId,
    status: "lobby",
    intensity: input.intensity,
    players: [host],
    turnIndex: 0,
    currentPrompt: null,
    rerollsUsedThisTurn: 0,
    recentPromptIds: [],
    messageId: null,
    createdAt: now,
    turnStartedAt: null,
  };
  saveSession(session);
  return session;
}

/** Add a consenting player, or refresh their display name if they re-join. */
export function addPlayer(
  session: Session,
  player: { userId: string; displayName: string },
): ActionResult {
  if (session.status !== "lobby") {
    return fail("The game has already started. Wait for the next session.");
  }
  const existing = session.players.find((p) => p.userId === player.userId);
  if (existing) {
    existing.displayName = player.displayName;
    existing.consented = true;
    saveSession(session);
    return ok(session);
  }
  session.players.push({
    userId: player.userId,
    displayName: player.displayName,
    skipsUsed: 0,
    score: 0,
    consented: true,
  });
  saveSession(session);
  return ok(session);
}

/** Remove a player from the lobby or a running game, keeping the turn valid. */
export function removePlayer(session: Session, userId: string): ActionResult {
  const index = session.players.findIndex((p) => p.userId === userId);
  if (index === -1) return ok(session);

  session.players.splice(index, 1);

  if (session.players.length === 0) {
    return endSession(session);
  }
  // Keep the pointer on the player whose turn it still is. Removing someone
  // before the current player shifts everyone down by one.
  if (index < session.turnIndex) {
    session.turnIndex -= 1;
  }
  session.turnIndex %= session.players.length;
  saveSession(session);
  return ok(session);
}

export function startGame(session: Session): ActionResult {
  if (session.status !== "lobby") {
    return fail("This session has already started.");
  }
  if (session.players.length < GAME.minPlayersToStart) {
    return fail(
      `You need at least ${GAME.minPlayersToStart} players to start.`,
    );
  }
  session.status = "active";
  session.turnIndex = 0;
  session.currentPrompt = null;
  session.rerollsUsedThisTurn = 0;
  session.turnStartedAt = Date.now();
  saveSession(session);
  return ok(session);
}

export function currentPlayer(session: Session): SessionPlayer | null {
  if (session.players.length === 0) return null;
  return session.players[session.turnIndex % session.players.length] ?? null;
}

/** Clamp a requested intensity to the server-configured ceiling. */
export function setSessionIntensity(
  session: Session,
  desired: Intensity,
  guildMax: Intensity,
): ActionResult {
  session.intensity = clampIntensity(desired, guildMax);
  saveSession(session);
  return ok(session);
}

function rememberPrompt(session: Session, prompt: Prompt): void {
  session.recentPromptIds.push(prompt.id);
  if (session.recentPromptIds.length > RECENT_PROMPT_MEMORY) {
    session.recentPromptIds = session.recentPromptIds.slice(
      -RECENT_PROMPT_MEMORY,
    );
  }
}

function draw(session: Session, type: PromptType): Prompt | null {
  return drawPrompt({
    type,
    maxIntensity: session.intensity,
    playerCount: session.players.length,
    excludeIds: session.recentPromptIds,
  });
}

/** The current player chooses Truth or Dare; draws the first prompt of the turn. */
export function chooseType(session: Session, type: PromptType): ActionResult {
  if (session.status !== "active") {
    return fail("There's no active game in this channel.");
  }
  const prompt = draw(session, type);
  if (!prompt) {
    return fail(`No ${type} prompts are available at this intensity.`);
  }
  session.currentPrompt = prompt;
  rememberPrompt(session, prompt);
  saveSession(session);
  return ok(session);
}

/** Re-draw the same prompt type, spending one of the turn's reroll allowance. */
export function reroll(session: Session): ActionResult {
  if (session.status !== "active" || !session.currentPrompt) {
    return fail("There's nothing to reroll yet.");
  }
  if (session.rerollsUsedThisTurn >= GAME.maxRerollsPerTurn) {
    return fail("You've used your reroll for this turn.");
  }
  const prompt = draw(session, session.currentPrompt.type);
  if (!prompt) {
    return fail("No other prompt is available to reroll into.");
  }
  session.rerollsUsedThisTurn += 1;
  session.currentPrompt = prompt;
  rememberPrompt(session, prompt);
  saveSession(session);
  return ok(session);
}

function advanceTurn(session: Session): void {
  session.turnIndex = (session.turnIndex + 1) % session.players.length;
  session.currentPrompt = null;
  session.rerollsUsedThisTurn = 0;
  session.turnStartedAt = Date.now();
}

/** Current player skips their prompt, if they have skips left, and the turn passes. */
export function skipTurn(session: Session): ActionResult {
  if (session.status !== "active") {
    return fail("There's no active game in this channel.");
  }
  const player = currentPlayer(session);
  if (!player) return fail("There's no current player.");
  if (player.skipsUsed >= GAME.maxSkipsPerPlayer) {
    return fail(
      `You're out of skips (max ${GAME.maxSkipsPerPlayer} per player).`,
    );
  }
  player.skipsUsed += 1;
  advanceTurn(session);
  saveSession(session);
  return ok(session);
}

/** Current player completes their prompt, scores a point, and the turn passes. */
export function completeTurn(session: Session): ActionResult {
  if (session.status !== "active") {
    return fail("There's no active game in this channel.");
  }
  if (!session.currentPrompt) {
    return fail("Pick Truth or Dare first.");
  }
  const player = currentPlayer(session);
  if (!player) return fail("There's no current player.");
  player.score += 1;
  advanceTurn(session);
  saveSession(session);
  return ok(session);
}

/** True once the current turn has outlived `turnTimeoutMs`. */
export function isTurnExpired(session: Session, now = Date.now()): boolean {
  if (session.status !== "active" || session.turnStartedAt === null) {
    return false;
  }
  return now - session.turnStartedAt > GAME.turnTimeoutMs;
}

export function endSession(session: Session): ActionResult {
  session.status = "ended";
  session.currentPrompt = null;
  deleteSession(session);
  return ok(session);
}
