# 0020 · Aviso de las imágenes hechas con IA

- Fecha: 2026-12-19
- Estado: aceptada

## Contexto
El artículo 50 del Reglamento (UE) 2024/1689 (Reglamento de IA) se aplica desde el
2026-08-02. Su apartado 4 obliga a avisar de las ultrasuplantaciones y de ciertos textos
publicados para informar sobre asuntos de interés público, con una excepción para esos
textos si hay revisión humana y una persona o entidad asume la responsabilidad editorial.

Valoración del mentor, que no es asesoramiento jurídico: las cinco imágenes hechas con IA
que publica la web (las cuatro infografías, una de octubre y tres de noviembre, y el cartel
del reto motriz de octubre) son dibujos que no pasan por auténticos, así que no parecen
ultrasuplantaciones. El aviso se pone por transparencia con el alumnado. La revisión de la
comisión (FR-027) es la que sostiene la excepción para los textos.

La Comisión Europea ofrece unos iconos para señalar contenido hecho con IA, de uso libre,
sin atribución y opcionales. El básico es un círculo negro con las letras «AI» en blanco.

## Decisión
Decisión del webmaster (2026-12-19), recogida en FR-031:
- La web avisa, en cada material, de las imágenes hechas con IA.
- Texto exacto, sin punto final: «Imagen creada con ayuda de IA» (sustituido el 2026-12-20; ver «Actualización»).
- Va acompañado del icono básico oficial de la UE (`src/assets/img/eu-ai-label-basic.svg`,
  sin cambios en el dibujo). El texto manda; el icono es decorativo (`alt=""`).
- El dato es un campo opcional del material: `hecho_con_ia` (sí/no). Vacío o ausente = no.
  Solo se admite `true` en `cartel` e `infografia`; el esquema y el validador lo rechazan en
  `documento`, `ficha` y `justificante`.
- Criterio común de procedencia: los materiales nuevos conservan sus credenciales C2PA y sus
  marcas de IA; nunca se borran al prepararlos. La infografía de octubre se queda como está,
  salvo que aparezca su original con credenciales.
- El aviso no dice que la comisión haya revisado la imagen.

**Actualización (2026-12-20)**: el texto pasa a «Creado con IA» y el icono a 36 px, por decisión del webmaster: el anterior ocupaba dos líneas. En el cartel de octubre, la IA se usó en parte de la composición (así lo indican sus metadatos); se acepta el texto común por sencillez.

## Alternativas consideradas
| Opción | Por qué no |
|---|---|
| **Aviso en texto junto a cada material, con el icono** (elegida) | — |
| Una frase general en el aviso legal | Casi nadie la lee y no dice qué imágenes son |
| Solo el icono | No se entiende sin conocerlo, y lleva las letras «AI», en inglés |
| No avisar | Se pierde la transparencia con el alumnado |

## Consecuencias
- Hay que marcar `hecho_con_ia` en cada cartel o infografía nuevo hecho con IA; el panel lo
  ofrece como casilla con su descripción (contrato del panel).
- El icono oficial lleva las letras «AI», en inglés; por eso el texto es obligatorio y el
  icono no se anuncia al lector de pantalla.
- El icono se sirve desde el mismo origen: no cambia la CSP ni hay peticiones a terceros.

## Fuentes
- Directrices de la Comisión sobre el artículo 50:
  <https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ%3AC_202606005>
- Artículo 50: <https://ai-act-service-desk.ec.europa.eu/es/ai-act/article-50>
- Iconos de la UE para el contenido hecho con IA (uso libre, sin atribución, opcionales):
  <https://digital-strategy.ec.europa.eu/en/policies/eu-icons-labelling-ai-generated-content>
