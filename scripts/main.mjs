import { MODULE_ID, SCHEMA_VERSION } from "./core/constants.mjs";
import { normalize, condition, change } from "./durability/model.mjs";
import { mundane, repairCost } from "./crafting/calculations.mjs";
import { createDurabilityPersistence } from "./integrations/foundry/durability.mjs";
import { preserveDurabilityAsGear } from "./integrations/dnd5e/durability.mjs";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", { name: "DCF.Settings.Enabled", scope: "world", config: true, type: Boolean, default: false, restricted: true });
  game.modules.get(MODULE_ID).api = Object.freeze({
    schemaVersion: SCHEMA_VERSION, normalize, condition, change, mundane, repairCost,
    ...createDurabilityPersistence()
  });
  Hooks.on("dnd5e.getAsGear", preserveDurabilityAsGear);
});
Hooks.once("ready", () => console.info(`${MODULE_ID} | Bootstrap ready (experimental)`));
