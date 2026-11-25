export function changeStock(stock, id, delta) {
  const quantity = (Object.hasOwn(stock, id) ? stock[id] : 0) + delta;
  if (!Number.isSafeInteger(quantity) || quantity < 0) throw new RangeError("Insufficient or invalid material stock");
  return { ...stock, [id]: quantity };
}

export function reserveMaterials(stock, definitions, mode, requirements, baseCopper) {
  if (!["economic", "inventory", "mixed"].includes(mode) || !Array.isArray(requirements)) {
    throw new TypeError("Invalid material mode or requirements");
  }
  if (mode === "economic" && requirements.length) throw new Error("Economic mode uses currency");
  let nextStock = stock;
  let covered = 0;
  const quantities = {};
  for (const { alternatives, selected, quantity } of requirements) {
    if (!Array.isArray(alternatives) || !alternatives.includes(selected)
      || alternatives.some(id => !Object.hasOwn(definitions, id))
      || !Number.isSafeInteger(quantity) || quantity <= 0) throw new TypeError("Invalid material allocation");
    const { copperPerUnit } = definitions[selected];
    nextStock = changeStock(nextStock, selected, -quantity);
    quantities[selected] = (quantities[selected] ?? 0) + quantity;
    covered += copperPerUnit * quantity;
    if (!Number.isSafeInteger(covered)) throw new RangeError("Material value exceeds the supported range");
  }
  if (mode === "inventory" && covered < baseCopper) throw new Error("Materials do not cover the required cost");
  return { stock: nextStock, quantities, copper: Math.max(0, baseCopper - covered) };
}
