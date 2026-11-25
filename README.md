# D&D5e — Durability, Professions & Crafting
Experimental foundation for equipment durability, artisan professions, crafting and repair. The manual API and durability persistence were verified in isolated Foundry VTT 14.370 worlds running D&D5e 6.0.6. Proposed MIT license pending owner approval. [Compatibility audit](docs/T01-COMPATIBILITY.md) · [Persistence and transfer tests](docs/T02-PERSISTENCE.md)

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

## Rules / Reglamento
D&D 2024 only. No legacy rules engine. / Exclusivamente D&D 2024; sin selector de edición. La API experimental cambia a `mundane(price, workers = 1)`.
