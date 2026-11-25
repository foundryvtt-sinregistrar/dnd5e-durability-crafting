import { DND2024_CRAFTING } from "../core/rules.mjs";
export function mundane(price, workers = 1) {
  if (arguments.length > 2 || !Number.isFinite(price) || price < 0 || !Number.isSafeInteger(workers) || workers < 1) throw new TypeError("Invalid crafting parameters");
  const days = Math.ceil(price / DND2024_CRAFTING.dailyProgressGp);
  return { cost: Math.floor(price * DND2024_CRAFTING.materialFraction), days: days / workers };
}
export function repairCost(price, current, target, max) {
  if (![price,current,target,max].every(Number.isFinite) || price < 0 || max <= 0 || current < 0 || target < current || target > max) throw new TypeError("Invalid repair parameters");
  return price * .5 * ((target - current) / max);
}
