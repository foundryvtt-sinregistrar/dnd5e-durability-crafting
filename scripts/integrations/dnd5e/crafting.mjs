import { MODULE_ID } from "../../core/constants.mjs";
import { DND2024_CRAFTING } from "../../core/rules.mjs";
import { mundane } from "../../crafting/calculations.mjs";
import { recordCraftWork, WORKDAY_SECONDS } from "../../crafting/work.mjs";
import { getActorOrder, createActorOrderStore, validateOrderId } from "../foundry/orders.mjs";
import { createUuidQueue } from "../foundry/queue.mjs";
import { assertWorldAuthority } from "../foundry/durability.mjs";
import { getProfessionCompetencies } from "./competencies.mjs";
import { copperRate, debitCopper } from "./currency.mjs";

const RECIPES = Object.freeze({ dagger: "smith", longsword: "smith", heavycrossbow: "woodcarver" });

export function getMundaneRecipes() {
  if (game.settings.get("dnd5e", "rulesVersion") !== "modern") throw new Error("D&D 2024 is required");
  return Object.entries(RECIPES).map(([id, tool]) => ({ id, tool, resultUuid: CONFIG.DND5E.weaponIds[id] }));
}

function assertCraftingAuthority(actor) {
  assertWorldAuthority(actor);
  if (!game.settings.get(MODULE_ID, "craftingEnabled")) throw new Error("Crafting must be enabled");
}

function getCraftingOrder(actor, id) {
  const order = getActorOrder(actor, id);
  if (order && order.type !== "crafting") throw new Error("The ID belongs to another order");
  return order;
}

async function checkTeam(participants, tool) {
  const actors = await Promise.all(participants.map(uuid => fromUuid(uuid)));
  if (actors.some(actor => actor?.documentName !== "Actor" || actor.inCompendium
    || !getProfessionCompetencies(actor).tools.some(entry => entry.key === tool && entry.proficient))) {
    throw new Error("Each participant needs the required tool proficiency");
  }
  if (!actors[0].items.some(item => item.type === "tool" && item.system.type.baseItem === tool && item.system.quantity > 0)) {
    throw new Error("The lead crafter needs the tool in their inventory");
  }
}

function getCraftShifts() {
  const syntheticActors = game.scenes.contents.flatMap(scene => scene.tokens.filter(token => !token.isLinked).map(token => token.actor));
  const actors = [...game.actors, ...syntheticActors.filter(Boolean)];
  return actors.flatMap(actor => Object.values(actor.getFlag(MODULE_ID, "workOrders") ?? {})
    .filter(order => order?.actorUuid === actor.uuid && order.type === "crafting")
    .flatMap(order => order.shifts.map(shift => ({ ...shift, participants: order.participants }))));
}

async function ordinaryResult(uuid) {
  const item = await fromUuid(uuid);
  if (item?.documentName !== "Item" || item.isEmbedded || item.system.source?.rules !== "2024" || !item.system.price
    || item.system.rarities?.size || item.system.properties?.has("mgc")) throw new Error("A nonmagical D&D 2024 result is required");
  return item;
}

