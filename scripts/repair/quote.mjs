import { repairCost } from "../crafting/calculations.mjs";
import { condition, normalize } from "../durability/model.mjs";

const REPAIR_DC = Object.freeze({ good: 10, worn: 12, damaged: 15, critical: 20, broken: 25 });

export function quotePhysicalRepair({ value, max }, target, priceCopper) {
  const physical = normalize(value, max);
  if (physical.value !== value || !Number.isSafeInteger(target) || target <= value || target > max) {
    throw new RangeError("Repair target must be above current durability and within its maximum");
  }
  const state = condition(value, max);
  const materialsCopper = repairCost(priceCopper, value, target, max);
  const quarters = Number((4n * BigInt(target - value) + BigInt(max) - 1n) / BigInt(max));
  return {
    current: value,
    target,
    max,
    condition: state,
    dc: REPAIR_DC[state],
    materialsCopper,
    costCopper: Math.ceil(materialsCopper),
    minutesRequired: quarters * 60,
    facility: ["damaged", "critical", "broken"].includes(state) ? "specialized" : "portable"
  };
}
