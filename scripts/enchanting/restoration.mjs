import { magicByRarity } from "../../data/rules/dnd2024/magic-crafting.mjs";
import { quotePhysicalRepair } from "../repair/quote.mjs";

export const MAGICAL_MAXIMUM = 100;
const RESTORATION_DC = Object.freeze({ common: 10, uncommon: 12, rare: 15, veryRare: 20, legendary: 25 });

export function quoteMagicalRestoration(integrity, target, rarity, copperPerGold) {
  if (!Object.hasOwn(RESTORATION_DC, rarity)) throw new RangeError("Unsupported rarity for magical restoration");
  const [, costGold] = magicByRarity[rarity];
  const quote = quotePhysicalRepair(integrity, target, costGold * copperPerGold);
  return { ...quote, condition: magicalCondition(integrity), rarity, dc: RESTORATION_DC[rarity], facility: "arcane" };
}

export function magicalCondition({ value, max }) {
  const ratio = value / max;
  if (value === 0) return "dormant";
  if (ratio < 0.25) return "critical";
  if (ratio < 0.5) return "unstable";
  if (ratio < 0.75) return "weakened";
  return "stable";
}
