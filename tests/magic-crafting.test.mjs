import assert from "node:assert/strict";
import test from "node:test";
import { quoteMagicCrafting } from "../scripts/crafting/magic.mjs";

test("keeps the rarity cost, incorporated base and joint work distinct", () => {
  const plan = quoteMagicCrafting({ kind: "magic", rarity: "rare", baseCopper: 150_000 }, 2);
  assert.deepEqual(plan, { baseDays: 50, days: 25, materialsGp: 2_000, baseCopper: 150_000, componentCopper: 0 });
  const consumable = quoteMagicCrafting({ kind: "magic", rarity: "common", consumable: true });
  assert.equal(consumable.baseDays, 2.5);
  assert.equal(consumable.materialsGp, 25);
  assert.throws(() => quoteMagicCrafting({ kind: "magic", rarity: "artifact" }), RangeError);
});

test("applies the exception for healing potions and scrolls", () => {
  const potion = quoteMagicCrafting({ kind: "healingPotion" });
  assert.equal(potion.baseDays, 1);
  assert.equal(potion.materialsGp, 25);
  const scroll = quoteMagicCrafting({ kind: "spellScroll", level: 3, componentCopper: 10_000 });
  assert.equal(scroll.baseDays, 5);
  assert.equal(scroll.materialsGp, 150);
  assert.equal(scroll.componentCopper, 10_000);
  assert.throws(() => quoteMagicCrafting({ kind: "healingPotion" }, 2), /single crafter/);
  assert.throws(() => quoteMagicCrafting({ kind: "spellScroll", level: 10 }), RangeError);
});
