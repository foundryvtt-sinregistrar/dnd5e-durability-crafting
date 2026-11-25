const GRADES = Object.freeze({
  poor: [60, 50], normal: [100, 100], good: [115, 125], excellent: [130, 150],
  superior: [150, 200], masterpiece: [200, 300]
});

export function qualityValues(grade, baseDurability, price) {
  if (!Object.hasOwn(GRADES, grade) || !Number.isSafeInteger(baseDurability) || baseDurability < 1
    || !Number.isFinite(price) || price < 0) throw new TypeError("Invalid craftsmanship quality");
  const [durabilityFactor, priceFactor] = GRADES[grade];
  const max = Math.max(1, Math.round(baseDurability * (durabilityFactor / 100)));
  const value = price * (priceFactor / 100);
  if (!Number.isSafeInteger(max) || !Number.isFinite(value)) throw new RangeError("Quality exceeds the supported range");
  return { grade, max, price: value };
}
