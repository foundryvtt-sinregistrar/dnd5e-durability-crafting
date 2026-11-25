import { MODULE_ID, SCHEMA_VERSION } from "./core/constants.mjs";
import { normalize, condition, change } from "./durability/model.mjs";
import { mundane, repairCost } from "./crafting/calculations.mjs";
Hooks.once("init", () => {
  game.settings.register(MODULE_ID, "enabled", { name: "DCF.Settings.Enabled", scope: "world", config: true, type: Boolean, default: false, restricted: true });
  game.modules.get(MODULE_ID).api = Object.freeze({ schemaVersion: SCHEMA_VERSION, normalize, condition, change, mundane, repairCost,
    read(item) { return item.getFlag(MODULE_ID, "durability") ?? null; },
    async initialize(item, max = 100) {
      if (!game.user.isGM || !game.settings.get(MODULE_ID, "enabled")) throw new Error("GM and enabled module required");
      if (item.getFlag(MODULE_ID, "durability")) throw new Error("Already initialized");
      return item.setFlag(MODULE_ID, "durability", { schemaVersion: SCHEMA_VERSION, physical: normalize(max,max) });
    },
    async adjust(item, delta) {
      if (!game.user.isGM || !game.settings.get(MODULE_ID, "enabled")) throw new Error("GM and enabled module required");
      const data = item.getFlag(MODULE_ID, "durability");
      if (!data?.physical) throw new Error("Initialize item first");
      return item.setFlag(MODULE_ID, "durability", { ...data, physical: change(data.physical,delta) });
    }
  });
});
Hooks.once("ready", () => console.info(`${MODULE_ID} | Bootstrap ready (experimental)`));
