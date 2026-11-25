# Profesiones del módulo

Las competencias y su uso se describen en la [referencia oficial](DND5E-RULES-REFERENCE.md#herramientas-y-fabricación-ordinaria). T04 conecta el catálogo de profesiones del módulo con las competencias de D&D5e 6.0.6. Los requisitos exactos por producto se aplican al definir las recetas.

Las profesiones y los trabajos de esta tabla son propuestas del módulo.

| ID | Profesión | Trabajos |
|---|---|---|
| alchemist | Alquimista | Ácidos, aceites, pociones |
| brewer | Cervecero | Bebidas |
| calligrapher | Calígrafo | Documentos, tintas |
| carpenter | Carpintero | Estructuras y mangos |
| cartographer | Cartógrafo | Mapas |
| cobbler | Zapatero | Calzado |
| cook | Cocinero | Raciones |
| glassblower | Soplador de vidrio | Frascos, lentes |
| jeweler | Joyero | Anillos, gemas |
| leatherworker | Peletero | Cuero, correas |
| mason | Cantero | Piedra |
| painter | Pintor | Decoración |
| potter | Alfarero | Cerámica |
| smith | Herrero | Armas y armaduras metálicas |
| tinker | Artesano mecánico | Mecanismos |
| weaver | Tejedor | Ropa, cuerdas |
| woodcarver | Tallador | Arcos, bastones |
Profesiones complementarias propuestas para herboristería, venenos, falsificación, disfraz, navegación, herramientas de ladrón y encantamiento. Recolección opcional: minería, tala, caza, pesca, desollado, botánica y esencias.
Progresión casera: aprendiz 0 XP, oficial 100, experto 300, maestro 750, gran maestro 1500. Reducción tiempo 0/5/10/20/30%; materiales 0/0/5/10/15%. XP mantenimiento 1, reparación 3–10, fabricación 10–25, mágica 25–500. Evitar explotación por repetición. No sustituir competencia ni duplicar bonificadores.

## Acceso por ID

`game.modules.get("dnd5e-durability-crafting").api.getProfessionCompetencies(actor)` devuelve `{ tools, arcana }` para el modo 2024. Cada herramienta incluye el ID de profesión, la clave nativa, el UUID, la característica de la herramienta y el nivel nativo. Un valor de 1 o más indica competencia. El nivel 0,5 queda disponible como dato y carece de competencia completa.

El catálogo principal usa el mismo ID que la clave de D&D5e. Los IDs complementarios se relacionan con las claves `herbalist → herb`, `poisoner → pois`, `forger → forg`, `disguise → disg`, `navigator → navg` y `locksmith → thief`. Arcanos se lee de `actor.system.skills.arc.value`; cada herramienta, de `actor.system.tools[key].value`. Los UUID se resuelven desde `CONFIG.DND5E.tools` y deben corresponder a `dnd5e.equipment24`. El nombre mostrado por el compendio puede variar con el idioma.

## Validación de T04

En el mundo aislado `dcf-qa` con Foundry 14.370 y D&D5e 6.0.6, los 23 UUID resolvieron un Item con `system.source.rules === "2024"` y la clave esperada en `system.type.baseItem`. La muestra usó herrería 2, herboristería 0,5, falsificación 1 y Arcanos 1. Las 14 pruebas de Node pasaron.

Tras activar Babele 2.9.1, lib-wrapper 1.13.5.1 y translate-dnd5e-sdr2-es 1.14.6 con idioma `es`, las 23 herramientas cambiaron de nombre. Por ejemplo, *Smith’s Tools* se mostró como *Herramientas de herrero*. Los UUID y el resultado completo de competencias fueron iguales antes y después. Para repetir, crea un Actor con esos cuatro niveles, registra los resultados de la API y los nombres de `fromUuid(uuid)`, activa los tres módulos y vuelve a comparar tras recargar.
