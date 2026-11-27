# Validación y empaquetado

Versión preparada: **0.14.0**, con el esquema `MAYOR.FOUNDRY.REVISIÓN`. Los resultados históricos siguientes corresponden a 0.1.1. El empaquetador original pasó los modos QA y Release el 27 de noviembre de 2026; no fue necesario modificarlo.

## Paquete local de QA

Desde la raíz del repositorio en PowerShell, ejecuta las pruebas y construye el ZIP.

```powershell
npm.cmd test
.\dev-tools\pack-module.ps1
```

El script lee los archivos registrados en Git y muestra el SHA-256 de `dist/dnd5e-durability-crafting-v0.14.0-qa.zip`. El ZIP contiene la carpeta del módulo con `module.json`, código de ejecución, datos, plantillas, estilos, idiomas, documentación y atribución. El sistema D&D5e y Foundry se instalan por separado.

Extrae el ZIP en `Data/modules` de una instalación de prueba. Inicia Foundry VTT 14.370, crea un mundo con D&D5e 6.0.6, selecciona D&D 2024 y habilita el módulo. En la consola del GM, comprueba `game.ready`, `game.version`, `game.system.version` y la API de `game.modules.get("dnd5e-durability-crafting")`. Los cuatro ajustes `enabled`, `automaticWear`, `craftingEnabled` y `advancedEnabled` parten desactivados.

## Resultados del 25 de noviembre de 2026

- Pasaron las 27 pruebas de Node 24.17.0. El ZIP se extrajo en una instancia aislada con Foundry VTT 14.370 y D&D5e 6.0.6. El mundo nuevo arrancó en modo 2024 con el módulo 0.1.1 y los cuatro ajustes desactivados.
- Los 23 UUID de herramientas resolvieron a documentos 2024. El desgaste nativo llevó un arma de 100 a 98 en un crítico y de 98 a 93 en una pifia. Repetir el mensaje conservó el valor 93. Tras cambiar a español y recargar, el botón, el panel y el valor persistente se mostraron correctamente.
- La reparación comprobó cancelación, fallo, escritura vetada y reintento sin cobro doble. La fabricación ordinaria produjo una ballesta pesada tras el trabajo colaborativo y devolvió la reserva de una orden cancelada. La fabricación mágica completó una poción, un pergamino y el encantamiento de una base existente.
- La restauración cobró 2300 pc una vez al restablecer el valor mágico a 63. La integridad física siguió en 87 y el token sintético conservó su valor mágico independiente de 45 tras recargar.
- Las opciones avanzadas comprobaron recolección, reserva mixta, coste y aforo del taller, encargo a PNJ, calidad visible en inglés y XP deduplicada. Tras recargar se comprobó una reserva de solo inventario y la devolución de siete unidades al cancelarla. [Matriz de integración por tarea](TEST-PLAN.md)

## Paquete definitivo

El código original se distribuye bajo MIT a nombre de `foundryvtt-sinregistrar`. Las tablas adaptadas del System Reference Document 5.2.1 incorporan su propio aviso de atribución. [Licencia del módulo](../LICENSE) · [Atribución del SRD](../NOTICE.md)

Ejecuta `.\dev-tools\pack-module.ps1 -Release` para generar `dist/dnd5e-durability-crafting-v0.14.0.zip` y su suma SHA-256. Comprueba que el ZIP contiene `LICENSE` y `NOTICE.md`. Para verificar la instalación, sigue los mismos pasos indicados para QA.

El ZIP definitivo se instaló en el mundo limpio `dcf-package-qa` de una instancia aislada. Foundry 14.370 y D&D5e 6.0.6 en modo 2024 cargaron el módulo 0.1.1 y su API con las cuatro opciones desactivadas inicialmente.
