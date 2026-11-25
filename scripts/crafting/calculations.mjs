import { DND2024_CRAFTING } from "../core/rules.mjs";
// Provisional D&D 2024 calculation; audit rounding and minimum work before release.
export function mundane(price, workers = 1) {
  if (arguments.length > 2 || !Number.isFinite(price) || price < 0 || !Number.isSafeInteger(workers) || workers < 1) throw new TypeError("Invalid crafting parameters");
  return { cost: Math.floor(price * DND2024_CRAFTING.materialFraction), days: Math.ceil(price / (DND2024_CRAFTING.dailyProgressGp * workers)) };
}
export function repairCost(price, current, target, max) {
  if (![price,current,target,max].every(Number.isFinite) || price < 0 || max <= 0 || current < 0 || target < current || target > max) throw new TypeError("Invalid repair parameters");
  return price * .5 * ((target - current) / max);
}
