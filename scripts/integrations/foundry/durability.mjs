import { DURABILITY_FLAG, MAGICAL_INTEGRITY_FLAG, MODULE_ID } from "../../core/constants.mjs";
import { durabilityOperation, migrateDurability } from "../../durability/state.mjs";
import { recordAttackWear } from "../../durability/wear.mjs";
import { createUuidQueue } from "./queue.mjs";
import { MAGICAL_MAXIMUM } from "../../enchanting/restoration.mjs";
import { magicByRarity } from "../../../data/rules/dnd2024/magic-crafting.mjs";

export function readDurability(item, flag = DURABILITY_FLAG) {
  if (item?.documentName !== "Item") throw new TypeError("Expected an Item document");
  return foundry.utils.deepClone(item.getFlag(MODULE_ID, flag) ?? null);
}

export function durabilityEnabled() {
  return game.system.id === "dnd5e" && game.settings.get("dnd5e", "rulesVersion") === "modern"
    && game.settings.get(MODULE_ID, "enabled");
}

export function isPhysicalEquipment(item) {
  return Number.isSafeInteger(item?.system?.quantity) && item.system.quantity > 0 && item.type !== "consumable";
}

export function isMagicallyTrackable(item) {
  return isPhysicalEquipment(item) && item.system.quantity === 1 && item.system.source?.rules === "2024"
    && Object.hasOwn(magicByRarity, item.system.rarity) && !item.system.rarities?.has("artifact");
}

export function canWriteDurability(item) {
  if (item?.inCompendium) return false;
  try {
    assertAuthority(item);
    return true;
  } catch {
    return false;
  }
}

export function assertAuthority(item) {
  if (game.user?.role !== CONST.USER_ROLES.GAMEMASTER || !game.settings.get(MODULE_ID, "enabled")) {
    throw new Error("GM and enabled module required");
  }
  assertWorldAuthority(item);
}

export function assertWorldAuthority(document) {
  if (game.user?.role !== CONST.USER_ROLES.GAMEMASTER) throw new Error("Gamemaster required");
  if (game.system.id !== "dnd5e" || game.settings.get("dnd5e", "rulesVersion") !== "modern") {
    throw new Error("D&D 2024 is required");
  }
  if (!game.socket?.connected) throw new Error("Active Foundry connection required");
  if (game.users.activeGM?.id !== game.user.id) throw new Error("Only the designated GM can write durability");
  if (document && (!document.canUserModify(game.user, "update") || document.inCompendium)) {
    throw new Error("World document update permission required");
  }
}

export function createDurabilityPersistence() {
  const enqueue = createUuidQueue();

  async function withItem(item, run, authorize = assertAuthority) {
    authorize();
    if (item?.documentName !== "Item" || typeof item.uuid !== "string" || item.inCompendium) {
      throw new TypeError("Expected a persisted world Item");
    }
    const uuid = item.uuid;
    return enqueue(uuid, async () => {
      const current = await fromUuid(uuid);
      if (current?.documentName !== "Item" || current.inCompendium) throw new Error("Item no longer exists");
      authorize(current);
      return run(current);
    });
  }

  async function write(item, compute, flag = DURABILITY_FLAG) {
    return withItem(item, async current => {
      const state = readDurability(current, flag);
      const next = compute(state, current);
      if (next === null || next === state) return current;

      // Replace the complete flag so that Foundry applies a single snapshot to an ActorDelta.
      const replacement = foundry.data.operators.ForcedReplacement.create(next);
      const updated = await current.update({ [`flags.${MODULE_ID}.${flag}`]: replacement });
      const confirmed = updated ?? current;
      const persisted = readDurability(confirmed, flag);
      if (!foundry.utils.objectsEqual(persisted, next)) throw new Error("Durability write was not confirmed");
      return confirmed;
    });
  }

  function mutate(item, type, argument, { operationId, expectedRevision } = {}, axis = "physical") {
    if (operationId !== undefined || expectedRevision !== undefined) {
      if (typeof operationId !== "string" || !/^[A-Za-z0-9_.:-]{1,128}$/.test(operationId)
        || !Number.isSafeInteger(expectedRevision) || expectedRevision < 0) {
        throw new TypeError("A valid operation ID and expected revision are both required");
      }
    }
    const id = operationId ?? foundry.utils.randomID();
    return write(item, (state, current) => {
      if (axis === "magical" && !isMagicallyTrackable(current)) throw new Error("Expected reusable non-artifact D&D 2024 magical equipment");
      if (current.system.quantity !== 1) throw new Error("Durability requires an individual physical Item");
      if (current.type === "consumable") throw new Error("Consumable durability is not supported");
      return durabilityOperation(state, { id, itemUuid: current.uuid, type, argument, expectedRevision }, axis);
    }, axis === "magical" ? MAGICAL_INTEGRITY_FLAG : DURABILITY_FLAG);
  }

  return {
    withItem,
    read: item => readDurability(item),
    readMagicalIntegrity: item => readDurability(item, MAGICAL_INTEGRITY_FLAG),
    async initializeMagicalIntegrity(item, options) { return mutate(item, "initialize", MAGICAL_MAXIMUM, options, "magical"); },
    async adjustMagicalIntegrity(item, delta, options) { return mutate(item, "adjust", delta, options, "magical"); },
    async initialize(item, max = item?.getFlag?.(MODULE_ID, "craftsmanship.durabilityMax") ?? 100, options) {
      return mutate(item, "initialize", max, options);
    },
    async adjust(item, delta, options) { return mutate(item, "adjust", delta, options); },
    async migrate(item) { return write(item, migrateDurability); },
    async wear(item, messageId, loss, author) {
      return write(item, (state, current) => {
        if (!game.settings.get(MODULE_ID, "automaticWear") || current.type !== "weapon"
          || current.system.quantity !== 1 || current.system.rarities?.has("artifact")
          || !current.canUserModify(author, "update")) return null;
        return recordAttackWear(state, { itemUuid: current.uuid, messageId, loss });
      });
    }
  };
}
