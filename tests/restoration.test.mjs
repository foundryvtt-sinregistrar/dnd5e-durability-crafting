import assert from "node:assert/strict";
import test from "node:test";
import { durabilityOperation } from "../scripts/durability/state.mjs";
import { magicalCondition, quoteMagicalRestoration } from "../scripts/enchanting/restoration.mjs";
import { planService } from "../scripts/repair/service.mjs";

test("restoration uses rarity, arcane tools and the base magical cost", () => {
  const quote = quoteMagicalRestoration({ value: 40, max: 100 }, 63, "uncommon", 100);
  assert.equal(quote.costCopper, 2300);
  assert.equal(quote.minutesRequired, 60);
  assert.equal(quote.dc, 12);
  assert.equal(quote.condition, "unstable");
  assert.equal(quoteMagicalRestoration({ value: 40, max: 100 }, 54, "uncommon", 100).costCopper, 1400);
  assert.throws(() => quoteMagicalRestoration({ value: 40, max: 100 }, 63, "artifact", 100), RangeError);
  assert.throws(() => planService({ type: "restoration", quote, facility: "portable" }), /facility/);
  const order = planService({ type: "restoration", quote, facility: "arcane", tool: "woodcarver" });
  assert.equal(order.tool, "woodcarver");
  assert.equal(order.rarity, "uncommon");
});

test("magical revisions use their own axis and magical condition thresholds", () => {
  const op = { id: "initialize", itemUuid: "Actor.a.Item.i", type: "initialize", argument: 100 };
  const initial = durabilityOperation(null, op, "magical");
  assert.deepEqual(initial.magical, { value: 100, max: 100 });
  assert.equal(initial.physical, undefined);
  const changed = durabilityOperation(initial, { ...op, id: "drain", type: "adjust", argument: -90 }, "magical");
  assert.equal(magicalCondition(changed.magical), "critical");
  assert.equal(magicalCondition({ value: 75, max: 100 }), "stable");
  assert.equal(magicalCondition({ value: 0, max: 100 }), "dormant");
});
