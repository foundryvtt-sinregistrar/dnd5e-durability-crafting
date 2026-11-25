# T03 · Interfaz y desgaste básico

El desgaste es una regla casera del módulo para D&D 2024. Se activa la interfaz y la API mediante **Activar durabilidad**. El GM designado puede registrar una unidad de equipo o ajustar su integridad desde el panel de la ficha del Item. Una vez registrado, el valor actual y el máximo aparecen en el inventario. Los jugadores con acceso a la ficha pueden consultar el valor. Las pilas se dividen con la opción nativa descrita en T02. [Persistencia y permisos](T02-PERSISTENCE.md)

**Desgaste automático de armas (regla casera)** viene desactivado. Al activarlo, una tirada de ataque crítica resta 2 puntos y una pifia resta 5 de un arma individual ya registrada. Si el mismo mensaje contiene ambos resultados, se aplica la mayor pérdida. Los artefactos quedan fuera del desgaste automático. Los ajustes manuales al recuperar integridad actualizan también el estado visual.

El GM designado observa `createChatMessage` para mensajes `attack` de D&D5e y verifica autor, Actor, Item y actividad de origen. De esta forma las tiradas que hacen los jugadores pueden aplicar desgaste. Las tiradas sin mensaje visible para el GM no disparan el ajuste. El flag conserva los últimos 64 mensajes aplicados. La cola del Item evita que dos callbacks simultáneos escriban la misma pérdida. Foundry `client/hooks.mjs:676`. D&D5e `module/documents/activity/attack.mjs:158–175` y `module/documents/chat-message.mjs:690–725`.

## Pruebas del 25 de noviembre de 2026

Mundo aislado `dcf-qa` con Foundry 14.370, D&D5e 6.0.6 en modo 2024 y módulo 0.1.1. Las 12 pruebas de Node pasaron.

| Caso | Resultado |
| --- | --- |
| Ficha e inventario | Registrar 100 desde el panel y aplicar −3 dejó 97. El indicador abrió el panel. Repetir el render de la ficha dejó un botón. |
| Idiomas | Tras recargar con idioma `en` o `es` se comprobaron el acceso de la ficha, el estado y el botón de ajuste. |
| Automático desactivado | Un ataque crítico nativo dejó 100. |
| Automático activado | Desde 97, un crítico seguido de una pifia dejó 95 y 90. Reemitir el primer `createChatMessage` dejó 90. |
| Jugador y Actor sintético | El propietario vio el panel en lectura. Su pifia dejó el arma sintética en 85 y el Item del Actor base conservó 90. |

Para reproducir crea un personaje con una espada del compendio 2024, un token no vinculado y un jugador propietario. Abre el panel desde la ficha y el inventario. Usa `attackActivity.rollAttack({}, { configure: false }, { create: true })` para emitir un ataque en el mundo de prueba. Para obtener resultados deterministas en Chrome sin interfaz, durante la llamada la prueba delegó en `D20Roll.evaluate` con `maximize: true` o `minimize: true` y restauró el método a continuación. Observa el flag con la API antes de activar desgaste, después del crítico y de la pifia, y tras repetir el hook del primer mensaje.
