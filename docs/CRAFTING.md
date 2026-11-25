# Diseño del módulo para fabricación

La [referencia oficial de D&D 2024](DND5E-RULES-REFERENCE.md) contiene las reglas de fabricación ordinaria y mágica, pociones de curación y pergaminos. Se aplicarán por separado a partir de T06 y T07.

## Estado de la API experimental

`mundane(price, workers = 1)` recibe un precio en po y redondea la mitad hacia abajo a po enteras. Devuelve días enteros calculados como `Math.ceil(price / (10 * workers))`. Con 50 po y dos participantes devuelve 3 días, mientras que la secuencia documentada en las reglas da 5 jornadas base divididas entre 2, es decir, 2,5 jornadas de 8 horas. T06 debe resolver la representación de fracciones, el redondeo monetario en piezas de distinta denominación y el requisito de autorización para colaboradores adicionales. La API actual acepta el número de participantes sin verificar competencias, disponibilidad de herramientas ni autorización del DM.

## Ampliaciones propias previstas

- Recetas por UUID y modos económico, de materiales reales y mixto. El perfil avanzado propone el modo mixto.
- Órdenes con reserva y consumo único de recursos, política explícita de cancelación y creación del resultado al completar.
- Registro de jornadas de trabajo, avisos y permisos para administrar los proyectos.
