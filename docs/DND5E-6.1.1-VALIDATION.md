# Validación de fabricación ordinaria en D&D5e 6.1.1

Fecha: 27 de noviembre de 2026. Resultado: completada la comprobación pendiente de una orden de fabricación.

## Entorno y alcance

- Mundo de pruebas `qa-dnd5e611-adventures`, Foundry VTT 14.370 y D&D5e 6.1.1, comprobados en ejecución.
- Módulo 0.1.1 experimental, reglamento `modern` (2024), conexión activa y GM designado.
- Navegador integrado conectado a `http://localhost:31471/game`; API pública del módulo y ficha nativa `CharacterActorSheet`. La fabricación se gestiona por la API experimental documentada; no hay un panel de órdenes implementado.
- Babele y las traducciones activas resolvieron «Herramientas de herrero» y «Daga» por sus UUID nativos estables del SRD 2024.
- Solo se habilitó temporalmente `craftingEnabled`; durabilidad, desgaste automático y opciones avanzadas permanecieron desactivados.

## Procedimiento y resultados

Se creó el Actor temporal `QA 6.1.1 Crafting Dagger` (`Actor.mun0iB2wKOomL0iu`) con 10 po, competencia de herrero de nivel 1 y una herramienta de herrero. El resto de denominaciones empezó a cero.

La receta `dagger` resolvió a `Compendium.dnd5e.equipment24.Item.phbwepDagger0000`, precio nativo de 2 po y procedencia 2024. La herramienta resolvió a `Compendium.dnd5e.equipment24.Item.phbtulSmithsTool`.

| Comprobación | Resultado observado |
| --- | --- |
| Inicio `startCrafting` con ID `qa611Craft20261127` y materiales confirmados | Orden `active`, reserva de 100 pc, saldo de 9 po y esfuerzo requerido de 28.800 segundos. |
| Repetición del mismo inicio | Misma orden y saldo; ningún segundo cobro. |
| Turno futuro `[0, 28800]` con reloj a 0 | Rechazado: `Invalid crafting work interval`. |
| Cierre sin trabajo | Rechazado: `Crafting work is incomplete`; ningún objeto creado. |
| Avance nativo `game.time.advance(28800)` y registro explícito del turno | Un turno, 28.800 segundos trabajados, orden aún activa. |
| Repetición del mismo turno | Misma orden; no duplica tiempo acreditado. |
| Primera recarga completa antes del cierre | Persisten la orden activa, el turno, el saldo de 9 po y solo la herramienta en inventario. |
| `finishCrafting` | Orden `completed`, `settledAt: 28800`, `spentCopper: 100`; crea una sola daga. |
| Repetición inmediata del cierre | Mismo recibo, inventario y saldo. |
| Inventario nativo, pestaña Inventario | Una «Daga», «Herramientas de herrero» y saldo de 9 po; daga sin equipar y actividad nativa de ataque. |
| Segunda recarga completa y nuevo cierre | Orden completada persistente, mismos IDs y dos Items totales; una sola daga, saldo de 9 po y demás denominaciones a cero. |

El resultado conservó el ID reservado `gqRLf203aiaacAtN`, cantidad 1, peso nativo de 1 lb, procedencia 2024 y `compendiumSource` del UUID de la receta. No se modificaron los compendios ni el sistema.

## Limpieza y comprobaciones locales

- Retirado únicamente el Actor temporal, incluidos sus Items y recibo de prueba.
- Restaurado el reloj mundial de 28.800 a 0 y los cuatro ajustes del módulo a sus valores originales (`false`).
- Restaurada la activación original del módulo, desactivado en este mundo, y recargado el cliente.
- `node --test`: 27 pruebas correctas, 0 fallos, Node.js 24.17.0.
- Sin cambios en JavaScript de ejecución, reglas ni esquemas. Se actualizan el manifiesto y la documentación de verificación; se mantiene la versión 0.1.1.

## Límites

Esta sesión verifica una orden ordinaria con un único Actor de mundo y un único GM. No repite en 6.1.1 toda la matriz histórica de durabilidad, fabricación mágica, opciones avanzadas, cancelaciones, relevo de GM o tokens sintéticos, documentada para 6.0.6. Tampoco establece garantías nuevas de concurrencia. Los avisos de Electron y de compatibilidad de otros módulos no impidieron el flujo comprobado.

## Reanudación

Fabricación ordinaria pendiente: cerrada. Evidencia documentada y preparada para integración local en `main`, sin push, tag ni release. El siguiente punto de la revisión de módulos es Patrol Intelligence.
