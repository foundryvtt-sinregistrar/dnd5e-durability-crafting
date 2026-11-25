# T01 · Compatibilidad con Foundry VTT 14 y D&D5e 6.0.6

Auditoría del 25 de noviembre de 2026 para `dnd5e-durability-crafting` 0.1.1.

## Versiones y evidencias

| Evidencia | Resultado |
| --- | --- |
| D&D5e instalado, `Data/systems/dnd5e/system.json` | 6.0.6. El sistema declara Foundry 14.367 como mínimo. |
| Foundry local, `data/container_cache/foundryvtt-14.370.zip` | El `package.json` interno indica 14.370.0. |
| Mundo existente, `Data/worlds/dnd5e-606/world.json` | Registra 14.370 y 6.0.6. Su contenedor de desarrollo estaba detenido. |
| Mundo aislado `dcf-t01` en Docker, accesible solo por localhost | `game.version` = `14.370`, `game.system.version` = `6.0.6`, módulo 0.1.1 activo y `game.settings.get("dnd5e","rulesVersion")` = `modern`. Se usaron copias de los paquetes instalados y un directorio independiente de datos. |

Huellas SHA-256 de los artefactos locales inspeccionados:

```text
E891A46B2878745B38DD8C28E843D763F83E69AA14BDBD3156EDD8DAFAABE846  foundryvtt-14.370.zip
010222EE48222228F4E0C9173BC8BE840CFA080C552319872B34B71D18FA07E4  dnd5e.mjs
1E27F3B7985AA2E29E59237ADBDD1356902FD620AF28AF68E0961F47CB322EB1  dnd5e-compiled.mjs.map
```

Las rutas de Foundry son entradas del ZIP. Las rutas de D&D5e son nombres y números de línea de `sources` y `sourcesContent` del mapa del paquete instalado. Las columnas indican las observaciones en ejecución y los puntos comprobados en fuente.

## Inventario de API

