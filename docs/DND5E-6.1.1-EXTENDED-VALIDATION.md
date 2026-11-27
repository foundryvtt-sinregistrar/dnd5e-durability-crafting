# Pruebas ampliadas de Durability Crafting · 27-11-2026

Foundry 14.370 y D&D5e 6.1.1, modo 2024, módulo 0.1.1 y GM designado en `qa-dnd5e611-adventures`. Complementa la [orden ordinaria ya verificada](DND5E-6.1.1-VALIDATION.md). Se usaron actores temporales distintos por artesano y APIs públicas del módulo. No se modificaron el sistema ni compendios.

## Fabricación mágica

| Caso | Resultado observado |
| --- | --- |
| Poción básica | Reserva de 25 po, 28.800 segundos de trabajo y una poción. Saldo inicial 1.000 po, final 975 po. |
| Pergamino de Proyectil mágico | Reserva de 25 po, 28.800 segundos y un pergamino generado por la API nativa de D&D5e. Saldo final 975 po. |
| Varita de misiles mágicos | Reserva de 200 po, 288.000 segundos en diez turnos de ocho horas y una varita. Saldo final 800 po antes de restauración. |
| Conjuro no preparado | Desprepararlo impidió acreditar trabajo tanto en pergamino como en varita; prepararlo de nuevo permitió continuar. |
| Encantar una base existente | Una plantilla de mundo de prueba, explícitamente común y de procedencia 2024, consumió 50 po y 144.000 segundos. Conservó el ID de la espada larga y su integridad física de 87/100. No se presenta esa plantilla sintética como objeto oficial del SRD. |
| Inicio y cierre simultáneos repetidos | Mismo recibo y un solo cobro/resultado en cada orden. En el encantamiento se reemplazó la base y el número de Items no aumentó. |
| Pergamino de Revivir con componente consumible | Sin confirmación se rechazaron inicio y trabajo. Con valor explícito de 30.000 pc se reservaron 450 po; cancelar dos veces devolvió exactamente 450 po una vez y conservó el turno de 3.600 segundos. |

El campo numérico de coste del diamante venía a cero en el documento, aunque su texto indica 300 po; se utilizó el mecanismo documentado `componentValueCopper`, sin editar la fuente.

## Restauración

La varita mantuvo integridad física 87/100 mientras la mágica pasó de 40 a 63 con 60 minutos, CD 12 y cobro único de 2.300 pc. Dos cierres simultáneos conservaron un recibo. La instantánea de `system` del Item, incluidas las cargas, permaneció idéntica.

Un token no vinculado de ese actor restauró su integridad mágica propia de 45 a 70 por 2.500 pc. El actor base conservó 63 y su saldo de 777 po; el sintético quedó en 752 po. Ambas integridades persistieron tras recargar.

## Materiales, calidad, progreso y PNJ

| Caso | Resultado observado |
| --- | --- |
| Recolección y repetición | Seis unidades una sola vez; una recolección fallida no añadió stock. |
| Espada larga con materiales mixtos y taller | Reservó dos unidades y 525 pc, incluido alquiler de 25 pc. Aforo de una orden y acceso por Actor rechazaron reservas no permitidas. |
| Calidad buena | Tras 57.600 segundos, una espada de 18,75 po e integridad física de 115/115. |
| XP simultánea repetida | Adjudicó 25 XP una sola vez; devolvió el mismo recibo a ambos reintentos. |
| Cancelación mixta repetida | Devolvió materiales y monedas una sola vez; saldo total de 99.475 pc y cuatro unidades, iguales a antes de reservar. |
| Solo inventario | Rechazó stock insuficiente. Tras recolectar tres unidades más reservó siete y solo 25 pc de alquiler; cancelar dos veces devolvió siete unidades y el alquiler una sola vez. |
| Progreso experto | Una instantánea de prueba con 300 XP produjo 25.920 segundos y coste de 95 pc para una daga, frente a 28.800 segundos y 100 pc sin descuento. La orden se canceló. No se adjudicaron esos 300 XP por un trabajo ordinario. |
| Servicio de PNJ | El PNJ aportó el trabajo y la competencia; el cliente pagó 175 pc, recibió una daga y conservó 998 po y 25 pc. El PNJ no recibió el objeto. El taller quedó sin reservas. |

## Persistencia y limpieza

Después de una recarga completa se volvieron a cerrar las cinco primeras órdenes: todas siguieron completadas, con los mismos IDs y sin añadir objetos. Persistieron siete unidades de stock, calidad buena/115, varita base con integridad mágica 63, token sintético con 70, cancelación del pergamino de componente y agenda vacía del taller.

Pasaron las 27 pruebas de `node --test`, cero fallos, Node.js 24.17.0. No hicieron falta cambios de ejecución ni de esquema.

Se retiraron los nueve actores del conjunto de pruebas compartido, el usuario jugador, la plantilla de mundo, la escena y sus documentos. Se restauraron reloj de 838.800 a 0, pausa, escena activa y vista, los ajustes y catálogo de fabricación y las activaciones originales de ambos complementos. Se respaldaron los nueve ajustes mundiales de Tomb of Annihilation: solo `day` cambió al avanzar el reloj y se restauró; la comprobación final no encontró diferencias.

## Alcance

Se amplía la cobertura de fabricación mágica, restauración y opciones avanzadas en 6.1.1. No equivale a todas las combinaciones de recetas, terceros o fallos de red. La API continúa siendo experimental y manual; no se añaden garantías de transacción entre documentos o concurrencia distribuida.
