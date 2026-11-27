# Materiales, calidad y talleres

**Activar fabricación avanzada (reglas caseras)** habilita estas opciones en modo D&D 2024. Cada orden aplica las opciones expresamente elegidas por el GM. La [fabricación ordinaria y mágica de D&D 2024](DND5E-RULES-REFERENCE.md) conserva su flujo económico.

## Catálogo y recolección

El GM configura materiales con `api.defineMaterial({ id, name, unit, copperPerUnit, rarity, tags, gathering })`. Admite metales, madera, cuero, tejidos, plantas, gemas, restos de criaturas, esencias, piedra y arcilla. Cada regla de recolección especifica `environment`, la clave nativa de `skill` y `dc`.

`api.recordGathering(actor, { id, material, quantity, environment, skill, total, source })` registra la tirada, la cantidad adjudicada y la procedencia. Solo un éxito añade al stock. Repetir el ID con los mismos datos devuelve el recibo. El stock vive en el Actor que realizó la recolección y se consulta con `api.getMaterialStock(actor)`.

## Uso en órdenes

Pasa `advanced` a `startCrafting` o `startMagicCrafting`.

| Opción | Efecto |
| --- | --- |
| `materialMode: "economic"` | Reserva el coste económico íntegro. |
| `materialMode: "inventory"` | Usa existencias cuyo valor cubra los materiales. |
| `materialMode: "mixed"` | Usa las existencias seleccionadas y reserva en moneda la parte restante. |
| `requirements` | Cada línea incluye `alternatives`, `selected` y `quantity`. El GM establece las alternativas admitidas para la receta y la cantidad elegida. |
| `quality: { grade, baseDurability }` | Aplica calidad al equipo reutilizable creado. Registra el valor en el Item y el panel. Si la durabilidad está habilitada, aplica su máximo inicial. |
| `useProfessionProgress: true` | Aplica los descuentos de tiempo y materiales del nivel del artesano que dirige el trabajo. |

Los materiales se reservan con la orden. Cancelar devuelve existencias y saldo e identifica el trabajo ya realizado. El precio del objeto base, los componentes tasados de pergaminos, alquiler y mano de obra se calculan aparte.

## Calidad y progresión

De deficiente a obra maestra se usan las claves `poor`, `normal`, `good`, `excellent`, `superior` y `masterpiece`. Sus multiplicadores de durabilidad son 0,6/1/1,15/1,3/1,5/2 y de valor 0,5/1/1,25/1,5/2/3. El máximo de durabilidad se redondea al entero más cercano con un mínimo de 1. Las acciones de ataque, daño y CA siguen las reglas de D&D5e.

`api.awardProfessionXp(actor, { orderId, profession, points })` adjudica XP explícitamente una sola vez por trabajo completado y exige la competencia correspondiente. Las órdenes contratadas a un PNJ se adjudican al artesano para el cálculo del trabajo. La progresión, límites de XP y descuentos figuran en [Profesiones](PROFESSIONS.md).

## Talleres, PNJ y calendario

`api.defineWorkshop({ id, name, kind, locationUuid, tools, capacity, rentCopper, allowedActors })` configura ubicación (UUID de escena), herramienta, capacidad de órdenes simultáneas, alquiler por orden y acceso por Actor. Indica `advanced.workshopId` en la orden. El taller proporciona las herramientas que figuran en su ficha. `api.getWorkshopSchedule(id)` muestra las reservas activas y su inicio en el calendario del mundo.

`api.defineNpcService({ id, name, providerUuid, workshopId, feeCopper })` configura una oferta de mano de obra. El cliente elige `advanced.offerId`. El PNJ dirige el trabajo con sus competencias. La orden registra el gasto de mano de obra en la bolsa del cliente y le entrega el objeto al terminar.

Los turnos se validan con el calendario de Foundry. Se mantienen el límite de ocho horas y la detección de solapamientos por trabajador. El GM registra los turnos efectivamente trabajados.

## Validación de T08

La [ampliación en D&D5e 6.1.1](DND5E-6.1.1-EXTENDED-VALIDATION.md) verifica recolección, stock mixto y de inventario, cancelaciones, calidad, XP, descuento experto, talleres y servicio de PNJ, con persistencia tras recargar.

Foundry 14.370 y D&D5e 6.0.6. La recolección repetida produjo seis unidades una sola vez. El modo mixto reservó dos unidades y 525 pc, incluido alquiler. Se rechazó el acceso de un Actor sin permiso y un segundo trabajo en un taller ocupado. Tras fabricar, la calidad buena dejó el precio en 18,75 po y el máximo en 115. La adjudicación simultánea de XP se aplicó una vez. El nivel experto redujo trabajo y materiales. Se verificaron devolución de existencias tras cancelar, material insuficiente y una receta pagada con existencias y alquiler. Un PNJ realizó una orden y la daga se entregó al cliente, con coste total de 175 pc. Los registros y el resultado sobrevivieron a la recarga. Pasaron 27 pruebas de Node.
