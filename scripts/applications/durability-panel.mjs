import { MAGICAL_INTEGRITY_FLAG, MODULE_ID } from "../core/constants.mjs";
import { condition } from "../durability/model.mjs";
import { magicalCondition } from "../enchanting/restoration.mjs";
import {
  canWriteDurability, durabilityEnabled, isMagicallyTrackable, isPhysicalEquipment, readDurability
} from "../integrations/foundry/durability.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const localize = key => game.i18n.localize(`DCF.${key}`);
const panelId = item => `${MODULE_ID}-${item.uuid.replaceAll(".", "-")}`;

class DurabilityPanel extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    tag: "form",
    classes: ["dcf-durability"],
    position: { width: 380, height: "auto" },
    window: { icon: "fa-solid fa-shield-halved" },
    form: { handler: DurabilityPanel.submit }
  };

  static PARTS = {
    main: { template: `modules/${MODULE_ID}/templates/durability-panel.hbs` }
  };

  constructor(item) {
    super({ id: panelId(item) });
    this.itemUuid = item.uuid;
    this.itemName = item.name;
  }

  get title() {
    return game.i18n.format("DCF.Panel.Title", { name: this.itemName });
  }

  async _prepareContext() {
    const item = await fromUuid(this.itemUuid);
    const physical = readPhysical(item);
    const magical = item ? readDurability(item, MAGICAL_INTEGRITY_FLAG)?.magical : null;
    const craftsmanship = item?.getFlag(MODULE_ID, "craftsmanship");
    const editable = durabilityEnabled() && isPhysicalEquipment(item)
      && item.system.quantity === 1 && canWriteDurability(item);
    return {
      physical, editable, magical, editableMagic: editable && isMagicallyTrackable(item),
      fieldId: `${this.id}-amount`,
      conditionLabel: physical && statusLabel(physical),
      magicalLabel: magical && localize(`MagicCondition.${magicalCondition(magical)}`),
      qualityLabel: craftsmanship?.grade && localize(`Quality.${craftsmanship.grade}`),
      initialMaximum: craftsmanship?.durabilityMax ?? 100,
      grouped: item?.system.quantity > 1
    };
  }

  static async submit(event, _form, formData) {
    try {
      const item = await fromUuid(this.itemUuid);
      const api = game.modules.get(MODULE_ID).api;
      const amount = Number(formData.object.amount);
      const mode = event.submitter?.dataset.dcfMode ?? formData.object.mode;
      if (mode === "magic-initialize") await api.initializeMagicalIntegrity(item);
      else if (mode === "magic-adjust") await api.adjustMagicalIntegrity(item, Number(formData.object.magicAmount));
      else if (mode === "adjust") await api.adjust(item, amount);
      else await api.initialize(item, amount);
      await this.render();
    } catch (error) {
      ui.notifications.error("DCF.Panel.UpdateFailed", { localize: true });
      Hooks.onError(`${MODULE_ID}.DurabilityPanel`, error, { log: "warn" });
    }
  }
}

function readPhysical(item) {
  if (!item) return null;
  const physical = readDurability(item)?.physical;
  return Number.isSafeInteger(physical?.max) && physical.max > 0
    && Number.isSafeInteger(physical.value) && physical.value >= 0 && physical.value <= physical.max ? physical : null;
}

function statusLabel(physical) {
  return localize(`Condition.${condition(physical.value, physical.max)}`);
}

function openPanel(item) {
  const panel = foundry.applications.instances.get(panelId(item)) ?? new DurabilityPanel(item);
  return panel.render({ force: true });
}

function addInventoryIndicators(app, element) {
  if (!durabilityEnabled()) return;
  const actor = app.inventorySource ?? app.document.actor ?? app.document;
  if (!actor?.items) return;
  for (const row of element.querySelectorAll("dnd5e-inventory li[data-item-id] > .item-row")) {
    const entry = row.parentElement;
    const item = actor.items.get(entry.dataset.itemId);
    if (!item || item.uuid !== entry.dataset.uuid) continue;
    const physical = readPhysical(item);
    if (!physical || row.querySelector(":scope > .dcf-inventory-value")) continue;
    const button = element.ownerDocument.createElement("button");
    button.type = "button";
    button.classList.add("dcf-inventory-value");
    button.textContent = `${physical.value}/${physical.max}`;
    const summary = game.i18n.format("DCF.Panel.Summary", { ...physical, condition: statusLabel(physical) });
    button.dataset.tooltip = summary;
    button.setAttribute("aria-label", game.i18n.format("DCF.Panel.AccessibleSummary", { name: item.name, summary }));
    button.addEventListener("click", event => {
      event.stopPropagation();
      void openPanel(item);
    });
    row.querySelector(":scope > .item-name")?.after(button);
  }
}

export function registerDurabilitySheets() {
  Hooks.on("renderItemSheet5e", (app, element) => {
    const item = app.document;
    if (!durabilityEnabled() || (!isPhysicalEquipment(item) && !readPhysical(item)) || item.inCompendium) return;
    const close = element.querySelector(".window-header [data-action='close']");
    if (!close || close.parentElement.querySelector(".dcf-header-control")) return;
    const button = element.ownerDocument.createElement("button");
    button.type = "button";
    button.className = "dcf-header-control header-control icon fa-solid fa-gauge-high";
    button.dataset.tooltip = "DCF.Panel.Open";
    button.setAttribute("aria-label", localize("Panel.Open"));
    button.addEventListener("click", () => void openPanel(item));
    close.before(button);
  });
  for (const sheet of ["CharacterActorSheet", "NPCActorSheet", "ContainerSheet"]) {
    Hooks.on(`render${sheet}`, addInventoryIndicators);
  }
  Hooks.on("updateItem", item => {
    void foundry.applications.instances.get(panelId(item))?.render();
  });
  Hooks.on("updateActor", (actor, changes) => {
    if (!Array.isArray(changes.items)) return;
    for (const entry of changes.items) {
      const item = actor.items.get(entry._id);
      if (item) void foundry.applications.instances.get(panelId(item))?.render();
    }
  });
  Hooks.on("deleteItem", item => {
    void foundry.applications.instances.get(panelId(item))?.close();
  });
}
