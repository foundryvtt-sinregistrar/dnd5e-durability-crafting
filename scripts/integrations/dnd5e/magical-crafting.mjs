import { quoteMagicCrafting } from "../../crafting/magic.mjs";
import { copperRate } from "./currency.mjs";
import { getProfessionCompetencies } from "./competencies.mjs";

const HEALING_POTION = "Compendium.dnd5e.equipment24.Item.phbagPotionofHea";
const OTHER_HEALING_POTION = "Compendium.dnd5e.equipment24.Item.dmgPotionOfHeali";
const TOOLS_BY_CATEGORY = {
  armor: ["leatherworker", "smith", "weaver"],
  potion: ["alchemist", "herb"],
  ring: ["jeweler"],
  rod: ["woodcarver"],
  scroll: ["calligrapher"],
  staff: ["woodcarver"],
  wand: ["woodcarver"],
  weapon: ["leatherworker", "smith", "woodcarver"],
  wondrous: ["tinker"]
};

function isMagical(item) {
  return item?.system.rarities?.size || item?.system.properties?.has("mgc");
}

function preparedSpell(actor, id) {
  const spell = actor.items.get(id);
  if (spell?.type !== "spell" || spell.system.source.rules !== "2024"
    || (spell.system.level > 0 && !spell.system.prepared)) throw new Error("A required D&D 2024 spell is not prepared");
  return spell;
}

function category(item) {
  if (item.type === "weapon") return "weapon";
  if (item.system.isArmor || ["light", "medium", "heavy", "shield"].includes(item.system.type.value)) return "armor";
  const type = item.system.type.value;
  return Object.hasOwn(TOOLS_BY_CATEGORY, type) ? type : "wondrous";
}

export function allowsMagicTool(item, tool) {
  return TOOLS_BY_CATEGORY[category(item)].includes(tool);
}

export async function magicTemplate(uuid) {
  const item = await fromUuid(uuid);
  if (item?.documentName !== "Item" || item.isEmbedded || item.system.source?.rules !== "2024"
    || !isMagical(item) || item.system.rarities?.has("artifact")) throw new Error("Expected a non-artifact magic item from D&D 2024");
  return item;
}

async function baseObject(uuid, product) {
  const item = await fromUuid(uuid);
  if (item?.documentName !== "Item" || item.isEmbedded || item.system.source?.rules !== "2024" || isMagical(item)
    || !item.system.price || item.type !== product.type
    || (product.system.type.baseItem && item.system.type.baseItem !== product.system.type.baseItem)) {
    throw new Error("The original nonmagical equipment template is required");
  }
  return item;
}

export function checkMagicBase(actor, plan) {
  if (!plan.baseItemId) return null;
  const base = actor.items.get(plan.baseItemId);
  if (!base || base.type !== plan.baseType || base.system.type.baseItem !== plan.baseKey
    || base.system.source.rules !== "2024" || base.system.quantity !== 1 || isMagical(base)) {
    throw new Error("The original nonmagical equipment must remain in the inventory");
  }
  return base;
}

export async function buildMagicRecipe(actor, options, workers, crafter = actor) {
  const { kind, baseUuid, baseItemId, spellId, componentsAvailable, componentValueCopper } = options;
  if (kind === "spellScroll") {
    const spell = preparedSpell(crafter, spellId);
    if (spell.system.properties.has("material") && componentsAvailable !== true) throw new Error("Confirm the spell components");
    const component = spell.system.materials;
    let componentCopper = 0;
    if (component.consumed) {
      const knownCost = Math.ceil(component.cost * copperRate("gp"));
      componentCopper = componentValueCopper ?? (knownCost || null);
      if (!Number.isSafeInteger(componentCopper) || componentCopper < knownCost) {
        throw new Error("Specify the consumed component's value in copper");
      }
    }
    const quote = quoteMagicCrafting({ kind, level: spell.system.level, componentCopper }, workers);
    return {
      resultUuid: spell.uuid, quote,
      magic: { kind, spellIds: [spellId], tool: "calligrapher", componentCopper, hasComponents: spell.system.properties.has("material") }
    };
  }
  const result = await magicTemplate(kind === "healingPotion" ? HEALING_POTION : options.resultUuid);
  if (kind === "healingPotion") {
    return { resultUuid: result.uuid, quote: quoteMagicCrafting({ kind }, workers), magic: { kind, tool: "herb", spellIds: [] } };
  }
  if (result.uuid === HEALING_POTION || result.uuid === OTHER_HEALING_POTION || result.system.type.value === "scroll") {
    throw new Error("Use the specific healing potion or scroll recipe");
  }
  const resultCategory = category(result);
  if ((resultCategory === "weapon" || resultCategory === "armor" || result.system.type.baseItem || baseItemId) && !baseUuid) {
    throw new Error("The incorporated base item is required");
  }
  const base = baseUuid ? await baseObject(baseUuid, result) : null;
  const tool = options.tool;
  const ordinaryTool = base && resultCategory === "wondrous" && options.baseTool === tool;
  if (!allowsMagicTool(result, tool) && !ordinaryTool) throw new Error("Invalid tool for this magic item category");
  const selectedSpells = options.spellIds ?? [];
  if (!Array.isArray(selectedSpells) || selectedSpells.some(id => typeof id !== "string")) throw new TypeError("Invalid spell IDs");
  const required = result.system.activities.filter(activity => activity.type === "cast" && activity.spell.uuid)
    .map(activity => activity.spell.uuid);
  if (result.system.activities.some(activity => activity.type === "cast" && !activity.spell.uuid)
    && !selectedSpells.length) throw new Error("Specify the spells cast by the item");
  const known = required.map(uuid => {
    const spell = crafter.items.find(item => item.type === "spell" && (item.uuid === uuid || item._stats.compendiumSource === uuid));
    if (!spell) throw new Error("The crafter does not know a spell cast by the item");
    return spell.id;
  });
  const baseCopper = base && !baseItemId ? Math.ceil(base.system.price.value * copperRate(base.system.price.denomination)) : 0;
  const quote = quoteMagicCrafting({ kind, rarity: result.system.rarity, consumable: result.type === "consumable", baseCopper }, workers);
  const magic = {
    kind, tool, spellIds: [...new Set([...selectedSpells, ...known])],
    baseItemId: baseItemId ?? null, baseType: base?.type ?? null, baseKey: base?.system.type.baseItem ?? null
  };
  checkMagicBase(actor, magic);
  return { resultUuid: result.uuid, quote, magic };
}

export function verifyMagicWorkers(actors, plan, workshopSuppliesTool = false) {
  const competencies = actors.map(getProfessionCompetencies);
  const needsTool = plan.kind !== "spellScroll" || !competencies[0].arcana.proficient;
  if (plan.kind === "magic" && competencies.some(entry => !entry.arcana.proficient)) throw new Error("Each crafter needs Arcana");
  if (needsTool && (competencies.some(entry => !entry.tools.some(tool => tool.key === plan.tool && tool.proficient))
    || (!workshopSuppliesTool && !actors[0].items.some(item => item.type === "tool" && item.system.type.baseItem === plan.tool && item.system.quantity > 0)))) {
    throw new Error("The required tool and proficiency are needed");
  }
  for (const spellId of plan.spellIds) preparedSpell(actors[0], spellId);
}
