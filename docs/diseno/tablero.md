# Guía de diseño · Propuesta D, «El tablero del curso»

Elegida por la comisión el 2026-12-03. Referencia visual: lienzo «Web Comisión de Salud · propuestas de diseño», artboard «D · El tablero del curso» (claude.ai).

Esta guía es para T020 (diseño base) y T021 (móvil, zoom e impresión). Todo se hace en `src/assets/css/main.css`. No se cambian plantillas ni textos (salvo clases imprescindibles, que van en DECIDIR).

## Límites (ADR 0013 y constitución)
- CSS ≤ 20 KB transferidos. 0 fuentes web: solo `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- 0 imágenes: el dado del logo, los números de las casillas y de los pasos se hacen con CSS (pseudo-elementos, contadores, `radial-gradient`).
- Contraste AA en todo. La situación de un reto nunca solo por color (ya hay texto: «Reto en curso»).
- Foco visible: se mantiene el de T012 (contorno de 3 px tinta + anillo blanco).
- Sin animaciones.

## Colores
| Uso | Valor |
|---|---|
| Tinta (texto, bordes, sombras) | `#1F1B16` |
| Papel (fondo) | `#FFF8EC` |
| Puntos del fondo | `#EADCC2`, `radial-gradient(#EADCC2 1.3px, transparent 1.3px)`, `background-size: 22px 22px` |
| Blanco (tarjetas, casillas) | `#FFFFFF` |
| Amarillo (reto en curso, casilla actual, bloque de los 4 pasos, dado) | `#FFD23F` |
| Reto motriz (1.ª semana) | `#FFB680` |
| Reto de tutoría (2.ª y 3.ª semanas) | `#9CCBFF` |
| Reto en familia (última semana) | `#93E0AE` |

Todo el texto es tinta sobre esos fondos (contraste > 8:1). Única excepción: el bloque del Genially (fondo tinta, texto blanco, etiqueta amarilla) y la pastilla «Reto en curso» de la casilla actual (fondo tinta, texto blanco).

## Forma
- Bordes: `3px solid` tinta en tarjetas, casillas, pastillas del menú y bloque principal; `2px` en la caja de materiales dentro de cada reto.
- Radios: bloque principal y tarjetas de reto 22–24 px; casillas 18 px; caja de materiales 12 px; pastillas 999 px; números de los pasos 9 px.
- Sombras sin difuminar, desplazadas abajo a la derecha: bloque principal y bloque de los 4 pasos `8px 8px 0` tinta; tarjetas de reto `6px 6px 0`; casilla actual `5px 5px 0`. El resto de casillas, sin sombra.
- Giros («pegatinas»), solo en dos elementos: la pastilla de situación `rotate(-2deg)` y el bloque de los 4 pasos `rotate(1.2deg)`. Nunca en textos largos. Sin giros por debajo de 600 px.

## Tipografía
- `h1`: `clamp(2.5rem, 6vw, 4.5rem)`, peso 900, `line-height: 0.98`, `letter-spacing: -0.02em`.
- `h2`: `clamp(1.75rem, 3.5vw, 2.5rem)`, peso 900.
- `h3`: 1.75rem, peso 900. `h4`: 1.125rem, peso 800.
- Cuerpo: 1.125rem (18 px), `line-height: 1.6`. Texto secundario: 1rem.
- Etiquetas (semana y para quién, «Materiales»): 0.875rem, peso 800-900, mayúsculas, `letter-spacing: 0.06em`.
- Enlaces: tinta, subrayados, peso 800 en los de materiales.

## Disposición
- Contenedor: `max-width: 1120px`, centrado, `padding-inline: 2rem` (1rem en móvil).
- Espacio entre secciones del `main`: 4rem. Entre tarjetas: 1.5rem.
- Los tres retos: rejilla `display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr))`; con subgrid, cada tarjeta ocupa dos filas (cuerpo y materiales).
- Calendario: `display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 1rem`.

## Piezas
- **Cabecera**: fondo papel, `border-bottom: 3px` tinta. Nombre del sitio en peso 800, precedido de un dado amarillo de 34 px hecho con `::before` (borde 3 px tinta, radio 9 px, dos puntos tinta en diagonal con `radial-gradient`). Menú: enlaces como pastillas (borde 3 px, fondo blanco, peso 700, sin subrayado); el de `aria-current="page"` con fondo tinta y texto blanco.
- **Reto del mes (bloque principal)**: tarjeta blanca con borde, radio 24 px y sombra 8 px. Pastilla de situación «Reto en curso» amarilla con borde 3 px y giro -2°. Si no es el reto en curso, la misma pastilla en blanco (el texto ya lo dice).
- **Los 4 pasos** (`ol`): bloque amarillo con borde, sombra 8 px y giro 1,2°. Cada número en un cuadrado blanco de 34 px con borde 3 px y radio 9 px, con contador CSS.
- **Los tres retos**: tarjeta del color de su semana, borde 3 px, radio 22 px, sombra 6 px. La etiqueta de semana arriba. La lista de materiales en una caja blanca con borde 2 px y radio 12 px.
- Las cajas de materiales empiezan a la misma altura en las tres tarjetas (subgrid); cada una mide lo que necesita.
- **Materiales**: enlace en peso 800; «Para: …» y el aviso de entrega en texto secundario; «Disponible próximamente» sin enlace. El aviso «Creado con IA» en texto secundario (1rem), en una línea, con el icono oficial de la UE de 36 px a su izquierda; el SVG trae margen propio, que se compensa con márgenes negativos (FR-031). El texto de la infografía va en un `details` plegado, con el `summary` «Ver el texto de la infografía» y un borde superior discontinuo.
- **Calendario**: cada mes es una casilla blanca con borde 3 px y radio 18 px, con su número (1 a 9) grande (2rem, peso 900) hecho con contador CSS. Casilla actual: fondo amarillo y sombra 5 px; su «Reto en curso» como pastilla tinta con texto blanco. Casilla con reto publicado: enlace subrayado. Casilla sin tema: borde discontinuo (el texto «Por anunciar» ya lo dice).
- **Genially**: bloque tinta con texto blanco, etiqueta amarilla, radio 22 px.
- **Fuentes**: tarjeta blanca con borde 3 px.
- **Pie**: `border-top: 3px` tinta, fondo papel.
- **Páginas legales** (DECIDIR-14 de la 002, aspecto A, el webmaster, 2026-12-09): el texto legal va dentro de una tarjeta como la de «Fuentes» (blanca, borde 3 px tinta, radio 18 px), sin vocabulario de juego. Los enlaces legales del pie (`nav` «Información legal») son pastillas como las del menú.

## T021: móvil, zoom e impresión
- Por debajo de 600 px: sin giros, sombras a 4 px, `padding-inline: 1rem`, casillas a una columna si hace falta. A 320 px y al 200 % no hay desplazamiento horizontal.
- Impresión: fondo blanco sin puntos, sin sombras ni giros, bordes de 1 px, sin menú ni pie ni enlace de salto, texto negro.

## Segunda capa (NO va en T020 ni T021)
El vocabulario de juego de la maqueta («Tres rondas este mes», «Ronda 1», «Las reglas del juego: 4 pasos», «El tablero del curso», «Casilla actual», «El tablero» en el menú) cambia textos fijos del contrato de páginas y de las pruebas. La comisión lo confirmó el 2026-12-04. Va en un PR aparte, después de T020 y T021, con su cambio de `contracts/paginas-web.md`, `src/lib/texts.js` y las pruebas.
