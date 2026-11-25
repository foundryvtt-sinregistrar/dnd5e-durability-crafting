import { DURABILITY_FLAG, MAGICAL_INTEGRITY_FLAG, MODULE_ID } from "../../core/constants.mjs";
import { attackWear } from "../../durability/wear.mjs";
import { canWriteDurability, durabilityEnabled, readDurability } from "../foundry/durability.mjs";

export function preserveDurabilityAsGear(item, gear) {
  for (const flag of [DURABILITY_FLAG, MAGICAL_INTEGRITY_FLAG]) {
    const data = readDurability(item, flag);
    if (data !== null) gear.updateSource({ [`flags.${MODULE_ID}.${flag}`]: data });
  }
}

export function observeAttackWear(wear) {
  Hooks.on("createChatMessage", (message, _options, userId) => {
    if (!durabilityEnabled() || !game.settings.get(MODULE_ID, "automaticWear")
      || !canWriteDurability() || message.type !== "attack" || !message.isContentVisible) return;
    const author = message.author;
    if (!author || author.id !== userId) return;
    const loss = attackWear(message.rolls.filter(roll => roll instanceof CONFIG.Dice.D20Roll));
    if (!loss) return;

    const item = message.getAssociatedItem();
    const activity = message.getAssociatedActivity();
    if (item?.type !== "weapon" || activity?.type !== "attack" || activity.item?.uuid !== item.uuid
      || item.actor?.uuid !== message.getAssociatedActor()?.uuid || item.actor?.items.get(item.id) !== item) return;
    void wear(item, message.id, loss, author).catch(error => {
      Hooks.onError(`${MODULE_ID}.observeAttackWear`, error, { log: "warn" });
    });
  });
}
