const LEVELS = [
  { id: "apprentice", xp: 0, time: 0, materials: 0 },
  { id: "journeyman", xp: 100, time: 5, materials: 0 },
  { id: "expert", xp: 300, time: 10, materials: 5 },
  { id: "master", xp: 750, time: 20, materials: 10 },
  { id: "grandmaster", xp: 1500, time: 30, materials: 15 }
];

export function professionLevel(xp) {
  if (!Number.isSafeInteger(xp) || xp < 0) throw new TypeError("Invalid profession XP");
  return { ...LEVELS.findLast(level => xp >= level.xp), totalXp: xp };
}

export function serviceXpRange(order) {
  if (order.type === "maintenance") return [1, 1];
  if (order.type === "repair") return [3, 10];
  if (order.type === "restoration" || (order.type === "crafting" && order.magic)) return [25, 500];
  if (order.type === "crafting") return [10, 25];
  throw new Error("This order does not award profession XP");
}
