# Contrato: páginas legales, pie y aviso de revisión

Fija rutas, estructura, textos fijos y comportamiento que las pruebas comprueban. El
aspecto es el del diseño D (`docs/diseno/tablero.md`), sin vocabulario de juego; lo que
la guía no describe está en DECIDIR-14 de [tasks.md](../tasks.md). Todos los textos
fijos de este contrato están en `src/lib/texts.js` (clave `legal` y funciones de
`compose`) y ninguno se escribe a mano en las plantillas ni en las líneas de encabezado
de los `.md` (enmienda 2026-12-04); la prosa explicativa de cada apartado va en los
`.md` y la aprueba la dirección. Se aplican todas las «Reglas comunes a todas las
páginas» de `specs/001-reto-octubre/contracts/paginas-web.md` (idioma, `title`, un `h1`,
puntos de referencia, sin cookies ni terceros, sin JavaScript, impresión sin menús).

## Rutas

| URL | Fichero | `title` |
|---|---|---|
| `/accesibilidad/` | `src/legal/declaracion-accesibilidad.md` | «Declaración de accesibilidad · Comisión de Salud · IES Río Arba» |
| `/aviso-legal/` | `src/legal/aviso-legal.md` | «Aviso legal · Comisión de Salud · IES Río Arba» |
| `/privacidad/` | `src/legal/privacidad.md` | «Privacidad · Comisión de Salud · IES Río Arba» |

## Pie de TODAS las páginas (FR-002, SC-001)

- Dentro del `footer` de `base.njk`, un `nav` con nombre accesible «Información legal»
  y una lista (`ul`) con, en este orden: «Declaración de accesibilidad» →
  `/accesibilidad/`, «Aviso legal» → `/aviso-legal/`, «Privacidad» → `/privacidad/`.
- Rutas absolutas desde la raíz (funcionan en `/404.html` servida en cualquier ruta).
- En la página actual, el enlace lleva `aria-current="page"`, con el mismo patrón que el
  menú de la cabecera (`page.url`); ningún otro enlace de ningún `nav` lo lleva.
- Al imprimir se oculta (regla común de la 001); las páginas legales se imprimen sin él.

## Estructura común de las tres páginas

1. `h1` con el título.
2. `p.legal-updated` «Última actualización: <fecha larga sin día de la semana>» (front
   matter `actualizado`, FR-006).
3. `div.legal` con los apartados: `h2` (y `h3` si hace falta), sin saltos de nivel.
4. Ni `form`, ni `img`, ni `video`, ni `iframe`, ni `audio` (FR-007).
5. Todo dato de `datos.yml` que valga `null` se ve como «Pendiente de confirmar».
6. Términos legales obligatorios con explicación sencilla al lado (FR-004), p. ej.
   «base legal (la norma que permite usar el dato)».

## `/accesibilidad/` (FR-008 a FR-015, FR-011a)

`h2` exactamente en este orden (SC-004):
1. «Compromiso y alcance»: IES Río Arba, RD 1112/2018, dirección de la web
   (`centro.web`), qué incluye (reto del mes, calendario y materiales) y que también se
   aplica al panel de edición de la comisión.
2. «Situación de cumplimiento»: «Esta web es <totalmente conforme | parcialmente
   conforme | no conforme> con el RD 1112/2018.» según `situacion`; si `en_revision`,
   «Esta declaración está en revisión.» y la fecha `fecha_situacion` (punto final en las
   dos frases: hallazgo H6 de 002-T026, enmienda 2026-12-14).
