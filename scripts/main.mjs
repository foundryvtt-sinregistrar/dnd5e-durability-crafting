import { MODULE_ID, SCHEMA_VERSION } from "./core/constants.mjs";
import { normalize, condition, change } from "./durability/model.mjs";
import { mundane, repairCost } from "./crafting/calculations.mjs";
import { createDurabilityPersistence } from "./integrations/foundry/durability.mjs";
import { observeAttackWear, preserveDurabilityAsGear } from "./integrations/dnd5e/durability.mjs";
import { registerDurabilitySheets } from "./applications/durability-panel.mjs";
import { getProfessionCompetencies } from "./integrations/dnd5e/competencies.mjs";
import { quoteRepair } from "./integrations/dnd5e/repair.mjs";
import { createRepairServices } from "./integrations/dnd5e/service.mjs";
import { createCrafting } from "./integrations/dnd5e/crafting.mjs";
import { createUuidQueue } from "./integrations/foundry/queue.mjs";
import { quoteMagicCrafting } from "./crafting/magic.mjs";
import { quoteRestoration } from "./integrations/dnd5e/restoration.mjs";
import { createAdvancedApi } from "./integrations/dnd5e/advanced.mjs";

Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", { name: "DCF.Settings.Enabled", scope: "world", config: true, type: Boolean, default: false, restricted: true });
  game.settings.register(MODULE_ID, "automaticWear", {
    name: "DCF.Settings.AutomaticWear", hint: "DCF.Settings.AutomaticWearHint",
    scope: "world", config: true, type: Boolean, default: false, restricted: true
  });
  game.settings.register(MODULE_ID, "craftingEnabled", {
    name: "DCF.Settings.CraftingEnabled", scope: "world", config: true, type: Boolean, default: false, restricted: true
  });
  game.settings.register(MODULE_ID, "advancedEnabled", {
    name: "DCF.Settings.AdvancedEnabled", scope: "world", config: true, type: Boolean, default: false, restricted: true
  });
  game.settings.register(MODULE_ID, "advancedCatalog", {
    scope: "world", config: false, type: Object, default: { materials: {}, workshops: {}, offers: {} }
  });
  const { wear, withItem, ...persistence } = createDurabilityPersistence();
  const actorQueue = createUuidQueue();
  game.modules.get(MODULE_ID).api = Object.freeze({
    schemaVersion: SCHEMA_VERSION, normalize, condition, change, mundane, repairCost, getProfessionCompetencies, quoteRepair,
    quoteMagicCrafting, quoteRestoration, ...persistence, ...createRepairServices(withItem, actorQueue),
    ...createCrafting(actorQueue, withItem), ...createAdvancedApi(actorQueue)
  });
  Hooks.on("dnd5e.getAsGear", preserveDurabilityAsGear);
  registerDurabilitySheets();
  observeAttackWear(wear);
});
Hooks.once("ready", () => console.info(`${MODULE_ID} | Bootstrap ready (experimental)`));
