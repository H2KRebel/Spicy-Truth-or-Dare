import type { ActionRowBuilder, ButtonBuilder, EmbedBuilder } from "discord.js";
import type { Session } from "../game/types.js";
import { buttonsFor } from "./buttons.js";
import { endedEmbed, lobbyEmbed, turnEmbed } from "./embeds.js";

export { buttonId, parseButtonId, type ButtonAction } from "./buttons.js";

export interface SessionView {
  embeds: EmbedBuilder[];
  components: ActionRowBuilder<ButtonBuilder>[];
}

/** Render the whole message payload for a session in its current state. */
export function renderSession(session: Session): SessionView {
  const embed =
    session.status === "lobby"
      ? lobbyEmbed(session)
      : session.status === "active"
        ? turnEmbed(session)
        : endedEmbed(session);
  return { embeds: [embed], components: buttonsFor(session) };
}
