import { DURABILITY_FLAG, MODULE_ID } from "../../core/constants.mjs";
import { durabilityOperation } from "../../durability/state.mjs";
import { decideService, planService, recordServiceWork } from "../../repair/service.mjs";
import { assertAuthority } from "../foundry/durability.mjs";
import { createActorOrderStore, getActorOrder, validateOrderId } from "../foundry/orders.mjs";
import { getRepairState, quoteRepair } from "./repair.mjs";

function getService(actor, id) {
  const order = getActorOrder(actor, id);
  if (order && !["repair", "maintenance"].includes(order.type)) throw new Error("The ID belongs to another order");
  return order;
}

function itemOnActor(actor, itemUuid) {
  const item = actor.items.find(entry => entry.uuid === itemUuid);
  if (!item) throw new Error("The service item is no longer on this Actor");
  return item;
}

export function createRepairServices(withItem) {
  const { withActor, save } = createActorOrderStore(assertAuthority);

  async function startService(item, { id, type, target, facility } = {}) {
    validateOrderId(id);
    if (!item?.actor) throw new TypeError("A service requires an Item owned by an Actor");
    return withActor(item.actor, async actor => {
      const existing = getService(actor, id);
      if (existing) {
        if (existing.type !== type || existing.itemUuid !== item.uuid
          || (type === "repair" && (existing.target !== target || existing.facility !== facility))) {
          throw new Error("Service ID already used");
        }
        return existing;
      }
      return withItem(itemOnActor(actor, item.uuid), async current => {
        const state = getRepairState(current);
        const quote = type === "repair" ? quoteRepair(current, target) : null;
        return save(actor, planService({
          id, actorUuid: actor.uuid, itemUuid: current.uuid, revision: state.revision, type, facility, quote
        }));
      });
    });
  }

  async function workService(actor, id, totalMinutes) {
    return withActor(actor, current => {
      const order = getService(current, id);
      if (!order) throw new Error("Unknown service");
      const next = recordServiceWork(order, totalMinutes);
      return next === order ? order : save(current, next);
    });
  }

  async function settleService(actor, id, action, checkTotal) {
    return withActor(actor, async current => {
      const order = getService(current, id);
      if (!order) throw new Error("Unknown service");
      const next = decideService(order, action, checkTotal);
      if (next === order) return order;
      if (next.status !== "completed") return save(current, next);
      return withItem(itemOnActor(current, order.itemUuid), async item => {
        const state = getRepairState(item);
        const repairing = order.type === "repair";
        if (state.revision !== order.revision
          || (repairing && (state.physical.value !== order.from || state.physical.max !== order.maximum))) {
          throw new Error("Durability changed; cancel and quote again");
        }
        const delta = repairing ? order.target - state.physical.value : 0;
        const repairedAt = game.time.worldTime;
        const durability = durabilityOperation(state, {
          id: `service:${id}`, itemUuid: item.uuid, type: "adjust", argument: delta, expectedRevision: order.revision
        });
        const maintenance = { ...state.maintenance };
        if (repairing) {
          maintenance.lastRepair = repairedAt;
          maintenance.repairCount = (maintenance.repairCount ?? 0) + 1;
        } else maintenance.lastMaintenance = repairedAt;
        durability.maintenance = maintenance;

        const updates = {
          items: [{
            _id: item.id,
            flags: { [MODULE_ID]: { [DURABILITY_FLAG]: foundry.data.operators.ForcedReplacement.create(durability) } }
          }]
        };
        if (order.costCopper) {
          const manager = dnd5e.applications.CurrencyManager;
          const { remainder, system } = manager.getActorCurrencyUpdates(current, order.costCopper, "cp");
          if (remainder !== 0) throw new Error("Insufficient currency for repair");
          updates["system.currency"] = system.currency;
        }
        const result = await save(current, {
          ...next, completedAt: repairedAt, chargedCopper: order.costCopper
        }, updates);
        const persisted = getRepairState(itemOnActor(current, order.itemUuid));
        if (!foundry.utils.objectsEqual(persisted, durability)) throw new Error("Item update was not confirmed");
        if (order.costCopper && !foundry.utils.objectsEqual(current.system.currency, updates["system.currency"])) {
          throw new Error("Currency update was not confirmed");
        }
        return result;
      });
    });
  }

  return {
    getService, startService, workService,
    finishService: (actor, id, checkTotal) => settleService(actor, id, "finish", checkTotal),
    cancelService: (actor, id) => settleService(actor, id, "cancel")
  };
}
