# Diseño del módulo para fabricación

La [referencia oficial de D&D 2024](DND5E-RULES-REFERENCE.md) contiene las reglas de fabricación ordinaria y mágica, pociones de curación y pergaminos. T06 implementa la fabricación ordinaria. El avance de T07 está en [fabricación mágica](MAGIC-CRAFTING.md).

## Fabricación ordinaria

`mundane(price, workers = 1)` recibe un precio en po. Calcula jornadas enteras antes de dividir entre los trabajadores. Un objeto de 50 po con dos personas requiere 2,5 jornadas de trabajo conjunto. El coste de materiales se redondea hacia abajo en la denominación entera del precio original. Un precio fraccionario se convierte a piezas de cobre antes de calcular el coste. [Reglas oficiales de fabricación de equipo](https://www.dndbeyond.com/sources/dnd/br-2024/equipment#CraftingEquipment)

El ajuste **Activar fabricación de D&D 2024** permite al GM designado crear órdenes sin habilitar la durabilidad. `api.getMundaneRecipes()` devuelve daga, espada larga y ballesta pesada por UUID. Para una asignación del DM, usa `customRecipe: { resultUuid, tool }` con una plantilla independiente del mundo o del compendio y procedencia 2024. La persona que dirige el trabajo debe tener la herramienta en su inventario y poseer su competencia. Cada ayudante aporta la competencia y el trabajo. Más de un ayudante requiere `extraHelpApproved: true`.

```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const order = await api.startCrafting(actor, {
  id: foundry.utils.randomID(), recipeId: "longsword", materialsAvailable: true
});
// Registra un turno una vez transcurrido en el mundo.
await api.workCrafting(actor, order.id, { start: order.startedAt, end: order.startedAt + 28800 });
```

El coste se reserva al iniciar desde el saldo nativo del Actor. `api.cancelCrafting(actor, id)` devuelve la reserva en cobre y conserva los turnos trabajados. `api.finishCrafting(actor, id)` crea un solo resultado cuando el trabajo se completa. `api.getCraftingOrder(actor, id)` devuelve la orden con su recibo. Reloj y trabajo son independientes. Los turnos son grupos de segundos del mundo, se registran por orden cronológico y se dividen a medianoche. Cada participante tiene el límite de ocho horas por día entre las órdenes de fabricación, incluidas las canceladas.

## Validación de T06

En Foundry 14.370 y D&D5e 6.0.6 se fabricó una ballesta pesada de 50 po con dos trabajadores y 144.000 segundos de esfuerzo, equivalentes a 20 horas de trabajo conjunto. Se reservaron 25 po una sola vez, se rechazaron horas futuras o repetidas en otra orden y se verificó que retroceder el reloj no acreditaba trabajo. Un veto al cierre dejó la orden activa. Dos cierres y un reintento tras recargar produjeron un solo Item. Cancelar dos veces devolvió los 700 pc de una espada larga una sola vez. Un Actor sintético fabricó desde una plantilla de 5 piezas de plata por 2 piezas de plata, con el Actor base intacto. Las 20 pruebas de Node pasaron.

## Verificación en D&D5e 6.1.1

El 27 de noviembre de 2026 se completó una daga con un trabajador en Foundry 14.370 y D&D5e 6.1.1. Se reservaron 100 pc una sola vez, se acreditó una jornada de 28.800 segundos y se creó un solo Item. La orden activa y la completada persistieron tras recargas independientes; repetir inicio, turno y cierre no duplicó cobros, trabajo ni objetos. El inventario nativo mostró la daga y las 9 po restantes. [Procedimiento, evidencia y límites](DND5E-6.1.1-VALIDATION.md)

## Ampliaciones propias previstas

- Los modos de existencias y mixto son opciones caseras de T08. [Materiales, calidad y talleres](MATERIALS.md)
