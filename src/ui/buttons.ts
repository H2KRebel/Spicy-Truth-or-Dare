import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { GAME } from "../config.js";
import type { Session } from "../game/types.js";

/**
 * Button custom-id scheme: `tod:<action>:<sessionId>`. The interaction router
 * splits on ":" and dispatches by action, using the id to find the session.
 */
export type ButtonAction =
  | "join"
  | "start"
  | "truth"
  | "dare"
  | "done"
  | "skip"
  | "reroll"
  | "end";

const PREFIX = "tod";

export function buttonId(action: ButtonAction, sessionId: string): string {
  return `${PREFIX}:${action}:${sessionId}`;
}

export function parseButtonId(
  customId: string,
): { action: ButtonAction; sessionId: string } | null {
  const parts = customId.split(":");
  if (parts.length !== 3 || parts[0] !== PREFIX) return null;
  return { action: parts[1] as ButtonAction, sessionId: parts[2]! };
}

function button(
  action: ButtonAction,
  sessionId: string,
  label: string,
  style: ButtonStyle,
  opts: { disabled?: boolean; emoji?: string } = {},
): ButtonBuilder {
  const b = new ButtonBuilder()
    .setCustomId(buttonId(action, sessionId))
    .setLabel(label)
    .setStyle(style);
  if (opts.emoji) b.setEmoji(opts.emoji);
  if (opts.disabled) b.setDisabled(true);
  return b;
}

type Row = ActionRowBuilder<ButtonBuilder>;

function row(...buttons: ButtonBuilder[]): Row {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(...buttons);
}

/** Buttons for the current session state. Empty once the session has ended. */
export function buttonsFor(session: Session): Row[] {
  const id = session.id;

  if (session.status === "lobby") {
    return [
      row(
        button("join", id, "I am 18+ — Join", ButtonStyle.Primary, {
          emoji: "🔞",
        }),
        button("start", id, "Start game", ButtonStyle.Success, {
          disabled: session.players.length < GAME.minPlayersToStart,
        }),
        button("end", id, "End", ButtonStyle.Danger),
      ),
    ];
  }

  if (session.status === "active") {
    // Before a prompt is drawn: choose Truth or Dare. After: act on it.
    const actionRow = session.currentPrompt
      ? row(
          button("done", id, "Done", ButtonStyle.Success, { emoji: "✅" }),
          button("skip", id, "Skip", ButtonStyle.Secondary, { emoji: "⏭️" }),
          button("reroll", id, "Reroll", ButtonStyle.Secondary, {
            emoji: "🎲",
            disabled: session.rerollsUsedThisTurn >= GAME.maxRerollsPerTurn,
          }),
        )
      : row(
          button("truth", id, "Truth", ButtonStyle.Primary),
          button("dare", id, "Dare", ButtonStyle.Danger),
        );
    return [actionRow, row(button("end", id, "End session", ButtonStyle.Danger))];
  }

  return [];
}
