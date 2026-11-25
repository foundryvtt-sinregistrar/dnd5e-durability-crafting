# Datos

## Esquema persistido para durabilidad

El flag de Item es `flags.dnd5e-durability-crafting.durability`. La versión 2 contiene `schemaVersion`, `physical: { value, max }` y `revision`. Cada inicialización o ajuste guarda la última operación como `lastOperation: { id, itemUuid, type, argument, fromRevision }`. Las migraciones de la versión 1 conservan también el flag original en `migrationBackup`. El estado de desgaste se deriva de `physical`.

Los documentos individuales tienen cantidad 1. Para una pila histórica, se conserva el dato hasta dividirla con el sistema nativo. Un token vinculado comparte el documento base y un token sintético puede guardar un reemplazo propio. [Contrato y validación de T02](T02-PERSISTENCE.md)

El mismo flag de Item incluye `maintenance` tras un servicio completado. Las órdenes de reparación y mantenimiento se guardan en el flag de Actor `workOrders`, por ID y con el UUID del Actor. Una orden guarda el Item, su revisión inicial, los minutos requeridos y trabajados, el coste y su estado. [Contrato T05](REPAIR.md#órdenes-de-servicio)

La integridad mágica usa el flag independiente `magicalIntegrity`, con `magical: {value,max}`, revisión y recibo. Los servicios de tipo `restoration` escriben ese flag y registran ahí la fecha y el contador de restauraciones. [Contrato T07](MAGIC-CRAFTING.md#restauración-casera-aprobada)

T08 guarda catálogo, talleres y servicios de PNJ en el ajuste mundial `advancedCatalog`. Los flags `materialStock` y `professionProgress` se vinculan al UUID del Actor. Las reservas, recolección y recibos de XP usan `workOrders`. El resultado de fabricación guarda su grado y máximo inicial en el flag `craftsmanship`. [Contrato T08](MATERIALS.md)

## Modelos previstos

- Item. Integridad mágica `magical: { enabled, value, max }`, fabricación `crafting: { material, quality, profession, recipeUuid, creatorUuid, createdAt }` y mantenimiento `maintenance: { lastMaintenance, lastRepair, repairCount }`.
- Actor. Profesiones por ID con XP, especializaciones y recetas conocidas.
- Receta. ID, UUID de resultado y base, procedencia, requisitos, entradas, horas, coste e instalaciones.
- Orden. ID, UUID de Actor e Item, participantes, estado, trabajo requerido y realizado, recursos reservados, historial, identificador de operación y versión. Estados previstos `proposed`, `reserved`, `active`, `paused`, `completed`, `cancelled` y `failed`. El tiempo de mundo se combina con jornadas asignadas. El retroceso no concede progreso. Evitar la doble imputación de horas y la duplicación de objetos.
- Compendios previstos. Materiales, recetas ordinarias y mágicas, profesiones, talleres, equipo y efectos de fabricación. El tipo documental y la creación están pendientes.
