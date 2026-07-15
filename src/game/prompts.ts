import soft from "../packs/soft.json" with { type: "json" };
import spicy from "../packs/spicy.json" with { type: "json" };
import explicit from "../packs/explicit.json" with { type: "json" };
import { isWithinMax, type Intensity } from "./intensity.js";
import type { Prompt, PromptType } from "./types.js";

const ALL_PROMPTS: Prompt[] = [
  ...(soft as Prompt[]),
  ...(spicy as Prompt[]),
  ...(explicit as Prompt[]),
];

function pickRandom(pool: Prompt[]): Prompt | null {
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

export function drawPrompt(options: {
  type: PromptType;
  maxIntensity: Intensity;
  playerCount: number;
  excludeIds: string[];
}): Prompt | null {
  const matches = (prompt: Prompt) => {
    if (prompt.type !== options.type) return false;
    if (!isWithinMax(prompt.intensity, options.maxIntensity)) return false;
    if ((prompt.minPlayers ?? 1) > options.playerCount) return false;
    return true;
  };

  const pool = ALL_PROMPTS.filter(
    (prompt) => matches(prompt) && !options.excludeIds.includes(prompt.id),
  );

  const picked = pickRandom(pool);
  if (picked) return picked;

  return pickRandom(ALL_PROMPTS.filter(matches));
}
