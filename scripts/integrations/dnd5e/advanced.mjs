import { MODULE_ID, SCHEMA_VERSION, DURABILITY_FLAG } from "../../core/constants.mjs";
import { changeStock, reserveMaterials } from "../../materials/stock.mjs";
import { qualityValues } from "../../materials/quality.mjs";
import { professionLevel, serviceXpRange } from "../../professions/progression.mjs";
import { assertWorldAuthority, durabilityEnabled } from "../foundry/durability.mjs";
import { createActorOrderStore, getActorOrder, listWorldOrders, validateOrderId } from "../foundry/orders.mjs";
import { createUuidQueue } from "../foundry/queue.mjs";
import { getProfessionCompetencies } from "./competencies.mjs";
import { debitCopper } from "./currency.mjs";

const CATALOG_SETTING = "advancedCatalog";

function catalog() {
  return foundry.utils.deepClone(game.settings.get(MODULE_ID, CATALOG_SETTING));
}

function assertAdvanced(actor) {
  assertWorldAuthority(actor);
  if (!game.settings.get(MODULE_ID, "advancedEnabled")) throw new Error("Advanced crafting must be enabled");
}

function textField(value) {
  if (typeof value !== "string" || !value.trim() || value.length > 128) throw new TypeError("Expected a nonempty text field");
  return value.trim();
}

function integer(value, min = 0) {
  if (!Number.isSafeInteger(value) || value < min) throw new RangeError("Invalid catalog value");
  return value;
}

function discounted(value, percentage) {
  return Number((BigInt(value) * BigInt(100 - percentage) + 99n) / 100n);
}

function actorValues(actor, flag) {
  const data = actor.getFlag(MODULE_ID, flag);
  return data?.actorUuid === actor.uuid ? { ...data.values } : {};
}

function actorFlag(actor, flag, values) {
  return { [`flags.${MODULE_ID}.${flag}`]: foundry.data.operators.ForcedReplacement.create({ actorUuid: actor.uuid, values }) };
}

export function worldDate(time) {
  if (!Number.isSafeInteger(time)) throw new TypeError("Invalid world time");
  return game.time.calendar.timeToComponents(time);
}

export function worldDay(time) {
  const { year, day } = worldDate(time);
  return `${year}:${day}`;
}

export function prepareAdvancedCraft(actor, request) {
  if (request === null) return null;
  if (!request || typeof request !== "object" || Array.isArray(request)) throw new TypeError("Invalid advanced options");
  assertAdvanced(actor);
  const { offers, workshops } = catalog();
  if (request.offerId) validateOrderId(request.offerId);
  if (request.workshopId) validateOrderId(request.workshopId);
  const offer = request.offerId && Object.hasOwn(offers, request.offerId) ? offers[request.offerId] : null;
  if (request.offerId && !offer) throw new Error("Unknown NPC service");
  const workshopId = offer?.workshopId ?? request.workshopId ?? null;
  if (offer && request.workshopId && request.workshopId !== workshopId) throw new Error("The NPC service uses another workshop");
  const workshop = workshopId && Object.hasOwn(workshops, workshopId) ? workshops[workshopId] : null;
  if (workshopId && !workshop) throw new Error("Unknown workshop");
  if (workshop?.allowedActors.length && !workshop.allowedActors.includes(actor.uuid)) throw new Error("Workshop access denied");
  return { request, workshop, offer, leadUuid: offer?.providerUuid ?? actor.uuid };
}

