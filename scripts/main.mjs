import { MODULE_ID, SCHEMA_VERSION } from "./core/constants.mjs";
import { normalize, condition, change } from "./durability/model.mjs";
import { mundane, repairCost } from "./crafting/calculations.mjs";
import { createDurabilityPersistence } from "./integrations/foundry/durability.mjs";
import { observeAttackWear, preserveDurabilityAsGear } from "./integrations/dnd5e/durability.mjs";
import { registerDurabilitySheets } from "./applications/durability-panel.mjs";
import { getProfessionCompetencies } from "./integrations/dnd5e/competencies.mjs";
import { quoteRepair } from "./integrations/dnd5e/repair.mjs";
import { createRepairServices } from "./integrations/dnd5e/service.mjs";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", { name: "DCF.Settings.Enabled", scope: "world", config: true, type: Boolean, default: false, restricted: true });
  game.settings.register(MODULE_ID, "automaticWear", {
    name: "DCF.Settings.AutomaticWear", hint: "DCF.Settings.AutomaticWearHint",
    scope: "world", config: true, type: Boolean, default: false, restricted: true
  });
  const { wear, withItem, ...persistence } = createDurabilityPersistence();
  game.modules.get(MODULE_ID).api = Object.freeze({
    schemaVersion: SCHEMA_VERSION, normalize, condition, change, mundane, repairCost, getProfessionCompetencies, quoteRepair,
    ...persistence, ...createRepairServices(withItem)
  });
  Hooks.on("dnd5e.getAsGear", preserveDurabilityAsGear);
  registerDurabilitySheets();
  observeAttackWear(wear);
});
Hooks.once("ready", () => console.info(`${MODULE_ID} | Bootstrap ready (experimental)`));
