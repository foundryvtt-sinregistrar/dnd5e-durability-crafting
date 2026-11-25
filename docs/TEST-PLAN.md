# Pruebas

## Ejecutadas en T01

- `npm test` en Node.js 24.17.0. Seis pruebas pasan para límites, umbrales, cambios, fabricación y reparación, y rechazo de argumentos obsoletos de edición.
- Mundo aislado en Foundry 14.370 con D&D5e 6.0.6 en modo 2024. Pasaron carga del manifiesto, `init` y `ready`, ajuste mundial y permisos de GM y jugador propietario, flags antes y después de recargar, token vinculado y sintético, apertura de fichas, uso de actividad, tiradas, aplicación de daño y avance y retroceso de tiempo. [Evidencia y reproducción](T01-COMPATIBILITY.md)

## Ejecutadas en T02

- `npm test` en Node.js 24.17.0. Diez pruebas pasaron. Se añadieron migración y respaldo, revisiones y reintentos vinculados al UUID, rechazo de esquemas desconocidos y saturación de enteros.
- Mundo aislado en Foundry 14.370 con D&D5e 6.0.6. Se validaron la migración y su persistencia, la cola por Item, la recuperación tras cancelar una escritura, el relevo entre dos GM, el aislamiento de tokens, los permisos y la recarga después de dividir y transferir. El informe registra la limitación del movimiento nativo de botín reconstruido de PNJ. [Evidencia y reproducción](T02-PERSISTENCE.md)

## Pendientes por tarea

- T03. Interfaz localizada, deduplicación en los flujos automatizados, críticos y efectos reversibles.
- T04. Mapeo completo de herramientas y verificación con Babele.
- T05. Reparación con inventario insuficiente, balance y cancelación.
- T06–T08. Trabajo colaborativo, moneda y redondeo, reserva y consumo, trabajo ante retrocesos del tiempo, conjuros y consumibles, casos de desconexión y recuperación.
- T09. Matriz de integración completa y verificación del paquete de distribución.
