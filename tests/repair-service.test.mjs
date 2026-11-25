import assert from "node:assert/strict";
import test from "node:test";
import { decideService, planService, recordServiceWork } from "../scripts/repair/service.mjs";

const base = { id: "repair", itemUuid: "Actor.a.Item.i", revision: 2 };
const quote = { facility: "specialized", target: 60, dc: 15, minutesRequired: 60, costCopper: 44 };

test("requires the approved facility and records only cumulative work", () => {
  assert.throws(() => planService({ ...base, type: "repair", facility: "portable", quote }), /facility/);
  const order = planService({ ...base, type: "repair", facility: "specialized", quote });
  const partial = recordServiceWork(order, 30);
  assert.equal(recordServiceWork(partial, 30), partial);
  assert.throws(() => recordServiceWork(partial, 29), /minutes/);
  assert.throws(() => decideService(partial, "finish", 15), /incomplete/);
  const cancelled = decideService(partial, "cancel");
  assert.equal(cancelled.minutesWorked, 30);
  assert.equal(decideService(cancelled, "cancel"), cancelled);
  assert.throws(() => decideService(cancelled, "finish", 15), /closed/);
});

test("resolves a worked repair once and keeps maintenance free", () => {
  const order = planService({ ...base, type: "repair", facility: "specialized", quote });
  const worked = recordServiceWork(order, 60);
  const failed = decideService(worked, "finish", 14);
  const complete = decideService(worked, "finish", 15);
  assert.equal(failed.status, "failed");
  assert.equal(complete.status, "completed");
  assert.equal(decideService(complete, "finish", 15), complete);
  assert.throws(() => decideService(complete, "finish", 16), /closed/);
  const maintenance = planService({ ...base, type: "maintenance" });
  assert.equal(maintenance.costCopper, 0);
  assert.equal(decideService(recordServiceWork(maintenance, 60), "finish").status, "completed");
});
