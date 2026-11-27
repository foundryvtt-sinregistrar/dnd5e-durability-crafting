# T07 · Fabricación mágica y restauración

## Fabricación oficial de D&D 2024

`api.quoteMagicCrafting(options, workers)` devuelve los días base, días de equipo, materiales en po y costes adicionales en cobre. `api.startMagicCrafting(actor, options)` usa el ajuste y las órdenes de [fabricación ordinaria](CRAFTING.md). Elige un `id` único y confirma `materialsAvailable: true` una vez resuelta la disponibilidad en mesa. El DM aplica las probabilidades y la espera indicadas en la referencia del juego. [Reglas de fabricación mágica](https://www.dndbeyond.com/sources/dnd/br-2024/magic-items#CraftingMagicItems)

| Opción `kind` | Datos de la orden |
| --- | --- |
| `magic` | Plantilla de 2024 en `resultUuid`, clave de la herramienta en `tool` y colaboradores opcionales. Las actividades nativas de lanzamiento aportan sus UUID. Para requisitos indicados en texto, el GM indica los IDs de conjuros preparados del Actor en `spellIds`. |
| `healingPotion` | Una persona con el kit de herboristería y su competencia. La receta usa la poción básica de `dnd5e.equipment24`, 25 po y una jornada. |
| `spellScroll` | Una persona con Arcanos o útiles de calígrafo. Indica el ID de Item del conjuro preparado en `spellId`. Para conjuros con componentes confirma `componentsAvailable: true` al abrir y en cada turno. |

En un objeto que incorpora equipo con precio, indica `baseUuid`. Se reserva el precio íntegro de la base o se indica `baseItemId` para usar un objeto individual del Actor. En este segundo caso se conserva el ID y, si existe, su registro de durabilidad física. La orden verifica competencias y conjuros en cada turno. En el modo económico, el valor de componentes consumibles se reserva y se liquida al completar el pergamino. Si el campo numérico de D&D5e está vacío o vale cero, el GM indica el valor en `componentValueCopper`, incluido cero explícito cuando corresponda. [Reglas de pociones y pergaminos](https://www.dndbeyond.com/sources/dnd/br-2024/equipment#CraftingEquipment)

Las tablas se tomaron del System Reference Document 5.2.1 de Wizards of the Coast LLC, bajo CC BY 4.0. [SRD 5.2.1](https://www.dndbeyond.com/srd) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Validación de la fabricación

La [ampliación de compatibilidad](DND5E-6.1.1-EXTENDED-VALIDATION.md) repite en D&D5e 6.1.1 poción, pergamino, varita, base existente, comprobación de preparación, componentes, cancelaciones y restauración, incluidos reintentos, recarga y token sintético.

Foundry 14.370 y D&D5e 6.0.6 en modo 2024. Se fabricaron una poción básica por 25 po y un pergamino de nivel 1 por 25 po. Quitar la preparación del conjuro impidió registrar el turno en una varita y en un pergamino. Encantar una espada base conservó su ID y su integridad física de 87. La opción de adquirir la base reservó 65 po, y usar la espada del inventario reservó 50 po. Los reintentos simultáneos y tras recarga conservaron un solo resultado. En un pergamino de nivel 3, indicar el valor del componente consumible permitió reservar 450 po y devolverlos al cancelar, conservando el turno. Pasaron las 22 pruebas de Node.

## Restauración casera aprobada

- El GM registra manualmente la integridad mágica de objetos mágicos reutilizables, con máximo inicial 100. Los artefactos quedan fuera. La integridad mágica se muestra como indicador separado de la integridad física. D&D5e sigue gestionando las propiedades y las cargas.
- El servicio requiere taller arcano, Arcanos y competencia con la herramienta adecuada. Las CD de común a legendario son 10, 12, 15, 20 y 25.
- Materiales por valor del 50 % del coste base de fabricación mágica, multiplicado por la fracción de integridad recuperada y redondeado al cobre superior. Tiempo de una hora por cada 25 % del máximo que se vaya a recuperar, redondeado hacia arriba. Se cobra al completar con éxito. Un fallo o cancelación conserva el trabajo registrado y deja intactos los materiales y la integridad.

El panel del Item permite al GM iniciar y ajustar el registro. La API ofrece `initializeMagicalIntegrity(item)`, `adjustMagicalIntegrity(item, delta)`, `readMagicalIntegrity(item)` y `quoteRestoration(item, target)`. Las órdenes usan los mismos pasos de trabajo, cobro y cancelación que los servicios físicos.

```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const order = await api.startService(item, {
  id: foundry.utils.randomID(), type: "restoration", target: 100, facility: "arcane", tool: "woodcarver"
});
await api.workService(item.actor, order.id, order.minutesRequired);
await api.finishService(item.actor, order.id, 16);
```

En Foundry 14.370 con D&D5e 6.0.6 se verificó el panel y una restauración de 40 a 63 de una varita poco común. El trabajo duró 60 minutos, con CD 12 y un cobro de 2.300 pc. La integridad física quedó en 87 y los datos nativos del Item, incluidas las cargas, permanecieron iguales. Se verificaron requisitos, saldo insuficiente, fallo, cancelación tras 35 minutos, reintentos simultáneos, persistencia tras recargar y un token sintético con saldo e integridad propios. Pasaron las 24 pruebas de Node.
