import assert from "node:assert/strict";
import test from "node:test";
import { changeStock, reserveMaterials } from "../scripts/materials/stock.mjs";
import { qualityValues } from "../scripts/materials/quality.mjs";
import { professionLevel, serviceXpRange } from "../scripts/professions/progression.mjs";
import { recordCraftWork } from "../scripts/crafting/work.mjs";

test("alternatives reserve declared stock and preserve the economic remainder", () => {
  const stock = { iron: 3, tin: 3 };
  const catalog = { iron: { copperPerUnit: 40 }, tin: { copperPerUnit: 10 } };
  const request = [{ alternatives: ["tin", "iron"], selected: "iron", quantity: 2 }];
  const plan = reserveMaterials(stock, catalog, "mixed", request, 100);
  assert.deepEqual(plan, { stock: { iron: 1, tin: 3 }, quantities: { iron: 2 }, copper: 20 });
  assert.deepEqual(changeStock(plan.stock, "iron", 2), stock);
  assert.throws(() => reserveMaterials(stock, catalog, "inventory", request, 100), /cover/);
  assert.throws(() => reserveMaterials({ iron: 1 }, catalog, "mixed", request, 100), /stock/);
});

test("quality and profession tiers use the documented optional values", () => {
  assert.deepEqual(qualityValues("good", 100, 15), { grade: "good", max: 115, price: 18.75 });
  assert.equal(professionLevel(99).id, "apprentice");
  assert.deepEqual(professionLevel(300), { id: "expert", xp: 300, time: 10, materials: 5, totalXp: 300 });
  assert.equal(professionLevel(1500).materials, 15);
  assert.deepEqual(serviceXpRange({ type: "crafting", magic: {} }), [25, 500]);
  assert.throws(() => serviceXpRange({ type: "gathering" }), /does not award/);
});

test("the calendar determines each shift's day boundary", () => {
  const order = {
    status: "active", shifts: [], startedAt: 0, requiredSeconds: 1000, workedSeconds: 0, participants: ["Actor.a"]
  };
  const dayOf = time => Math.floor((time + 60) / 1200);
  assert.equal(recordCraftWork(order, { start: 1130, end: 1140 }, 1150, [], dayOf).workedSeconds, 10);
  assert.throws(() => recordCraftWork(order, { start: 1130, end: 1141 }, 1150, [], dayOf), /midnight/);
});
