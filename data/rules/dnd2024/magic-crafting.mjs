// D&D 2024 magic item craftsmanship and inscription. See docs/DND5E-RULES-REFERENCE.md.
export const magicByRarity = Object.freeze({
  common: [5, 50],
  uncommon: [10, 200],
  rare: [50, 2_000],
  veryRare: [125, 20_000],
  legendary: [250, 100_000]
});

export const scrollByLevel = Object.freeze([
  [1, 15], [1, 25], [3, 100], [5, 150], [10, 1_000],
  [25, 1_500], [40, 5_000], [50, 12_500], [60, 25_000], [120, 50_000]
]);

export const healingPotion = Object.freeze([1, 25]);
