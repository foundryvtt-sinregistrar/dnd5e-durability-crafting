export function normalize(value, max) {
  if (!Number.isSafeInteger(max) || max < 1 || !Number.isSafeInteger(value)) throw new TypeError("Invalid durability");
  return { value: Math.min(max, Math.max(0, value)), max };
}
export function condition(value, max) {
  const d = normalize(value, max); const p = d.value / d.max;
  return p === 0 ? "broken" : p < .25 ? "critical" : p < .5 ? "damaged" : p < .75 ? "worn" : p < 1 ? "good" : "perfect";
}
export function change(data, delta) {
  if (!Number.isSafeInteger(delta)) throw new TypeError("Invalid delta");
  const d = normalize(data.value, data.max);
  return { value: d.value + Math.min(d.max - d.value, Math.max(-d.value, delta)), max: d.max };
}
