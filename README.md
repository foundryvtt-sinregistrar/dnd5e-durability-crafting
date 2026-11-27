# D&D5e — Durability, Professions & Crafting
Experimental module for equipment durability, artisan professions, crafting and repair. Version 0.1.1 was tested from its release ZIP in an isolated world on Foundry VTT 14.370 with D&D5e 6.0.6. The original module code is licensed under MIT. [License](LICENSE) · [SRD attribution](NOTICE.md) · [Package verification](docs/RELEASE.md)

Current version: **0.14.0**. Version scheme: `MAJOR.FOUNDRY.PATCH`; the module remains experimental.

Ordinary crafting was also verified on Foundry VTT 14.370 with D&D5e 6.1.1, including currency reservation, work, completion and persistence across reloads. [Validation scope](docs/DND5E-6.1.1-VALIDATION.md)

## Español
Base experimental de durabilidad, profesiones, fabricación y reparación. Instala la carpeta `dnd5e-durability-crafting` en `Data/modules/`, reinicia Foundry si es necesario y habilita el módulo en un mundo de prueba en modo D&D 2024. Activa el ajuste de la API experimental. Como GM designado, selecciona un token con un objeto individual y ejecuta el siguiente ejemplo en la consola.
```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const item = canvas.tokens.controlled[0]?.actor?.items.getName("Espada larga");
// Comprobar que item existe y corresponde al objeto deseado antes de seguir.
await api.initialize(item, 100); // solo una vez
await api.adjust(item, -5);
console.log(api.read(item));
```
Para trabajar con una unidad de una pila, usa la opción nativa **Dividir pila** antes de ajustar la durabilidad. Consulta la migración desde el esquema 1, los reintentos y los flujos de transferencia documentados. Ejecuta `npm test` con Node.js 22 o compatible. [Persistencia de durabilidad](docs/T02-PERSISTENCE.md)

En la ficha de un objeto, el botón con icono de indicador abre su panel de durabilidad. Los objetos registrados muestran el valor actual en el inventario. El desgaste automático de armas se activa por separado en los ajustes del módulo. [Interfaz y desgaste básico](docs/T03-DURABILITY.md)

La fabricación y las opciones avanzadas se habilitan por separado. Las guías incluyen los flujos de trabajo que puede gestionar el GM mediante la API experimental. [Reparación](docs/REPAIR.md) · [Fabricación ordinaria](docs/CRAFTING.md) · [Fabricación mágica y restauración](docs/MAGIC-CRAFTING.md) · [Materiales y talleres](docs/MATERIALS.md)

## Rules / Reglamento
D&D 2024 only. No legacy rules engine. / Exclusivamente D&D 2024; sin selector de edición. La API experimental cambia a `mundane(price, workers = 1)`.
