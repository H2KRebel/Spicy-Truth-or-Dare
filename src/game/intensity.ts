export type Intensity = "soft" | "spicy" | "explicit";

export const INTENSITY_ORDER: Intensity[] = ["soft", "spicy", "explicit"];

export const INTENSITY_LABEL: Record<Intensity, string> = {
  soft: "Soft",
  spicy: "Spicy",
  explicit: "Explicit",
};

export function isIntensity(value: string): value is Intensity {
  return INTENSITY_ORDER.includes(value as Intensity);
}

export function intensityRank(intensity: Intensity): number {
  return INTENSITY_ORDER.indexOf(intensity);
}

export function isWithinMax(candidate: Intensity, max: Intensity): boolean {
  return intensityRank(candidate) <= intensityRank(max);
}

export function clampIntensity(desired: Intensity, max: Intensity): Intensity {
  return isWithinMax(desired, max) ? desired : max;
}
