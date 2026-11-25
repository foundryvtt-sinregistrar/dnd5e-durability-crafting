import { MODULE_ID } from "../../core/constants.mjs";
import { DND2024_CRAFTING } from "../../core/rules.mjs";
import { mundane } from "../../crafting/calculations.mjs";
import { recordCraftWork, WORKDAY_SECONDS } from "../../crafting/work.mjs";
import { getActorOrder, createActorOrderStore, listWorldOrders, validateOrderId } from "../foundry/orders.mjs";
import { createUuidQueue } from "../foundry/queue.mjs";
import { assertWorldAuthority } from "../foundry/durability.mjs";
import { getProfessionCompetencies } from "./competencies.mjs";
import { copperRate } from "./currency.mjs";
import { buildMagicRecipe, checkMagicBase, magicTemplate, verifyMagicWorkers } from "./magical-crafting.mjs";
import { applyCraftQuality, prepareAdvancedCraft, reserveAdvanced, returnAdvancedMaterials, worldDay } from "./advanced.mjs";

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

async function checkTeam(participants, tool, workshopSuppliesTool = false) {
  const actors = await Promise.all(participants.map(uuid => fromUuid(uuid)));
  if (actors.some(actor => actor?.documentName !== "Actor" || actor.inCompendium
    || !getProfessionCompetencies(actor).tools.some(entry => entry.key === tool && entry.proficient))) {
    throw new Error("Each participant needs the required tool proficiency");
  }
  if (!workshopSuppliesTool && !actors[0].items.some(item => item.type === "tool" && item.system.type.baseItem === tool && item.system.quantity > 0)) {
    throw new Error("The lead crafter needs the tool in their inventory");
  }
}

function getCraftShifts() {
  return listWorldOrders().filter(order => order.type === "crafting")
    .flatMap(order => order.shifts.map(shift => ({ ...shift, participants: order.participants })));
}

async function ordinaryResult(uuid) {
  const item = await fromUuid(uuid);
  if (item?.documentName !== "Item" || item.isEmbedded || item.system.source?.rules !== "2024" || !item.system.price
    || item.system.rarities?.size || item.system.properties?.has("mgc")) throw new Error("A nonmagical D&D 2024 result is required");
  return item;
}

function participantIds(leadUuid, helpers, extraHelpApproved) {
  if (!Array.isArray(helpers) || helpers.some(uuid => typeof uuid !== "string") || new Set(helpers).size !== helpers.length
    || helpers.includes(leadUuid) || (helpers.length > 1 && extraHelpApproved !== true)) {
    throw new Error("Invalid or unapproved helpers");
  }
  return [leadUuid, ...helpers];
}

