# D&D5e — Durability, Professions & Crafting
Experimental foundation for equipment durability, artisan professions, crafting and repair. The T01 audit exercised the experimental API in an isolated Foundry VTT 14.370 world running D&D5e 6.0.6. Proposed MIT license pending owner approval. [T01 compatibility report](docs/T01-COMPATIBILITY.md)

## Español
Base experimental de durabilidad, profesiones, fabricación y reparación. No es el módulo completo. Instalar la carpeta `dnd5e-durability-crafting` en `Data/modules/`, reiniciar Foundry si es necesario y habilitar en un mundo de prueba. En ajustes activar la API experimental; no hay todavía interfaz de inventario ni automatizaciones. Como GM, seleccionar un token con un objeto individual y ejecutar en consola:
```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const item = canvas.tokens.controlled[0]?.actor?.items.getName("Espada larga");
// Comprobar que item existe y corresponde al objeto deseado antes de seguir.
await api.initialize(item, 100); // solo una vez
await api.adjust(item, -5);
console.log(api.read(item));
```
La búsqueda por nombre es solo un ejemplo manual; el código de producción usará IDs. No usar con pilas de objetos. Abrir la carpeta en VS Code y seguir CODEX-START.md. Ejecutar `npm test` con Node.js 22 o compatible.

## Rules / Reglamento
D&D 2024 only. No legacy rules engine. / Exclusivamente D&D 2024; sin selector de edición. La API experimental cambia a `mundane(price, workers = 1)`.
