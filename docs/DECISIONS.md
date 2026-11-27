# Decisiones provisionales
D001: módulo único, motores independientes. D002: flags sin modificar modelos nativos. D003 (definitiva): reglamento exclusivo D&D 2024, sin motores de ediciones alternativas. D004: integridad física y mágica separadas. D005: automatización desactivada por defecto. D006: UUID/IDs independientes del idioma. D007: tiempo de mundo no implica trabajo automático. D008: JavaScript ESM. D009 (definitiva): MIT para el código original, titular `foundryvtt-sinregistrar`. D010: los valores de balance son hipótesis, no requisitos oficiales. D011: API inicial solo GM y manual, concurrencia pendiente.

## T01

- D003 y D006. El mundo de integración ejecutó D&D5e en configuración `modern`. Las muestras de arma y herramienta resolvieron por UUID en `dnd5e.equipment24` con `system.source.rules === "2024"`. La selección por procedencia y la adaptación manual explícita son requisitos para el catálogo futuro.
- D002 y D011. Mantener la API de flags experimental. T02 debe definir el tratamiento de datos heredados en actores sintéticos, de pilas y de transferencias, además de la autoridad y el control de escrituras concurrentes.
- D005. Para un futuro cálculo de desgaste, T03 deberá elegir un punto de observación por operación. Los aliases de ataque y de daño se emiten juntos, y el uso de una actividad puede desencadenar acciones adicionales.
- D009 y D010. Los requisitos oficiales y las condiciones del SRD 5.2.1 se documentan en la [referencia de D&D 2024](DND5E-RULES-REFERENCE.md). El modelo de durabilidad, los niveles de profesión y los valores de reparación y restauración son ampliaciones propias del módulo.
- D009 (T09). El paquete incluye la licencia MIT del código original y la atribución de las tablas del SRD 5.2.1 adaptadas bajo CC BY 4.0. [Licencia del módulo](../LICENSE) · [Atribución](../NOTICE.md)

## T02

- D002. La versión 2 guarda el respaldo de la versión 1 en el flag y reemplaza la instantánea completa al escribir en un Actor sintético. Una pila histórica mantiene su valor al dividirse y cada unidad se ajusta por separado.
- D011. Solo escribe el GM completo y conectado que Foundry designa. La cola por UUID y el registro de la última operación coordinan las escrituras de la API. Las revisiones permiten detectar que un reintento perdió vigencia.
- D012. El sistema nativo se encarga de pilas e inventario. `dnd5e.getAsGear` conserva el flag al reconstruir botín de PNJ. Se admite copiar ese botín y se deja documentado el límite del movimiento de D&D5e 6.0.6. [Informe T02](T02-PERSISTENCE.md)

## T03

- D005. El desgaste automático está desactivado por defecto. Un solo mensaje de ataque puede causar desgaste básico en el arma registrada. Se conservan los 64 últimos identificadores de mensaje por Item dentro de la misma escritura que cambia la durabilidad.
- D013. La interfaz se integra mediante los hooks de render de D&D5e y un panel ApplicationV2. La visibilidad de los datos sigue los permisos de las fichas y las escrituras conservan la autoridad de T02.

## T04

- D006. Se usan claves nativas y UUID de `dnd5e.equipment24`. Los IDs de profesión son propios del módulo. Tener competencia requiere al menos nivel nativo 1. Babele puede traducir el catálogo sin afectar la relación. [Mapeo y pruebas](PROFESSIONS.md)

## T05

- D014. Las órdenes de reparación y mantenimiento usan las reglas caseras aprobadas. Se registran por Actor, ID y UUID del equipo. Se envían el recibo, las monedas y el cambio del Item en la misma actualización nativa del Actor que posee el Item. [Flujo y validación](REPAIR.md)

## T06

- D007 y D015. La fabricación ordinaria registra intervalos acreditados por el GM. El reloj marca cuándo ha transcurrido un turno y facilita detectar solapamientos. El resultado y el recibo de cierre van en la misma actualización del Actor. Reparación y fabricación comparten una cola de órdenes por Actor. [Contrato y validación](CRAFTING.md)

## T07

- D004 y D016. Fabricación oficial de D&D 2024 con tablas por rareza y excepciones explícitas. La restauración aprobada es casera y usa un flag de integridad mágica con revisión propia. Comparte el cierre de órdenes de servicio de T05. [Contrato y validación](MAGIC-CRAFTING.md)

## T08

- D017. Las opciones avanzadas se eligen por orden. La disponibilidad, los precios y ubicaciones configurados los fija el GM. La calidad aplica los multiplicadores documentados, la progresión exige una adjudicación por trabajo y el calendario nativo delimita turnos. [Contrato y validación](MATERIALS.md)

## Verificación de D&D5e 6.1.1

La [ampliación posterior](DND5E-6.1.1-EXTENDED-VALIDATION.md) confirma además D004, D006, D015, D016 y D017 en los casos registrados de fabricación mágica, restauración y opciones avanzadas. No requiere decisiones nuevas de diseño ni cambios de reglas; se mantiene el límite experimental de concurrencia.

Se mantienen D007 y D015: avanzar el reloj no acredita trabajo y el cierre guarda recibo e inventario mediante la actualización nativa del Actor. La comprobación del 27-11-2026 no requiere cambios de reglas, esquema ni ejecución. La verificación añadida cubre fabricación ordinaria; no amplía la garantía experimental de concurrencia de D011. [Evidencia](DND5E-6.1.1-VALIDATION.md)

## Versionado · 27 de noviembre de 2026

Por decisión del responsable, 0.14.0 adopta el esquema MAYOR.FOUNDRY.REVISIÓN. El segundo componente corresponde a Foundry VTT 14 y el primero permanece en 0 mientras el módulo sea experimental.