export function createCrafting(actorQueue, withItem) {
  const { withActor, save } = createActorOrderStore(assertCraftingAuthority, actorQueue);
  const enqueueShifts = createUuidQueue();
  const startOrder = (actor, advanced, run) => advanced === null
    ? withActor(actor, run) : enqueueShifts("workshop", () => withActor(actor, run));

  async function startCrafting(actor, options = {}) {
    const { id, recipeId, customRecipe, helpers = [], materialsAvailable, extraHelpApproved, advanced = null } = options;
    validateOrderId(id);
    if (recipeId && customRecipe) throw new TypeError("Choose one recipe");
    const recipe = recipeId ? getMundaneRecipes().find(entry => entry.id === recipeId) : customRecipe;
    if (!recipe || typeof recipe.resultUuid !== "string" || typeof recipe.tool !== "string") {
      throw new TypeError("Expected a recipe or an explicit DM assignment");
    }
    return startOrder(actor, advanced, async current => {
      const existing = getCraftingOrder(current, id);
      if (existing) {
        if (existing.magic || existing.resultUuid !== recipe.resultUuid || existing.tool !== recipe.tool
          || !foundry.utils.objectsEqual(existing.participants.slice(1), helpers)
          || !foundry.utils.objectsEqual(existing.advanced?.request ?? null, advanced)) throw new Error("Crafting ID already used");
        return existing;
      }
      if (materialsAvailable !== true) throw new Error("The DM must confirm material availability");
      const plan = prepareAdvancedCraft(current, advanced);
      const participants = participantIds(plan?.leadUuid ?? current.uuid, helpers, extraHelpApproved);
      const result = await ordinaryResult(recipe.resultUuid);
      await checkTeam(participants, recipe.tool, plan?.workshop?.tools.includes(recipe.tool));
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
        requiredSeconds, workedSeconds: 0, shifts: []
      };
      const reserved = await reserveAdvanced(current, plan, order, costCopper, 0);
      return save(current, reserved.order, reserved.updates);
    });
  }

  async function startMagicCrafting(actor, options = {}) {
    const { id, helpers = [], extraHelpApproved, materialsAvailable, kind, advanced = null } = options;
    validateOrderId(id);
    if (!["magic", "healingPotion", "spellScroll"].includes(kind)) throw new TypeError("Unknown magical recipe");
    const request = {
      kind, resultUuid: options.resultUuid ?? null, tool: options.tool ?? null,
      baseUuid: options.baseUuid ?? null, baseItemId: options.baseItemId ?? null, baseTool: options.baseTool ?? null,
      spellIds: options.spellIds ?? [], spellId: options.spellId ?? null,
      componentsAvailable: options.componentsAvailable === true, componentValueCopper: options.componentValueCopper ?? null
    };
    return startOrder(actor, advanced, async current => {
      const existing = getCraftingOrder(current, id);
      if (existing) {
        if (!existing.magic || !foundry.utils.objectsEqual(existing.magic.request, request)
          || !foundry.utils.objectsEqual(existing.participants.slice(1), helpers)
          || !foundry.utils.objectsEqual(existing.advanced?.request ?? null, advanced)) throw new Error("Crafting ID already used");
        return existing;
      }
      if (materialsAvailable !== true) throw new Error("The DM must confirm material availability");
      const plan = prepareAdvancedCraft(current, advanced);
      const participants = participantIds(plan?.leadUuid ?? current.uuid, helpers, extraHelpApproved);
      const actors = await Promise.all(participants.map(uuid => fromUuid(uuid)));
      if (actors.some(member => member?.documentName !== "Actor" || member.inCompendium)) throw new Error("Expected world crafters");
      const { quote, resultUuid, magic } = await buildMagicRecipe(current, request, participants.length, actors[0]);
      verifyMagicWorkers(actors, magic, plan?.workshop?.tools.includes(magic.tool));
      const order = {
        id, actorUuid: current.uuid, type: "crafting", status: "active", startedAt: game.time.worldTime,
        resultUuid, resultId: magic.baseItemId ?? foundry.utils.randomID(), tool: magic.tool, participants,
        requiredSeconds: quote.baseDays * WORKDAY_SECONDS, workedSeconds: 0, shifts: [],
        magic: { ...magic, request }
      };
      const reserved = await reserveAdvanced(current, plan, order, quote.materialsGp * copperRate("gp"), quote.baseCopper + quote.componentCopper);
      return save(current, reserved.order, reserved.updates);
    });
  }

  async function workCrafting(actor, id, interval) {
    return enqueueShifts("work", () => withActor(actor, async current => {
      const order = getCraftingOrder(current, id);
      if (!order) throw new Error("Unknown crafting order");
      const next = recordCraftWork(order, interval, game.time.worldTime, getCraftShifts(), worldDay);
      if (next === order) return order;
      if (order.magic?.hasComponents && interval.componentsAvailable !== true) throw new Error("Confirm the spell components");
      if (order.magic) {
        verifyMagicWorkers(await Promise.all(order.participants.map(uuid => fromUuid(uuid))), order.magic, Boolean(order.advanced?.workshopId));
        checkMagicBase(current, order.magic);
      } else await checkTeam(order.participants, order.tool, Boolean(order.advanced?.workshopId));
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
        return save(current, { ...next, refundedCopper: order.reservedCopper }, { "system.currency.cp": copper, ...returnAdvancedMaterials(current, order) });
      }
      if (order.workedSeconds < order.requiredSeconds) throw new Error("Crafting work is incomplete");
      const base = order.magic && checkMagicBase(current, order.magic);
      if (!base && current.items.has(order.resultId)) throw new Error("The reserved result ID is already in use");
      const finish = async () => {
        const currentBase = order.magic && checkMagicBase(current, order.magic);
        const data = await craftedData(order, currentBase);
        return save(current, { ...next, spentCopper: order.reservedCopper }, { items: [data] });
      };
      const receipt = await (base ? withItem(base, finish, assertCraftingAuthority) : finish());
      if (!current.items.has(order.resultId)) throw new Error("Crafted Item creation was not confirmed");
      return receipt;
    });
  }

  return {
    getMundaneRecipes, getCraftingOrder, startCrafting, startMagicCrafting, workCrafting,
    finishCrafting: (actor, id) => settleCrafting(actor, id, false),
    cancelCrafting: (actor, id) => settleCrafting(actor, id, true)
  };
}

async function craftedData(order, base) {
  let result;
  if (order.magic?.kind === "spellScroll") {
    const crafter = await fromUuid(order.participants[0]);
    const spell = crafter?.items.get(order.magic.spellIds[0]);
    if (spell?.type !== "spell" || spell.uuid !== order.resultUuid) throw new Error("The spell has left the inventory");
    result = await Item.implementation.createScrollFromSpell(spell, {}, { dialog: false });
    if (!result) throw new Error("Scroll creation was cancelled");
  } else result = await (order.magic ? magicTemplate(order.resultUuid) : ordinaryResult(order.resultUuid));
  const data = game.items.fromCompendium(result, { clearOwnership: true });
  data._id = order.resultId;
  data.folder = null;
  data.system.container = base?.system.container ?? null;
  if (data.flags) delete data.flags[MODULE_ID];
  if ("equipped" in data.system) data.system.equipped = false;
  if ("attuned" in data.system) data.system.attuned = false;
  applyCraftQuality(data, order);
  if (base) {
    const replace = foundry.data.operators.ForcedReplacement.create;
    data.system = replace(data.system);
    data.effects = replace(data.effects);
    data.flags = replace({ ...base.toObject().flags, ...data.flags });
  }
  return data;
}
