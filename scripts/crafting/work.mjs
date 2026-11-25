import { DND2024_CRAFTING } from "../core/rules.mjs";

export const WORKDAY_SECONDS = DND2024_CRAFTING.hoursPerDay * 3600;
const WORLD_DAY_SECONDS = 24 * 3600;

export function recordCraftWork(order, { start, end }, now, otherShifts, dayOf = time => Math.floor(time / WORLD_DAY_SECONDS)) {
  if (order.status !== "active") throw new Error("The crafting order is closed");
  if (order.shifts.some(shift => shift.start === start && shift.end === end)) return order;
  if (![start, end, now].every(Number.isSafeInteger) || start < order.startedAt || end > now
    || end <= start || end - start > WORKDAY_SECONDS) throw new RangeError("Invalid crafting work interval");
  if (order.workedSeconds >= order.requiredSeconds) throw new Error("Crafting work is already complete");
  const day = dayOf(start);
  if (dayOf(end - 1) !== day) throw new RangeError("Split the work interval at midnight");

  for (const participant of order.participants) {
    let used = 0;
    for (const shift of otherShifts) {
      if (!shift.participants.includes(participant)) continue;
      if (start < shift.end) throw new Error("Work overlaps or precedes recorded work");
      if (dayOf(shift.start) === day) used += shift.end - shift.start;
    }
    if (used + end - start > WORKDAY_SECONDS) throw new Error("A worker has reached the daily work limit");
  }
  const workedSeconds = Math.min(order.requiredSeconds, order.workedSeconds + (end - start) * order.participants.length);
  return { ...order, workedSeconds, shifts: [...order.shifts, { start, end }] };
}
