# Estado del proyecto

Versión 0.14.0 experimental. Incluye durabilidad física y mágica, competencias por ID, servicios y fabricación ordinaria y mágica. Los perfiles Oficial 2024, Básico, Avanzado y Supervivencia siguen pendientes de implementación. Tras retirar el selector de edición en 0.1.1, un ajuste antiguo `ruleset` de un mundo queda ignorado.

## Compatibilidad con D&D5e 6.1.1 · 27 de noviembre de 2026

La [validación ampliada](DND5E-6.1.1-EXTENDED-VALIDATION.md) añade fabricación mágica, restauración en actor base y sintético, materiales, calidad, XP, talleres y encargos a PNJ. Persistencia y reintentos correctos; no requiere cambios de ejecución.

Completada la comprobación pendiente de una orden de fabricación ordinaria en Foundry 14.370 y D&D5e 6.1.1, en modo 2024. Reserva, trabajo, cierre, inventario y recargas correctos; pasan las 27 pruebas de Node. No fueron necesarios cambios de ejecución. El alcance no sustituye la matriz completa de integración de 6.0.6. [Evidencia y reproducción](DND5E-6.1.1-VALIDATION.md)

## T01 completada · 25 de noviembre de 2026

- Inspección de los artefactos locales y prueba en el mundo desechable `dcf-t01` con Foundry VTT 14.370, D&D5e 6.0.6 en modo 2024 y el módulo 0.1.1. Pasaron las 6 pruebas de Node y la prueba de integración del alcance de T01.
- El [informe de compatibilidad](T01-COMPATIBILITY.md) recoge API, eventos, evidencias y reproducción. La [referencia de D&D 2024](DND5E-RULES-REFERENCE.md) registra las reglas oficiales y sus licencias.
- La prueba confirma que el Actor sintético hereda el flag del Item base hasta que se escribe su propio valor. La API restringe escrituras al GM y se observó que los aliases de ataque y daño se emiten por la misma tirada.
- La auditoría registró la discrepancia en la fórmula colaborativa de `mundane`, corregida en T06.

## T02 completada · 25 de noviembre de 2026

- Esquema de durabilidad 2 con migración idempotente y respaldo del esquema 1. Escrituras en cola por UUID para el GM designado conectado, con revisiones y reintentos identificados.
- Pasaron las 10 pruebas de Node y la integración en el mundo desechable `dcf-t02` con Foundry 14.370 y D&D5e 6.0.6. Se comprobó el relevo entre dos GM, el aislamiento del token sintético, la división de una pila histórica y la persistencia tras recarga y transferencia. [Informe T02](T02-PERSISTENCE.md)
- El flag se conserva al copiar botín reconstruido de un PNJ. D&D5e 6.0.6 puede dejar el original al intentar mover ese botín. El informe recoge el flujo comprobado de copia y verificación.

## T03 completada · 25 de noviembre de 2026

La ficha de objeto y el inventario muestran la integridad y abren un panel localizado. El ajuste automático de armas usa el mensaje de ataque para aplicar una sola pérdida por crítico o pifia. Pasaron 12 pruebas de Node y la integración con GM, jugador y token sintético en Foundry 14.370 y D&D5e 6.0.6. [Informe T03](T03-DURABILITY.md)

## T04 completada · 25 de noviembre de 2026

Se mapearon las 23 herramientas del catálogo de profesiones a sus claves y UUID de D&D 2024, y Arcanos a `arc`. Las 23 herramientas cambiaron de nombre al activar Babele y la traducción española del SRD, con el mismo resultado de competencias antes y después. [Evidencia](PROFESSIONS.md#validación-de-t04)

## T05 completada · 25 de noviembre de 2026

La reparación física y el mantenimiento registran órdenes, trabajo, cancelaciones y resultados según las reglas caseras aprobadas. Pasaron 18 pruebas de Node y la integración en Foundry 14.370 y D&D5e 6.0.6, con cobro único, saldo insuficiente, cancelación, reintento tras recargar y aislamiento de tokens. [Validación de T05](REPAIR.md#validación)

## T06 completada · 25 de noviembre de 2026

Fabricación ordinaria por UUID con reserva de monedas, registro de jornadas, cancelación y un solo resultado. Pasaron 20 pruebas de Node y la integración con dos trabajadores y un Actor sintético. [Resultados](CRAFTING.md#validación-de-t06)

## T07 completada · 25 de noviembre de 2026

Fabricación mágica oficial, pociones de curación y pergaminos, e integridad y restauración caseras. Pasaron 24 pruebas de Node y la integración en Foundry 14.370 y D&D5e 6.0.6, con cobro único, recarga e independencia de ambos tipos de integridad. [Resultados](MAGIC-CRAFTING.md)

## T08 completada · 25 de noviembre de 2026

Opciones caseras explícitas para materiales, recolección, calidad, XP, talleres, encargos a PNJ y calendario. Pasaron 27 pruebas de Node y la integración en Foundry 14.370 y D&D5e 6.0.6, incluida recarga de existencias, calidad y recibos. [Resultados](MATERIALS.md)

## T09 completada · 25 de noviembre de 2026

Pasaron las 27 pruebas de Node, la integración desde el ZIP de QA y el arranque desde el ZIP definitivo en un mundo limpio con Foundry 14.370 y D&D5e 6.0.6 en modo 2024. El paquete definitivo incluye la licencia MIT del código original a nombre de `foundryvtt-sinregistrar` y la atribución del SRD 5.2.1. [Verificación del paquete](RELEASE.md)
