# T02 · Persistencia de durabilidad

Validación del 25 de noviembre de 2026. Foundry VTT 14.370, D&D5e 6.0.6 en modo 2024 y módulo 0.1.1. Se usó un mundo nuevo `dcf-t02` en un contenedor desechable, con los paquetes locales copiados según el [montaje de T01](T01-COMPATIBILITY.md#reproducción).

## API manual

- `api.read(item)` devuelve una copia del flag persistido, o `null` si no existe.
- `await api.migrate(item)` convierte el esquema 1 al 2 y guarda una copia del flag anterior en `migrationBackup`. Es idempotente y funciona también con pilas históricas. La misma migración se incluye en la primera escritura de ajuste de un Item de esquema 1. Se rechazan las versiones desconocidas y los datos físicos inválidos.
- `await api.initialize(item, max = 100, options)` y `await api.adjust(item, delta, options)` operan sobre documentos Item del mundo con cantidad 1. Una escritura que modifica la durabilidad incrementa `revision`. Los consumibles quedan fuera de estas dos operaciones porque D&D5e puede fusionarlos al soltarlos en el inventario. Los flags históricos de consumibles siguen disponibles para lectura y migración.
- Se requiere el ajuste experimental habilitado, el sistema en modo 2024, un GM completo con conexión activa que sea el `game.users.activeGM` y el permiso nativo de actualización sobre el Item. Las operaciones por UUID se serializan en el cliente designado, incluyendo llamadas que llegan desde un token vinculado y el Actor base.
- En un token no vinculado se lee inicialmente el valor heredado. La primera escritura reemplaza el flag completo en el Item sintético y lo independiza de las modificaciones posteriores del Actor base. Se usa `foundry.data.operators.ForcedReplacement.create` para evitar que un cambio posterior del Actor base complete campos faltantes en el delta del token. [Inventario de API de T01](T01-COMPATIBILITY.md#inventario-de-api)

Para repetir deliberadamente una operación, indicar un `operationId` único y la revisión leída justo antes de enviarla. Se usa 0 antes de inicializar o con un flag del esquema 1. Repetir la última operación del mismo UUID con los mismos argumentos devuelve el Item actual. Una revisión superada o la reutilización del identificador con otros argumentos se rechaza. Las llamadas sin opciones generan un identificador nuevo.

```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const options = { operationId: foundry.utils.randomID(), expectedRevision: api.read(item)?.revision ?? 0 };
await api.adjust(item, -5, options);
// Si la primera respuesta se pierde, repetir con los mismos argumentos:
await api.adjust(item, -5, options);
```

La confirmación de la escritura y la revisión usan la colección del cliente. Foundry no ofrece una comparación y escritura atómicas del flag entre clientes. La cola coordina una sesión del GM designado. El propietario conserva los permisos nativos de Foundry sobre su documento, incluidos sus flags. La comprobación GM de la API protege las escrituras cursadas por el módulo.

## Pilas y transferencias

- Separa una unidad con la opción nativa **Dividir pila** de D&D5e. Cuando la pila contenía un flag histórico, la unidad parte de ese valor. Ajustarla después modifica su propio documento y deja la pila restante intacta. Cantidad y cargas siguen en el sistema nativo.
- El movimiento nativo de equipo entre personajes y desde un token sintético conserva el flag, incluidos la revisión y el respaldo. El UUID nuevo tiene identidad propia para los reintentos. La copia de botín de PNJ conserva el flag aun cuando D&D5e reconstruye el objeto desde el compendio, mediante el hook `dnd5e.getAsGear(item, gear)`.
- En D&D5e 6.0.6 se observó que **Mover** botín reconstruido de PNJ crea el destino pero conserva el origen. Para este caso usa **Copiar**, verifica el destino y retira el origen por separado. El módulo conserva el flag en la copia y delega el inventario a D&D5e. La fusión nativa de consumibles tampoco forma parte de los flujos de transferencia de durabilidad.

Fuentes locales del mapa de D&D5e 6.0.6. `module/data/item/templates/physical-item.mjs:367–404,455–464` para botín y división. `module/applications/actor/api/base-actor-sheet.mjs:1714–1730,1812–1848,1945–1953` para movimientos y fusión de consumibles. Foundry `common/data/operators.mjs:89–104` y `common/documents/actor-delta.mjs:85–107` para reemplazo de campo y ActorDelta.

## Resultados y reproducción

| Caso | Ejecución en el mundo de prueba |
| --- | --- |
| Migración y recarga | Asigna a una espada de prueba el flag `{schemaVersion:1,physical:{value:75,max:80}}`. Llama dos veces a `api.migrate(item)` y cuenta `updateItem` para ese UUID. Se observó un solo cambio. Tras recargar se conservaron el valor actualizado, la revisión y el respaldo exacto del esquema 1. Un flag de esquema 3 fue rechazado. |
| Concurrencia y fallo | Ejecuta dos ajustes simultáneos de −8 y −9 sobre el mismo Item vinculado y base, partiendo de 75. Resultado 58. Cancela una actualización de prueba con `preUpdateItem` devolviendo `false` para ese UUID. La API detectó que la escritura no se confirmó. Repite un ajuste de −3 con el mismo ID y revisión, primero en paralelo y después desde una sesión recargada cuando sea la última operación. Se aplicó una sola vez. |
| Permisos y relevo | Abre sesiones separadas como dos GM completos, un asistente y un jugador con propiedad del Actor. Envía la misma petición de ajuste desde los cuatro. Solo escribió el usuario mostrado en `game.users.activeGM`. Al desconectarlo, su cliente rechazó nuevas escrituras y el segundo GM ajustó un objeto de 70 a 69. Tras recargar la primera sesión se leyó ese valor y repetir el ajuste con el mismo ID no lo alteró. |
| Token sintético | Crea un token vinculado y dos no vinculados del mismo Actor con un Item en 75. Ajusta uno de los sintéticos en −10 y luego cambia el Item base. El sintético ajustado quedó en 65, con su revisión independiente, y el otro continuó siguiendo al base. |
| División y movimiento | Divide una pila histórica de tres espadas con el flag 75. La pila quedó en cantidad 2 y la unidad en 1. Ajusta la unidad a 70 y muévela con la acción nativa a otro personaje. Desapareció del origen y llegó con 70. Se ajustó en el destino a 66 y se comprobó el resultado tras recargar. |
| Movimiento sintético | Mueve el Item ajustado del token no vinculado a otro personaje. El Item desapareció del Actor sintético, llegó con 65 y el Actor base conservó su valor. |
| Equipo de PNJ | Crea un arma de PNJ con `gear` y `_stats.compendiumSource` de una espada larga de `dnd5e.equipment24`. Inicializa en 90, ajusta en −15 y copia a un personaje. `dnd5e.getAsGear` se emitió una vez y el destino conservó 75 al recargar. El ensayo independiente con la acción nativa **Mover** dejó también el arma de origen. |
| Pruebas automatizadas | `npm test` en Node.js 24.17.0, 10 pruebas pasaron. Incluyen migración, copias de seguridad, reintentos, conflictos y límites numéricos. |

Para recrear los fixtures usa equipo del compendio 2024 en un mundo desechable. Las pruebas de transferencia usaron la implementación de soltar Items de la ficha de D&D5e con los comportamientos nativos `move` y `copy`. La ruta de arrastre de la interfaz puede reproducirlos con las asignaciones **Drag Move** y **Drag Copy** del sistema.
