export function copperRate(denomination) {
  const currencies = CONFIG.DND5E.currencies;
  const conversion = Object.hasOwn(currencies, denomination) && currencies[denomination].conversion;
  if (!Number.isFinite(conversion) || conversion <= 0) throw new TypeError("Unsupported price denomination");
  return currencies.cp.conversion / conversion;
}

export function debitCopper(actor, amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError("Invalid copper amount");
  const { remainder, system } = dnd5e.applications.CurrencyManager.getActorCurrencyUpdates(actor, amount, "cp");
  if (remainder !== 0) throw new Error("Insufficient currency");
  return system.currency;
}