export async function reserveAdvanced(actor, plan, order, rawCopper, otherCopper) {
  if (!plan) {
    const copper = rawCopper + otherCopper;
    return { order: { ...order, reservedCopper: copper }, updates: copper ? { "system.currency": debitCopper(actor, copper) } : {} };
  }
  const { request, workshop, offer } = plan;
  if (workshop) {
    if (!workshop.tools.includes(order.tool)) throw new Error("This workshop does not list the required tool");
    const occupied = listWorldOrders().filter(active => active.status === "active" && active.advanced?.workshopId === workshop.id).length;
    if (occupied >= workshop.capacity) throw new Error("The workshop is full");
  }
  const { materialMode = "economic", requirements = [] } = request;
  let requiredSeconds = order.requiredSeconds;
  let materialsCopper = rawCopper;
  if (request.useProfessionProgress === true) {
    const lead = await fromUuid(plan.leadUuid);
    const profession = getProfessionCompetencies(lead).tools.find(entry => entry.key === order.tool && entry.proficient);
    if (!profession) throw new Error("A matching profession is required for the progression discount");
    const level = professionLevel(actorValues(lead, "professionProgress")[profession.id] ?? 0);
    requiredSeconds = discounted(requiredSeconds, level.time);
    materialsCopper = discounted(materialsCopper, level.materials);
  }
  const inventory = actorValues(actor, "materialStock");
  const reservation = reserveMaterials(inventory, catalog().materials, materialMode, requirements, materialsCopper);
  const copper = integer(reservation.copper + otherCopper + (workshop?.rentCopper ?? 0) + (offer?.feeCopper ?? 0));
  const quality = request.quality ?? null;
  if (quality) {
    if (order.magic?.baseItemId || order.magic?.kind === "spellScroll") throw new Error("Quality requires a new reusable equipment template");
    const template = await fromUuid(order.resultUuid);
    if (template?.type === "consumable") throw new Error("Quality requires reusable equipment");
    qualityValues(quality.grade, quality.baseDurability, template.system.price.value);
  }
  const updates = copper ? { "system.currency": debitCopper(actor, copper) } : {};
  if (reservation.stock !== inventory) Object.assign(updates, actorFlag(actor, "materialStock", reservation.stock));
  return {
    updates,
    order: {
      ...order, requiredSeconds, reservedCopper: copper,
      advanced: { request, materials: reservation.quantities, workshopId: workshop?.id ?? null, offerId: offer?.id ?? null, quality }
    }
  };
}

export function returnAdvancedMaterials(actor, order) {
  const materials = Object.entries(order.advanced?.materials ?? {});
  if (!materials.length) return {};
  const stock = materials.reduce((current, [id, quantity]) => changeStock(current, id, quantity), actorValues(actor, "materialStock"));
  return actorFlag(actor, "materialStock", stock);
}

export function applyCraftQuality(data, order) {
  const quality = order.advanced?.quality;
  if (!quality) return;
  const output = qualityValues(quality.grade, quality.baseDurability, data.system.price.value);
  data.system.price.value = output.price;
  data.flags ??= {};
  data.flags[MODULE_ID] = { craftsmanship: { grade: output.grade, durabilityMax: output.max } };
  if (durabilityEnabled() && data.system.quantity === 1) {
    data.flags[MODULE_ID][DURABILITY_FLAG] = {
      schemaVersion: SCHEMA_VERSION, revision: 0, physical: { max: output.max, value: output.max }
    };
  }
}

