import { durabilityOperation } from "./state.mjs";

const ATTACK_WEAR = Object.freeze({ critical: 2, fumble: 5 });
const RETAINED_ATTACKS = 64;

export function attackWear(rolls) {
  return rolls.reduce((loss, roll) => {
    if (roll.isFumble) return ATTACK_WEAR.fumble;
    return roll.isCritical ? Math.max(loss, ATTACK_WEAR.critical) : loss;
  }, 0);
}

export function recordAttackWear(state, { messageId, itemUuid, loss }) {
  if (!state || state.attackMessages?.includes(messageId) || state.physical?.value === 0) return null;
  const next = durabilityOperation(state, { id: `attack:${messageId}`, itemUuid, type: "adjust", argument: -loss });
  return {
    ...next,
    attackMessages: [...(state.attackMessages ?? []).slice(1 - RETAINED_ATTACKS), messageId]
  };
}