export function createMundaneCrafting(actorQueue) {
  const { withActor, save } = createActorOrderStore(assertCraftingAuthority, actorQueue);
  const enqueueShifts = createUuidQueue();

  async function startCrafting(actor, options = {}) {
    const { id, recipeId, customRecipe, helpers = [], materialsAvailable, extraHelpApproved } = options;
    validateOrderId(id);
    if (recipeId && customRecipe) throw new TypeError("Choose one recipe");
    const recipe = recipeId ? getMundaneRecipes().find(entry => entry.id === recipeId) : customRecipe;
    if (!recipe || typeof recipe.resultUuid !== "string" || typeof recipe.tool !== "string") {
      throw new TypeError("Expected a recipe or an explicit DM assignment");
    }
    if (!Array.isArray(helpers) || helpers.some(uuid => typeof uuid !== "string") || new Set(helpers).size !== helpers.length
      || helpers.includes(actor?.uuid) || (helpers.length > 1 && extraHelpApproved !== true)) {
      throw new Error("Invalid or unapproved helpers");
    }
    return withActor(actor, async current => {
      const participants = [current.uuid, ...helpers];
      const existing = getCraftingOrder(current, id);
      if (existing) {
        if (existing.resultUuid !== recipe.resultUuid || existing.tool !== recipe.tool
          || !foundry.utils.objectsEqual(existing.participants, participants)) throw new Error("Crafting ID already used");
        return existing;
      }
      if (materialsAvailable !== true) throw new Error("The DM must confirm material availability");
      const result = await ordinaryResult(recipe.resultUuid);
      await checkTeam(participants, recipe.tool);
      const { value, denomination } = result.system.price;
      const priceCopper = value * copperRate(denomination);
      const { days } = mundane(priceCopper / copperRate("gp"));
      const requiredSeconds = days * WORKDAY_SECONDS;
      const costCopper = Number.isInteger(value)
        ? Math.floor(value * DND2024_CRAFTING.materialFraction) * copperRate(denomination)
        : Math.floor(priceCopper * DND2024_CRAFTING.materialFraction);
      if (!Number.isSafeInteger(requiredSeconds) || !Number.isSafeInteger(costCopper)) throw new RangeError("Unsupported crafting price");
      const order = {
        id, actorUuid: current.uuid, type: "crafting", status: "active", startedAt: game.time.worldTime,
        resultUuid: result.uuid, resultId: foundry.utils.randomID(), tool: recipe.tool, participants,
        requiredSeconds, workedSeconds: 0, shifts: [], reservedCopper: costCopper
      };
      return save(current, order, costCopper ? { "system.currency": debitCopper(current, costCopper) } : {});
    });
  }

  async function workCrafting(actor, id, interval) {
    return enqueueShifts("work", () => withActor(actor, async current => {
      const order = getCraftingOrder(current, id);
      if (!order) throw new Error("Unknown crafting order");
      const next = recordCraftWork(order, interval, game.time.worldTime, getCraftShifts());
      if (next === order) return order;
      await checkTeam(order.participants, order.tool);
      return save(current, next);
    }));
  }

  async function settleCrafting(actor, id, cancel) {
    return withActor(actor, async current => {
      const order = getCraftingOrder(current, id);
      if (!order) throw new Error("Unknown crafting order");
      const status = cancel ? "cancelled" : "completed";
      if (order.status === status) return order;
      if (order.status !== "active") throw new Error("The crafting order is closed");
      const next = { ...order, status, settledAt: game.time.worldTime };
      if (cancel) {
        const copper = current.system.currency.cp + order.reservedCopper;
        if (!Number.isSafeInteger(copper)) throw new RangeError("Copper balance exceeds the supported range");
        return save(current, { ...next, refundedCopper: order.reservedCopper }, { "system.currency.cp": copper });
      }
      if (order.workedSeconds < order.requiredSeconds) throw new Error("Crafting work is incomplete");
      if (current.items.has(order.resultId)) throw new Error("The reserved result ID is already in use");
      const result = await ordinaryResult(order.resultUuid);
      const data = game.items.fromCompendium(result, { clearOwnership: true });
      data._id = order.resultId;
      data.folder = null;
      data.system.container = null;
      if (data.flags) delete data.flags[MODULE_ID];
      if ("equipped" in data.system) data.system.equipped = false;
      if ("attuned" in data.system) data.system.attuned = false;
      const receipt = await save(current, { ...next, spentCopper: order.reservedCopper }, { items: [data] });
      if (!current.items.has(order.resultId)) throw new Error("Crafted Item creation was not confirmed");
      return receipt;
    });
  }

  return {
    getMundaneRecipes, getCraftingOrder, startCrafting, workCrafting,
    finishCrafting: (actor, id) => settleCrafting(actor, id, false),
    cancelCrafting: (actor, id) => settleCrafting(actor, id, true)
  };
}
