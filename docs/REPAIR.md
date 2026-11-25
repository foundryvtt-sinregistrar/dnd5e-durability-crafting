# Reparación (casera)
CD física conservado 10, desgastado 12, dañado 15, crítico 20, roto 25. Taller especializado para daños graves y portátil para daños menores. CD mágica por rareza 10/12/15/20/25. Coste físico = precio base × 0.5 × puntos recuperados / máximo. Restauración mágica propuesta = coste fabricación mágica × 0.5 × fracción recuperada. Mano de obra, instalaciones y duración se calculan aparte. Quedan por definir la duración, las consecuencias de fallo, los materiales perdidos, el redondeo monetario y los límites de reparación. Por defecto se conservan las propiedades mágicas permanentes.

El conjuro Reparar se describe en la [referencia oficial de D&D 2024](DND5E-RULES-REFERENCE.md#daño-a-objetos-y-reparar).

## Vista previa de T05

`api.quoteRepair(item, target)` devuelve la revisión del Item, el estado actual, la CD y el valor de los materiales en piezas de cobre. El coste conserva la fracción para que el redondeo se pueda fijar al aprobar las reglas de cobro. Se aceptan Items físicos individuales con durabilidad registrada, incluido el esquema 1, y una meta entera superior a su valor actual y hasta su máximo. Los artefactos y las pilas se excluyen de la cotización. La consulta deja el saldo y el flag persistido intactos.

En el mundo aislado con Foundry 14.370 y D&D5e 6.0.6, reparar de 40 a 100 un objeto de 15 po produjo CD 15 y 450 pc. Reparar de 90 a 100 un objeto de 5 piezas de plata produjo CD 10 y 2,5 pc. Una meta igual al valor actual, una meta sobre el máximo y una pila se rechazaron. El saldo de prueba y el flag de esquema 1 permanecieron intactos.

## Reglas caseras propuestas para aprobación

- Reparación física. Una hora por cada 25 % de la integridad máxima que se vaya a recuperar, redondeando el tiempo hacia arriba. Los estados dañado, crítico y roto requieren taller especializado. Para los demás basta el equipo portátil.
- Cobro. Redondear el coste de materiales a la pieza de cobre superior y cobrarlo solo al completar la reparación con éxito. Un fallo o una cancelación conserva las horas de trabajo ya transcurridas. Los materiales y la integridad quedan en su estado previo.
- Mantenimiento preventivo. Una hora sin coste de materiales. Registra la fecha y conserva la integridad actual.

El cobro, el registro de trabajo y su cancelación se incorporarán tras la aprobación de estas reglas, según el [roadmap](ROADMAP.md).