| Área | Firma, evento o ruta confirmados | Evidencia local y observación |
| --- | --- | --- |
| Arranque y ajustes | `Hooks.once("init", fn)`, `Hooks.once("ready", fn)`, `game.settings.register(namespace, key, data)`, `get(namespace, key)`, `set(namespace, key, value, options)` | Foundry `client/hooks.mjs:107,138`, `client/helpers/client-settings.mjs:125,249`. El módulo publicó su API en `init`, registró `enabled` como ajuste mundial desactivado por defecto y se observó su mensaje de `ready`. |
| Hojas V2 | `sheet.render({ force: true })`. `renderApplicationV2(app, element, context, options)` y `render<NombreDeClase>(app, element, context, options)` | Foundry `client/applications/api/application.mjs:499,590,1736` y `client/hooks.mjs:309`. D&D5e `dnd5e.mjs:177–217`, `module/applications/actor/api/base-actor-sheet.mjs:55`, `module/applications/item/item-sheet.mjs:21`. Se observaron `renderCharacterActorSheet` y `renderItemSheet5e` con `HTMLElement` y varias emisiones al volver a renderizar. Las hojas registradas para PNJ y contenedores son clases distintas. |
| Inventario | Elemento `dnd5e-inventory`. Las interacciones internas identifican ítems mediante `data-item-id`. `system.quantity` es un entero no negativo. `item.system.split(splitQuantity = 1)` clona el Item y solicita actualizar la cantidad original. | D&D5e `module/applications/components/inventory.mjs:163,378–381,530` y `module/data/item/templates/physical-item.mjs:23,451–464`. Se vio el componente en la ficha de personaje. La política de flags al dividir y transferir pilas queda para T02. |
| Actividades | `item.system.activities` y `item.createActivity(type, data = {}, { renderSheet = true } = {})`. `activity.use(usage = {}, dialog = {}, message = {})` emite `dnd5e.preUseActivity(activity, usageConfig, dialogConfig, messageConfig)` y `dnd5e.postUseActivity(activity, usageConfig, results)`. | D&D5e `module/data/item/templates/activities.mjs:33`, `module/documents/item.mjs:950`, `module/documents/activity/mixin.mjs:217–317`. Ambos hooks se observaron con una actividad de ataque. La fuente muestra que el uso clona el Item para calcular la actividad, que el evento previo puede cancelar el uso y que el posterior precede a las acciones subsiguientes. |
| Ataques | `activity.rollAttack(config = {}, dialog = {}, message = {})`. `dnd5e.rollAttack(rolls, { subject, ammoUpdate })` y `dnd5e.rollAttackV2` se emiten antes de aplicar el consumo de munición. `dnd5e.postRollAttack(rolls, { subject })` se emite después. | D&D5e `module/documents/activity/attack.mjs:83,203–239` y `module/dice/d20-roll.mjs:156,166`. Una tirada emitió los tres eventos. `isCritical` e `isFumble` se observaron como booleanos de la tirada. Un futuro listener debe tratar los aliases como una sola tirada. |
| Tirada de daño | `activity.rollDamage(config = {}, dialog = {}, message = {})`. `dnd5e.rollDamage(rolls, { subject })` y `dnd5e.rollDamageV2` proceden de la misma tirada. `DamageRoll.isCritical` refleja `roll.options.isCritical`. | D&D5e `module/documents/activity/mixin.mjs:857–914`, `module/dice/damage-roll.mjs:97` y `module/documents/activity/attack.mjs:303–310`. Ambos eventos se observaron con `isCritical: true` en el ensayo. |
| Daño aplicado | `actor.applyDamage(damages, options = {})` emite `dnd5e.preApplyDamage(actor, amount, updates, options)` y, tras actualizar PG, `dnd5e.applyDamage(actor, amount, options)`. El componente de aplicación desde el chat pasa el mensaje como `options.origin`. | D&D5e `module/documents/actor/actor.mjs:779–843`, `module/applications/components/damage-application.mjs:607`. Los dos eventos se observaron al aplicar 3 puntos de ácido al Actor sintético. Su PG bajó de 20 a 17 y el Actor base siguió en 20. El argumento `amount` es el resultado del cálculo de daño y su efecto en PG puede variar por temporales y límites. La firma no garantiza crítico, Item responsable, targets de un ataque ni origen en todas las rutas. |
| Tiempo | `game.time.worldTime`, `game.time.advance(delta, options)`, `game.time.set(time, options)`, `updateWorldTime(worldTime, deltaTime, options, userId)` | Foundry `client/helpers/time.mjs:93,147,160,210–216` y `client/hooks.mjs:187`. Se observaron los cambios `0 → 60 → 0` con deltas `+60` y `-60`, opciones y usuario iniciador. El registro de horas trabajadas corresponde al módulo. |
| Flags y eventos de documentos | `document.getFlag(scope, key)`, `setFlag(scope, key, value)`, `unsetFlag(scope, key)`. `preUpdateItem(item, changed, options, userId)` corresponde al cliente iniciador y `updateItem(item, changed, options, userId)` a los clientes conectados. | Foundry `common/abstract/document.mjs:955,982,1002`, `client/data/client-backend.mjs:239,337`, `client/hooks.mjs:630–644,680–691`. Se observó `updateItem` en el cliente GM y la persistencia de `flags.dnd5e-durability-crafting.durability` tras recargar. Los hooks de actualización también reflejan escrituras ajenas al desgaste. |
| Autoridad y permisos | `game.user.isGM`, `document.isOwner`, `document.testUserPermission(user, permission, options)`, `document.canUserModify(user, "update", data)`, `game.users.activeGM` | Foundry `common/abstract/document.mjs:415,434`, `client/documents/abstract/client-document.mjs:153`, `client/documents/collections/users.mjs:65–71` y `common/documents/setting.mjs:92–94`. El jugador propietario podía leer el flag y tenía permiso nativo de actualización del Item. La API le rechazó inicializar y ajustar, y el servidor rechazó cambiar el ajuste mundial. La restricción GM de la API opera en el cliente. Los flags se guardan mediante permisos de documento y `activeGM` designa a un usuario para coordinar, con concurrencia pendiente de T02. |
| Tokens y UUID | `token.document.actor` en el token de canvas, `tokenDocument.actor` en el documento, `tokenDocument.baseActor` y `isLinked`. El Actor no vinculado se obtiene de `ActorDelta.syntheticActor`. | Foundry `client/documents/token.mjs:243–263,330` y `client/documents/actor-delta.mjs:131–146`. El Item del token vinculado compartió UUID con el base y el sintético tuvo un UUID que incluye escena y token. El Item sintético heredó el valor 95 del Item base. Ajustarlo dejó 77 en el sintético y 95 en el base y el vinculado, valores que persistieron tras recargar. |
| Herramientas y procedencia | Competencia en `actor.system.tools[key].value`, habilidad en `actor.system.skills.arc.value`, herramienta del Item en `item.system.type.baseItem`, configuración y UUID en `CONFIG.DND5E.tools[key]`. `actor.rollToolCheck(config, dialog, message)` usa `config.tool`. `item.system.source.rules` registra la edición de la fuente. | D&D5e `module/data/actor/templates/creature.mjs:81–103`, `module/data/item/tool.mjs:164,202`, `module/config.mjs:689–845`, `module/documents/actor/actor.mjs:1334`, `module/data/shared/source-field.mjs:13–22`, `module/settings.mjs:101–110`. Se resolvieron por UUID la espada larga y la herramienta `smith` de `dnd5e.equipment24`. Ambas indicaron `"2024"`. |
| Precio, moneda y cargas | `item.system.price.{value,denomination}`, `actor.system.currency[denomination]` y `item.system.uses.spent`. `price.valueInGP` es un valor derivado redondeado hacia abajo. | D&D5e `module/data/item/templates/physical-item.mjs:34–42,246–251`, `module/data/shared/currency.mjs:11–16` y `module/documents/actor/actor.mjs:772`. La espada mantuvo cantidad 1 y gasto de cargas 0 durante el ensayo. El cálculo exacto de moneda queda para T06. |

## Reproducción

