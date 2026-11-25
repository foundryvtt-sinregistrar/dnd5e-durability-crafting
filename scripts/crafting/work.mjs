import { DND2024_CRAFTING } from "../core/rules.mjs";

export const WORKDAY_SECONDS = DND2024_CRAFTING.hoursPerDay * 3600;
const WORLD_DAY_SECONDS = 24 * 3600;

export function recordCraftWork(order, { start, end }, now, otherShifts) {
  if (order.status !== "active") throw new Error("The crafting order is closed");
  if (order.shifts.some(shift => shift.start === start && shift.end === end)) return order;
  if (![start, end, now].every(Number.isSafeInteger) || start < order.startedAt || end > now
    || end <= start || end - start > WORKDAY_SECONDS) throw new RangeError("Invalid crafting work interval");
  if (order.workedSeconds >= order.requiredSeconds) throw new Error("Crafting work is already complete");
  const day = Math.floor(start / WORLD_DAY_SECONDS);
  if (end > (day + 1) * WORLD_DAY_SECONDS) throw new RangeError("Split the work interval at midnight");

  for (const participant of order.participants) {
    let used = 0;
    for (const shift of otherShifts) {
      if (!shift.participants.includes(participant)) continue;
      if (start < shift.end) throw new Error("Work overlaps or precedes recorded work");
      if (Math.floor(shift.start / WORLD_DAY_SECONDS) === day) used += shift.end - shift.start;
    }
    if (used + end - start > WORKDAY_SECONDS) throw new Error("A worker has reached the daily work limit");
  }
  const workedSeconds = Math.min(order.requiredSeconds, order.workedSeconds + (end - start) * order.participants.length);
  return { ...order, workedSeconds, shifts: [...order.shifts, { start, end }] };
}
