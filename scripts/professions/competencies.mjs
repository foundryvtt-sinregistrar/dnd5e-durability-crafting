const TOOL_KEYS = Object.freeze({
  alchemist: "alchemist",
  brewer: "brewer",
  calligrapher: "calligrapher",
  carpenter: "carpenter",
  cartographer: "cartographer",
  cobbler: "cobbler",
  cook: "cook",
  glassblower: "glassblower",
  jeweler: "jeweler",
  leatherworker: "leatherworker",
  mason: "mason",
  painter: "painter",
  potter: "potter",
  smith: "smith",
  tinker: "tinker",
  weaver: "weaver",
  woodcarver: "woodcarver",
  herbalist: "herb",
  poisoner: "pois",
  forger: "forg",
  disguise: "disg",
  navigator: "navg",
  locksmith: "thief"
});

const EQUIPMENT_2024 = /^Compendium\.dnd5e\.equipment24\.Item\.[A-Za-z0-9]{16}$/;

export function proficiency(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 2) return 0;
  return value;
}

export function mapProfessionCompetencies(system, toolConfig) {
  const tools = Object.entries(TOOL_KEYS).flatMap(([id, key]) => {
    const tool = toolConfig[key];
    if (!EQUIPMENT_2024.test(tool?.id)) return [];
    const rank = proficiency(system.tools?.[key]?.value);
    return [{ id, key, uuid: tool.id, ability: tool.ability, rank, proficient: rank >= 1 }];
  });
  const rank = proficiency(system.skills?.arc?.value);
  return { tools, arcana: { key: "arc", rank, proficient: rank >= 1 } };
}
