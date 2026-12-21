---

description: "Lista de tareas de 002-paginas-legales (declaración de accesibilidad, aviso legal y privacidad)"
---

# Tasks: Páginas legales (declaración de accesibilidad, aviso legal y privacidad)

**Input**: Design documents from `/specs/002-paginas-legales/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

> Enmienda del subagente `planificador` (fase 5, 2026-12-04), pedida por el webmaster para
> alinear la 002 con el código de la 001 que ya está en `main` (PR #24 a #33). No está
> aprobada: necesita el visto bueno del webmaster antes de la fase 6. Cambios principales:
> sin filtros de Eleventy (la capa de datos da los valores ya formateados), textos fijos
> en `src/lib/texts.js`, nombres técnicos en inglés, pruebas que no fijan los datos
> reales, fixtures `completo` y `pendientes` en lugar de una fixture nueva, prueba del
> panel con su propia configuración, diseño D y regla de las Comprobaciones con `grep` o
> `git diff`. Los IDs T001 a T031 se mantienen; no hay tareas nuevas.

**Tests**: sí. Constitución (principio VII), ADR 0014 y AGENTS.md («primero la prueba o
la comprobación; luego el código»). Las pruebas se escriben primero y DEBEN fallar antes
de implementar, dentro de la misma rama (ver «Ramas y commits»). Antes del commit en
rojo se ejecutan contra un doble vacío: todos los fallos deben ser de aserción
(`AssertionError` o `expect`), ninguno de módulo inexistente, de sintaxis ni porque se
agote el tiempo de la prueba entera (ESTADO, 2026-11-26).

**Organization**: por historia de usuario y prioridad: común (setup y fundacional) →
US1 declaración (P1) → US2 privacidad (P1) → US3 aviso legal (P2) → US4 mantenimiento
(P2) → cierre antes de integrar → actualizaciones ligadas a la 001 (después de integrar).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: la rama de esa tarea (o de su grupo) se puede hacer en paralelo con otras
  ramas: ficheros distintos y sin dependencias pendientes. En un grupo, el [P] va solo en
  la primera tarea y vale para la rama entera.
- **[Story]**: historia de usuario (US1…US4).
- **[MANUAL · webmaster]**: lleva cuentas, secretos o gestiones con terceros (centro,
  dirección, DPD, quienes gestionan el VPS). NO la hace el implementador. Ningún dato
  personal ni secreto se escribe en el repositorio, en `tasks.md`, en los registros ni en
  los mensajes; las personas se nombran por su cargo.
- **(comprobación manual)**: la hace una persona; no lleva secretos.
- **DECIDIR-n**: dato o texto que no está en el repositorio y que no se puede inventar.
  Lista completa al final («DECIDIR»). Una tarea que depende de un DECIDIR abierto no se
  da por hecha.
- Referencias a la 001 con el prefijo «001-» (p. ej. 001-T030 es T030 de
  `specs/001-reto-octubre/tasks.md`).

Cada tarea indica: **Rama**, **Depende de**, **Interfaz** (si crea o cambia código),
**Ficheros**, **Hecho cuando** y **Comprobación**. Al terminar cada rama, además:
`npm run comprobar` en verde, `ESTADO.md` actualizado y las tareas marcadas aquí
(AGENTS.md, «Cómo se trabaja una tarea»).

**Revisión independiente antes de integrar (principio VII, FR-024)**: al cierre de cada
rama, el webmaster revisa el diff y lo anota en la PR. Además, el subagente `revisor` revisa
las PR que tocan `.github/workflows/` (grupos T006 y T019) y las que tocan los textos
legales o sus datos (grupos T009, T013, T015 y las ramas T028, T029 y T031). Sus
hallazgos se corrigen en la misma rama antes de integrar. Las PR que cambian el
contenido de un texto legal llevan además el visto bueno de la dirección anotado (T017,
FR-024a).

## Regla de las Comprobaciones con `grep` o `git diff` (enmienda 2026-12-04)

Hasta que estas órdenes pasen a un script dentro de `npm run comprobar` (propuesta para
la fase 7 en ESTADO.md: en el PR #32 un `grep` de 001-T046 falló sin que `comprobar` lo
detectara), nadie más las ejecuta. Por eso:

1. Toda **Comprobación** de una tarea que use `grep` o `git diff` se ejecuta **entera**,
   tal como está escrita (todas sus órdenes, no una parte), antes de dar la tarea por
   hecha.
2. Se vuelve a ejecutar entera **cada vez que cambie cualquier fichero de la tarea**,
   también después de la revisión (del webmaster, del mentor o del `revisor`) y antes de
   integrar la PR.
3. La salida (o «sin salida» y el código de salida) se pega en la PR, con el commit en
   el que se ejecutó.

Las tareas afectadas lo dicen con la marca **[regla grep/diff]** en su Comprobación.

## Ramas y commits

- Ramas con tres cifras: `tarea/002-TNNN-descripcion`.
- **Pruebas e implementación en la misma rama y la misma PR**: primer commit con las
  pruebas, comprobadas en rojo en local (doble vacío); después, la implementación; la PR
  se abre con todo en verde. El implementador no hace commits: deja las pruebas en rojo,
  el webmaster las confirma y hace ese commit; luego sigue la implementación (AGENTS.md). Los
  PR de tarea se integran con merge commit, no squash (ESTADO, 2026-11-25).

  | Grupo | Rama | Revisor |
  |---|---|---|
  | T006 + T007 + T008 | `tarea/002-T006-datos-legales` | sí (workflows) |
  | T009 + T010 + T011 | `tarea/002-T009-declaracion` | sí (texto legal) |
  | T013 + T014 | `tarea/002-T013-privacidad` | sí (texto legal) |
  | T015 + T016 | `tarea/002-T015-aviso-legal` | sí (texto legal) |
  | T019 + T020 + T021 | `tarea/002-T019-aviso-revision` | sí (workflows) |

  Ramas propias (sin grupo): `tarea/002-T005-fixtures-legales`,
  `tarea/002-T012-prueba-panel`, `tarea/002-T022-guia`,
  `tarea/002-T028-datos-tratamiento`, `tarea/002-T029-resultado-panel` y
  `tarea/002-T031-estreno-legal` (estas tres últimas, primer commit con la comprobación
  en rojo y después los datos).
- Las ramas `tarea/…` no lanzan Actions al hacer push (el flujo solo escucha `push` a
  `main` y `pull_request`); la PR se comprueba con el último commit.
- Rama de ensayo `ensayo/revision-declaracion` (T023): de usar y tirar, se borra al
  acabar (AGENTS.md).

## Path Conventions

Proyecto único en la raíz (plan.md, «Source Code»): `src/legal/` (lo que edita el
mantenedor o su suplente; enmienda 2026-12-20: quien mantiene la web, sin suplente), `src/lib/legal.js`, `src/_data/legal.js`,
`src/_includes/layouts/legal.njk`, `src/_includes/partials/legal-*.njk`,
`schemas/legal.schema.json`, `scripts/check-legal.js`, `scripts/check-review-date.js`,
`tests/unit/`, `tests/e2e/`, `tests/panel/`, `tests/fixtures/{completo,pendientes}/legal.yml`,
`.github/workflows/`, `docs/guia-paginas-legales.md`.

Convenciones:
- `LEGAL_DATA_FILE`: fichero de datos legales (por defecto `src/legal/datos.yml`).
  `scripts/build-fixtures.js` lo fija a `tests/fixtures/<nombre>/legal.yml` si la
  fixture lo trae; si no, no pasa la variable y la fixture usa `src/legal/datos.yml`.
- Datos inventados y evidentes en pruebas y fixtures: `accesibilidad@example.org`,
  `centro@example.org`, CIF `X00000000`, «Calle Inventada 1, 00000 Ejemplo»,
  `https://example.org`.
- Rutas `/accesibilidad/`, `/aviso-legal/`, `/privacidad/`; títulos y `h2` exactamente los
  de `contracts/paginas-legales.md`, tomados de `src/lib/texts.js`.
- Mientras la 001 no haga el estreno, `noindex` sigue en todas las páginas (ADR 0016);
  las páginas legales lo heredan de `base.njk`.

---

## Patrón vigente e interfaz común (enmienda 2026-12-04)

Fuente de verdad: el código de `main` a 2026-12-04 (`src/lib/texts.js`,
`src/lib/format.js`, `src/lib/content.js`, `src/_data/*.js`, `eleventy.config.js`,
`src/_includes/`, `tests/`). Cada tarea de código cita las letras que usa.

- **A) Reglas de la 001 que se aplican igual.**
  - `eleventy.config.js` no registra filtros ni importa `src/lib/format.js` (001-T016).
    La 002 **no cambia** `eleventy.config.js`.
  - La capa de datos (`src/lib/*.js` + `src/_data/*.js`) da los valores ya formateados,
    con sufijo `Texto`; no valida: `npm run build` ejecuta antes los validadores (ESTADO,
    2026-11-26).
  - Todos los textos fijos de la web (títulos, encabezados, etiquetas, textos de estado,
    enlaces del pie y frases fijas con datos dentro) están en `src/lib/texts.js`; las
    plantillas no escriben texto a mano, tampoco en comentarios (ESTADO, 2026-12-03).
    Las frases con datos dentro son funciones de `texts.compose` (nombres en inglés);
    las plantillas las llaman y no componen texto con fragmentos.
  - **Qué es texto fijo en las páginas legales** (propuesta, confirmar: ver «Decisiones
    propuestas» en plan.md): lo que fija `contracts/paginas-legales.md` (títulos, `h2`,
    `h3` de grupos, «Pendiente de confirmar», «Última actualización: …», la frase de
    situación, «Esta declaración está en revisión», el texto del panel sin comprobar, la
    alternativa del panel, «Alternativa: …», «Última revisión: …», «(panel de edición)»,
    «20 días hábiles», el nombre y los enlaces del pie) y el aviso de enlaces externos de
    la privacidad (DECIDIR-8). Va en `texts.js` y lo prueba `texts.test.js`. La **prosa
    explicativa** de cada apartado (los párrafos que redacta quien mantiene la web y
    aprueba la dirección, FR-024a) va en los `.md` de `src/legal/` (ADR 0017, FR-026):
    es contenido legal y las pruebas no la fijan; la revisan el `revisor` y la dirección
    (T017, T026).
  - Escape automático de Nunjucks; `| safe` solo con `content` en un layout
    (`layouts/base.njk` y el nuevo `layouts/legal.njk`), nunca con datos.
  - Propiedades de datos del dominio en español y camelCase (`canalContacto`,
    `fechaUltimaRevision`, `contenidoNoAccesible`); funciones, variables internas y
    nombres de fichero de código en inglés (`loadLegal`, `checkLegal`, `reviewStatus`).
    El YAML de `datos.yml` mantiene sus claves en `snake_case` (contrato
    `legal.schema.json`), igual que `version_texto` en `content/`; la capa de datos las
    pasa a camelCase.
  - Las pruebas no fijan los datos reales: ni `content/` ni `src/legal/datos.yml`. Los
    datos exactos se prueban con las fixtures `completo` y `pendientes`; sobre el
    proyecto `real` (y las fixtures sin `legal.yml`) solo estructura y textos fijos.
- **B) `src/lib/format.js`** (T006/T007): una función nueva, la octava, ESM con export
  con nombre; las siete existentes no cambian:
  `formatDateWithoutWeekday(isoDate: string): string` → fecha de calendario (UTC)
  `'YYYY-MM-DD'` en español sin día de la semana: `'2026-11-19'` → `'19 de noviembre de
  2026'`; mismas reglas que `formatDate` (sin U+00A0 ni U+202F; formato distinto o
  fecha imposible como `2026-02-30` → `RangeError`; no depende de la zona horaria).
- **C) `src/lib/texts.js`**: una clave nueva de primer nivel, `legal`, congelada en
  profundidad como las demás, y funciones nuevas en `compose`. Cada grupo añade solo
  sus claves (y las mismas en `EXPECTED` y `COMPOSE_CASES` de `tests/unit/texts.test.js`):
  - Grupo T006 (las usa la capa de datos):
    - `legal.pendienteDeConfirmar`: `'Pendiente de confirmar'`.
    - `legal.situacion`: `{ 'totalmente-conforme': 'totalmente conforme', 'parcialmente-conforme': 'parcialmente conforme', 'no-conforme': 'no conforme' }`.
    - `legal.grupo`: `{ 'falta-de-conformidad': 'Falta de conformidad', 'carga-desproporcionada': 'Carga desproporcionada', 'fuera-de-ambito': 'Fuera del ámbito de la legislación' }`.
  - Grupo T009:
    - `legal.navegacion`: `'Información legal'`.
    - `legal.paginas`: `{ accesibilidad: 'Declaración de accesibilidad' }`.
    - `legal.encabezados`: `{ compromiso: 'Compromiso y alcance', situacion: 'Situación de cumplimiento', contenidoNoAccesible: 'Contenido no accesible', preparacion: 'Preparación de la declaración', contacto: 'Observaciones y datos de contacto', procedimiento: 'Procedimiento de aplicación' }`.
    - `legal.enRevision`: `'Esta declaración está en revisión'`.
    - `legal.panelSinComprobar`: `'La accesibilidad del panel de edición aún no se ha comprobado'`.
    - `compose.lastUpdated(fechaTexto)` → «Última actualización: <fechaTexto>».
    - `compose.complianceStatement(situacionTexto)` → «Esta web es <situacionTexto> con el RD 1112/2018».
    - `compose.inPanel(contenido)` → «<contenido> (panel de edición)».
    - `compose.alternative(texto)` → «Alternativa: <texto>».
    - `compose.panelAlternative(dias)` → «Si editas y no puedes usar el panel, envía el contenido por el canal de contacto de accesibilidad; quien mantiene la web lo publica en un máximo de <dias> días lectivos».
    - `compose.lastReview(fechaTexto)` → «Última revisión: <fechaTexto>».
    - `compose.responseDeadline(dias)` → «<dias> días hábiles».
  - Grupo T013: `legal.paginas.privacidad: 'Privacidad'`; en `legal.encabezados`,
    `siVisitas: 'Si visitas la web'` y `siEditas: 'Si editas la web desde el panel'`;
    `legal.avisoEnlacesExternos`: texto de DECIDIR-8 (no se escribe hasta que el webmaster lo
    confirme).
  - Grupo T015: `legal.paginas.avisoLegal: 'Aviso legal'`; en `legal.encabezados`,
    `titular: 'Quién es el titular'`, `finalidad: 'Para qué es esta web'` y
    `enlacesExternos: 'Enlaces a otros sitios'`.
  - Todos los valores salen de `contracts/paginas-legales.md`, salvo
    `avisoEnlacesExternos` (DECIDIR-8). Ningún texto de juego del diseño D (docs/diseno/
    tablero.md, «Segunda capa») en las páginas legales.
- **D) Capa de datos** (T006/T007): `src/lib/legal.js` (ESM) exporta
  `async function loadLegal(file: string): Promise<Legal>`. Lee el YAML con `parse` de
  `yaml` (esquema por defecto: las fechas quedan como texto), no valida y no lanza por
  datos `null`. Usa `formatDateWithoutWeekday` y `texts`; no duplica su lógica ni sus
  textos. `src/_data/legal.js`:
  `export default function () { return loadLegal(process.env.LEGAL_DATA_FILE || 'src/legal/datos.yml'); }`
  → dato global `legal`. Forma de `Legal` (un valor `…Texto` de un dato que puede ser
  `null` es el valor o `texts.legal.pendienteDeConfirmar`; nunca vacío):
  - `centro`: `{ nombre, dependencia, cif, cifTexto, direccionPostal, direccionPostalTexto, correo, correoTexto, web, webTexto }`.
  - `accesibilidad`: `{ canalContacto: { tipo, valor, href }, unidadReclamaciones: { nombre, contacto } | null, unidadReclamacionesTexto: { nombre, contacto }, plazoRespuestaDiasHabiles, plazoContenidoPanelDiasLectivos }`; `href` = `'mailto:' + valor` si `tipo` es `correo`, o `valor` si es `web`.
  - `declaracion`: `{ situacion, situacionTexto, enRevision, fechaSituacion, fechaSituacionTexto, fechaPreparacion, fechaPreparacionTexto, fechaUltimaRevision, fechaUltimaRevisionTexto, panelComprobado, panelComprobadoTexto, contenidoNoAccesible, grupos }`; `situacionTexto` = `texts.legal.situacion[situacion]`; `panelComprobadoTexto` = fecha formateada o `null` (null = «aún sin comprobar», no «Pendiente de confirmar»); `contenidoNoAccesible` = `[{ contenido, grupo, ambito, motivo, alternativa }]` en el orden del YAML, `alternativa` `null` si falta; `grupos` = `[{ grupo, titulo, elementos }]` solo con los grupos que tienen elementos, en el orden `falta-de-conformidad`, `carga-desproporcionada`, `fuera-de-ambito`, con `titulo` = `texts.legal.grupo[grupo]`.
  - `tratamientoEditores`: `{ responsable, responsableTexto, baseLegal, baseLegalTexto, dpdCorreo, dpdHref, encargados, lugar }`; `encargados` es la lista o `null`; `dpdHref` = `'mailto:' + dpdCorreo`.
