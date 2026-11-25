import { migrateDurability } from "../../durability/state.mjs";
import { quotePhysicalRepair } from "../../repair/quote.mjs";
import { isPhysicalEquipment, readDurability } from "../foundry/durability.mjs";

export function getRepairState(item) {
  if (game.system.id !== "dnd5e" || game.settings.get("dnd5e", "rulesVersion") !== "modern") {
    throw new Error("D&D 2024 is required");
  }
  if (!isPhysicalEquipment(item) || item.system.quantity !== 1 || item.inCompendium
    || item.system.rarities?.has("artifact")) throw new TypeError("Expected one repairable physical Item");
  const state = migrateDurability(readDurability(item));
  if (!state) throw new Error("Initialize item first");
  return state;
}

export function quoteRepair(item, target) {
  const state = getRepairState(item);
  const { value, denomination } = item.system.price;
  const currencies = CONFIG.DND5E.currencies;
  const conversion = Object.hasOwn(currencies, denomination) && currencies[denomination].conversion;
  if (!Number.isFinite(conversion) || conversion <= 0) throw new TypeError("Unsupported price denomination");
  const priceCopper = value * (currencies.cp.conversion / conversion);
  return { itemUuid: item.uuid, revision: state.revision, ...quotePhysicalRepair(state.physical, target, priceCopper) };
}
