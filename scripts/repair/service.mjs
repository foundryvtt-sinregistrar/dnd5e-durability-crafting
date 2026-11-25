const MINUTES_PER_HOUR = 60;

export function planService({ id, actorUuid, itemUuid, revision, type, facility, tool, quote }) {
  const identity = { id, actorUuid, itemUuid, revision, type };
  if (type === "maintenance") {
    return { ...identity, status: "open", minutesWorked: 0, minutesRequired: MINUTES_PER_HOUR, costCopper: 0 };
  }
  const restoration = type === "restoration";
  if (type !== "repair" && !restoration) throw new TypeError("Unknown service type");
  const facilities = restoration ? ["arcane"] : quote.facility === "specialized" ? ["specialized"] : ["portable", "specialized"];
  if (!facilities.includes(facility)) {
    throw new Error("The repair requires the specified facility");
  }
  if (!Number.isSafeInteger(quote.costCopper)) throw new RangeError("Repair cost exceeds the supported range");
  return {
    ...identity, status: "open",
    minutesWorked: 0, minutesRequired: quote.minutesRequired,
    from: quote.current, maximum: quote.max, target: quote.target, dc: quote.dc, costCopper: quote.costCopper, facility,
    ...(restoration ? { tool, rarity: quote.rarity } : {})
  };
}

export function recordServiceWork(order, totalMinutes) {
  if (order.status !== "open") throw new Error("The service is closed");
  if (!Number.isSafeInteger(totalMinutes) || totalMinutes < order.minutesWorked || totalMinutes > order.minutesRequired) {
    throw new RangeError("Invalid total service minutes");
  }
  return totalMinutes === order.minutesWorked ? order : { ...order, minutesWorked: totalMinutes };
}

export function decideService(order, action, checkTotal) {
  if (action !== "cancel" && action !== "finish") throw new TypeError("Unknown service action");
  if (order.status !== "open") {
    if ((action === "cancel" && order.status === "cancelled")
      || (action === "finish" && order.status !== "cancelled" && (order.checkTotal ?? null) === (checkTotal ?? null))) {
      return order;
    }
    throw new Error("The service is closed");
  }
  if (action === "cancel") return { ...order, status: "cancelled" };
  if (order.minutesWorked !== order.minutesRequired) throw new Error("Service work is incomplete");
  if (order.type === "maintenance") return { ...order, status: "completed" };
  if (!Number.isSafeInteger(checkTotal)) throw new TypeError("Expected the total of the repair check");
  return { ...order, status: checkTotal >= order.dc ? "completed" : "failed", checkTotal };
}