- **E) `scripts/check-legal.js`** (T006/T007): exporta
  `checkLegal(data, { mode, today, homeHtml }) → { errors: [{ field, message }], modeApplied }`;
  `data` es el YAML ya analizado (claves `snake_case`); `mode` es `'base'`, `'panel'` o
  `'estreno'`; `today` es `'YYYY-MM-DD'`; `homeHtml` es el texto de la portada compilada
  o `null`. Compila `schemas/legal.schema.json` con `Ajv2020` (`strict: true`,
  `allErrors: true`) y `ajv-formats`, como `scripts/validate-content.js`. `field` en
  notación JavaScript (`declaracion.contenido_no_accesible[1].motivo`), `message` solo
  dice qué corregir, en español; un error por campo; cada caso negativo de las pruebas
  da exactamente un error (decisión del validador, ESTADO 2026-11-25). Como orden
  (`import.meta.main`): lee `process.env.LEGAL_DATA_FILE || 'src/legal/datos.yml'` y la
  portada `path.join(process.env.OUTPUT_DIR || '_site', 'index.html')` si existe;
  admite `--panel` y `--estreno`; imprime `<fichero> · <campo>: <mensaje>` por error y
  sale con 1, o «Datos legales correctos (<modo aplicado>)» y 0. Dentro de `npm run
  build` la salida se acaba de limpiar, así que no hay portada y se aplica el modo
  pedido (no detecta el estreno de otra compilación).
- **F) Páginas** (T010, T011, T014, T016):
  - `src/legal/legal.11tydata.js` (T007): exporta `{ layout: 'layouts/legal.njk', templateEngineOverride: 'njk,md', eleventyComputed: { title: (data) => texts.legal.paginas[data.pagina], actualizadoTexto: (data) => formatDateWithoutWeekday(data.actualizado) } }`. No cambia el `markdownTemplateEngine` global. Eleventy 3.1.8 lee `templateEngineOverride` de los datos de la cascada al renderizar (`node_modules/@11ty/eleventy/src/TemplateContent.js`, `_render`, línea 641), así que vale en un fichero de datos de directorio.
  - Front matter de cada `.md`: `pagina` (`accesibilidad`, `privacidad` o `avisoLegal`), `permalink` (`/accesibilidad/`, `/privacidad/`, `/aviso-legal/`) y `actualizado` **entre comillas** (`actualizado: "2026-12-10"`: sin comillas el YAML del front matter lo convierte en fecha y `formatDateWithoutWeekday` lanza `RangeError`). Ningún `title` escrito a mano.
  - `src/_includes/layouts/legal.njk` (T010): front matter `layout: layouts/base.njk`; cuerpo: `<h1>{{ title }}</h1>`, `<p class="legal-updated">{{ texts.compose.lastUpdated(actualizadoTexto) }}</p>` y `<div class="legal">{{ content | safe }}</div>`.
  - En el `.md`: cada `h2` y `h3` fijo se escribe como `## {{ texts.legal.encabezados.<clave> }}` (ninguna línea de encabezado con texto a mano); los datos con `{{ legal.<…>Texto }}`; los bloques generados con un `{% include "partials/legal-<nombre>.njk" %}` en su propia línea, sin sangría y con una línea en blanco antes y después. Los parciales empiezan por una etiqueta HTML de bloque en la columna 0 y no tienen líneas en blanco (control de espacios `{%-`/`-%}`), para que `markdown-it` (en Eleventy con `html: true`, `node_modules/@11ty/eleventy/src/Engines/Markdown.js`, línea 49) los deje como un bloque HTML y no los parta.
  - Enlaces externos (AEPD): con `partials/external-link.njk` (`{% set link = { url, text } %}` antes del `include`), misma pestaña y «(sitio externo)».
- **G) Pie** (T010, T014, T016): dentro del `footer` de `base.njk`, después del `<p>` que ya hay (no se toca: provisional, 001-T048), un
  `<nav aria-label="{{ texts.legal.navegacion }}"><ul>…</ul></nav>` con un `li` por página, en el orden final «Declaración de accesibilidad», «Aviso legal», «Privacidad»; cada enlace con ruta absoluta y el patrón de la cabecera: `<a href="/accesibilidad/"{% if page.url == '/accesibilidad/' %} aria-current="page"{% endif %}>{{ texts.legal.paginas.accesibilidad }}</a>`. La prueba `nav: aria-current` de `common.spec.js` ya recorre todos los `nav a` de cada página, también los del pie.
- **H) Fixtures** (T005): `tests/fixtures/completo/legal.yml` (todo relleno) y `tests/fixtures/pendientes/legal.yml` (todo `null` donde el modelo lo permite), inventados. No se crea ninguna carpeta nueva en `tests/fixtures/`: cada carpeta es un proyecto de Playwright (`playwright.config.js`) y el webmaster ya descartó añadir uno por una sola prueba (001-T018, 2026-12-03). `scripts/build-fixtures.js` pasa `LEGAL_DATA_FILE` como en «Convenciones».
- **I) Esquemas** (T006/T007): `schemas/legal.schema.json` es copia idéntica de `specs/002-paginas-legales/contracts/legal.schema.json`. `scripts/check-schemas-sync.js` hoy solo compara `schemas/` con los contratos de la 001 (líneas 36-39): con el esquema nuevo, `comprobar:esquemas` y la prueba «las carpetas reales…» de `tests/unit/check-schemas-sync.test.js` fallarían. Interfaz nueva, compatible: `checkSchemasSync(schemasDir, contractsDirs)` con `contractsDirs` una carpeta (texto, como hoy) o una lista de carpetas; con lista, cada `*.schema.json` de `schemas/` debe estar, idéntico, en exactamente una de las carpetas, y cada esquema de las carpetas debe estar en `schemas/`; un esquema que esté en dos carpetas de contratos es una diferencia. La orden usa `['specs/001-reto-octubre/contracts', 'specs/002-paginas-legales/contracts']`.
- **J) Diseño D** (T010): en `src/assets/css/main.css` (fichero compartido), solo lo necesario para que las páginas legales se lean bien con el diseño de `docs/diseno/tablero.md`, sin texto nuevo y sin vocabulario de juego: (1) dentro de `.legal`, separación normal entre párrafos, listas y encabezados (hoy `main > * + *` pone 4rem entre hijos de `main`; el texto legal va dentro de `.legal` para no heredarlo); (2) el aspecto de `.legal` y de los enlaces del pie según DECIDIR-14 (propuesta: `.legal` como la tarjeta «Fuentes», blanca con borde 3 px tinta y radio 18 px, y los enlaces del pie con la pastilla que ya da `nav a`, sin CSS nuevo); (3) por debajo de 600 px, `padding` de 1rem; (4) impresión: `.legal` sin borde de color ni sombra (las reglas `@media print` de `*` ya lo cubren; el pie ya se oculta). CSS total ≤ 20 KB (ADR 0013).
- **K) Pruebas en navegador**: `tests/e2e/legal-pages.spec.js`, con el patrón de `calendar.spec.js` y `genially.spec.js` (ESM; cada prueba de un solo proyecto con `test.skip(testInfo.project.name !== '<proyecto>', …)`; assert previo sobre el `legal.yml` de la fixture leído con `yaml`; textos exactos con `toHaveText`; los apartados se localizan como «los hermanos que siguen a su `h2` hasta el siguiente `h2`» con una función auxiliar del fichero). Proyectos: `completo` y `pendientes` (datos exactos de su `legal.yml`); `real` (solo estructura y textos fijos; ningún valor de `src/legal/datos.yml`). `tests/e2e/common.spec.js` gana una prueba «pie: enlaces legales» que corre en cada página de cada proyecto.

---

## Phase 1: Setup (gestiones previas)

**Purpose**: datos y comprobaciones que dependen de terceros y bloquean la integración.
Se pueden empezar ya, en paralelo con todo lo demás.

- [x] T001 [P] [MANUAL · webmaster] Obtener de la dirección el canal de contacto de accesibilidad del centro (HUECO H1, DECIDIR-1) y los datos del centro ya disponibles (H2, DECIDIR-2 y DECIDIR-3); sin ficheros del repositorio
  - **Rama**: no aplica · **Depende de**: —
  - **Pasos**: pedir a la dirección un canal del centro, no personal (correo institucional genérico o página del centro; caso límite «Canal de contacto de una persona»), para `accesibilidad.canal_contacto` (`tipo`: `correo` o `web`); preguntar qué datos de H2 se conocen ya (CIF, dirección postal, correo del centro, unidad que tramita las reclamaciones de accesibilidad).
  - **Hecho cuando**: el canal está confirmado por escrito por la dirección (por cargo) y se sabe qué datos de H2 hay y cuáles quedan `null`.
  - **Resultado (2026-12-09)**: DECIDIR-1 y DECIDIR-2 cerrados (confirmado por el webmaster, 2026-12-09): canal `{ tipo: correo, valor: iestauste@educa.aragon.es }`; CIF, dirección postal y correo del centro conocidos. Sigue abierto DECIDIR-3 (unidad de reclamaciones: `null` en `datos.yml`).
  - **Comprobación**: anotación en ESTADO.md (la redacta la sesión principal) con el canal y la lista de datos de H2 «conocido / pendiente», sin nombres de personas. **Bloquea T007** (sin canal no hay `src/legal/datos.yml` válido, y no se inventa) y, por tanto, la integración del grupo T006 (ADR 0017).

- [x] T002 [P] [MANUAL · webmaster] Comprobar con quienes gestionan el VPS los registros de acceso del proxy (Traefik) de Easypanel (ADR 0018, HUECO H6 de la 002, DECIDIR-12); sin ficheros del repositorio
  - **Rama**: no aplica · **Depende de**: —
  - **Pasos** (plan, «2. FR-019»):
    1. Ver si Traefik tiene `accessLog` activo, dónde escribe y cuánto conserva.
    2. Si está activo, por orden de preferencia: desactivarlo para el router de esta web (`observability.accessLogs: false`, Traefik ≥ 3.3); o quitar los campos de cliente (`ClientAddr`, `ClientHost`); o desactivarlo en todo Traefik.
    3. Tras unas visitas, mirar también los registros del contenedor de la web en Easypanel.
    4. Si no se puede desactivar: anotar qué se guarda, para qué y cuánto tiempo, para que T014 lo diga en `/privacidad/` (FR-021), y el webmaster revisa la decisión (caso límite «Proxy compartido del VPS»).
  - **Hecho cuando**: el resultado está escrito, sin IP ni datos, como «Actualización» del ADR 0018 (la redacta la sesión principal).
  - **Resultado (2026-12-09, cerrado; DECIDIR-12 cerrado)**: el proxy de Easypanel (Traefik 3.6.7) arrancaba con `TRAEFIK_ACCESSLOG=true` y guardaba en los registros de Docker de su contenedor (`json-file`, 3 × 10 MB) la IP, la página y el navegador de cada visita, en la práctica hasta el siguiente reinicio. El webmaster los desactivó el 2026-12-09 (`TRAEFIK_ACCESSLOG=false` en el Entorno de Traefik de Easypanel y en el servicio), comprobó con una petición real (respuesta 200) que no se registra nada, borró el contenedor anterior con sus registros y avisó a quienes gestionan el VPS. Texto para la «Actualización» del ADR 0018 (la redacta la sesión principal, fuera de esta rama): «registros de acceso del proxy: desactivados (2026-12-09); se comprueban tras cada actualización o reinicio de Traefik». La comprobación periódica va en la guía (T022).
  - **Comprobación**: la actualización del ADR dice «registros de acceso: desactivados / sin campos de cliente / activos (qué, para qué, cuánto)». **Bloquea la integración del grupo T013** (el texto de privacidad debe ser verdad) y 001-T023. No confundir con el H6 de la 001 (URL del Genially), ya resuelto.

- [x] T003 [P] [MANUAL · webmaster] Suplente nombrado por el centro y su cuenta de GitHub en el equipo `comision-salud` (FR-025, HUECO H4, DECIDIR-10); sin ficheros del repositorio
  - **Rama**: no aplica · **Depende de**: —
  - **Pasos**: pedir a la dirección que nombre un suplente distinto de quien mantiene la web; anotar solo su cargo o función; que la persona tenga cuenta propia de GitHub (sin cuentas compartidas) y añadirla al equipo `comision-salud` (Write: crea ramas y PR).
  - **Hecho cuando**: hay suplente nombrado por cargo y su cuenta está en el equipo.
  - **Resultado parcial (2026-12-09)**: el suplente es el COFOTAP del centro, por cargo (confirmado por el webmaster, 2026-12-09; DECIDIR-10). Sigue pendiente su cuenta de GitHub en el equipo (y, con ella, T004).
  - **Comprobación**: la página del equipo lista la cuenta (descrita sin nombre); el cargo queda anotado en ESTADO.md para T022.
  - **Cerrada por la enmienda 2026-12-20** (decisión del webmaster): ya no se nombra suplente. La web la mantiene el webmaster del centro, por cargo; si deja el cargo o no está disponible, la mantiene quien la dirección nombre webmaster, y cualquier otro propietario de la organización de GitHub le da acceso (FR-025 enmendado). El COFOTAP deja de ser el suplente previsto. Riesgo aceptado: en una ausencia temporal no hay nadie preparado hasta que la dirección nombre a alguien; los avisos de accesibilidad siguen llegando al correo oficial del centro.

- [x] T004 [MANUAL · webmaster] Crear la etiqueta `revision-declaracion` y la variable del repositorio `MANTENEDORES_WEB` (ADR 0019); sin ficheros del repositorio
  - **Rama**: no aplica · **Depende de**: — (enmienda 2026-12-20: ya no depende de T003)
  - **Pasos**: en el repositorio, crear la etiqueta `revision-declaracion`; en «Settings → Secrets and variables → Actions → Variables», crear `MANTENEDORES_WEB` con la cuenta de GitHub de quien mantiene la web (enmienda 2026-12-20: sin suplente; si algún día hay más de una, separadas por comas, formato que acepta `gh issue create --assignee`).
  - **Hecho cuando**: la etiqueta y la variable existen con esos nombres.
  - **Comprobación**: `gh label list` muestra `revision-declaracion`; `gh variable list` muestra `MANTENEDORES_WEB` (el valor no se copia en ningún sitio). Se prueba de verdad en T023.
  - **Resultado (2026-12-21)**: se crearon la etiqueta `revision-declaracion` y la variable `MANTENEDORES_WEB` con la cuenta de quien mantiene la web (el valor no se escribe).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: datos legales inventados para las pruebas, capa de datos, validación,
`comprobar:legal` en la compilación y en «comprobar», y sincronía de esquemas.

**Requisito de la 001**: cumplido. Ya están en `main` 001-T012 (`base.njk`), la rama
001-T013+T014 (`common.spec.js`, `playwright.config.js`, `comprobar`, flujo), 001-T016
(`texts.js`, sin filtros), 001-T020/T021 (`main.css`, diseño D), el PR #31
(`aria-current` en el `nav`) y 001-T046.

**⚠️ CRITICAL**: ninguna historia empieza hasta integrar el grupo T006.

