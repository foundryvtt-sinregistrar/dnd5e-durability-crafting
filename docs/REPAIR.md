# Reparación (casera)
CD física conservado 10, desgastado 12, dañado 15, crítico 20, roto 25. Coste base de materiales = precio base × 0,5 × puntos recuperados / máximo. La restauración mágica y la CD por rareza quedan como propuestas para T07.

El conjuro Reparar se describe en la [referencia oficial de D&D 2024](DND5E-RULES-REFERENCE.md#daño-a-objetos-y-reparar).

## Vista previa de T05

`api.quoteRepair(item, target)` devuelve la revisión del Item, el estado actual, la CD, el tiempo, el taller mínimo, el valor de los materiales y el coste redondeado en cobre. Se aceptan Items físicos individuales con durabilidad registrada, incluido el esquema 1, y una meta entera superior a su valor actual y hasta su máximo. Los artefactos y las pilas se excluyen de la cotización. La consulta deja el saldo y el flag persistido intactos.

En el mundo aislado con Foundry 14.370 y D&D5e 6.0.6, reparar de 40 a 100 un objeto de 15 po produjo CD 15 y 450 pc. Reparar de 90 a 100 un objeto de 5 piezas de plata produjo CD 10 y 2,5 pc. Una meta igual al valor actual, una meta sobre el máximo y una pila se rechazaron. El saldo de prueba y el flag de esquema 1 permanecieron intactos.

## Reglas caseras aprobadas para T05

- Reparación física. Una hora por cada 25 % de la integridad máxima que se vaya a recuperar, redondeando el tiempo hacia arriba. Los estados dañado, crítico y roto requieren taller especializado. Para los demás basta el equipo portátil.
- Cobro. Redondear el coste de materiales a la pieza de cobre superior y cobrarlo solo al completar la reparación con éxito. Un fallo o una cancelación conserva las horas de trabajo ya transcurridas. Los materiales y la integridad quedan en su estado previo.
- Mantenimiento preventivo. Una hora sin coste de materiales. Registra la fecha y conserva la integridad actual.

## Órdenes de servicio

El GM designado usa la API con el Item dentro del Actor que paga. La orden persiste en el Actor y su ID queda reservado para ese Actor. `facility` indica el taller disponible confirmado por el GM. Los minutos se anotan como total trabajado, de modo que repetir un total conserva el progreso. El reloj del mundo sirve para fechar el cierre. Una reparación completada actualiza la integridad, registra la fecha y el contador de reparaciones y descuenta el coste mediante el gestor nativo de moneda. Un cambio de revisión durante el trabajo obliga a cancelar la orden y cotizar de nuevo.

```js
const api = game.modules.get("dnd5e-durability-crafting").api;
const order = await api.startService(item, {
  id: foundry.utils.randomID(), type: "repair", target: 100, facility: "specialized"
});
// Una vez trabajadas las horas, registra el total y el resultado de la prueba.
await api.workService(item.actor, order.id, order.minutesRequired);
await api.finishService(item.actor, order.id, 16);
```

Para mantenimiento, usa `type: "maintenance"` y finaliza sin total de tirada. `api.getService(actor, id)` recupera la orden tras recargar. `api.cancelService(actor, id)` cierra una orden abierta conservando el trabajo registrado.

## Validación

En Foundry 14.370 y D&D5e 6.0.6, un intento fallido y una orden cancelada tras 35 minutos conservaron saldo e integridad. El saldo insuficiente y una actualización vetada mediante `preUpdateActor` dejaron la orden abierta. Tras disponer de saldo, dos peticiones simultáneas cobraron 450 pc una sola vez, dejaron 50 pc y restauraron de 40 a 100. Repetir tras recargar conservó ese saldo, el resultado y el contador 1. El mantenimiento conservó la integridad y el saldo y registró la fecha. Un token sintético pudo reparar con su propia bolsa, dejando intacto al Actor base. Pasaron las 18 pruebas de Node.
