import assert from "node:assert/strict";
import test from "node:test";
import { mapProfessionCompetencies } from "../scripts/professions/competencies.mjs";

test("matches stable D&D 2024 keys and retains fractional competence", () => {
  const smith = "Compendium.dnd5e.equipment24.Item.phbtulSmithsTool";
  const herb = "Compendium.dnd5e.equipment24.Item.phbtulHerbalismK";
  const system = { tools: { smith: { value: 2 }, herb: { value: 0.5 }, forger: { value: 2 } }, skills: { arc: { value: 1 } } };
  const catalog = mapProfessionCompetencies(system, {
    smith: { id: smith, ability: "str", label: "Herramientas de herrero" },
    herb: { id: herb, ability: "int", label: "Kit de herboristería" },
    forg: { id: "Compendium.dnd5e.items.Item.IDFromOldEdition" }
  });
  assert.deepEqual(catalog, {
    tools: [
      { id: "smith", key: "smith", uuid: smith, ability: "str", rank: 2, proficient: true },
      { id: "herbalist", key: "herb", uuid: herb, ability: "int", rank: 0.5, proficient: false }
    ],
    arcana: { key: "arc", rank: 1, proficient: true }
  });
});

test("leaves unidentified and out-of-range native proficiency values at zero", () => {
  const id = "Compendium.dnd5e.equipment24.Item.phbtulSmithsTool";
  const result = mapProfessionCompetencies({ tools: { smith: { value: "1" } }, skills: { arc: { value: 3 } } }, {
    smith: { id }
  });
  assert.equal(result.tools[0].rank, 0);
  assert.equal(result.arcana.proficient, false);
});