- [x] T005 [P] Añadir los datos legales inventados a las fixtures `tests/fixtures/completo/legal.yml` y `tests/fixtures/pendientes/legal.yml`
  - **Rama**: `tarea/002-T005-fixtures-legales` · **Depende de**: —
  - **Objetivo**: plan, «1.»; quickstart A6; interfaz común H). Las dos con la forma de `contracts/legal.schema.json`, comentario inicial «# Datos INVENTADOS de prueba. No son datos reales.» y constantes del modelo («IES Río Arba», «Departamento de Educación del Gobierno de Aragón», 20, 5, `protecciondatossecd@aragon.es`, `lugar` «Servidor del centro en la Unión Europea (Fráncfort, Alemania)»).
    - `completo/legal.yml` (todo relleno): `cif: X00000000`; `direccion_postal: "Calle Inventada 1, 00000 Ejemplo"`; `correo: centro@example.org`; `web: https://example.org`; `canal_contacto: { tipo: correo, valor: accesibilidad@example.org }`; `unidad_reclamaciones: { nombre: "Unidad de reclamaciones de prueba", contacto: "reclamaciones@example.org" }`; `situacion: no-conforme`; `en_revision: false`; `fecha_situacion: "2026-09-15"`, `fecha_preparacion: "2026-09-01"`, `fecha_ultima_revision: "2026-09-15"`, `panel_comprobado: "2026-09-10"`; `contenido_no_accesible` con tres entradas en este orden: (1) «Contenido de prueba uno», `falta-de-conformidad`, `web`, motivo «Motivo de prueba uno», alternativa «Alternativa de prueba uno»; (2) «Contenido de prueba dos», `fuera-de-ambito`, `web`, motivo «Motivo de prueba dos», sin alternativa; (3) «Contenido de prueba del panel», `falta-de-conformidad`, `panel`, motivo «Motivo de prueba del panel», alternativa «Alternativa de prueba del panel»; ninguna en `carga-desproporcionada` (para probar que un grupo vacío no sale); `responsable: "Responsable de prueba inventado"`, `base_legal: "Base legal de prueba inventada"`, `encargados: ["Encargado de prueba uno", "Encargado de prueba dos"]`.
    - `pendientes/legal.yml`: `null` en `cif`, `direccion_postal`, `correo`, `web`, `unidad_reclamaciones`, `responsable`, `base_legal`, `encargados` y `panel_comprobado`; `canal_contacto: { tipo: correo, valor: accesibilidad@example.org }`; `situacion: parcialmente-conforme`; `en_revision: true`; `fecha_situacion`, `fecha_preparacion` y `fecha_ultima_revision` `"2026-10-01"`; dos entradas (ningún texto puede contener «pendiente»: el esquema lo prohíbe): «Contenido de prueba A» (`falta-de-conformidad`, `web`, motivo «Motivo de prueba A», alternativa «Alternativa de prueba A») y «Contenido de prueba B» (`fuera-de-ambito`, `web`, motivo «Motivo de prueba B», sin alternativa).
  - **Ficheros**: los dos `legal.yml`. Nada más (ni `curso.yml`, ni `sitio.yml`, ni `retos/`).
  - **Hecho cuando**: los dos ficheros existen, el contenido de las dos fixtures sigue siendo válido y ningún dato es real.
  - **Comprobación**: `CONTENT_DIR=tests/fixtures/completo npm run comprobar:contenido` y `CONTENT_DIR=tests/fixtures/pendientes npm run comprobar:contenido` → «Contenido correcto» (el validador solo lee `curso.yml`, `sitio.yml` y `retos/`; si rechazara `legal.yml`: PARAR); `node --test tests/unit/` sigue con código 0; `grep -rhoE '[A-Za-z0-9._-]+@[A-Za-z0-9.-]+' tests/fixtures/completo/legal.yml tests/fixtures/pendientes/legal.yml | sort -u` solo devuelve direcciones `@example.org` y `protecciondatossecd@aragon.es`; `grep -niE 'pendiente' tests/fixtures/completo/legal.yml tests/fixtures/pendientes/legal.yml` no devuelve nada (tampoco en los comentarios); `git diff --quiet main -- tests/fixtures ':(exclude)tests/fixtures/completo/legal.yml' ':(exclude)tests/fixtures/pendientes/legal.yml'` con código 0. La validez frente al esquema se prueba en T006. **[regla grep/diff]**

- [x] T006 [P] Escribir las pruebas unitarias de la base legal en `tests/unit/check-legal.test.js`, `tests/unit/legal-data.test.js`, `tests/unit/format.test.js`, `tests/unit/texts.test.js` y `tests/unit/check-schemas-sync.test.js` (en rojo)
  - **Rama**: `tarea/002-T006-datos-legales` (grupo T006 + T007 + T008; primer commit) · **Depende de**: T005 integrada
  - **Interfaz que fijan las pruebas**: interfaz común B), C) (claves del grupo T006), D), E) e I).
  - **Casos**:
    - `check-legal.test.js` (copias temporales con `fs.mkdtemp` de `tests/fixtures/{completo,pendientes}/legal.yml`, modificadas en memoria; sin ficheros nuevos en el repositorio):
      - Válidos: `pendientes` en modo `base`; `completo` en `base`, `panel` y `estreno`. El esquema compila con `Ajv2020` en modo estricto (si no compila: PARAR, el contrato tendría que cambiar).
      - Esquema (DEBEN fallar con un solo error, campo y qué corregir): `canal_contacto: null` («no puede estar pendiente», FR-023 excepción 1); un texto `""` o solo espacios; un texto que contiene «pendiente» o «PENDIENTE» («escribe null, no “pendiente”»); `cif` que no cumple `^[A-Z0-9]{9}$`; `web` sin `^https://`; `canal_contacto.tipo: correo` con valor que no es email y `tipo: web` sin `https://`; `plazo_respuesta_dias_habiles` distinto de 20; `plazo_contenido_panel_dias_lectivos` distinto de 5; `situacion` fuera de `totalmente-conforme`, `parcialmente-conforme`, `no-conforme`; `grupo` fuera de `falta-de-conformidad`, `carga-desproporcionada`, `fuera-de-ambito`; `ambito` fuera de `web`, `panel`; `contenido` > 200, `motivo` > 400; `encargados` como lista vacía o con un elemento > 200; `dpd_correo` distinto de `protecciondatossecd@aragon.es`.
      - Entre campos (solo con valores que ya pasan el esquema): `fecha_preparacion` > `fecha_ultima_revision`; `fecha_ultima_revision` posterior a `today`; fecha imposible `2026-02-30`.
      - Modo `panel`: falla con `responsable` o `base_legal` en `null` (excepción 2), un error por campo; pasa con `completo`.
      - Modo `estreno`: con `pendientes` falla y nombra cada campo `null`, `en_revision: true` y `panel_comprobado: null`; pasa con `completo`.
      - Detección del estreno: con `homeHtml` sin `<meta name="robots" content="noindex">`, el modo `base` aplica las reglas de `estreno` y `modeApplied` es `'estreno'`; con `noindex`, no; con `homeHtml: null`, se aplica el modo pedido.
      - Orden: con `LEGAL_DATA_FILE` apuntando a una copia con `canal_contacto: null`, `node scripts/check-legal.js` sale con 1 e imprime `<fichero> · accesibilidad.canal_contacto: …`; con `completo`, sale con 0 y «Datos legales correctos (base)».
    - `legal-data.test.js` (`loadLegal` sobre las dos fixtures; valores exactos de la interfaz D): con `completo`, `centro.cifTexto` «X00000000», `accesibilidad.canalContacto.href` «mailto:accesibilidad@example.org», `declaracion.situacionTexto` «no conforme», `fechaUltimaRevisionTexto` «15 de septiembre de 2026», `panelComprobadoTexto` «10 de septiembre de 2026», `grupos` con dos elementos («Falta de conformidad» con las entradas 1 y 3, «Fuera del ámbito de la legislación» con la 2), la entrada 2 con `alternativa: null`, `tratamientoEditores.encargados` con los dos, `dpdHref` «mailto:protecciondatossecd@aragon.es»; con `pendientes`, cada `…Texto` de dato `null` es «Pendiente de confirmar» (también `unidadReclamacionesTexto.nombre` y `.contacto`), `unidadReclamaciones` y `encargados` son `null`, `panelComprobadoTexto` es `null`, `situacionTexto` «parcialmente conforme». Ninguna clave en `snake_case` en el resultado.
    - `format.test.js`: añade `formatDateWithoutWeekday` al `import` y los casos `'2026-11-19'` → «19 de noviembre de 2026», `'2027-01-01'` → «1 de enero de 2027», igual con `TZ=America/Los_Angeles` (la función `withTimeZone` del fichero), sin U+00A0 ni U+202F, y `RangeError` con `'2026-02-30'` y con `'19/11/2026'`. Lo demás del fichero no cambia.
    - `texts.test.js`: añade a `EXPECTED` la clave `legal` con `pendienteDeConfirmar`, `situacion` y `grupo` (interfaz C, grupo T006) y a `NESTED` lo que haga falta para comprobar las claves y el congelado de `legal` y de sus objetos anidados. Lo demás no cambia.
    - `check-schemas-sync.test.js`: la prueba «las carpetas reales…» pasa a llamar con la lista de las dos carpetas de contratos; casos nuevos con lista: sin diferencias; un esquema que está en las dos carpetas → diferencia con su nombre; un esquema de `schemas/` que no está en ninguna → diferencia. Las pruebas con una sola carpeta (texto) no cambian.
  - **Ficheros**: los cinco ficheros de prueba. Nada más.
  - **Hecho cuando**: las pruebas existen y fallan solo por aserción contra el doble vacío.
  - **Comprobación**: doble vacío (no se hace commit de él): `scripts/check-legal.js` temporal con `export function checkLegal() { return { errors: [], modeApplied: null }; }`, `src/lib/legal.js` temporal con `export async function loadLegal() { return {}; }`, `formatDateWithoutWeekday` temporal que devuelve `''`; con eso, `node --test tests/unit/` falla y todos los fallos son de aserción; sin el doble vacío, la prueba «las carpetas reales» de `check-schemas-sync` falla por aserción al añadir `schemas/legal.schema.json` (lo hace T007). Se borran los temporales antes del commit: `git status --short` solo muestra los cinco ficheros de prueba. **[regla grep/diff]**

- [x] T007 Implementar `formatDateWithoutWeekday`, la capa de datos legal, el esquema, `scripts/check-legal.js`, la sincronía de esquemas y los datos reales en `src/lib/format.js`, `src/lib/texts.js`, `src/lib/legal.js`, `src/_data/legal.js`, `src/legal/legal.11tydata.js`, `src/legal/datos.yml`, `schemas/legal.schema.json`, `scripts/check-legal.js`, `scripts/check-schemas-sync.js`, `scripts/build-fixtures.js` y `package.json`
  - **Rama**: `tarea/002-T006-datos-legales` (después del primer commit) · **Depende de**: T006; DECIDIR-1 (cerrado el 2026-12-09) para `datos.yml`; DECIDIR-7 (fechas)
  - **Interfaz**: interfaz común A) a F) (de F, solo `legal.11tydata.js`), H) e I). En detalle:
    - `src/lib/format.js`: la función de B) y su JSDoc; nada más cambia.
    - `src/lib/texts.js`: las claves del grupo T006 (C).
    - `src/lib/legal.js` y `src/_data/legal.js`: D).
    - `scripts/check-legal.js`: E).
    - `schemas/legal.schema.json`: copia idéntica del contrato.
    - `scripts/check-schemas-sync.js`: I).
    - `scripts/build-fixtures.js`: en el `env` de cada compilación, `LEGAL_DATA_FILE: tests/fixtures/<nombre>/legal.yml` solo si el fichero existe; si no, el `env` no lleva `LEGAL_DATA_FILE` (se quita de la copia de `process.env`, para que no se herede de quien lo lance).
    - `package.json`: `"comprobar:legal": "node scripts/check-legal.js"`; `build` pasa a `node scripts/clean-output.js && npm run comprobar:contenido && npm run comprobar:legal && eleventy` (mismo patrón que el contenido: la compilación valida antes). `comprobar` no cambia aquí (T008).
    - `src/legal/legal.11tydata.js`: F). Hasta T011 no hay ningún `.md` en `src/legal/`, así que no genera páginas.
    - `src/legal/datos.yml`: `canal_contacto: { tipo: correo, valor: iestauste@educa.aragon.es }` (DECIDIR-1, confirmado por el webmaster, 2026-12-09); `cif: Q5068417D`, `direccion_postal: "Avda. del Pilar, s/n, 50660 Tauste (Zaragoza)"`, `correo: iestauste@educa.aragon.es` (DECIDIR-2, confirmado por el webmaster, 2026-12-09); `web: null` (DECIDIR-4 abierto: es la dirección de esta web, no la del centro) y `unidad_reclamaciones: null` (DECIDIR-3 abierto); nada inventado; `situacion: parcialmente-conforme`, `en_revision: true`, `panel_comprobado: null`; `fecha_preparacion`, `fecha_situacion` y `fecha_ultima_revision` = la fecha que fije el webmaster (DECIDIR-7, H10); `responsable`, `base_legal` y `encargados` `null` (H3, DECIDIR-5); `contenido_no_accesible` con las dos entradas de la situación real (FR-011; T031 las actualiza), con texto propuesto y aprobado por la dirección en T017: «Materiales PDF aún sin revisar» (`falta-de-conformidad`, `web`, alternativa: pedirlos en formato accesible por el canal) y el Genially del proyecto (`falta-de-conformidad`, `web`). El Genially «El Arbalquimista de la salud» lo ha hecho la comisión y está bajo el control del centro: NO es `fuera-de-ambito` (el RD 1112/2018 solo excluye el contenido de terceros que no está bajo el control de la entidad). Texto PROPUESTO, para aprobar en T017: `contenido` «Juego interactivo “El Arbalquimista de la salud” (Genially)»; `motivo` «Todavía no se ha revisado su accesibilidad: uso con teclado, con lector de pantalla y textos alternativos.»; `alternativa` «Puedes pedir su contenido en otro formato por el canal de contacto de accesibilidad.» (la alternativa depende de DECIDIR-15). Comentario inicial que explique `null` = «Pendiente de confirmar» y que nunca se escribe «pendiente».
  - **Ficheros**: los once de la descripción. Nada más: ni `eleventy.config.js`, ni `src/lib/content.js`, ni `src/_data/site.js`, ni `src/_data/texts.js`, ni plantillas.
  - **Hecho cuando**: las pruebas de T006 pasan; `npm run build` y `npm run build:fixtures` compilan; `comprobar:esquemas` en verde con el esquema nuevo.
  - **Comprobación**: `node --test tests/unit/` con código 0; `npm run comprobar:esquemas` → «Esquemas sincronizados»; `npm run comprobar:legal` → 0 (quickstart A1); `npm run comprobar:legal -- --panel` → ≠ 0 (A2); con una copia temporal de `datos.yml` con `canal_contacto: null`, `LEGAL_DATA_FILE=<temporal> npm run build` falla con el mensaje en español antes de Eleventy; `npm run build:fixtures` compila las cuatro fixtures; `grep -nE "addFilter|format\.js" eleventy.config.js` no devuelve nada; `grep -rn "Pendiente de confirmar" src scripts | grep -v "^src/lib/texts.js:"` no devuelve nada; `grep -rnE "^export (async )?function [a-z]*[áéíóúñ]|function pendiente" src/lib scripts` no devuelve nada; `git diff --quiet main -- eleventy.config.js src/lib/content.js src/_data/site.js src/_data/texts.js src/_includes src/assets` con código 0. **[regla grep/diff]**

- [x] T008 Añadir `comprobar:legal` a `npm run comprobar`, a «comprobar» de `.github/workflows/despliegue.yml` y a la sección «Comprobaciones» de `AGENTS.md`
  - **Rama**: `tarea/002-T006-datos-legales` · **Depende de**: T007; para integrar la PR del grupo, T001
  - **Objetivo**: FR-023 automático (plan, «Trazabilidad»); misma secuencia en local y en Actions. `comprobar:legal` va justo después de `build:fixtures` (necesita `_site/index.html` para detectar el estreno; la de dentro de `build` no lo detecta, interfaz E). En el flujo, paso con nombre «Comprobar páginas legales», en el mismo orden. En `AGENTS.md`, «Comprobaciones»: una línea `npm run comprobar:legal` (y sus variantes `-- --panel` antes de 001-T040 y `-- --estreno` en 001-T050) con qué comprueba; la línea de `comprobar:esquemas` pasa a decir «los contratos de las funcionalidades» (interfaz I); la variable `LEGAL_DATA_FILE` en la línea de «Variables».
  - **Ficheros**: `package.json` (solo `comprobar`), `.github/workflows/despliegue.yml` (solo el paso nuevo), `AGENTS.md` (solo «Comprobaciones»).
  - **Hecho cuando**: `npm run comprobar` incluye `comprobar:legal` y falla si `canal_contacto` es `null`; el flujo tiene el paso; `AGENTS.md` tiene las líneas.
  - **Comprobación**: `npm run comprobar` con código 0; en local, sin integrar, con `canal_contacto: null`, `npm run comprobar` falla en la compilación; `git diff main -- AGENTS.md` solo cambia la sección «Comprobaciones»; `git diff main -- .github/workflows/despliegue.yml` solo añade el paso «Comprobar páginas legales» tras «Compilar las fixtures»; PR del grupo en verde y su registro muestra «Comprobar páginas legales». **[regla grep/diff]**
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (toca `.github/workflows/`).

**Checkpoint**: datos legales validados, capa de datos lista y bloqueo del canal activo.

---

## Phase 3: User Story 1 - Declaración de accesibilidad y pie (Priority: P1) 🎯 MVP

**Goal**: `/accesibilidad/` con los seis apartados en orden y el canal de contacto, y el
enlace «Declaración de accesibilidad» en el pie de todas las páginas, 404 incluida, con
el diseño D.

**Independent Test**: desde cualquier página, con teclado, se llega a la declaración y se
encuentra el canal de contacto y el plazo de 20 días hábiles (quickstart B: US1-1 a US1-6).

**Rama del grupo**: `tarea/002-T009-declaracion` (T009 + T010 + T011).

### Tests for User Story 1 ⚠️

