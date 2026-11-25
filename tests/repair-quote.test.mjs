import assert from "node:assert/strict";
import test from "node:test";
import { quotePhysicalRepair } from "../scripts/repair/quote.mjs";

test("quotes proportional materials and the house-rule DC for the current condition", () => {
  assert.deepEqual(quotePhysicalRepair({ value: 40, max: 100 }, 100, 1_500), {
    current: 40, target: 100, max: 100, condition: "damaged", dc: 15, materialsCopper: 450
  });
  for (const [value, dc] of [[90, 10], [60, 12], [20, 20], [0, 25]]) {
    assert.equal(quotePhysicalRepair({ value, max: 100 }, 100, 1_500).dc, dc);
  }
});

test("retains fractional costs for review and rejects invalid repair targets", () => {
  const physical = { value: 90, max: 100 };
  assert.equal(quotePhysicalRepair(physical, 100, 50).materialsCopper, 2.5);
  assert.throws(() => quotePhysicalRepair(physical, 90, 50), RangeError);
  assert.throws(() => quotePhysicalRepair(physical, 101, 50), RangeError);
  assert.throws(() => quotePhysicalRepair(physical, 91.5, 50), RangeError);
  assert.throws(() => quotePhysicalRepair(physical, 100, -1), TypeError);
  assert.equal(quotePhysicalRepair({ value: 0, max: 100 }, 100, Number.MAX_VALUE).materialsCopper, Number.MAX_VALUE / 2);
});
