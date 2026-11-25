# Estado del proyecto

Versión 0.1.1 experimental. Incluye manifiesto, arranque, ajustes, API manual de flags, cálculos puros, idiomas y seis pruebas Node. Los perfiles Oficial 2024, Básico, Avanzado y Supervivencia siguen pendientes de implementación. Tras retirar el selector de edición en 0.1.1, un ajuste antiguo `ruleset` de un mundo queda ignorado.

## T01 completada · 25 de noviembre de 2026

- Inspección de los artefactos locales y prueba en el mundo desechable `dcf-t01` con Foundry VTT 14.370, D&D5e 6.0.6 en modo 2024 y el módulo 0.1.1. Pasaron las 6 pruebas de Node y la prueba de integración del alcance de T01.
- El [informe de compatibilidad](T01-COMPATIBILITY.md) recoge API, eventos, evidencias y reproducción. La [referencia de D&D 2024](DND5E-RULES-REFERENCE.md) registra las reglas oficiales y sus licencias.
- La prueba confirma que el Actor sintético hereda el flag del Item base hasta que se escribe su propio valor. La API restringe escrituras al GM y se observó que los aliases de ataque y daño se emiten por la misma tirada.
- La fórmula colaborativa de `mundane` queda registrada como discrepancia para T06. La aprobación de la licencia MIT del módulo sigue pendiente de su titular antes de distribuir.

La siguiente tarea del backlog es T02. Sus validaciones de migración, concurrencia, pilas y transferencias siguen pendientes.
