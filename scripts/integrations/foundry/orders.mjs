import { MODULE_ID } from "../../core/constants.mjs";
import { createUuidQueue } from "./queue.mjs";

export function validateOrderId(id) {
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(id) || id === "__proto__"
    || id === "constructor" || id === "prototype") throw new TypeError("Invalid operation ID");
}

export function getActorOrder(actor, id) {
  validateOrderId(id);
  if (actor?.documentName !== "Actor") throw new TypeError("Expected an Actor document");
  const order = actor.getFlag(MODULE_ID, `workOrders.${id}`);
  return order?.actorUuid === actor.uuid ? foundry.utils.deepClone(order) : null;
}

export function listWorldOrders() {
  const tokens = game.scenes.contents.flatMap(scene => scene.tokens.filter(token => !token.isLinked).map(token => token.actor));
  return [...game.actors, ...tokens.filter(Boolean)].flatMap(actor => Object.values(actor.getFlag(MODULE_ID, "workOrders") ?? {})
    .filter(order => order?.actorUuid === actor.uuid));
}

export function createActorOrderStore(assertAuthority, enqueue = createUuidQueue()) {

  async function withActor(actor, run) {
    if (actor?.documentName !== "Actor" || !actor.uuid || actor.inCompendium) {
      throw new TypeError("Expected a persisted world Actor");
    }
    assertAuthority(actor);
    return enqueue(actor.uuid, async () => {
      const current = await fromUuid(actor.uuid);
      if (!current) throw new Error("Actor no longer exists");
      assertAuthority(current);
      return run(current);
    });
  }

  async function save(actor, order, updates = {}) {
    assertAuthority(actor);
    const path = `flags.${MODULE_ID}.workOrders.${order.id}`;
    const replacement = foundry.data.operators.ForcedReplacement.create(order);
    const result = await actor.update({ ...updates, [path]: replacement });
    const persisted = getActorOrder(result ?? actor, order.id);
    if (!foundry.utils.objectsEqual(persisted, order)) throw new Error("Order update was not confirmed");
    return persisted;
  }

  return { withActor, save };
}
