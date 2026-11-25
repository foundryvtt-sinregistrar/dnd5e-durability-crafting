import { SCHEMA_VERSION } from "../core/constants.mjs";
import { change, normalize } from "./model.mjs";

export function migrateDurability(data) {
  if (data === null) return null;
  if (data?.schemaVersion !== 1 && data?.schemaVersion !== SCHEMA_VERSION) {
    throw new Error("Unsupported durability schema");
  }
  const physical = normalize(data.physical?.value, data.physical?.max);
  if (data.schemaVersion === 1) {
    return { ...data, schemaVersion: SCHEMA_VERSION, physical, revision: 0, migrationBackup: structuredClone(data) };
  }
  if (!Number.isSafeInteger(data.revision) || data.revision < 0 || data.physical.value !== physical.value) {
    throw new Error("Invalid persisted durability");
  }
  return data;
}

export function durabilityOperation(data, { id, itemUuid, type, argument, expectedRevision }) {
  const state = migrateDurability(data);
  const revision = state?.revision ?? 0;
  const last = state?.lastOperation;
  if (last?.itemUuid === itemUuid && last.id === id) {
    if (last.type !== type || last.argument !== argument || last.fromRevision !== expectedRevision) {
      throw new Error("Durability operation ID already used");
    }
    return null;
  }
  if (expectedRevision !== undefined && expectedRevision !== revision) {
    throw new Error("Durability revision changed");
  }
  if (revision === Number.MAX_SAFE_INTEGER) throw new Error("Durability revision exhausted");

  if (type === "initialize" && state) throw new Error("Already initialized");
  if (type === "adjust" && !state) throw new Error("Initialize item first");
  const physical = type === "initialize" ? normalize(argument, argument) : change(state.physical, argument);
  return {
    ...state,
    schemaVersion: SCHEMA_VERSION,
    physical,
    revision: revision + 1,
    lastOperation: { id, itemUuid, type, argument, fromRevision: revision }
  };
}
