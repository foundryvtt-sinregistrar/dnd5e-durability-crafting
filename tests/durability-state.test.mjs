import assert from "node:assert/strict";
import test from "node:test";
import { change } from "../scripts/durability/model.mjs";
import { durabilityOperation, migrateDurability } from "../scripts/durability/state.mjs";

test("migrates a version 1 flag once and retains a detached backup", () => {
  const original = { schemaVersion: 1, physical: { value: 63, max: 80 }, note: "keep" };
  const migrated = migrateDurability(original);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.revision, 0);
  assert.equal(migrated.note, "keep");
  assert.deepEqual(migrated.migrationBackup, original);
  assert.notEqual(migrated.migrationBackup.physical, original.physical);
  assert.equal(migrateDurability(migrated), migrated);
  assert.equal(migrateDurability(null), null);
});

test("preserves explicit revision checks across retries and item copies", () => {
  const itemUuid = "Actor.a.Item.i";
  const initialize = { id: "initialize", itemUuid, type: "initialize", argument: 100, expectedRevision: 0 };
  const before = durabilityOperation(null, initialize);
  assert.equal(durabilityOperation(before, initialize), null);
  const adjust = { id: "adjust", itemUuid, type: "adjust", argument: -5, expectedRevision: 1 };
  const after = durabilityOperation(before, adjust);
  assert.deepEqual(after.physical, { value: 95, max: 100 });
  assert.equal(durabilityOperation(after, adjust), null);
  assert.throws(() => durabilityOperation(after, { ...adjust, argument: -10 }), /ID already used/);
  assert.throws(() => durabilityOperation(after, { ...adjust, itemUuid: "Actor.b.Item.i" }), /revision changed/);
  const later = durabilityOperation(after, { ...adjust, id: "later", expectedRevision: 2 });
  assert.throws(() => durabilityOperation(later, adjust), /revision changed/);
});

test("keeps the prior schema as a backup when adjusting a version 1 item", () => {
  const before = { schemaVersion: 1, physical: { value: 52, max: 60 } };
  const after = durabilityOperation(before, { id: "one", itemUuid: "Item.i", type: "adjust", argument: -2 });
  assert.deepEqual(after.physical, { value: 50, max: 60 });
  assert.deepEqual(after.migrationBackup, before);
  assert.equal(after.revision, 1);
  assert.throws(() => migrateDurability({ ...before, schemaVersion: 3 }), /Unsupported durability schema/);
  assert.throws(() => migrateDurability({ ...after, revision: -1 }), /Invalid persisted durability/);
  assert.throws(() => migrateDurability({ ...before, physical: { value: 2, max: 0 } }), /Invalid durability/);
});

test("clamps safe integer adjustments without overflowing the valid range", () => {
  const max = Number.MAX_SAFE_INTEGER;
  assert.deepEqual(change({ value: max - 1, max }, max), { value: max, max });
  assert.deepEqual(change({ value: max - 1, max }, -max), { value: 0, max });
});
