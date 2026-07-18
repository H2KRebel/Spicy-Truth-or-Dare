import { EmbedBuilder } from "discord.js";
import { GAME } from "../config.js";
import { INTENSITY_LABEL } from "../game/intensity.js";
import type { Session, SessionPlayer } from "../game/types.js";
import { CONSENT_COPY } from "../safety/nsfwGate.js";

const COLOR = {
  lobby: 0xff5c8a,
  active: 0xc2185b,
  ended: 0x6d6875,
} as const;

function playerList(session: Session, markCurrent: boolean): string {
  if (session.players.length === 0) return "_No players yet._";
  return session.players
    .map((p, i) => {
      const here = markCurrent && i === session.turnIndex ? "▶ " : "";
      return `${here}${p.displayName} — ${p.score} pt${p.score === 1 ? "" : "s"}`;
    })
    .join("\n");
}

export function lobbyEmbed(session: Session): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR.lobby)
    .setTitle("Consent & Chaos — Lobby")
    .setDescription(CONSENT_COPY)
    .addFields(
      {
        name: `Players (${session.players.length})`,
        value: playerList(session, false),
      },
      {
        name: "Intensity",
        value: INTENSITY_LABEL[session.intensity],
        inline: true,
      },
      {
        name: "To start",
        value: `${GAME.minPlayersToStart}+ players`,
        inline: true,
      },
    )
    .setFooter({ text: "Consent first. Chaos second." });
}

export function turnEmbed(session: Session): EmbedBuilder {
  const player: SessionPlayer | undefined =
    session.players[session.turnIndex];
  const embed = new EmbedBuilder()
    .setColor(COLOR.active)
    .setTitle(`${player?.displayName ?? "Someone"}'s turn`)
    .addFields(
      {
        name: "Intensity",
        value: INTENSITY_LABEL[session.intensity],
        inline: true,
      },
      {
        name: "Scores",
        value: playerList(session, true),
      },
    );

  if (session.currentPrompt) {
    const { type, text } = session.currentPrompt;
    embed.setDescription(`**${type.toUpperCase()}**\n\n${text}`);
  } else {
    embed.setDescription("Pick **Truth** or **Dare** to draw a prompt.");
  }
  return embed;
}

export function endedEmbed(session: Session): EmbedBuilder {
  const ranked = [...session.players].sort((a, b) => b.score - a.score);
  const board =
    ranked.length === 0
      ? "_No scores._"
      : ranked
          .map((p, i) => `**${i + 1}.** ${p.displayName} — ${p.score}`)
          .join("\n");
  return new EmbedBuilder()
    .setColor(COLOR.ended)
    .setTitle("Session ended")
    .setDescription(board)
    .setFooter({ text: "Thanks for playing. Play safe." });
}
