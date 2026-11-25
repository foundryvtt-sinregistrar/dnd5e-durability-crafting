import { DURABILITY_FLAG, MAGICAL_INTEGRITY_FLAG, MODULE_ID } from "../../core/constants.mjs";
import { durabilityOperation } from "../../durability/state.mjs";
import { decideService, planService, recordServiceWork } from "../../repair/service.mjs";
import { assertAuthority } from "../foundry/durability.mjs";
import { createActorOrderStore, getActorOrder, validateOrderId } from "../foundry/orders.mjs";
import { getRepairState, quoteRepair } from "./repair.mjs";
import { debitCopper } from "./currency.mjs";
import { checkRestorationSkills, getRestorationState, quoteRestoration } from "./restoration.mjs";

function getService(actor, id) {
  const order = getActorOrder(actor, id);
  if (order && !["repair", "maintenance", "restoration"].includes(order.type)) throw new Error("The ID belongs to another order");
  return order;
}

function itemOnActor(actor, itemUuid) {
  const item = actor.items.find(entry => entry.uuid === itemUuid);
  if (!item) throw new Error("The service item is no longer on this Actor");
  return item;
}

export function createRepairServices(withItem, actorQueue) {
  const { withActor, save } = createActorOrderStore(assertAuthority, actorQueue);

  async function startService(item, { id, type, target, facility, tool } = {}) {
    validateOrderId(id);
    if (!item?.actor) throw new TypeError("A service requires an Item owned by an Actor");
    return withActor(item.actor, async actor => {
      const existing = getService(actor, id);
      if (existing) {
        if (existing.type !== type || existing.itemUuid !== item.uuid
          || (type !== "maintenance" && (existing.target !== target || existing.facility !== facility))
          || (type === "restoration" && existing.tool !== tool)) {
          throw new Error("Service ID already used");
        }
        return existing;
      }
      return withItem(itemOnActor(actor, item.uuid), async current => {
        const restoration = type === "restoration";
        const state = restoration ? getRestorationState(current) : getRepairState(current);
        const quote = restoration ? quoteRestoration(current, target) : type === "repair" ? quoteRepair(current, target) : null;
        if (restoration) checkRestorationSkills(actor, current, tool);
        return save(actor, planService({
          id, actorUuid: actor.uuid, itemUuid: current.uuid, revision: state.revision, type, facility, tool, quote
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
        const restoration = order.type === "restoration";
        const readState = restoration ? getRestorationState : getRepairState;
        const axis = restoration ? "magical" : "physical";
        const flag = restoration ? MAGICAL_INTEGRITY_FLAG : DURABILITY_FLAG;
        const state = readState(item);
        const changingIntegrity = order.type !== "maintenance";
        if (restoration) {
          if (item.system.rarity !== order.rarity) throw new Error("Item rarity changed; cancel and quote again");
          checkRestorationSkills(current, item, order.tool);
        }
        if (state.revision !== order.revision
          || (changingIntegrity && (state[axis].value !== order.from || state[axis].max !== order.maximum))) {
          throw new Error("Durability changed; cancel and quote again");
        }
        const delta = changingIntegrity ? order.target - state[axis].value : 0;
        const repairedAt = game.time.worldTime;
        const durability = durabilityOperation(state, {
          id: `service:${id}`, itemUuid: item.uuid, type: "adjust", argument: delta, expectedRevision: order.revision
        }, axis);
        const maintenance = { ...state.maintenance };
        if (restoration) {
          maintenance.lastRestoration = repairedAt;
          maintenance.restorationCount = (maintenance.restorationCount ?? 0) + 1;
        } else if (order.type === "repair") {
          maintenance.lastRepair = repairedAt;
          maintenance.repairCount = (maintenance.repairCount ?? 0) + 1;
        } else maintenance.lastMaintenance = repairedAt;
        durability.maintenance = maintenance;

        const updates = {
          items: [{
            _id: item.id,
            flags: { [MODULE_ID]: { [flag]: foundry.data.operators.ForcedReplacement.create(durability) } }
          }]
        };
        if (order.costCopper) {
          updates["system.currency"] = debitCopper(current, order.costCopper);
        }
        const result = await save(current, {
          ...next, completedAt: repairedAt, chargedCopper: order.costCopper
        }, updates);
        const persisted = readState(itemOnActor(current, order.itemUuid));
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