1. Desde el directorio `Data`, calcula las huellas con `Get-FileHash -Algorithm SHA256 ../container_cache/foundryvtt-14.370.zip, systems/dnd5e/dnd5e.mjs, systems/dnd5e/dnd5e-compiled.mjs.map`. Usa `tar -xOf ../container_cache/foundryvtt-14.370.zip client/helpers/time.mjs` para leer una entrada concreta. Consulta el mapa con este ejemplo y sustituye la ruta para las demás referencias.

   ```powershell
   node -e "const p=JSON.parse(require('fs').readFileSync('systems/dnd5e/dnd5e-compiled.mjs.map'));const i=p.sources.indexOf(process.argv[1]);if(i<0)process.exit(1);console.log(p.sourcesContent[i].split(/\r?\n/).map((s,j)=>(j+1)+': '+s).join('\n'))" module/documents/activity/attack.mjs
   ```

2. Ejecuta `npm test` en el módulo. Resultado observado en Node.js 24.17.0. **6 pruebas pasaron**.
3. Arranca Foundry 14.370 con D&D5e 6.0.6 y el módulo 0.1.1 en un directorio de datos de prueba. Para el ensayo se usó la imagen `felddy/foundryvtt:14.370`, el ZIP local y la licencia autorizada de la instalación. Crea un mundo nuevo en modo 2024, habilita el módulo en la gestión de módulos y recarga. Comprueba `game.ready`, las versiones de la tabla, la API en `game.modules.get("dnd5e-durability-crafting").api`, el mensaje de `ready` y el ajuste inicial `false`.
4. Como GM, crea un personaje con 20 PG, dale al jugador de prueba el nivel propietario, añade una espada larga desde `CONFIG.DND5E.weaponIds.longsword` y sitúa dos tokens del actor en una escena, uno vinculado y otro no vinculado. Usa los documentos de esa escena en la consola del GM. Con el ajuste desactivado, `api.initialize(item)` debe rechazar la escritura. Actívalo, inicializa el Item vinculado en 100 y aplica `api.adjust(item, -5)` al base. Una segunda inicialización del base debe fallar. El sintético hereda 95. Ajusta su Item en −18 y comprueba 95, 95 y 77 en el base, vinculado y sintético respectivamente. Recarga y confirma los tres valores resolviendo sus UUID con `fromUuid`.
5. Con un jugador propietario en otro contexto de navegador, comprueba `item.canUserModify(game.user, "update") === true`. Lee el Item con `api.read(item)` y comprueba que `api.adjust(item, -1)`, `api.initialize(item)` y `game.settings.set("dnd5e-durability-crafting", "enabled", false)` son rechazados. La última llamada provoca el error de permisos esperado del servidor.
6. En el mundo aislado añade observadores temporales. Usa un listener que devuelva `undefined` para conservar el flujo de los eventos previos.

   ```js
   const hooks = [
     "renderCharacterActorSheet", "renderItemSheet5e", "renderApplicationV2", "updateItem",
     "dnd5e.preUseActivity", "dnd5e.postUseActivity", "dnd5e.rollAttack", "dnd5e.rollAttackV2",
     "dnd5e.postRollAttack", "dnd5e.rollDamage", "dnd5e.rollDamageV2",
     "dnd5e.preApplyDamage", "dnd5e.applyDamage", "updateWorldTime"
   ];
   const listeners = hooks.map(name => [name, Hooks.on(name, (...args) => console.log(name, args))]);
   try {
     await actor.sheet.render({ force: true });
     await item.sheet.render({ force: true });
     const activity = item.system.activities.find(a => a.type === "attack");
     await activity.use({ subsequentActions: false }, { configure: false }, { create: false });
     await activity.rollAttack({}, { configure: false }, { create: false });
     await activity.rollDamage({ isCritical: true }, { configure: false }, { create: false });
     await unlinked.actor.applyDamage([{ value: 3, type: "acid" }], { isDelta: true });
     for (const delta of [60, -60]) {
       const observed = new Promise(resolve => Hooks.once("updateWorldTime", resolve));
       await game.time.advance(delta, { t01: true });
       await observed;
     }
   } finally {
     for (const [name, id] of listeners) Hooks.off(name, id);
   }
   ```

   Con `actor`, `item` y `unlinked` como documentos del paso 4, el resultado esperado es un evento por hook de uso, ataque, tirada de daño y daño aplicado. Las fichas pueden volver a renderizarse y emitir varios eventos. El Actor sintético termina en 17 PG. El tiempo vuelve a su valor inicial. El ensayo utilizó Chrome sin interfaz con perfiles separados para GM y jugador.

## Cierre de T01

Se completó la prueba de integración de la base 0.1.1 y la consulta de las [reglas y licencias de D&D 2024](DND5E-RULES-REFERENCE.md). El [plan de pruebas](TEST-PLAN.md) conserva los casos de las tareas posteriores. La [auditoría de reglas de fabricación](CRAFTING.md) deja una discrepancia del cálculo colaborativo para T06. La licencia MIT del módulo sigue pendiente de aprobación de su titular.
