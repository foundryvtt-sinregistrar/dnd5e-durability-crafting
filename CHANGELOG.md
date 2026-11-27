# Unreleased

# 0.14.0 - 2026-11-27
- Adoptado el esquema MAYOR.FOUNDRY.REVISIÓN; se conserva el estado experimental.
- Completadas las pruebas ampliadas de fabricación mágica, restauración, materiales, talleres y encargos a PNJ con D&D5e 6.1.1.
- Validado el empaquetador PowerShell original en modos QA y Release, con licencia y atribución incluidas.
- Verificada una orden de fabricación ordinaria en Foundry 14.370 y D&D5e 6.1.1: reserva única, jornada, cierre, inventario nativo y persistencia tras recargar. Pasan las 27 pruebas de Node. [Alcance y evidencia](docs/DND5E-6.1.1-VALIDATION.md)

# 0.1.1
- Reglamento exclusivo D&D 2024; eliminado selector y cálculo de edición antigua.
- API experimental `mundane(price, workers = 1)` sustituye la firma anterior.
- Constantes centralizadas y carpetas de reglas oficiales/caseras separadas.
- Documentación y pruebas actualizadas.
- Auditoría T01 del 25 de noviembre de 2026. API experimental y eventos nativos comprobados en un mundo aislado de Foundry 14.370 y D&D5e 6.0.6. Reglas oficiales 2024, licencias y discrepancias documentadas. [Informe T01](docs/T01-COMPATIBILITY.md)
- T02 incorpora migración con respaldo al esquema 2, autoridad del GM designado, cola por Item y reintentos por revisión. Verifica división de pilas, persistencia tras recarga y transferencias de equipo. [Informe T02](docs/T02-PERSISTENCE.md)
- T03 añade un panel de durabilidad localizado, indicadores de inventario y desgaste básico optativo de armas por crítico o pifia. [Informe T03](docs/T03-DURABILITY.md)
- T04 enlaza 23 herramientas de D&D 2024 por clave y UUID, y verifica su estabilidad con Babele. [Mapeo](docs/PROFESSIONS.md)
- T05 añade órdenes de reparación física y mantenimiento con trabajo registrado, cobro al éxito y cancelación. [Validación](docs/REPAIR.md)
- T06 añade fabricación ordinaria por UUID, reservas, jornadas y resultado único. Corrige el cálculo del trabajo colaborativo. [Fabricación ordinaria](docs/CRAFTING.md)
- T07 incorpora fabricación mágica oficial de D&D 2024 y restauración casera con integridad independiente. [Fabricación y restauración](docs/MAGIC-CRAFTING.md)
- T08 añade existencias y recolección, calidad, XP, talleres, encargos a PNJ y turnos de calendario. [Opciones avanzadas](docs/MATERIALS.md)
- T09 verifica los ZIP de QA y definitivo en Foundry 14.370 con D&D5e 6.0.6. Incluye la licencia MIT del código original a nombre de `foundryvtt-sinregistrar` y la atribución del SRD 5.2.1. [Validación del paquete](docs/RELEASE.md)
