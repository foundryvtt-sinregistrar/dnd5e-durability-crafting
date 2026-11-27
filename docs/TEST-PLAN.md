# Pruebas

## Ejecutadas en D&D5e 6.1.1 · 27 de noviembre de 2026

- [Ampliación](DND5E-6.1.1-EXTENDED-VALIDATION.md): poción, pergamino, varita, base existente, componente consumible, restauración y token sintético, materiales mixtos/inventario, cancelaciones, calidad, XP, descuento experto, aforo/acceso, PNJ y persistencia tras recarga.

- Pasan las 27 pruebas de `node --test` con Node.js 24.17.0.
- Una daga fabricada mediante la API pública en el navegador de Foundry 14.370: reserva única, rechazo de trabajo futuro y cierre prematuro, jornada completa, reintentos, inventario nativo y persistencia de la orden activa y completada tras recargas. Se restauraron el reloj y los ajustes y se retiró el Actor temporal. [Procedimiento y límites](DND5E-6.1.1-VALIDATION.md)

## Ejecutadas en T01

- `npm test` en Node.js 24.17.0. Seis pruebas pasan para límites, umbrales, cambios, fabricación y reparación, y rechazo de argumentos obsoletos de edición.
- Mundo aislado en Foundry 14.370 con D&D5e 6.0.6 en modo 2024. Pasaron carga del manifiesto, `init` y `ready`, ajuste mundial y permisos de GM y jugador propietario, flags antes y después de recargar, token vinculado y sintético, apertura de fichas, uso de actividad, tiradas, aplicación de daño y avance y retroceso de tiempo. [Evidencia y reproducción](T01-COMPATIBILITY.md)

## Ejecutadas en T02

- `npm test` en Node.js 24.17.0. Diez pruebas pasaron. Se añadieron migración y respaldo, revisiones y reintentos vinculados al UUID, rechazo de esquemas desconocidos y saturación de enteros.
- Mundo aislado en Foundry 14.370 con D&D5e 6.0.6. Se validaron la migración y su persistencia, la cola por Item, la recuperación tras cancelar una escritura, el relevo entre dos GM, el aislamiento de tokens, los permisos y la recarga después de dividir y transferir. El informe registra la limitación del movimiento nativo de botín reconstruido de PNJ. [Evidencia y reproducción](T02-PERSISTENCE.md)

## Ejecutadas en T03

- Doce pruebas de Node. Clasificación de críticos y pifias, selección de una sola pérdida y deduplicación tras otras escrituras.
- Mundo aislado con Foundry 14.370 y D&D5e 6.0.6. Se comprobaron panel e inventario en inglés y español, edición del GM, lectura por jugador, crítico y pifia nativos con ajuste optativo, duplicado y token sintético. [Evidencia y reproducción](T03-DURABILITY.md)

## Ejecutadas en T04

- Catorce pruebas de Node. Se verificaron niveles fraccionarios, claves nativas y procedencia 2024.
- Los 23 UUID resolvieron antes y después de activar Babele y la traducción española. Los 23 nombres cambiaron y las competencias permanecieron iguales. [Evidencia](PROFESSIONS.md#validación-de-t04)

## Ejecutadas en T05

- Dieciocho pruebas de Node. Cálculo de CD, coste, taller y tiempo, reintentos, progreso y cancelación.
- Foundry 14.370 y D&D5e 6.0.6. Se comprobaron saldo insuficiente, actualización vetada, cobro único, mantenimiento, cancelación, recarga y Actor sintético. [Evidencia](REPAIR.md#validación)

## Ejecutadas en T06

- Veinte pruebas de Node, con orden de redondeo y registro de jornadas.
- Foundry 14.370 y D&D5e 6.0.6. Reserva, cancelación, reloj, trabajo conjunto, solapamiento entre órdenes, cierre vetado, duplicación tras recarga y Actor sintético. [Evidencia](CRAFTING.md#validación-de-t06)

## Ejecutadas en T07

- Fabricación mágica oficial validada en Foundry 14.370 y D&D5e 6.0.6. Incluye poción, pergamino, conjuro preparado, componente consumible, reserva de objeto base, idempotencia y recarga. [Resultados](MAGIC-CRAFTING.md#validación-de-la-fabricación)
- Restauración validada con panel, taller, Arcanos y herramienta, coste, saldo insuficiente, cancelación, reintentos y token sintético. Pasaron 24 pruebas de Node. [Resultados](MAGIC-CRAFTING.md#restauración-casera-aprobada)

## Ejecutadas en T08

- Veintisiete pruebas de Node, con existencias, alternativas, calidad, progresión y límites de calendario.
- Integración en Foundry 14.370 y D&D5e 6.0.6, con recolección, reservas, falta de existencias, devolución, aforo, entrega de PNJ, recarga y deduplicación de XP. [Evidencia](MATERIALS.md#validación-de-t08)

## Ejecutadas en T09

- Veintisiete pruebas de Node y comprobación de contenido y arranque del ZIP de QA. El paquete se instaló en un mundo nuevo de Foundry 14.370 y D&D5e 6.0.6, en modo 2024.
- Se volvieron a probar el arranque con opciones desactivadas, los 23 ID de herramientas, desgaste por ataque y deduplicación, panel localizado, reparación, fabricación ordinaria y mágica, restauración y materiales. La matriz anterior recoge las comprobaciones específicas por tarea. [Resultados e instrucciones](RELEASE.md)
- El ZIP definitivo incluye `LICENSE` y `NOTICE.md`. Se comprobó su contenido y su arranque al habilitarlo en un segundo mundo limpio con las mismas versiones.
