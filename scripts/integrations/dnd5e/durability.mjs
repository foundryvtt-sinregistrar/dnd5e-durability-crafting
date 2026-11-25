import { DURABILITY_FLAG, MODULE_ID } from "../../core/constants.mjs";
import { readDurability } from "../foundry/durability.mjs";

export function preserveDurabilityAsGear(item, gear) {
  const data = readDurability(item);
  if (data !== null) gear.updateSource({ [`flags.${MODULE_ID}.${DURABILITY_FLAG}`]: data });
}
