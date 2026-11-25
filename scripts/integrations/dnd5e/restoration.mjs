import { MAGICAL_INTEGRITY_FLAG } from "../../core/constants.mjs";
import { migrateDurability } from "../../durability/state.mjs";
import { quoteMagicalRestoration } from "../../enchanting/restoration.mjs";
import { isMagicallyTrackable, readDurability } from "../foundry/durability.mjs";
import { copperRate } from "./currency.mjs";
import { allowsMagicTool, verifyMagicWorkers } from "./magical-crafting.mjs";

export function getRestorationState(item) {
  if (game.system.id !== "dnd5e" || game.settings.get("dnd5e", "rulesVersion") !== "modern") {
    throw new Error("D&D 2024 is required");
  }
  if (!isMagicallyTrackable(item) || item.inCompendium) throw new TypeError("Expected reusable non-artifact D&D 2024 magical equipment");
  const state = migrateDurability(readDurability(item, MAGICAL_INTEGRITY_FLAG), "magical");
  if (!state) throw new Error("Initialize magical integrity first");
  return state;
}

export function quoteRestoration(item, target) {
  const state = getRestorationState(item);
  const quote = quoteMagicalRestoration(state.magical, target, item.system.rarity, copperRate("gp"));
  return { itemUuid: item.uuid, revision: state.revision, ...quote };
}

export function checkRestorationSkills(actor, item, tool) {
  if (!allowsMagicTool(item, tool)) throw new Error("Invalid tool for this magic item category");
  verifyMagicWorkers([actor], { kind: "magic", tool, spellIds: [] });
}