export function createAdvancedApi(actorQueue) {
  const { withActor, save } = createActorOrderStore(assertAdvanced, actorQueue);
  const queueCatalog = createUuidQueue();

  function define(collection, definition) {
    return queueCatalog(CATALOG_SETTING, async () => {
      assertAdvanced();
      validateOrderId(definition.id);
      const config = catalog();
      config[collection][definition.id] = definition;
      await game.settings.set(MODULE_ID, CATALOG_SETTING, config);
      return definition;
    });
  }

  return {
    getAdvancedCatalog: catalog,
    getCraftQuality: item => foundry.utils.deepClone(item.getFlag(MODULE_ID, "craftsmanship") ?? null),
    getMaterialStock: actor => actorValues(actor, "materialStock"),
    getProfessionProgress: (actor, id) => { validateOrderId(id); return professionLevel(actorValues(actor, "professionProgress")[id] ?? 0); },
    getWorkshopSchedule(id) {
      validateOrderId(id);
      const { workshops } = catalog();
      if (!Object.hasOwn(workshops, id)) throw new Error("Unknown workshop");
      const bookings = listWorldOrders().filter(order => order.status === "active" && order.advanced?.workshopId === id);
      return { capacity: workshops[id].capacity, bookings: bookings.map(order => ({ id: order.id, started: worldDate(order.startedAt) })) };
    },
    async defineMaterial({ id, name, unit, copperPerUnit, rarity = "common", tags = [], gathering = [] }) {
      assertAdvanced();
      if (!Array.isArray(tags) || !Array.isArray(gathering)) throw new TypeError("Invalid material tags or gathering rules");
      const rules = gathering.map(({ environment, skill, dc }) => {
        if (!Object.hasOwn(CONFIG.DND5E.skills, skill)) throw new TypeError("Unknown gathering skill");
        return { environment: textField(environment), skill, dc: integer(dc, 1) };
      });
      return define("materials", { id, name: textField(name), unit: textField(unit), copperPerUnit: integer(copperPerUnit),
        rarity: textField(rarity), tags: tags.map(textField), gathering: rules });
    },
    async defineWorkshop({ id, name, kind, locationUuid, tools, capacity, rentCopper = 0, allowedActors = [] }) {
      assertAdvanced();
      const scene = await fromUuid(locationUuid);
      if (scene?.documentName !== "Scene" || !Array.isArray(tools) || !tools.length
        || tools.some(tool => !Object.hasOwn(CONFIG.DND5E.tools, tool)) || !Array.isArray(allowedActors)
        || allowedActors.some(uuid => typeof uuid !== "string")) throw new TypeError("Invalid workshop configuration");
      return define("workshops", { id, name: textField(name), kind: textField(kind), locationUuid: scene.uuid,
        tools: [...new Set(tools)], capacity: integer(capacity, 1), rentCopper: integer(rentCopper), allowedActors });
    },
    async defineNpcService({ id, name, providerUuid, workshopId, feeCopper = 0 }) {
      assertAdvanced();
      const provider = await fromUuid(providerUuid);
      const { workshops } = catalog();
      if (provider?.documentName !== "Actor" || provider.type !== "npc" || provider.inCompendium
        || !Object.hasOwn(workshops, workshopId)) throw new TypeError("Expected a world NPC and a configured workshop");
      return define("offers", { id, name: textField(name), providerUuid: provider.uuid, workshopId, feeCopper: integer(feeCopper) });
    },
    async recordGathering(actor, { id, material, quantity, environment, skill, total, source }) {
      validateOrderId(id);
      validateOrderId(material);
      if (!Number.isSafeInteger(total)) throw new TypeError("Invalid gathering check total");
      const request = { material, quantity: integer(quantity, 1), environment: textField(environment), skill: textField(skill),
        total, source: textField(source) };
      return withActor(actor, async current => {
        const previous = getActorOrder(current, id);
        if (previous) {
          if (previous.type !== "gathering" || !foundry.utils.objectsEqual(previous.request, request)) throw new Error("Gathering ID already used");
          return previous;
        }
        const { materials } = catalog();
        const rule = materials[material]?.gathering.find(entry => entry.environment === request.environment && entry.skill === request.skill);
        if (!rule) throw new Error("The material has no gathering rule for this environment and skill");
        const success = total >= rule.dc;
        const order = { id, actorUuid: current.uuid, type: "gathering", status: success ? "completed" : "failed",
          request, collectedAt: game.time.worldTime };
        const stock = actorValues(current, "materialStock");
        return save(current, order, success ? actorFlag(current, "materialStock", changeStock(stock, material, quantity)) : {});
      });
    },
    async awardProfessionXp(actor, { orderId, profession, points }) {
      validateOrderId(orderId);
      validateOrderId(profession);
      return withActor(actor, async current => {
        const order = getActorOrder(current, orderId);
        if (order?.status !== "completed" || (order.participants && order.participants[0] !== current.uuid)) {
          throw new Error("Expected a completed order by this crafter");
        }
        if (order.xpAward) {
          if (order.xpAward.profession !== profession || order.xpAward.points !== points) throw new Error("The order already awarded XP");
          return order.xpAward;
        }
        const [low, high] = serviceXpRange(order);
        if (!Number.isSafeInteger(points) || points < low || points > high) throw new RangeError("XP is outside the documented range");
        const tool = getProfessionCompetencies(current).tools.find(entry => entry.id === profession && entry.proficient);
        if (!tool || (order.tool && order.tool !== tool.key)) throw new Error("A matching profession is required");
        const progress = actorValues(current, "professionProgress");
        const xp = (progress[profession] ?? 0) + points;
        const xpAward = { profession, points, ...professionLevel(xp) };
        await save(current, { ...order, xpAward }, actorFlag(current, "professionProgress", { ...progress, [profession]: xp }));
        return xpAward;
      });
    }
  };
}
