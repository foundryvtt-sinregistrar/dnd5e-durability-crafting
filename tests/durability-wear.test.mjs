import assert from "node:assert/strict";
import test from "node:test";
import { attackWear, recordAttackWear } from "../scripts/durability/wear.mjs";

test("only criticals and fumbles produce one wear amount per attack", () => {
  assert.equal(attackWear([{}]), 0);
  assert.equal(attackWear([{ isCritical: true }, { isCritical: true }]), 2);
  assert.equal(attackWear([{ isCritical: true }, { isFumble: true }]), 5);
});

test("attack receipts survive a later write and prevent replay", () => {
  const itemUuid = "Actor.a.Item.i";
  const legacy = { schemaVersion: 1, physical: { value: 8, max: 10 } };
  const attack = { itemUuid, messageId: "first", loss: 2 };
  const first = recordAttackWear(legacy, attack);
  const second = recordAttackWear(first, { ...attack, messageId: "second", loss: 5 });
  assert.equal(first.physical.value, 6);
  assert.equal(second.physical.value, 1);
  assert.equal(recordAttackWear(second, attack), null);
  const broken = recordAttackWear(second, { ...attack, messageId: "third", loss: 5 });
  assert.equal(broken.physical.value, 0);
  assert.equal(recordAttackWear(broken, { ...attack, messageId: "fourth" }), null);
  assert.equal(recordAttackWear(null, attack), null);
});