3. «Contenido no accesible»: un `h3` por cada grupo con elementos («Falta de
   conformidad», «Carga desproporcionada», «Fuera del ámbito de la legislación»); en
   cada uno, lista con contenido, motivo y, si hay, «Alternativa: …»; los del panel
   llevan «(panel de edición)». Si `panel_publicado` es `false`: texto fijo «El panel de
   edición todavía no está en uso. Se comprobará su accesibilidad antes de empezar a
   usarlo.», sin las entradas con `ambito: panel` ni la alternativa del panel
   (enmienda 2026-12-10). Si no, y `panel_comprobado` es `null`: texto fijo «La
   accesibilidad del panel de edición aún no se ha comprobado» en «Falta de
   conformidad». Con el panel publicado: la alternativa del panel («Si editas y no puedes usar el
   panel, envía el contenido por el canal de contacto de accesibilidad; quien mantiene
   la web lo publica en un máximo de 5 días lectivos»).
4. «Preparación de la declaración»: `fecha_preparacion`, método (autoevaluación con
   herramientas automáticas y revisión manual con teclado y lector de pantalla) y
   «Última revisión: <fecha_ultima_revision>».
5. «Observaciones y datos de contacto»: canal (`mailto:` o enlace), para qué sirve (tres
   usos de FR-013) y plazo «20 días hábiles».
6. «Procedimiento de aplicación»: qué hacer si no hay respuesta en 20 días hábiles o no
   es satisfactoria; `unidad_reclamaciones` (nombre y contacto o «Pendiente de
   confirmar»). Si la unidad trae `url` (vía de presentación, p. ej. un trámite de
   sede electrónica), el contacto sale como enlace externo con
   `partials/external-link.njk` (texto = `contacto`, marca «(sitio externo)»); si no,
   como texto (DECIDIR-3, enmienda 2026-12-14).

## `/aviso-legal/` (FR-016, FR-017)

`h2`: «Quién es el titular» (nombre, dependencia, CIF, dirección, correo), «Para qué es
esta web», «Enlaces a otros sitios» (no dependen del centro; no responde de su
contenido).

## `/privacidad/` (FR-018 a FR-021)

- `h2` «Si visitas la web»: sin formularios, cookies, analítica ni servicios de
  terceros; no se guarda nada que te identifique; el servidor solo guarda errores, sin
  dirección IP. Si la tarea del proxy (ADR 0018) concluye que el proxy guarda algo, aquí
  se dice qué, para qué y cuánto tiempo (FR-021). Además, un párrafo con el texto fijo
  `texts.legal.avisoEnlacesExternos`: los enlaces externos (como el Genially) llevan a
  sitios con su propia política de privacidad y de cookies, y esta web no carga nada de
  ellos (enmienda 2026-12-04; texto sin aprobar, DECIDIR-8 de [tasks.md](../tasks.md)).
- `h2` «Si editas la web desde el panel»: `h3` o lista de definiciones con responsable,
  DPD (`mailto:`), finalidad, base legal, datos (correo y datos técnicos de la sesión),
  cookie técnica de sesión, lugar, encargados, conservación, derechos y cómo ejercerlos,
  reclamación ante la AEPD (enlace «(sitio externo)» con `partials/external-link.njk`;
  URL en DECIDIR-9). Si `panel_publicado` es `false` (enmienda 2026-12-10): en su lugar,
  que el panel aún no está en uso, que la web no trata datos de quienes la editan, que
  esta parte se completará antes de usarlo, y el DPD (`mailto:`).

## Aviso de revisión anual (FR-027, ADR 0019)

- Vencimiento = `fecha_ultima_revision` + 1 año. «Próxima» = faltan 30 días o menos.
- **En cada push y PR** (paso de «comprobar», nunca falla por esto): si está próxima,
  `::warning title=Declaración de accesibilidad::La revisión anual vence el <fecha>`;
  si venció, «La revisión anual venció el <fecha>»; y lo mismo en el resumen del
  trabajo.
- **Programado** (semanal, y a mano): si está próxima o vencida y no hay incidencia
  abierta con la etiqueta `revision-declaracion`, crea una con título «Revisión anual de
  la declaración de accesibilidad (vence el <fecha>)», cuerpo con la lista de la guía del
  cambio y asignada a `vars.MANTENEDORES_WEB`. Nunca crea dos.
