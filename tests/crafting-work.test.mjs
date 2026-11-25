import assert from "node:assert/strict";
import test from "node:test";
import { recordCraftWork, WORKDAY_SECONDS } from "../scripts/crafting/work.mjs";

const order = {
  status: "active", startedAt: 0, requiredSeconds: 3 * WORKDAY_SECONDS, workedSeconds: 0,
  shifts: [], participants: ["Actor.leader", "Actor.helper"]
};

test("credits simultaneous labor once and caps progress at the order requirement", () => {
  const shift = { start: 0, end: WORKDAY_SECONDS };
  const first = recordCraftWork(order, shift, WORKDAY_SECONDS, []);
  assert.equal(first.workedSeconds, 2 * WORKDAY_SECONDS);
  assert.equal(recordCraftWork(first, shift, WORKDAY_SECONDS, []), first);
  const day = 86_400;
  const final = recordCraftWork(first, { start: day, end: day + WORKDAY_SECONDS }, 2 * day, []);
  assert.equal(final.workedSeconds, order.requiredSeconds);
});

test("rejects future work, retroactive work, and duplicate use of a worker across orders", () => {
  const prior = { start: 30_000, end: 58_800, participants: ["Actor.helper"] };
  assert.throws(() => recordCraftWork(order, { start: 0, end: 100 }, 90, []), /Invalid/);
  assert.throws(() => recordCraftWork(order, { start: 10, end: 100 }, 90_000, [prior]), /overlaps or precedes/);
  assert.throws(() => recordCraftWork(order, { start: 60_000, end: 60_001 }, 90_000, [prior]), /daily work limit/);
  assert.throws(() => recordCraftWork(order, { start: 86_399, end: 86_401 }, 90_000, []), /midnight/);
});
