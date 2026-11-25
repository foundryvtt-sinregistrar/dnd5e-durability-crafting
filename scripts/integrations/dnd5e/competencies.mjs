import { mapProfessionCompetencies } from "../../professions/competencies.mjs";

export function getProfessionCompetencies(actor) {
  if (actor?.documentName !== "Actor") throw new TypeError("Expected an Actor document");
  if (game.system.id !== "dnd5e" || game.settings.get("dnd5e", "rulesVersion") !== "modern") {
    throw new Error("D&D 2024 is required");
  }
  return mapProfessionCompetencies(actor.system, CONFIG.DND5E.tools);
}
