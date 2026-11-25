import { healingPotion, magicByRarity, scrollByLevel } from "../../data/rules/dnd2024/magic-crafting.mjs";

export function quoteMagicCrafting({ kind, rarity, consumable = false, level, baseCopper = 0, componentCopper = 0 }, workers = 1) {
  if (!Number.isSafeInteger(workers) || workers < 1
    || ![baseCopper, componentCopper].every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new TypeError("Invalid magical crafting parameters");
  }
  let values;
  if (kind === "magic" && Object.hasOwn(magicByRarity, rarity)) values = magicByRarity[rarity];
  if (kind === "healingPotion") values = healingPotion;
  if (kind === "spellScroll" && Number.isSafeInteger(level)) values = scrollByLevel[level];
  if (!values) throw new RangeError("Unknown magical crafting recipe");
  if (kind !== "magic" && workers !== 1) throw new Error("This recipe requires a single crafter");

  const multiplier = kind === "magic" && consumable ? 0.5 : 1;
  const baseDays = values[0] * multiplier;
  const materialsGp = values[1] * multiplier;
  return { baseDays, days: baseDays / workers, materialsGp, baseCopper, componentCopper };
}