- [x] T009 [P] [US1] Escribir los escenarios de la declaración y del pie en `tests/e2e/legal-pages.spec.js`, `tests/e2e/common.spec.js` y `tests/unit/texts.test.js` (en rojo)
  - **Rama**: `tarea/002-T009-declaracion` (primer commit) · **Depende de**: grupo T006 integrado
  - **Interfaz que fijan las pruebas**: interfaz común C) (claves del grupo T009), F), G) y K).
  - **Casos**:
    - `texts.test.js`: añade a `EXPECTED.legal` `navegacion`, `paginas` (`accesibilidad`), `encabezados` (los seis de la declaración), `enRevision` y `panelSinComprobar`; a `COMPOSE_CASES`: `lastUpdated('19 de noviembre de 2026')` → «Última actualización: 19 de noviembre de 2026»; `complianceStatement('parcialmente conforme')` → «Esta web es parcialmente conforme con el RD 1112/2018»; `inPanel('Contenido de prueba')` → «Contenido de prueba (panel de edición)»; `alternative('Alternativa de prueba')` → «Alternativa: Alternativa de prueba»; `panelAlternative(5)` → la frase de C) con «5 días lectivos»; `lastReview('15 de septiembre de 2026')` → «Última revisión: 15 de septiembre de 2026»; `responseDeadline(20)` → «20 días hábiles».
    - `common.spec.js`, prueba nueva «pie: enlaces legales», con `eachPage` (cada página de cada proyecto, `/404.html` incluida): dentro de `footer`, exactamente un `nav` con `aria-label` «Información legal»; sus `ul > li > a`, en orden, con texto y `href` iguales a la constante `LEGAL_LINKS` del fichero, que en este grupo es `[['Declaración de accesibilidad', '/accesibilidad/']]` (T013 y T015 la amplían en el orden del contrato). Las pruebas que ya hay no cambian: `nav: aria-current` comprueba ya que el enlace del pie lleva `aria-current="page"` solo en `/accesibilidad/`; axe, teclado, reflujo a 320 px y privacidad corren solos en la página nueva.
    - `legal-pages.spec.js`, `/accesibilidad/`:
      - `real` (solo estructura y textos fijos): `title` «Declaración de accesibilidad · Comisión de Salud · IES Río Arba»; un único `h1` «Declaración de accesibilidad»; `main > p.legal-updated` que cumple `/^Última actualización: \d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de \d{4}$/`; dentro de `div.legal`, los `h2` son exactamente los seis del contrato y en ese orden (SC-004); en «Situación de cumplimiento», un `p` que cumple `/^Esta web es (totalmente conforme|parcialmente conforme|no conforme) con el RD 1112\/2018$/`; en «Contenido no accesible», los `h3` (si hay) solo de «Falta de conformidad», «Carga desproporcionada», «Fuera del ámbito de la legislación», en ese orden relativo, cada uno seguido de un `ul` con al menos un `li` y ningún `li` vacío, y el `p` exacto `panelAlternative(5)`; en «Observaciones y datos de contacto», al menos un `a` con `href` que empieza por `mailto:` o `https://` y el texto «20 días hábiles»; en «Preparación de la declaración», un `p` que cumple `/^Última revisión: \d{1,2} de … de \d{4}$/`; ni `form`, `img`, `video`, `iframe` ni `audio` en `main` (FR-007). No fija la situación, las entradas, el canal ni si el panel está comprobado.
      - `completo` (datos exactos de `tests/fixtures/completo/legal.yml`, con assert previo): «Esta web es no conforme con el RD 1112/2018» y ningún «Esta declaración está en revisión»; `h3` «Falta de conformidad» con dos `li` (el primero contiene «Contenido de prueba uno», «Motivo de prueba uno» y «Alternativa: Alternativa de prueba uno»; el segundo, «Contenido de prueba del panel (panel de edición)» y su alternativa) y `h3` «Fuera del ámbito de la legislación» con un `li` sin «Alternativa:»; ningún `h3` «Carga desproporcionada»; ningún texto «La accesibilidad del panel de edición aún no se ha comprobado»; el canal como `a[href="mailto:accesibilidad@example.org"]` con texto «accesibilidad@example.org»; «Última revisión: 15 de septiembre de 2026»; la dirección «https://example.org» en «Compromiso y alcance» y «Unidad de reclamaciones de prueba» en «Procedimiento de aplicación»; ningún «Pendiente de confirmar» en la página.
      - `pendientes`: «Esta web es parcialmente conforme con el RD 1112/2018» y «Esta declaración está en revisión»; las dos entradas de la fixture, la B sin «Alternativa:»; «La accesibilidad del panel de edición aún no se ha comprobado» dentro de «Contenido no accesible»; «Pendiente de confirmar» en «Compromiso y alcance» (dirección de la web) y en «Procedimiento de aplicación» (unidad de reclamaciones); ningún `p`, `li` ni `dd` vacío en `main`.
    - Rojo con doble vacío: `texts.test.js` contra el `texts.js` del grupo T006 y la e2e contra la compilación actual (`npm run build && npm run build:fixtures` sin T010 ni T011: no hay pie legal ni `/accesibilidad/`). Todos los fallos de aserción. Deben fallar los casos nuevos de `texts.test.js`, «pie: enlaces legales» en todos los proyectos y `legal-pages.spec.js` en los tres.
  - **Ficheros**: `tests/e2e/legal-pages.spec.js` (nuevo), `tests/e2e/common.spec.js` (solo la prueba nueva y su constante), `tests/unit/texts.test.js`.
  - **Hecho cuando**: las pruebas existen y fallan solo por aserción.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/legal-pages.spec.js tests/e2e/common.spec.js` falla en esos casos; `node --test tests/unit/texts.test.js` falla; todos los fallos son de aserción; en local, antes del primer commit.

### Implementation for User Story 1

- [x] T010 [US1] Crear el layout `src/_includes/layouts/legal.njk`, el `nav` «Información legal» en el `footer` de `src/_includes/layouts/base.njk` con el enlace a la declaración, los textos del grupo en `src/lib/texts.js` y los estilos de `src/assets/css/main.css`
  - **Rama**: `tarea/002-T009-declaracion` · **Depende de**: T009; DECIDIR-14 (aspecto)
  - **Interfaz**: interfaz común C) (claves del grupo T009), F) (layout), G) y J).
  - **Ficheros**: `src/_includes/layouts/legal.njk` (nuevo), `src/_includes/layouts/base.njk` (solo el `nav` nuevo dentro de `footer`; ni la cabecera, ni el `<p>` del pie, ni el `noindex`), `src/lib/texts.js`, `src/assets/css/main.css`. Nada más.
  - **Hecho cuando**: «pie: enlaces legales» y `texts.test.js` pasan; las pruebas de la 001 siguen en verde sin cambios.
  - **Comprobación**: `node --test tests/unit/` con código 0; `npx playwright test tests/e2e/common.spec.js` en verde; `grep -rnE "Información legal|Declaración de accesibilidad|Última actualización|Pendiente de confirmar" src/_includes src/*.njk` no devuelve nada; `grep -rn "| safe" src/_includes/partials src/*.njk` no devuelve nada; `grep -n "| safe" src/_includes/layouts/*.njk` solo devuelve `{{ content | safe }}` (una línea en `base.njk` y una en `legal.njk`); `git diff main -- src/_includes/layouts/base.njk` solo añade líneas dentro de `<footer>`; tamaño de `main.css` ≤ 20 KB (`wc -c`). **[regla grep/diff]**

- [x] T011 [US1] Escribir la declaración en `src/legal/declaracion-accesibilidad.md` y sus bloques generados en `src/_includes/partials/legal-not-accessible.njk`
  - **Rama**: `tarea/002-T009-declaracion` · **Depende de**: T010; DECIDIR-7 (`actualizado`); para integrar, T017 (visto bueno de la dirección)
  - **Interfaz**: interfaz común F). Front matter: `pagina: accesibilidad`, `permalink: /accesibilidad/`, `actualizado: "<AAAA-MM-DD>"` (DECIDIR-7). Seis líneas `## {{ texts.legal.encabezados.<clave> }}` en el orden del contrato. Bajo cada una, prosa en español claro para 12 años con la explicación de cada término legal (FR-004), redactada por el implementador como propuesta para la dirección (T017), y estos datos y bloques:
    - «Compromiso y alcance»: `{{ legal.centro.nombre }}`, RD 1112/2018, `{{ legal.centro.webTexto }}`, qué incluye (reto del mes, calendario, materiales) y que también se aplica al panel de edición (FR-009).
    - «Situación de cumplimiento»: `<p>{{ texts.compose.complianceStatement(legal.declaracion.situacionTexto) }}</p>`; si `legal.declaracion.enRevision`, `<p>{{ texts.legal.enRevision }}</p>`; la fecha `{{ legal.declaracion.fechaSituacionTexto }}` en prosa.
    - «Contenido no accesible»: el parcial `legal-not-accessible.njk`: por cada `grupo` de `legal.declaracion.grupos`, `<h3>{{ grupo.titulo }}</h3>` y un `<ul>` con un `<li>` por elemento: `<p>` con `texts.compose.inPanel(e.contenido)` si `e.ambito == 'panel'` o `e.contenido` si no, `<p>` con `e.motivo` y, si `e.alternativa`, `<p>` con `texts.compose.alternative(e.alternativa)`; si `legal.declaracion.panelComprobado` es `null`, `<p>{{ texts.legal.panelSinComprobar }}</p>`; siempre `<p>{{ texts.compose.panelAlternative(legal.accesibilidad.plazoContenidoPanelDiasLectivos) }}</p>`. Sin líneas en blanco (F).
    - «Preparación de la declaración»: `{{ legal.declaracion.fechaPreparacionTexto }}` en prosa, el método (autoevaluación con herramientas automáticas y revisión manual con teclado y lector de pantalla) y `<p>{{ texts.compose.lastReview(legal.declaracion.fechaUltimaRevisionTexto) }}</p>`.
    - «Observaciones y datos de contacto»: el canal como `<a href="{{ legal.accesibilidad.canalContacto.href }}">{{ legal.accesibilidad.canalContacto.valor }}</a>`, sus tres usos (FR-013) en prosa y el plazo con `{{ texts.compose.responseDeadline(legal.accesibilidad.plazoRespuestaDiasHabiles) }}`.
    - «Procedimiento de aplicación»: qué hacer si no hay respuesta o no es satisfactoria (FR-014) y `{{ legal.accesibilidad.unidadReclamacionesTexto.nombre }}` y `.contacto`.
  - **Ficheros**: `src/legal/declaracion-accesibilidad.md` (nuevo), `src/_includes/partials/legal-not-accessible.njk` (nuevo). Nada más.
  - **Hecho cuando**: todas las pruebas de T009 pasan y `npm run comprobar` sigue en verde.
  - **Comprobación**: `npx playwright test tests/e2e/legal-pages.spec.js` en verde; `npm run comprobar` con código 0 (axe, reflujo a 320 px, html-validate, enlaces); `grep -nE "^#{1,6} [^{]" src/legal/*.md` no devuelve nada (ningún encabezado escrito a mano); `grep -rnE "Pendiente de confirmar|Última actualización|Última revisión|Alternativa:|días hábiles|días lectivos|aún no se ha comprobado|está en revisión|Esta web es" src/legal src/_includes` no devuelve nada; `grep -rn "| safe" src/_includes/partials src/legal` no devuelve nada; `grep -nE "^title:" src/legal/*.md` no devuelve nada; `git diff --quiet main -- eleventy.config.js src/lib/content.js src/lib/format.js` con código 0; recorrido con teclado desde `/` hasta el canal, y por el pie, descrito en la PR; PR del grupo en verde. **[regla grep/diff]**
  - **Revisión**: el webmaster; subagente `revisor` (texto legal, contra el modelo de la Decisión (UE) 2018/1523 y FR-008 a FR-015; incluye los tres usos del canal y la mención del panel, que no prueba la e2e); visto bueno de la dirección anotado (T017).

- [ ] T012 [P] [US1] Crear la prueba manual de accesibilidad del panel en `tests/panel/panel-accessibility.spec.js` con su propia configuración `playwright.panel.config.js`
  - **Rama**: `tarea/002-T012-prueba-panel` · **Depende de**: — (001-T013+T014 ya integrada)
  - **Objetivo**: FR-011a, SC-009, research R6. Se ejecuta solo a mano en 001-T030: `PANEL_URL=<url> npx playwright test -c playwright.panel.config.js --headed`. Configuración propia (cambio respecto al plan): `playwright.config.js` arranca a nivel global un servidor por proyecto (`webServer`) y `comprobar:web` ejecuta todos sus proyectos, así que un proyecto `panel` dentro de él arrancaría servidores sin necesidad y entraría en `comprobar`. `playwright.panel.config.js`: `testDir: 'tests/panel'`, un proyecto Chromium, sin `webServer`, `retries: 0`.
  - **Interfaz**: si falta `PANEL_URL`, la prueba se salta con el mensaje en español «Falta PANEL_URL: esta prueba solo se ejecuta a mano en el ensayo del panel (001-T030)». Navegador visible; `page.pause()` para que la persona entre a mano; sin `storageState` ni nada guardado en disco. Recorre: inicio de sesión, lista de entradas, edición de un reto, subida de un material, lista de materiales y, si existe, colaboradores (la persona navega a mano en cada pausa: H8). En cada una, axe con `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` (las mismas etiquetas que `common.spec.js`). Informe por consola solo con pantalla, regla, impacto y número de nodos: sin correos ni textos de la página. Funciones auxiliares en inglés.
  - **Ficheros**: `tests/panel/panel-accessibility.spec.js` (nuevo), `playwright.panel.config.js` (nuevo). Nada más (ni `playwright.config.js`, ni `package.json`).
  - **Hecho cuando**: la prueba existe y `npm run comprobar` no la ejecuta.
  - **Comprobación**: `npx playwright test --list | grep -c panel-accessibility` → 0; `npx playwright test -c playwright.panel.config.js --list` la lista; sin `PANEL_URL`, `npx playwright test -c playwright.panel.config.js` termina con el mensaje en español; `git diff --quiet main -- playwright.config.js package.json` con código 0; `npm run comprobar` con código 0. Se usa de verdad en 001-T030. **[regla grep/diff]**

**Checkpoint (MVP)**: la declaración se publica con canal y desde todas las páginas.

---

## Phase 4: User Story 2 - Información de privacidad (Priority: P1)

**Goal**: `/privacidad/` con las dos partes: visitantes (sin datos, y aviso de los
enlaces externos) y quienes editan (tratamiento del ADR 0010), con «Pendiente de
confirmar» donde falte.

**Independent Test**: una familia entiende que visitar la web no recoge datos y que los
enlaces externos llevan a sitios con su propia política; una persona de la comisión
encuentra responsable, finalidad, derechos y DPD (quickstart B: US2-1 a US2-4).

**Rama del grupo**: `tarea/002-T013-privacidad` (T013 + T014).

### Tests for User Story 2 ⚠️

- [x] T013 [P] [US2] Escribir los escenarios de privacidad en `tests/e2e/legal-pages.spec.js`, ampliar el pie en `tests/e2e/common.spec.js` y los textos en `tests/unit/texts.test.js` (en rojo)
  - **Rama**: `tarea/002-T013-privacidad` (primer commit) · **Depende de**: grupo T009 integrado (comparten `texts.js`, `texts.test.js`, `base.njk`, `common.spec.js` y `legal-pages.spec.js`); DECIDIR-8 cerrado (el valor exacto de `avisoEnlacesExternos` lo fija la prueba)
  - **Interfaz que fijan las pruebas**: interfaz común C) (claves del grupo T013), F) y G).
  - **Casos**:
    - `texts.test.js`: añade `legal.paginas.privacidad`, `legal.encabezados.siVisitas`, `legal.encabezados.siEditas` y `legal.avisoEnlacesExternos` (DECIDIR-8).
    - `common.spec.js`: `LEGAL_LINKS` pasa a `[['Declaración de accesibilidad', '/accesibilidad/'], ['Privacidad', '/privacidad/']]` (T015 inserta «Aviso legal» en medio).
    - `legal-pages.spec.js`, `/privacidad/`:
      - `real`: `title` «Privacidad · Comisión de Salud · IES Río Arba»; `h1` «Privacidad»; `p.legal-updated` con la forma de T009; los `h2` de `div.legal` son exactamente «Si visitas la web» y «Si editas la web desde el panel», en ese orden (FR-018); en la primera, un `p` exactamente igual a `texts.legal.avisoEnlacesExternos` (el texto escrito en la prueba, como en `texts.test.js`); en la segunda, un `a[href="mailto:protecciondatossecd@aragon.es"]` (constante del esquema) y un enlace cuyo nombre accesible acaba en « (sitio externo)», sin `target` (AEPD); ni `form`, `img`, `video`, `iframe` ni `audio` en `main`.
      - `completo`: «Responsable de prueba inventado», «Base legal de prueba inventada» y un `ul` con «Encargado de prueba uno» y «Encargado de prueba dos» en «Si editas la web desde el panel»; ningún «Pendiente de confirmar» en la página.
      - `pendientes`: «Pendiente de confirmar» en responsable, base legal y encargados (tres veces dentro de «Si editas la web desde el panel»); ningún `ul` de encargados.
    - Rojo con doble vacío, como en T009.
  - **Ficheros**: `tests/e2e/legal-pages.spec.js`, `tests/e2e/common.spec.js` (solo `LEGAL_LINKS`), `tests/unit/texts.test.js`.
  - **Hecho cuando**: las pruebas existen y fallan solo por aserción.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/legal-pages.spec.js tests/e2e/common.spec.js` falla en esos casos; `node --test tests/unit/texts.test.js` falla; todos de aserción; en local, antes del primer commit.

### Implementation for User Story 2

- [x] T014 [US2] Escribir `src/legal/privacidad.md` y su parcial `src/_includes/partials/legal-processors.njk`, añadir «Privacidad» al pie de `src/_includes/layouts/base.njk` y sus textos a `src/lib/texts.js`
  - **Rama**: `tarea/002-T013-privacidad` · **Depende de**: T013; DECIDIR-7 y DECIDIR-8 (DECIDIR-9 y DECIDIR-12 cerrados el 2026-12-09); para integrar, T017
  - **Interfaz**: interfaz común C) (grupo T013), F) y G). Front matter `pagina: privacidad`, `permalink: /privacidad/`, `actualizado` entre comillas. Dos líneas `## {{ texts.legal.encabezados.siVisitas }}` y `## {{ texts.legal.encabezados.siEditas }}`.
    - «Si visitas la web» (FR-019): prosa con lo que se hace de verdad (FR-021): sin formularios, cookies, analítica ni servicios de terceros; no se guarda nada que identifique; nginx sin registros de visitas y errores sin IP (ADR 0018); el proxy tampoco guarda las visitas (resultado de T002, 2026-12-09). Y `<p>{{ texts.legal.avisoEnlacesExternos }}</p>` (punto 8 del encargo: los enlaces externos, como el Genially, llevan a sitios con su propia política de privacidad y cookies, y esta web no carga nada de ellos; texto en DECIDIR-8).
    - «Si editas la web desde el panel» (FR-020): `{{ legal.tratamientoEditores.responsableTexto }}`, el DPD como `<a href="{{ legal.tratamientoEditores.dpdHref }}">{{ legal.tratamientoEditores.dpdCorreo }}</a>`, finalidad, `{{ legal.tratamientoEditores.baseLegalTexto }}`, datos (correo y datos técnicos de la sesión, sin detallar hasta 001-T030: H9, lo completa T029), cookie técnica de sesión, `{{ legal.tratamientoEditores.lugar }}`, encargados con el parcial `legal-processors.njk` (`<ul>` con un `<li>` por encargado o, si `encargados` es `null`, `<p>{{ texts.legal.pendienteDeConfirmar }}</p>`), conservación, derechos y cómo ejercerlos, y la reclamación ante la AEPD con `partials/external-link.njk` y la URL `https://sedeagpd.gob.es` (DECIDIR-9; el webmaster la abre antes de usarla para confirmar que funciona). Ningún encargado supuesto (H3). Se publica antes de consultar al DPD: responsable, base legal y encargados como «Pendiente de confirmar» hasta T018 y T028 (FR-022, FR-024a).
    - Pie: segundo `li` del `nav` «Información legal» (G).
  - **Ficheros**: `src/legal/privacidad.md` (nuevo), `src/_includes/partials/legal-processors.njk` (nuevo), `src/_includes/layouts/base.njk` (solo el `li` nuevo del pie), `src/lib/texts.js`. Nada más.
  - **Hecho cuando**: todas las pruebas de T013 pasan y `npm run comprobar` sigue en verde.
  - **Comprobación**: `npx playwright test tests/e2e/legal-pages.spec.js tests/e2e/common.spec.js` en verde; `node --test tests/unit/` con código 0; `npm run comprobar` con código 0; el mismo `grep -nE "^#{1,6} [^{]" src/legal/*.md` de T011 sin salida; `grep -rnE "Pendiente de confirmar|Si visitas la web|Si editas la web|sitio externo|Privacidad" src/_includes src/legal` no devuelve nada (salvo `src/_includes/partials/external-link.njk`, que no contiene el texto sino `texts.sitioExterno`: debe salir vacío); `git diff main -- src/_includes/layouts/base.njk` solo añade una línea dentro del `nav` del pie; recorrido con teclado descrito en la PR; PR del grupo en verde. **[regla grep/diff]**
  - **Revisión**: el webmaster; subagente `revisor` (texto legal, FR-018 a FR-021, ADR 0018 y que el aviso de enlaces externos no diga más de lo que la web hace); visto bueno de la dirección anotado (T017).

**Checkpoint**: US1 y US2 (las dos P1) funcionan.

---

## Phase 5: User Story 3 - Aviso legal (Priority: P2)

**Goal**: `/aviso-legal/` con el titular, para qué es la web y los enlaces externos.

**Independent Test**: se encuentra el titular y su correo (o «Pendiente de confirmar»)
desde el pie (quickstart B: US3-1 a US3-3).

**Rama del grupo**: `tarea/002-T015-aviso-legal` (T015 + T016).

### Tests for User Story 3 ⚠️

- [x] T015 [P] [US3] Escribir los escenarios del aviso legal en `tests/e2e/legal-pages.spec.js`, completar el pie en `tests/e2e/common.spec.js` y los textos en `tests/unit/texts.test.js` (en rojo)
  - **Rama**: `tarea/002-T015-aviso-legal` (primer commit) · **Depende de**: grupo T013 integrado (mismos ficheros compartidos)
  - **Interfaz que fijan las pruebas**: interfaz común C) (grupo T015), F) y G).
  - **Casos**:
    - `texts.test.js`: añade `legal.paginas.avisoLegal` y `legal.encabezados.titular`, `.finalidad` y `.enlacesExternos`.
    - `common.spec.js`: `LEGAL_LINKS` con los tres en el orden del contrato: «Declaración de accesibilidad» → `/accesibilidad/`, «Aviso legal» → `/aviso-legal/`, «Privacidad» → `/privacidad/` (SC-001).
    - `legal-pages.spec.js`, `/aviso-legal/`:
      - `real`: `title` «Aviso legal · Comisión de Salud · IES Río Arba»; `h1` «Aviso legal»; `p.legal-updated`; `h2` exactamente «Quién es el titular», «Para qué es esta web», «Enlaces a otros sitios»; en «Quién es el titular», «IES Río Arba» y «Departamento de Educación del Gobierno de Aragón» (constantes del esquema); ni `form`, `img`, `video`, `iframe` ni `audio` (FR-007).
      - `completo`: «X00000000», «Calle Inventada 1, 00000 Ejemplo» y «centro@example.org» en «Quién es el titular»; ningún «Pendiente de confirmar».
      - `pendientes`: «Pendiente de confirmar» tres veces en «Quién es el titular» (CIF, dirección y correo).
    - Rojo con doble vacío, como en T009.
  - **Ficheros**: `tests/e2e/legal-pages.spec.js`, `tests/e2e/common.spec.js` (solo `LEGAL_LINKS`), `tests/unit/texts.test.js`.
  - **Hecho cuando**: las pruebas existen y fallan solo por aserción.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/legal-pages.spec.js tests/e2e/common.spec.js` falla en esos casos; `node --test tests/unit/texts.test.js` falla; todos de aserción; en local, antes del primer commit.

### Implementation for User Story 3

- [x] T016 [US3] Escribir `src/legal/aviso-legal.md`, añadir «Aviso legal» al pie de `src/_includes/layouts/base.njk` y sus textos a `src/lib/texts.js`
  - **Rama**: `tarea/002-T015-aviso-legal` · **Depende de**: T015; DECIDIR-7; para integrar, T017
  - **Interfaz**: interfaz común C) (grupo T015), F) y G). Front matter `pagina: avisoLegal`, `permalink: /aviso-legal/`, `actualizado` entre comillas. Tres líneas `## {{ texts.legal.encabezados.<clave> }}`. «Quién es el titular» con `{{ legal.centro.nombre }}`, `{{ legal.centro.dependencia }}`, `cifTexto`, `direccionPostalTexto` y `correoTexto` (FR-016); «Para qué es esta web» en prosa (FR-016); «Enlaces a otros sitios» en prosa: no dependen del centro y el centro no responde de su contenido (FR-017). Pie: el `li` «Aviso legal» entre los otros dos (G).
  - **Ficheros**: `src/legal/aviso-legal.md` (nuevo), `src/_includes/layouts/base.njk` (solo el `li` nuevo del pie), `src/lib/texts.js`. Nada más.
  - **Hecho cuando**: todas las pruebas de T015 pasan y `npm run comprobar` sigue en verde.
  - **Comprobación**: `npx playwright test` en verde; `node --test tests/unit/` con código 0; `npm run comprobar` con código 0 (incluido `comprobar:enlaces`: los tres enlaces del pie existen en todos los proyectos, caso límite «Página legal no encontrada»); `grep -nE "^#{1,6} [^{]" src/legal/*.md` sin salida; `grep -rnE "Aviso legal|Quién es el titular|Para qué es esta web|Enlaces a otros sitios|Pendiente de confirmar" src/_includes src/legal` no devuelve nada; `git diff main -- src/_includes/layouts/base.njk` solo añade una línea dentro del `nav` del pie; recorrido con teclado por el pie descrito en la PR; PR del grupo en verde. **[regla grep/diff]**
  - **Revisión**: el webmaster; subagente `revisor` (texto legal); visto bueno de la dirección anotado (T017).

- [ ] T017 [MANUAL · webmaster] Visto bueno a los textos legales, dado por el webmaster del centro por delegación escrita de la dirección y anotado en cada PR (FR-024a, HUECO H11, DECIDIR-11); sin ficheros del repositorio
  - **Rama**: no aplica (se hace sobre las PR abiertas de los grupos T006 (por `datos.yml`), T009, T013 y T015, y de las ramas T028, T029 y T031) · **Depende de**: la PR correspondiente en verde
  - **Pasos**: el webmaster del centro, por delegación escrita de la dirección (una sola vez, para todos los textos legales), revisa el texto tal como se verá (la página compilada en local o el diff), incluidas las entradas de `contenido_no_accesible` y los textos de `texts.legal`, y da su visto bueno; el webmaster lo anota en la PR como comentario, por cargo y sin nombres ni correos: «Visto bueno del webmaster del centro, por delegación de la dirección (correo del AAAA-MM-DD), AAAA-MM-DD».
  - **Hecho cuando**: cada PR que cambia contenido legal tiene el comentario antes de integrarse.
  - **Comprobación**: el comentario existe en la PR, con la forma «Visto bueno del webmaster del centro, por delegación de la dirección (correo del AAAA-MM-DD), AAAA-MM-DD».
  - **Resultado**: grupo T006 (PR #37, entradas de `contenido_no_accesible` de `src/legal/datos.yml`): visto bueno dado el 2026-12-09. Grupos T009, T013 y T015 (PR #41 a #44): vistos buenos publicados el 2026-12-10 con el formato exacto (correo del 2026-12-09); los comentarios anteriores quedan como historia. Quedan la PR del grupo «estreno sin panel» y las ramas T028, T029 y T031.

- [ ] T018 [MANUAL · webmaster] Consultar al DPD la parte de privacidad de quienes editan (FR-024a, HUECO H3, DECIDIR-5 y DECIDIR-6); sin ficheros del repositorio
  - **Rama**: no aplica · **Depende de**: T014 (borrador del texto)
  - **Pasos**: enviar a `protecciondatossecd@aragon.es` (por el canal que use el centro) el texto de «Si editas la web desde el panel» y preguntar: responsable, base legal, encargados (¿proveedor del VPS?, ¿Google por el SMTP del ADR 0009?) y conservación. No suponer ninguno. Si la respuesta es «no hay encargados», ver DECIDIR-6 antes de T028.
  - **Hecho cuando**: hay respuesta escrita del DPD (o de la dirección tras consultarlo) con esos datos.
  - **Comprobación**: anotación en ESTADO.md (sesión principal) con la fecha y los datos, sin nombres de personas. Alimenta T028; **bloquea 001-T040**. No bloquea integrar el grupo T013: hasta T028, esos tres datos figuran como «Pendiente de confirmar» (FR-024a).

---

## Phase 6: User Story 4 - Mantener las páginas al día (Priority: P2)

**Goal**: aviso anual automático, guía del cambio para quien mantiene la web (también
para quien llega nuevo al cargo de webmaster), y prueba de que alguien que no la ha
escrito puede hacerlo solo con ella (enmienda 2026-12-20: antes, el mantenedor y el
suplente).

**Independent Test**: una persona del centro que no ha escrito la guía, solo con ella y
desde la web de GitHub, cambia la fecha de la última revisión en una rama y abre una PR
en verde (C8, SC-008). Se hace después del estreno y no lo bloquea (enmienda 2026-12-20:
antes, el suplente y antes del estreno).

**Rama del grupo**: `tarea/002-T019-aviso-revision` (T019 + T020 + T021).

### Tests for User Story 4 ⚠️

- [x] T019 [P] [US4] Escribir las pruebas del aviso de revisión en `tests/unit/check-review-date.test.js` (en rojo)
  - **Rama**: `tarea/002-T019-aviso-revision` (primer commit) · **Depende de**: grupo T006 integrado
  - **Interfaz**: `scripts/check-review-date.js` (ESM) exporta `reviewStatus(lastReview: string, today: string) → { state: 'ok' | 'proxima' | 'vencida', dueDate: string }` (`dueDate` `'YYYY-MM-DD'`), con vencimiento = `fecha_ultima_revision` + 1 año y «próxima» = faltan 30 días o menos (contrato, «Aviso de revisión anual»), y `formatReviewMessage(status, format: 'actions' | 'issue') → string`. Las fechas largas, con `formatDateWithoutWeekday` de `src/lib/format.js` (importada, no copiada). Los mensajes de Actions y de la incidencia no son textos de la web: van en el script, no en `texts.js`. Como orden: lee `LEGAL_DATA_FILE` (por defecto `src/legal/datos.yml`), admite `--today AAAA-MM-DD` y `--format actions | issue`.
  - **Casos** (fechas inventadas; quickstart A5): 100 días tras la revisión → `ok`; 334 días → `ok` (faltan 31); 340 días → `proxima`; 400 días → `vencida`; 29 de febrero → vence el 28 de febrero o el 1 de marzo (lo que diga la prueba, documentado en el JSDoc); en modo `actions`, `proxima` da `::warning title=Declaración de accesibilidad::La revisión anual vence el <fecha larga>` y `vencida` «… venció el <fecha larga>»; la orden escribe lo mismo en el fichero de `GITHUB_STEP_SUMMARY` si existe; SIEMPRE sale con 0 (FR-027: no bloquea), también si `datos.yml` no se puede leer (entonces avisa); en modo `issue`, título «Revisión anual de la declaración de accesibilidad (vence el <fecha>)» y el cuerpo con la lista de la guía (situación, contenido no accesible, contacto, encargados, flujo programado activo).
  - **Ficheros**: `tests/unit/check-review-date.test.js` (nuevo).
  - **Hecho cuando**: las pruebas existen y fallan solo por aserción.
  - **Comprobación**: con un `scripts/check-review-date.js` temporal de doble vacío (`reviewStatus` devuelve `{}`; `formatReviewMessage` devuelve `''`), `node --test tests/unit/check-review-date.test.js` falla y todos los fallos son de aserción; se borra antes del commit.

### Implementation for User Story 4

- [x] T020 [US4] Implementar `scripts/check-review-date.js`, el script `aviso:revision` en `package.json` y el paso «Aviso de revisión de la declaración» en `.github/workflows/despliegue.yml`
  - **Rama**: `tarea/002-T019-aviso-revision` · **Depende de**: T019
  - **Objetivo**: ADR 0019. Sin dependencias nuevas. `aviso:revision` (`node scripts/check-review-date.js --format actions`) se añade al final de `npm run comprobar` y nunca lo hace fallar. En el flujo, paso con ese nombre al final de «comprobar» (antes de guardar los informes de Lighthouse), en cada PR y en cada push a `main` (FR-027).
  - **Ficheros**: `scripts/check-review-date.js` (nuevo), `package.json` (`aviso:revision` y `comprobar`), `.github/workflows/despliegue.yml` (solo el paso nuevo).
  - **Hecho cuando**: las pruebas de T019 pasan; `npm run comprobar` sigue en verde.
  - **Comprobación**: `node --test tests/unit/` en verde; en local, sin integrar, con una copia de `datos.yml` con fecha de hace 400 días, `LEGAL_DATA_FILE=<temporal> npm run aviso:revision` imprime el `::warning` y sale con 0 (quickstart A9); `git diff main -- .github/workflows/despliegue.yml` solo añade ese paso; `git diff --quiet main -- src` con código 0. **[regla grep/diff]**

- [x] T021 [US4] Crear el flujo programado `.github/workflows/revision-declaracion.yml`
  - **Rama**: `tarea/002-T019-aviso-revision` · **Depende de**: T020
  - **Objetivo**: ADR 0019 y contrato. `on: schedule` semanal (un `cron` fijo, p. ej. lunes a las 07:00 UTC) y `workflow_dispatch`; `permissions: { contents: read, issues: write }` y nada más; solo `actions/checkout` y `actions/setup-node`, con los mismos SHA y comentarios de versión que `despliegue.yml` (hoy `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` y `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0`), `persist-credentials: false` en el checkout (ADR 0007) y `node-version-file: .nvmrc`; `npm ci`; `node scripts/check-review-date.js --format issue`; si toca avisar y `gh issue list --label revision-declaracion --state open` está vacío, `gh issue create` con la etiqueta y `--assignee` desde `vars.MANTENEDORES_WEB`; `GH_TOKEN: ${{ github.token }}`. Los valores de `vars` y `github` que use un paso `run` se pasan por `env:` y se usan como variables de entorno (`$MANTENEDORES_WEB`), nunca con `${{ }}` dentro del script. `timeout-minutes` y `concurrency` como en `despliegue.yml`. Nunca crea dos. Sin secretos ni acciones de terceros.
  - **Ficheros**: `.github/workflows/revision-declaracion.yml` (nuevo).
  - **Hecho cuando**: el flujo existe con esos permisos y pasos, y la PR del grupo está en verde.
  - **Comprobación**: revisión del YAML (permisos exactos, sin `pull_request` ni `push`); `grep -nE 'run:.*\$\{\{' .github/workflows/revision-declaracion.yml` no devuelve nada; `grep -c 'uses:' .github/workflows/revision-declaracion.yml` → 2; `gh workflow view revision-declaracion.yml` tras integrar; prueba real en T023. **[regla grep/diff]**
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (toca `.github/workflows/`, permisos del `GITHUB_TOKEN`, y que ningún paso `run` use `${{ }}` dentro del script).

- [x] T022 [P] [US4] Escribir la guía del cambio en `docs/guia-paginas-legales.md`
  - **Rama**: `tarea/002-T022-guia` · **Depende de**: grupos T009, T013, T015 y T019 integrados (describe lo que existe) (enmienda 2026-12-20: ya no depende de T003)
  - **Orden de la guía (enmienda 2026-12-20)**: la lee alguien que no programa y que quizá llega nuevo al cargo; frases cortas, pasos numerados y, en cada paso, qué tiene que salir. 1) Empieza aquí si eres el nuevo webmaster: cuenta propia de GitHub con verificación en dos pasos; pedir a otro propietario de la organización que le dé acceso; pedir a quienes gestionan el VPS acceso al proyecto en Easypanel; poner su cuenta en `MANTENEDORES_WEB`; leer `ESTADO.md` y `AGENTS.md`. 2) Quién puede cambiar estas páginas: el webmaster, por cargo; la comisión no. 3) Cambiar un dato o un texto desde la web de GitHub, sin terminal: editar, rama nueva, PR. 4) Qué fichero tocar (lo del «Objetivo»). 5) El visto bueno, con el formato exacto de FR-024a; si quien llega al cargo no tiene la delegación escrita de la dirección, la pide antes de dar ninguno; para el tratamiento de datos, además, consulta al DPD. 6) Verde o rojo: cómo se ve y qué hacer si sale en rojo. 7) Revisión anual: la lista y qué hacer con la incidencia que se abre sola. 8) Recordatorio fuera de GitHub (M1): GitHub puede desactivar el aviso automático tras 60 días sin actividad; anotar en el calendario del centro la revisión anual y, al empezar cada trimestre, comprobar que el flujo `revision-declaracion` está activo; cómo se mira y cómo se reactiva. 9) `MANTENEDORES_WEB`: formato `cuenta1,cuenta2`, sin espacios ni `@`, y cuándo cambiarla. 10) Traefik (sin IP, dominios ni identificadores del servidor). 11) Contenido de quien no puede usar el panel: 5 días lectivos, calendario escolar de Aragón; solo se aplica cuando el panel esté en uso. Los nombres de botones y menús de GitHub se comprueban en <https://docs.github.com>; lo que no se pueda comprobar se dice en la PR. Sin nombres de personas, cuentas reales ni correos personales.
  - **Objetivo**: FR-025, FR-026, plan «6.». Lenguaje sencillo, pasos numerados: quién puede cambiar estas páginas (mantenedor y suplente, por cargo; enmienda 2026-12-20: el webmaster, por cargo; la comisión no, desde el panel tampoco); desde la web de GitHub: abrir el fichero, lápiz «Edit», «Commit changes» → «Create a new branch» → abrir la PR; qué fichero tocar para cada cambio (dato → `src/legal/datos.yml`, escribir `null` si no está confirmado, nunca «pendiente»; prosa → el `.md`; no tocar lo que va entre `{{ … }}` ni `{% … %}`, ni las líneas de encabezado `## {{ … }}`; los títulos, encabezados y frases fijas están en `src/lib/texts.js` y cambiarlos obliga a cambiar `tests/unit/texts.test.js`: eso lo hace quien programa); cambiar `actualizado` (entre comillas); visto bueno de la dirección y, para el tratamiento, consulta al DPD, anotados en la PR; cómo ver que la PR está en verde y qué hacer si sale en rojo; revisión anual con su lista (situación, contenido no accesible, contacto, encargados, comprobar que el flujo programado `revision-declaracion` está activo y reactivarlo si GitHub lo desactivó); actualización del estreno (001-T047 → T031); qué hacer con la incidencia anual; cómo cambiar la variable `MANTENEDORES_WEB` cuando cambie quien mantiene la web (enmienda 2026-12-20: sin suplente); tras cada actualización o reinicio de Traefik en Easypanel, comprobar que el proxy sigue sin guardar las visitas (resultado de T002, ADR 0018): el valor de `TRAEFIK_ACCESSLOG` dentro del contenedor del proxy es `false` y, tras una visita a la web, el recuento de peticiones registradas en sus registros es 0 (la guía no lleva IP, dominios ni identificadores del servidor); cómo se publica el contenido de quien no puede usar el panel (5 días lectivos desde que llega al canal, calendario escolar de Aragón, H13).
  - **Ficheros**: `docs/guia-paginas-legales.md` (nuevo).
  - **Hecho cuando**: la guía cubre todos esos puntos sin datos personales.
  - **Comprobación**: revisión del `revisor` contra esta lista; `grep -nE '@[a-z0-9-]+\.[a-z]' docs/guia-paginas-legales.md` no devuelve ningún correo personal (solo, si acaso, el del DPD); `npm run comprobar` con código 0; prueba real en T024. **[regla grep/diff]**

- [x] T023 [US4] [MANUAL · webmaster] Probar el flujo anual con una fecha vencida en la rama de ensayo `ensayo/revision-declaracion` (quickstart C7)
  - **Rama**: `ensayo/revision-declaracion` (de usar y tirar) · **Depende de**: T004, T021 integrado (el flujo debe estar en `main` para lanzarlo a mano)
  - **Pasos**: crear la rama desde `main`; poner una `fecha_ultima_revision` inventada de hace 400 días; lanzar el flujo a mano eligiendo esa rama (`gh workflow run revision-declaracion.yml --ref ensayo/revision-declaracion`); comprobar la incidencia; lanzarlo otra vez; cerrar la incidencia de prueba y borrar la rama local y remota.
  - **Hecho cuando**: la primera ejecución crea UNA incidencia con la etiqueta y asignada a las cuentas de `MANTENEDORES_WEB`; la segunda no crea otra.
  - **Comprobación**: `gh issue list --label revision-declaracion --state all` muestra una sola incidencia de la prueba; registro de las dos ejecuciones en verde; resultado en ESTADO.md.
  - **Resultado (2026-12-21)**: ensayo en la rama `ensayo/revision-declaracion`, ya borrada, con `fecha_ultima_revision` de hace unos 400 días. Primera ejecución: la variable tenía un valor no válido; la incidencia #64 se abrió sin asignar y el flujo salió en rojo (el fallo se ve, no pasa desapercibido). Corregida la variable, la #65 se abrió asignada y en verde; la tercera ejecución, en verde, no abrió otra. #64 y #65 cerradas.

- [ ] T024 [US4] Prueba de la guía por un compañero que no la ha escrito (quickstart C8, SC-008) (comprobación manual)
  - **Enmienda 2026-12-20**: la hace un compañero del centro que no ha escrito la guía, después del estreno; no bloquea 001-T050 ni T031. Antes la hacía el suplente, antes del estreno.
  - **Rama**: la crea esa persona desde la web de GitHub · **Depende de**: T022 integrada y el estreno (001-T050)
  - **Pasos**: la persona, sin ayuda y solo con `docs/guia-paginas-legales.md`, cambia en el navegador `fecha_ultima_revision` (o la situación) en una rama nueva y abre la PR. El webmaster cierra la PR sin integrarla si el cambio era solo de prueba.
  - **Hecho cuando**: su PR sale en verde sin ayuda.
  - **Comprobación**: enlace a la PR (cerrada) en ESTADO.md y «sí/no» por paso, sin nombres; lo que falle en la guía es una tarea nueva.

**Checkpoint**: las cuatro historias funcionan, antes del estreno (001-T050). Enmienda
2026-12-20: salvo T024, que va después del estreno y no lo bloquea.

---

## Phase 7: Polish (T025 antes del despliegue, rama 001-T022+T023; T026 antes del estreno, 001-T050)

- [x] T025 Comprobaciones a mano C1, C2 y C3 de `specs/002-paginas-legales/quickstart.md` en las tres páginas y en `/404.html` (comprobación manual)
  - **Depende de**: grupo T015 integrado
  - **Dónde**: en local, sobre la compilación (`npm run build` y `node scripts/serve-static.js _site <puerto>`), antes del despliegue; no hace falta la web publicada.
  - **Pasos**: C1 teclado (se llega a los tres enlaces del pie y se recorren las páginas; foco visible sobre el diseño D, también en las pastillas del pie); C2 VoiceOver + Safari o NVDA + Chrome (navegación por encabezados; se anuncia el `nav` «Información legal»; el enlace de la página actual se anuncia como actual); C3 impresión (legibles, sin menús ni pie); además, a 320 px y al 200 % sin desplazamiento horizontal (lo comprueba también `common.spec.js`).
  - **Hecho cuando**: los puntos tienen resultado; lo que falle es una tarea nueva.
  - **Comprobación**: tabla con navegador y lector usados, en ESTADO.md o en la PR de cierre.
  - **Resultado (2026-12-10)**: C1, C2 y C3 OK en `/accesibilidad/`, `/aviso-legal/`, `/privacidad/` y `/404.html`, con Safari y VoiceOver + Safari (macOS), por el webmaster, en local sobre la compilación de `main` (36cb52f). Tabla en ESTADO.md. NVDA con Chrome y VoiceOver con iPhone quedan para 001-T047, con la web desplegada.

- [x] T026 Revisión de los textos contra el modelo europeo y FR-004 a FR-017 (quickstart C4)
  - **Depende de**: T025
  - **Pasos**: el subagente `revisor` compara las tres páginas compiladas con el modelo de la Decisión de Ejecución (UE) 2018/1523, con FR-008 a FR-021, con «español claro para 12 años» y con lo que la e2e no comprueba (prosa: tres usos del canal, mención del panel, finalidad, conservación, derechos); comprueba además que ningún texto de las páginas legales usa el vocabulario de juego del diseño D; el webmaster confirma.
  - **Hecho cuando**: ningún apartado falta y ningún dato está inventado (SC-004, SC-005).
  - **Comprobación**: informe del `revisor` sin hallazgos abiertos.
  - **Resultado (2026-12-14)**: informe del `revisor` sin bloqueantes y con 8 hallazgos no bloqueantes. El webmaster acepta H1, H3, H4, H5 («Departamento de Educación, Cultura y Deporte del Gobierno de Aragón»), H6, H7 y H8, que se corrigen en la rama `tarea/002-decidir-3`. H2 (la parte de privacidad que se ve con el panel publicado está en futuro, y la frase «la herramienta con la que la comisión publicará los contenidos más adelante» de la declaración no depende de `panelPublicado`) se aplaza a 001-T040, con T029. Segunda revisión del `revisor` sobre la rama `tarea/002-decidir-3` (2026-12-14): los hallazgos aceptados están resueltos en las páginas compiladas y H2 está anotado; sin hallazgos abiertos de T026. Los nuevos, no bloqueantes, en «Para la fase 7» (revisión de la rama `tarea/002-decidir-3`).

**Checkpoint (integración de la 002)** (decisión del webmaster, 2026-12-09: para desplegar
sin anunciar bastan las tres páginas legales y sus comprobaciones a mano): T001, T002 y
T017 (en lo que afecte a estos grupos) y los grupos o ramas T005, T006, T009, T013 y
T015 integrados en `main`, y T025 hecho. Desde aquí se puede integrar la rama
001-T022+T023. Van después del despliegue, pero antes del estreno (001-T050): T012, el
grupo T019, T022 y T026, además de T003, T004, T018, T023 y T024. Enmienda 2026-12-20:
T003 queda cerrada sin suplente, y T024 pasa a después del estreno, sin bloquearlo.

---

## Phase 8: Actualizaciones ligadas a la 001 (después de integrar la 002)

**Purpose**: completar la declaración y la privacidad con lo que sale de la 001 y dejar
todo listo para el estreno (US4-1). Estas tareas cambian datos reales: su «prueba en
rojo» es una orden sobre `src/legal/datos.yml` (`comprobar:legal`), no una prueba que
fije los datos reales (interfaz común A); el aspecto de cada caso ya lo prueban las
fixtures `completo` y `pendientes`.

### Antes del estreno (001-T050)

- [x] T027 Comprobaciones C5 y C6 en la web publicada (comprobación manual con quienes gestionan el VPS) · comprobado en producción el 2026-12-14: CSP exacta, Referrer-Policy no-referrer, nosniff, Server sin versión, X-Robots-Tag noindex, Traefik 0 líneas, nginx solo [notice], 0 cookies y 0 peticiones a terceros
  - **Depende de**: 001-T023 integrado y desplegado; T002
  - **Pasos**: C5 herramientas del navegador en `/accesibilidad/`, `/aviso-legal/` y `/privacidad/` publicadas: 0 cookies y 0 peticiones a terceros; C6 tras unas visitas, `docker logs` del servicio web en el VPS sin IP ni líneas de acceso, y el proxy según la actualización del ADR 0018.
  - **Hecho cuando**: C5 y C6 dan el resultado esperado (SC-007); si no, PARAR (la privacidad no sería verdad, FR-021).
  - **Comprobación**: resultado descrito, sin IP, en ESTADO.md.

- [x] T030 Prueba con personas SC-002 (quickstart C10) (comprobación manual, fase 7 del método (revisión)). Es 002-T030, distinta de 001-T030 (ensayo del panel)
  - **Depende de**: 001-T023 desplegado (o en local con `npm run build`), T025
  - **Pasos**: al menos 3 personas (alumnado de 12 a 14 años incluido) buscan desde `/` cómo comunicar un problema de accesibilidad; se mide solo «sí/no» y el tiempo, sin datos personales.
  - **Hecho cuando**: al menos 2 de 3 encuentran el canal en menos de 1 minuto; si no, tarea nueva.
  - **Comprobación**: tabla con resultados agregados, sin nombres.
  - **Resultado (2026-12-21)**: 3 personas, las 3 de 12 a 14 años; las 3 encuentran el canal de accesibilidad desde la portada (24 s, 41 s y unos 60 s). Superada (SC-002).

- [ ] T031 [US4] Actualizar la declaración y los datos legales para el estreno (001-T047 → 001-T050) en `src/legal/datos.yml` y `src/legal/*.md`
  - **Rama**: `tarea/002-T031-estreno-legal` · **Depende de**: 001-T047, T027, 002-T030; DECIDIR-2 y -4 cerrados (T028 y T029 ya no: hito «Con el panel», decisión del 2026-12-10). Enmienda 2026-12-20: T024 ya no es dependencia (va después del estreno), y DECIDIR-3 está cerrado (confirmado el 2026-12-20 por el webmaster del centro, por delegación de la dirección; el hallazgo H-A está resuelto)
  - **Primer commit (en rojo)**: ninguno de código; se anota en la PR la salida de `npm run comprobar:legal -- --estreno` antes del cambio (falla con la lista de lo pendiente; quickstart A3).
  - **Después**: ningún `null` (CIF, dirección, correo y `web` del centro, unidad de reclamaciones…), salvo `panel_comprobado` y `tratamiento_editores.*`, que siguen en `null` mientras `panel_publicado` sea `false`; `situacion` según el resultado de 001-T047; `en_revision: false`; `fecha_situacion` y `fecha_ultima_revision` = fecha de esta actualización, posterior a la de 001-T047 (SC-006); `contenido_no_accesible` al día (PDF revisados en 001-T047 C6 salen de la lista); `actualizado` de cada página que cambie.
  - **Ficheros**: `src/legal/datos.yml` y los `.md` de `src/legal/` cuyo texto o `actualizado` cambie.
  - **Hecho cuando**: `npm run comprobar:legal -- --estreno` sale con 0 y la PR está integrada antes de 001-T050.
  - **Comprobación**: salida de la orden antes y después; `npm run comprobar` con código 0; `git diff --name-only main` solo lista ficheros de `src/legal/`; PR en verde con el visto bueno de la dirección (T017). **[regla grep/diff]**
  - **Revisión**: el webmaster y subagente `revisor` (texto legal).


### Hito «Con el panel» (antes de 001-T040; enmienda 2026-12-10, estreno sin panel)

El estreno (001-T050) no espera al panel ni a la respuesta del DPD (decisión del webmaster del
2026-12-10). Mientras `declaracion.panel_publicado` sea `false`, `--estreno` admite
`panel_comprobado` y `tratamiento_editores.*` en `null`, y las páginas dicen que el panel
aún no está en uso. T028 y T029 van antes de 001-T040, que pone `panel_publicado: true`.

- [ ] T028 [US4] Rellenar los datos del tratamiento tras la consulta al DPD en `src/legal/datos.yml` (hito «Con el panel», antes de 001-T040)
  - **Rama**: `tarea/002-T028-datos-tratamiento` · **Depende de**: T018; DECIDIR-6 si el DPD dice que no hay encargados
  - **Primer commit (en rojo)**: ninguno de código; se anota en la PR la salida de `npm run comprobar:legal -- --panel` antes del cambio (≠ 0, nombra `tratamiento_editores.responsable` y `tratamiento_editores.base_legal`).
  - **Después**: `responsable`, `base_legal` y `encargados` según T018 (cada elemento 1 a 200 caracteres; si no hay encargados, lo que diga DECIDIR-6); si cambia lo que se trata, ajustar la prosa de `privacidad.md` y su `actualizado` (FR-021).
  - **Ficheros**: `src/legal/datos.yml` y, si hace falta, `src/legal/privacidad.md`.
  - **Hecho cuando**: `npm run comprobar:legal -- --panel` sale con 0.
  - **Comprobación**: salida de `npm run comprobar:legal -- --panel` antes y después (quickstart A2); `npm run comprobar` con código 0; `git diff --name-only main` solo lista `src/legal/datos.yml` y, si acaso, `src/legal/privacidad.md`; PR en verde con el visto bueno de la dirección (T017) y la referencia a la consulta al DPD. **[regla grep/diff]**
  - **Revisión**: el webmaster y subagente `revisor` (texto legal).

- [ ] T029 [US4] Añadir a la declaración y a la privacidad el resultado del ensayo de accesibilidad del panel (001-T030) en `src/legal/datos.yml` y `src/legal/privacidad.md` (hito «Con el panel», antes de 001-T040)
  - **Rama**: `tarea/002-T029-resultado-panel` · **Depende de**: 001-T030 (tabla de fallos), T012; H9 resuelto en 001-T030 (DECIDIR-13)
  - **Primer commit (en rojo)**: ninguno de código. Mientras `panel_publicado` sea `false`, `--estreno` no pide `panel_comprobado`; por eso la orden se ejecuta sobre una copia temporal de `src/legal/datos.yml` con `panel_publicado: true`, fuera del repositorio y sin commit: `LEGAL_DATA_FILE=<copia> npm run comprobar:legal -- --estreno`. Se anota en la PR que su salida antes del cambio incluye `declaracion.panel_comprobado`.
  - **Después**: en `datos.yml`, `panel_comprobado` = fecha del ensayo y una entrada por fallo en `contenido_no_accesible` con `ambito: panel` (sin datos personales); `panel_publicado` sigue en `false` (lo pone a `true` 001-T040); en `privacidad.md`, la parte que se ve con el panel publicado (`{% if legal.declaracion.panelPublicado %}`) pasa a presente y dice qué guarda de verdad Pages CMS como «datos técnicos de la sesión» (H9, FR-021); en `declaracion-accesibilidad.md`, la frase del panel «la herramienta con la que la comisión publicará los contenidos más adelante» pasa a depender de `legal.declaracion.panelPublicado` (hallazgo H2 de T026, aplazado a 001-T040); `actualizado` de las páginas que cambien.
  - **Ficheros**: `src/legal/datos.yml`, `src/legal/privacidad.md` y `src/legal/declaracion-accesibilidad.md` (H2 de T026).
  - **Hecho cuando**: la salida de `--estreno` sobre la copia con `panel_publicado: true` ya no incluye `declaracion.panel_comprobado` y la declaración refleja la tabla de 001-T030 (SC-009); la e2e de `real` sigue en verde sin cambios (no depende de los datos).
  - **Comprobación**: salida de `LEGAL_DATA_FILE=<copia> npm run comprobar:legal -- --estreno` antes y después; `npx playwright test tests/e2e/legal-pages.spec.js` en verde; `npm run comprobar` con código 0; `git diff --name-only main` solo lista esos ficheros; revisión de la página compilada contra la tabla de 001-T030 descrita en la PR; PR en verde con el visto bueno de la dirección (T017). **[regla grep/diff]**
  - **Revisión**: el webmaster y subagente `revisor` (texto legal).

---

## Dependencies & Execution Order

### Con la funcionalidad 001

- **Empieza ya**: lo que necesitaba de la 001 está en `main` (ver «Requisito de la 001»
  en la fase 2).
- **Lo que pide el «Checkpoint (integración de la 002)»** (las tres páginas legales, con
  T025 hecho) se integra antes de la rama 001-T022+T023; el resto de la 002 (T012, grupo
  T019, T022, T026, T003, T004, T018, T023 y T024) va después, pero antes del estreno
  (001-T050); enmienda 2026-12-20: T024, después del estreno y sin bloquearlo. Esa rama depende además de T002 (proxy) y crea `nginx/nginx.conf` y la parte
  de `check-headers.js` que comprueba la 404 con los tres enlaces y los registros sin IP
  (ADR 0018; ajustes 3 y 4 del plan, ya en el `tasks.md` de la 001).
- 001-T030 usa la prueba de T012 (con `-c playwright.panel.config.js`). 001-T040 exige
  T028 y T029 integrados y desplegados, y pone `panel_publicado: true`. 001-T050 exige T031
  integrado y desplegado, no T028 ni T029 (estreno sin panel, 2026-12-10).
- 001-T048 (revisión de textos con la comisión) puede cambiar `src/lib/texts.js` y el
  pie de `base.njk`: se integra antes o después de cada grupo de la 002, nunca a la vez.

### Phase Dependencies

- **Setup (fase 1)**: T001 a T003 desde ya; T004 tras T003.
- **Foundational (fase 2)**: T005 → grupo T006+T007+T008 (T007 necesita T001; integración: T001).
- **US1 (fase 3)**: grupo T009 tras el grupo T006; T012 en paralelo desde ya, antes del estreno (no bloquea el despliegue).
- **US2 (fase 4)**: grupo T013 tras el grupo T009 (ficheros compartidos) y con DECIDIR-8 cerrado; integración: T002 y T017.
- **US3 (fase 5)**: grupo T015 tras el grupo T013. T017 sobre cada PR. T018 tras T014.
- **US4 (fase 6)**: grupo T019 tras el grupo T006 (en paralelo con US1 a US3, salvo `package.json` y `despliegue.yml`: se integra antes o después del grupo T006, nunca a la vez); T022 tras los grupos de US1 a US3 y T019; T023 tras T004 y T021; T024 tras T022. Todo US4 va antes del estreno (001-T050), no antes del despliegue.
- **Polish (fase 7)**: T025 (antes del despliegue, en local) → T026 (antes del estreno).
- **Fase 8**: después de integrar la 002, ligada a la 001 como dice cada tarea. Antes del estreno: T027, T030 y T031 (la última). Hito «Con el panel», antes de 001-T040: T028 y T029.

### User Story Dependencies

- **US1 (P1)**: la base. **US2 (P1)** y **US3 (P2)**: la base y el pie de la anterior (orden por ficheros compartidos, no por lógica). **US4 (P2)**: la base para el aviso; las tres páginas para la guía.

### Ficheros compartidos (las ramas que los tocan se integran una detrás de otra)

- `src/lib/texts.js` y `tests/unit/texts.test.js`: (001: T016 → T019 → T043/T044 → PR #31 → T046) → grupo T006 → grupo T009 → grupo T013 → grupo T015; 001-T048 antes o después de cada uno, nunca a la vez.
- `src/_includes/layouts/base.njk`: (001: T012 → T043 → PR #31) → grupo T009 → grupo T013 → grupo T015 → 001-T048 (textos provisionales de cabecera y pie) → 001-T050 (`noindex`).
- `src/assets/css/main.css`: (001: T020 → T021 → T046) → grupo T009; cualquier rama de la 001 que lo toque, antes o después.
- `tests/e2e/common.spec.js` y `tests/e2e/legal-pages.spec.js`: grupo T009 → grupo T013 → grupo T015.
- `src/lib/format.js` y `tests/unit/format.test.js`: grupo T006.
- `scripts/check-schemas-sync.js` y su prueba: grupo T006.
- `scripts/build-fixtures.js`: grupo T006.
- `package.json`: (001-T013+T014) → grupo T006 → 001-T022+T023 → grupo T019.
- `.github/workflows/despliegue.yml`: (001-T013+T014) → grupo T006 → 001-T022+T023 → grupo T019 → 001-T031+T032 → 001-T033+T034.
- `src/legal/datos.yml`: grupo T006 → grupo «estreno sin panel» → T031 → T028 → T029 → 001-T040.
- `tests/fixtures/completo/` y `tests/fixtures/pendientes/`: T005 (solo `legal.yml`); cualquier rama de la 001 que cambie esas fixtures, antes o después.
- `AGENTS.md` («Comprobaciones»): (001-T013+T014) → grupo T006 → 001-T022+T023.

### Parallel Opportunities

- Desde ya: T001, T002, T003 (manuales), T005 y T012.
- Tras el grupo T006: el grupo T009 y el grupo T019 a la vez (T019 no toca `texts.js`, `base.njk` ni `main.css`; sí `package.json` y `despliegue.yml`, que el grupo T009 no toca).

---

## Parallel Example

```bash
# Tras integrar el grupo T006, dos ramas a la vez, sin ficheros en común:
Rama: "tarea/002-T009-declaracion"      # T009 (pruebas en rojo) → T010 → T011
Rama: "tarea/002-T019-aviso-revision"   # T019 (pruebas en rojo) → T020 → T021
```

---

## Implementation Strategy

### MVP First (US1)

1. Gestiones T001 y T002 desde ya (bloquean la integración); T005 y T012 en paralelo.
2. Grupo T006 (capa de datos, `comprobar:legal`, esquemas) cuando T001 dé el canal.
3. Grupo T009 (declaración y pie) con visto bueno de la dirección: la web ya tendría declaración.
4. **Parar y comprobar**: `npm run comprobar` en verde y recorrido con teclado.

### Incremental Delivery

1. Base → US1 (declaración) → US2 (privacidad) → US3 (aviso legal), una rama detrás de otra.
2. T025 → «Checkpoint (integración de la 002)» → la 001 puede integrar T022+T023
   (despliegue sin anunciar).
3. Después del despliegue y antes del estreno: US4 (aviso anual, grupo T019; la guía,
   T022), T012 y T026.
4. Después, con la 001: T031 antes de 001-T050; hito «Con el panel»: T028, y T029 tras 001-T030, ambas antes de 001-T040.

---

## Trazabilidad FR/SC → tareas

| Requisito | Tareas |
|---|---|
| FR-001 | T009, T011, T013, T014, T015, T016 |
| FR-002, SC-001 | T009, T010, T013, T014, T015, T016; 001-T022 (404 de nginx) |
| FR-003, SC-003 | T010, T011, T014, T016 (axe, reflujo y teclado en `comprobar`), T025 |
| FR-004 | T011, T014, T016, T026 |
| FR-005, FR-022, SC-005 | T005, T006, T007, T009, T013, T015, T026 |
| FR-006 | T006, T007, T009, T013, T015 |
| FR-007 | T009, T013, T015 |
| FR-008 a FR-014, SC-004 | T007, T009, T011, T026 |
| FR-011a, SC-009 | T012, T029; 001-T030 |
| FR-015, SC-006 | T031; 001-T047, 001-T050 |
| FR-016, FR-017 | T015, T016, T026 |
| FR-018 a FR-020 | T013, T014, T018, T028, T026 |
| FR-019, SC-007 | T002, T014, T027; 001-T022, 001-T023 |
| FR-021 | T002, T014, T028, T029 |
| FR-023 | T001, T006, T007, T008, T028, T031 |
| FR-024, FR-024a | T017, T018 y la revisión de cada PR |
| FR-025, SC-008 | T003, T022, T024 (enmienda 2026-12-20: T003 cerrada sin suplente; T024, después del estreno) |
| FR-026 | T022, T024 |
| FR-027 | T004, T019, T020, T021, T023 |
| SC-002 | 002-T030 |

Casos límite: dato pendiente (T006, T009, T013, T015), canal personal (T001, T017),
enlaces a sitios externos (T014, aviso de enlaces externos), Genially del centro como falta de conformidad y no como contenido de terceros (T007, DECIDIR-15), PDF sin revisar (T007,
T031), página no encontrada (T016, `comprobar:enlaces`), impresión (T025), declaración
caducada (T019–T023), proxy compartido (T002, T027).

---

## HUECOS nuevos (no escritos en `specs/` ni en los ADR)

| # | Hueco | Propuesta en este borrador | Afecta a |
|---|---|---|---|
| P1 | El plan dice «contenido de la 001» para la fixture sin decir cuál | Enmienda 2026-12-04: sin fixture nueva; `legal.yml` en `completo` (todo relleno) y `pendientes` (todo `null`) | T005 |
| P2 | Si el validador de la 001 acepta un `legal.yml` en la carpeta de contenido | Solo lee `curso.yml`, `sitio.yml` y `retos/` (`scripts/validate-content.js`); se comprueba en T005 | T005 |
| P3 | Mínimo de entradas en `contenido_no_accesible` | Resuelto: sin número mínimo; las entradas exactas se prueban con las fixtures; en `real`, solo estructura | T007, T009 |
| P4 | Qué hace `comprobar:legal` si no hay portada compilada | Aplica el modo pedido; lee la portada de `OUTPUT_DIR` (dentro de `build`, recién limpiada) | T006, T008 |
| P5 | Nombre del script local del aviso anual y si entra en `npm run comprobar` | `aviso:revision`, al final de `comprobar`, siempre con 0 | T020 |
| P6 | Nombre de la función de fecha sin día de la semana | `formatDateWithoutWeekday` en `src/lib/format.js` (antes `dateNoWeekday` como filtro) | T006, T007 |
| P7 | Publicar privacidad antes de consultar al DPD | Resuelto (FR-024a, 2026-11-20) | T014, T018 |
| P8 | Si la PR de prueba de la guía (antes, del suplente; enmienda 2026-12-20: de un compañero que no la ha escrito, después del estreno) se integra | Se cierra sin integrar si era solo de prueba | T024 |
| P9 | Formato de `MANTENEDORES_WEB` | Cuentas separadas por comas | T004, T021 |
| P10 | 29 de febrero + 1 año | Lo fija la prueba de T019 y se documenta en el script | T019 |
| P11 | Pantallas del panel y sus rutas (H8) | La persona navega a mano en la pausa | T012 |
| P12 | `check-schemas-sync.js` solo conoce los contratos de la 001 | Interfaz común I) | T006, T007 |
| P13 | Un proyecto `panel` en `playwright.config.js` arrancaría todos los servidores y entraría en `comprobar:web` | Configuración propia `playwright.panel.config.js` | T012 |
| P14 | `markdown-it` parte un bloque HTML incluido si tiene líneas en blanco o sangría | Regla de parciales de la interfaz común F) | T011, T014 |
| P15 | `actualizado` sin comillas se lee como fecha del YAML | Siempre entre comillas (interfaz común F) | T011, T014, T016, T022 |

H1 (canal) y H6 (proxy) del plan están resueltos (2026-12-09); H2 y H4, en parte. Siguen
abiertos los demás (H3 → T018, H4 → T003, H8/H9 → T029 y 001-T030, H10 → T007). H11 resuelto (2026-12-09, DECIDIR-11).

---

## DECIDIR

Datos y textos que no están en el repositorio y no se pueden inventar. Una tarea que
depende de un DECIDIR abierto no se da por hecha.

| # | Qué falta | Quién lo decide (según el repositorio) | Dónde se usa |
|---|---|---|---|
| DECIDIR-1 | **Cerrado** (confirmado por el webmaster, 2026-12-09): `canal_contacto: { tipo: correo, valor: iestauste@educa.aragon.es }`. Canal de contacto de accesibilidad del centro, no personal (H1) | Centro / dirección (plan, H1) | `src/legal/datos.yml` (T007); bloquea T007 y la integración del grupo T006 |
| DECIDIR-2 | **Cerrado** (confirmado por el webmaster, 2026-12-09): `cif: Q5068417D`; `direccion_postal: "Avda. del Pilar, s/n, 50660 Tauste (Zaragoza)"`; `correo: iestauste@educa.aragon.es` (H2) | Centro (plan, H2) | `datos.yml` (`null` hasta saberlos; T007, T031); aviso legal |
| DECIDIR-3 | **Cerrado** (2026-12-20): lo confirma el webmaster del centro, por delegación de la dirección; comprobado por el mentor el 2026-12-20 en <https://www.aragon.es/-/accesibilidad> («Última actualización: 09/07/2026»), que nombra a esta unidad para las reclamaciones de accesibilidad y el trámite n.º 595 como vía. Antes: **cerrado provisionalmente** (decisión del webmaster, 2026-12-14; la dirección lo confirmaba antes de T031): unidad «Servicio de Información y Documentación Administrativa del Gobierno de Aragón»; vía de presentación, el trámite n.º 595 de aragon.es (quejas y sugerencias), como enlace externo en `unidad_reclamaciones.url` (campo nuevo, enmienda 2026-12-14) (H2) | Centro (plan, H2) | `datos.yml` (T007, T031); «Procedimiento de aplicación» |
| DECIDIR-4 | Dirección de la web (`centro.web`): es la dirección de esta web, no `www.iesrioarba.es` (H5; dominio definitivo, pregunta abierta en ESTADO.md) | Webmaster (plan, H5) | `datos.yml` (T031); «Compromiso y alcance» |
| DECIDIR-5 | Responsable del tratamiento, base legal y encargados (H3) | DPD / centro (plan, H3) | `datos.yml` (T018, T028); «Si editas la web desde el panel»; bloquea 001-T040 |
| DECIDIR-6 | Cómo se escribe «no hay encargados»: hoy `null` significa «Pendiente de confirmar», `encargados` exige al menos un elemento y `--estreno` no admite `null` | Webmaster (con lo que diga el DPD en T018); cambia el contrato `legal.schema.json` y data-model.md | T028, T031 |
| DECIDIR-7 | Fechas iniciales: `fecha_preparacion`, `fecha_situacion`, `fecha_ultima_revision` y el `actualizado` de cada página (H10) | Webmaster (plan, H10) | `datos.yml` (T007); front matter de T011, T014, T016 |
| DECIDIR-8 | Texto del aviso de enlaces externos de `/privacidad/` (`texts.legal.avisoEnlacesExternos`). Propuesta sin aprobar: «Algunos enlaces de esta web llevan a otros sitios, como el Genially del proyecto. Esos sitios tienen su propia política de privacidad y de cookies. Esta web no carga nada de ellos: solo te lleva allí si pulsas el enlace.» | Webmaster; visto bueno de la dirección (T017) | `src/lib/texts.js` y `texts.test.js` (T013, T014); `legal-pages.spec.js` (T013) |
| DECIDIR-9 | **Cerrado** (2026-12-09): `https://sedeagpd.gob.es`, dirección de referencia de la sede electrónica de la AEPD (resolución BOE-A-2010-4854, art. 3). En T014, el webmaster abre la URL antes de usarla | Webmaster | `src/legal/privacidad.md` (T014) |
| DECIDIR-10 | **Cerrado** (enmienda 2026-12-20): no se nombra suplente; la web la mantiene el webmaster del centro, por cargo, y si falta, quien la dirección nombre webmaster; el COFOTAP deja de ser el suplente previsto; `MANTENEDORES_WEB` lleva la cuenta de quien mantiene la web (T004). Antes: **cerrado en parte** (confirmado por el webmaster, 2026-12-09): el suplente es el COFOTAP del centro (por cargo). Sigue pendiente su cuenta de GitHub (T003, T004) y, con ella, `MANTENEDORES_WEB` (H4) | Centro / webmaster (plan, H4) | T003, T004, T022 |
| DECIDIR-11 | **Cerrado** (2026-12-09): el visto bueno lo da el webmaster del centro por delegación escrita de la dirección (una sola vez, para todos los textos legales); el webmaster lo anota en la PR como comentario: «Visto bueno del webmaster del centro, por delegación de la dirección (correo del AAAA-MM-DD), AAAA-MM-DD». Cómo se anota el visto bueno en la PR sin datos personales (H11) | Webmaster / dirección (plan, H11) | T017 |
| DECIDIR-12 | **Cerrado** (2026-12-09): registros de acceso del proxy desactivados (`TRAEFIK_ACCESSLOG=false`); se comprueban tras cada actualización o reinicio de Traefik (T002, T022). Resultado del proxy de Easypanel (H6 de la 002) | Quienes gestionan el VPS (plan, H6) | T002; prosa de «Si visitas la web» (T014) |
| DECIDIR-13 | Qué guarda Pages CMS como «datos técnicos de la sesión» (H9) | Ensayo 001-T030 (plan, H9) | T029; `privacidad.md` |
| DECIDIR-14 | Aspecto de las páginas legales en el diseño D (la guía no las describe): propuesta, `div.legal` como la tarjeta «Fuentes» (blanca, borde 3 px tinta, radio 18 px) y los enlaces del pie como las pastillas que ya da `nav a`; alternativa, texto sobre el papel sin tarjeta y enlaces del pie subrayados sin pastilla | Webmaster (la comisión eligió el diseño D, ESTADO 2026-12-04) | `src/assets/css/main.css` (T010) |
| DECIDIR-15 | **Cerrado** (2026-12-09): la comisión confirma la alternativa del Genially («Puedes pedir su contenido en otro formato por el canal de contacto de accesibilidad.»). Alternativa del Genially que la comisión puede cumplir (entrada `falta-de-conformidad` de `contenido_no_accesible`; T007) | Decide la comisión; aprueba la dirección en T017 | `src/legal/datos.yml` (T007, T031) |

## Notes

- `.specify/extensions.yml` no existe: no hay ganchos `before_tasks` ni `after_tasks`.
- El implementador no hace commits: el webmaster revisa el diff y hace commit, push y PR.
- Las tareas [MANUAL · webmaster] no las ejecuta el implementador; la sesión principal recoge
  sus resultados en ESTADO.md y en los ADR.
- Ninguna tarea trata datos de visitantes ni de salud.
- La 001 usa `texts.porConfirmar` («Por confirmar») y la 002 `texts.legal.pendienteDeConfirmar`
  («Pendiente de confirmar»). Se decide en 001-T048 si se unifican o no; esta funcionalidad
  no toca los textos de la 001.
- **Para la fase 7** (revisión del PR #37, 2026-12-09; H1, H2 y la fecha de hoy de H7 ya
  están arreglados en ese PR):
  - H3: la regla de «pendiente» no detecta variantes con tilde («pendiénte»), con espacios
    o guiones («pend iente»), con caracteres invisibles o de ancho completo, ni se aplica
    a `centro.correo`, `canal_contacto.valor` ni `centro.web`.
  - H4: un texto hecho solo de U+200B (espacio de ancho cero) pasa como no vacío.
  - H5: `canal_contacto` sin `tipo` da dos errores (el segundo, de https://, confunde);
    arreglo de contrato: `required: ["tipo"]` dentro de cada `if`.
  - H6: falsos positivos de estreno (reglas más estrictas, falla con ruido): `meta` sin
    comillas, `name="googlebot"` o `content="none"`.
  - H7 (resto): no hay reglas para `fecha_situacion` ni `panel_comprobado` (fechas
    futuras o fuera de orden).
  - Si la imagen de 001-T023 solo ejecuta `npm run build`, la detección del estreno no
    actúa en producción (dentro de `build` no hay portada): vigilarlo en 001-T023.
- **Para la fase 7** (revisión de la PR #49, «estreno sin panel», 2026-12-11; ninguno bloqueante):
  - N1: `spec.md` sigue sin la enmienda en el caso límite del estreno, FR-020, FR-022,
    FR-024a, la aclaración que repite FR-022 y FR-011a (alternativa del panel sin
    condición); `quickstart.md` A6 tampoco vale ya para `tratamiento_editores`. Añadir
    «salvo con `panel_publicado: false` (enmienda 2026-12-10)».
  - N2: el ADR 0017 sigue diciendo «`--estreno`, ningún dato pendiente»: falta una
    actualización con la señal `panel_publicado` y quién la cambia (001-T040).
  - N3: `declaracion-accesibilidad.md`, «Compromiso y alcance»: «publicará los contenidos
    más adelante» deja de ser verdad con `panel_publicado: true`; revisarlo en 002-T029 o
    001-T040, o hacerlo condicional.
  - N4: `privacidad.md`, rama `true`: el resto de «Si editas» sigue en futuro; la
    Comprobación de 001-T040 debe incluir que no quede en futuro (002-T029 lo reescribe).
  - N5: entre 001-T037 (Pages CMS en el VPS) y 001-T040, la frase «esta web no trata ningún
    dato de las personas que la editan» podría dejar de ser verdad (FR-021): comprobarla
    en 001-T037 o matizarla.
  - N6: T005 y T006 describen `pendientes` con dos entradas y `--estreno` nombrando
    `panel_comprobado`; ahora tiene tres entradas y depende de `panel_publicado`.
  - N7: el orden de `src/legal/datos.yml` en «Ficheros compartidos» obliga a hacer T028
    tras T031 sin dependencia real: «T031 y, en cualquier orden respecto a ella, T028 →
    T029 → 001-T040».
  - N8: `specs/001-reto-octubre/tasks.md`, estrategia, paso 5: falta un punto antes de
    «la prueba de H16 (T024) se aplaza…».
  - N9 (decisión del webmaster): el aplazamiento de 001-T024 no cubre un fallo que solo ocurra
    en la compilación del Dockerfile en Easypanel tras un `comprobar` en verde; riesgo bajo
    con `noindex`.
  - Pruebas: sin e2e para el caso «panel publicado con datos del tratamiento pendientes»
    (el aviso `panelSinComprobar` y el «Pendiente de confirmar» de encargados): la fixture
    `pendientes` pasó a `panel_publicado: false`.
- **Para la fase 7** (revisión de la rama `tarea/002-decidir-3`, DECIDIR-3 y hallazgos de T026, 2026-12-14; ninguno bloqueante):
  - H-A: el nombre de la unidad de reclamaciones no aparece en la página del trámite 595 (contacto: «Servicio de Información y Registro»); lo confirma la dirección antes de T031 (anotado en T031). **Resuelto** (2026-12-20): <https://www.aragon.es/-/accesibilidad> («Última actualización: 09/07/2026») nombra al Servicio de Información y Documentación Administrativa para las reclamaciones de accesibilidad y el trámite n.º 595 como vía; el «Servicio de información y registro» es el bloque de contacto general del pie de aragon.es, no la unidad que tramita las reclamaciones. DECIDIR-3 cerrado por el webmaster del centro, por delegación de la dirección.
  - H-B: el partial `external-link.njk` deja un espacio antes del punto en «Para contactar con ella: … (sitio externo) .»; recortar espacios del include. **Resuelto** (rama `tarea/002-HB-espacio-enlace`, 2026-12-16): comentario `{#- … -#}` al final del partial y regla e2e en `common.spec.js`.
  - H-C: la primera frase de «Compromiso y alcance» tiene unas 38 palabras; partirla en dos (FR-004).
  - H-D: el primer párrafo de «Procedimiento de aplicación» repite la condición («si no te contestan… o si la respuesta no te convence») dos veces.
  - H-E: en `/privacidad/`, «la persona del Departamento» no dice qué Departamento; nombrarlo o usar `legal.centro.dependencia`.
  - H-F: líneas de tasks.md (fixtures y e2e de `/aviso-legal/`, T005 y T015) con el nombre antiguo del Departamento; el ADR 0017 no recoge `unidad_reclamaciones.url` (está en el contrato y en el data-model).
  - H-G: el caso «url http» de `check-legal.test.js` ya pasaba por `additionalProperties`; añadir `javascript:alert(1)` o `https://a b` y una aserción `:not([target])` en la e2e de `completo`.
  - H-H: `dependencia` es `const`: un cambio de nombre del Departamento obliga a enmendar esquema y contrato; la dirección confirma el nombre vigente (FR-024a).
- **Para la fase 7** (revisión de la rama `tarea/002-T019-aviso-revision`, grupo T019, 2026-12-14; ninguno bloqueante; 1 y 2 conviene verlos antes de T023):
  1. `revision-declaracion.yml`: si una cuenta de `MANTENEDORES_WEB` no es válida (o la variable lleva espacios: `gh` separa por comas sin recortar) o falta la etiqueta (T004), `gh issue create` falla y no se abre la incidencia (el trabajo sale en rojo). Propuesta: reintentar sin `--assignee` con un `::warning`; la guía (T022) fija el formato `cuenta1,cuenta2`, sin espacios ni `@`.
     - Visto en T023 (2026-12-21): con una cuenta no válida, `gh` crea la incidencia sin asignar y sale con error; la guía ya pide el formato. No hace falta cambiar el flujo.
  2. `despliegue.yml`: el paso «Aviso de revisión de la declaración» solo corre si pasan los anteriores (en local, `&&` al final de `comprobar`); una PR en rojo no muestra el aviso. Propuesta: `if: ${{ !cancelled() }}`.
  3. `check-review-date.js`, modo `issue` con error de lectura: sale vacío y el flujo dice «No toca avisar.», sin rastro. Propuesta: el motivo por stderr.
  4. `AGENTS.md` («Comprobaciones»): falta `aviso:revision` y `comprobar:cabeceras` dice «(último paso)», que ya no es verdad. La tabla de ficheros compartidos no asignaba `AGENTS.md` al grupo T019.
  5. `GITHUB_STEP_SUMMARY` recibe la línea en bruto `::warning title=…::…`; mejor solo el texto.
  6. Los mensajes `::warning` no escapan `%`, `\r` ni `\n` (`%25`, `%0D`, `%0A`); sin hueco de seguridad (se aplanan los saltos de línea).
  7. `parseIso` repite la validación de fechas de `src/lib/format.js`; valorar un analizador común.
  8. Pruebas: falta comprobar que el modo `issue` no escribe en `GITHUB_STEP_SUMMARY` y que un resumen no escribible sigue saliendo con 0 (el código lo cubre).
  9. M1 (mentor): la casilla «comprobar que el flujo programado está activo» vive dentro de la incidencia que ese mismo flujo crea; si GitHub lo desactiva a los 60 días, no hay incidencia. Llevarlo a la guía de 002-T022 como recordatorio fuera de GitHub.
- **Para la fase 7** (revisión de la rama `tarea/002-HB-espacio-enlace`, H-B, 2026-12-16; ninguno bloqueante):
  1. `tests/e2e/common.spec.js`, regla «enlaces externos»: solo mira el `nextSibling` directo del `<a>`; si el enlace va dentro de otro elemento en línea (`<strong><a>…</a></strong> .`), el caso se escapa. Hoy ninguna plantilla lo hace.
  2. La misma regla filtra por el literal «(sitio externo)» y no exige encontrar ningún enlace: si cambia `texts.sitioExterno`, pasaría en verde sin comprobar nada. Propuesta: afirmar que hay al menos un enlace en `/accesibilidad/`.
- **Para la fase 7** (revisión de la PR #63, mantenimiento por cargo y guía, 2026-12-21; los bloqueantes y los errores de la propia guía se corrigen en la PR, ver su informe):
  1. N7: tres sitios siguen hablando como antes de la enmienda 2026-12-20, sin nota: en este fichero, «Todo US4 va antes del estreno (001-T050)» (ahora T024 va después) y «T004 tras T003» (T003 ya está cerrada); en `specs/001-reto-octubre/tasks.md`, la guía del panel (001-T039) dice «a quien mantiene la web o a su suplente».
  2. N8: `ESTADO.md`, decisión del 2026-12-14 «DECIDIR-3 provisional… La dirección lo confirma antes de 002-T031», sin nota al lado; la corrige la decisión del 2026-12-20.
  3. N9: los ADR 0017 y 0019 y el comentario de `src/legal/datos.yml` no llevan la marca literal «enmienda 2026-12-20» (los ADR usan «Actualización (2026-12-20)», su forma habitual).
  4. N10: la guía (apartado 10, Traefik) dice qué comprobar pero no dónde se mira en Easypanel; lo hacen quienes gestionan el VPS (declarado como no comprobado en la PR).
  5. Segunda vuelta del revisor (2026-12-21): sugerencia para la guía, apartado 6 («Integrar»): decir que GitHub no exige la revisión independiente (la regla de `main` pide 0 aprobaciones) y que esa revisión se anota en la PR. Los otros cuatro hallazgos de la segunda vuelta (viñeta suelta, «Verás…» del paso 4, verificación en dos pasos como regla del centro, párrafo del aviso de revisión fuera de «Integrar») eran de la propia guía y se corrigieron en la PR.
- **Para la fase 7** (revisión de la PR #66, limpieza previa al estreno, 2026-12-21; ninguno bloqueante):
  - NB-3: T023: la «Comprobación» pide «una sola incidencia de la prueba» y el resultado registra dos (#64, sin asignar, y #65). El «Hecho cuando» se cumple tras corregir la variable; si el webmaster quiere, una nota que explique las dos.
  - NB-4: grupo T019, punto 1: el texto original dice que con una cuenta no válida «no se abre la incidencia» y la nota de T023 dice que se abre sin asignar. Marcar el punto 1 como resuelto o desestimado.
