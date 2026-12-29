---

description: "Lista de tareas de 001-reto-octubre (el reto del mes)"
---

# Tasks: El reto del mes (con el reto de octubre como ejemplo)

**Input**: Design documents from `/specs/001-reto-octubre/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

> Borrador del subagente `planificador` (fase 5, 2026-11-19), corregido el mismo día con
> las decisiones del webmaster (ramas por grupo, permisos mínimos de la GitHub App,
> lanzamiento sin anunciar y huecos N5 a N13) y, después, con los hallazgos de
> `/speckit-analyze` (C1, H1, M1 a M5, L1 a L3) y sus decisiones. No está aprobado:
> necesita el visto bueno del webmaster antes de la fase 6.

**Tests**: sí. La constitución (principio VII), el ADR 0014 y AGENTS.md («primero la
prueba o la comprobación; luego el código») las exigen. Las pruebas se escriben primero y
DEBEN fallar antes de implementar, dentro de la misma rama (ver «Ramas y commits»).

**Organization**: tareas agrupadas por historia de usuario. Orden pedido por el webmaster:
común (setup y fundacional) → US1 y US2 (P1) con el contenido escrito a mano en
`content/` → diseño visual (BLOQUEADO) → despliegue de la web → panel (US3) → US4, US5 →
cierre.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: la rama de esa tarea (o de su grupo) se puede hacer en paralelo con otras
  ramas: ficheros distintos y sin dependencias pendientes. En un grupo, el [P] va solo en
  la primera tarea y vale para la rama entera; dentro del grupo el orden es secuencial.
- **[Story]**: historia de usuario (US1…US5).
- **[MANUAL · webmaster]**: lleva secretos o cuentas. NO la hace el implementador. La tarea
  describe pasos y comprobación; ningún secreto se escribe en el repositorio, en
  `tasks.md`, en los registros ni en los mensajes.
- **[BLOQUEADA]**: no se empieza hasta que se cumpla la condición indicada.
- **(comprobación manual)**: la hace una persona; no lleva secretos.

Cada tarea indica: **Rama**, **Depende de**, **Ficheros**, **Hecho cuando** (criterio
comprobable) y **Comprobación** (la prueba o la orden que lo demuestra). Al terminar cada
rama, además: `npm run validar` y las comprobaciones de AGENTS.md en verde, `ESTADO.md`
actualizado y las tareas marcadas aquí (AGENTS.md, «Cómo se trabaja una tarea»).

**Revisión independiente antes de integrar (principio VII)**: al cierre de cada rama,
el webmaster revisa el diff y lo anota en la PR. Además, el subagente `revisor` revisa:
- en los puntos de control (MVP y cierre de cada historia), y
- en las PR que tocan `.github/workflows/`, `nginx/`, el control de commits de la app o el
  correo de aviso (T002, rama T013+T014, rama T022+T023, rama T031+T032, rama T033+T034 y
  rama T055+T056, ADR 0022).
Sus hallazgos se corrigen en la misma rama antes de integrar.

## Ramas y commits

- Ramas con tres cifras: `tarea/001-TNNN-descripcion` (decisión N13).
- **Pruebas e implementación van en la misma rama y la misma pull request**: una PR con
  pruebas en rojo no se puede integrar. Grupos con rama común:

  | Grupo | Rama |
  |---|---|
  | T005 + T008 | `tarea/001-T005-formato` |
  | T006 + T009 | `tarea/001-T006-validador` |
  | T007 + T010 | `tarea/001-T007-capa-de-datos` |
  | T013 + T014 | `tarea/001-T013-comprobaciones` |
  | T015 + T016 + T017 | `tarea/001-T015-reto-del-mes` |
  | T018 + T019 | `tarea/001-T018-materiales` |
  | T022 + T023 | `tarea/001-T022-imagen-y-nginx` |
  | T025 + T027 | `tarea/001-T025-pages-yml` |
  | T031 + T032 | `tarea/001-T031-control-commits-app` |
  | T033 + T034 | `tarea/001-T033-correo-aviso` |
  | T055 + T056 (ADR 0022) | `tarea/001-T055-endurecer-control-commits` |
  | T042 + T043 + T044 | `tarea/001-T042-calendario` |
  | T045 + T046 | `tarea/001-T045-enlace-genially` |

  Las demás tareas de código tienen su propia rama. El grupo T013 + T014 no es de
  pruebas e implementación: va junto porque T013 cambia `validar` a `_site/**` y, sin
  la compilación que añade T014 a Actions, la PR saldría en rojo (hallazgo H1).
- Dentro de cada rama de grupo de pruebas e implementación: **primer commit** con las
  pruebas, comprobadas en rojo en local; **después**, la implementación; la PR se abre
  con todo en verde.
- **Commits (decisión N12)**: el implementador no hace commits. El webmaster revisa el diff y
  hace el commit, el push y la PR. «Primer commit» significa que el implementador deja
  las pruebas en rojo listas, el webmaster las confirma y hace ese commit, y después el
  implementador sigue con la implementación. Ya está recogido en AGENTS.md.
- **Ramas de ensayo** (`ensayo/h16` en T024 y `ensayo/panel` en T030): se borran al
  acabar. Es una excepción a «no borres ramas remotas» que autoriza el webmaster y que la
  sesión principal escribe en AGENTS.md (hallazgo M2).
- Las ramas `tarea/…` no lanzan Actions al hacer push (el flujo solo escucha `push` a
  `main` y `pull_request`), así que el commit en rojo no se ve en Actions; la PR se
  comprueba con el último commit.

## Path Conventions

Proyecto único en la raíz del repositorio (plan.md, «Project Structure»): `content/` (lo
edita la comisión), `schemas/`, `scripts/`, `src/`, `tests/unit/`, `tests/e2e/`,
`tests/fixtures/`, `nginx/`, `.pages.yml`, `docs/`.

Convenciones confirmadas por el webmaster (N7 a N9):
- `CONTENT_DIR`: carpeta de contenido (por defecto `content`), ya prevista en el plan.
- `OUTPUT_DIR`: carpeta de salida de Eleventy (por defecto `_site`). Las fixtures se
  compilan a `_site-fixtures/<nombre>/`.
- Fixtures (contenido INVENTADO y evidente): `tests/fixtures/completo/`,
  `tests/fixtures/pendientes/`, `tests/fixtures/sin-reto-en-curso/` y
  `tests/fixtures/sin-reto-ni-anuncio/`, cada una con la misma forma que `content/`.
- Formatos (N8): tamaño en base 1024, KB sin decimales y MB con un decimal y coma
  («850 KB», «1,2 MB»); fechas de las semanas «del <fecha desde> al <fecha hasta>» con el
  formato largo («del lunes, 12 de octubre de 2026 al viernes, 23 de octubre de 2026»);
  `h1` de la página de un reto «Reto de <mes> de <año>: <tema>» y, si el reto no tiene
  tema (reto de un curso anterior), «Reto de <mes> de <año>», sin dos puntos (nota del
  webmaster, 2026-12-02); títulos de página
  «Inicio», «Reto de <mes> <curso>», «Calendario del curso <curso>» y «Página no
  encontrada», seguidos de « · Comisión de Salud · IES Río Arba».
- Navegación (N9): `nav` con «Inicio» y «Calendario»; pie mínimo.
- Hasta el estreno (N6, ADR 0016 «Lanzamiento sin anunciar»): todas las páginas llevan
  `<meta name="robots" content="noindex">` (T012) y nginx envía la cabecera
  `X-Robots-Tag: noindex` (T023, hallazgo L3); la dirección no se anuncia; T050 quita
  las dos como último paso.
- Materiales (M7): PNG y JPG solo en materiales de tipo `cartel` o `infografia`; los de
  tipo `documento`, `ficha` y `justificante`, solo PDF. Lo impone el validador; el panel
  no puede restringir la extensión según el tipo (contracts/panel-pages-cms.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Node 26, dependencias fijadas y flujo de Actions al día.

- [x] T001 Fijar Node 26.13.1 y las dependencias del plan en `package.json`, `package-lock.json`, `.nvmrc` y `.gitignore`
  - **Rama**: `tarea/001-T001-node-y-dependencias` · **Depende de**: —
  - **Objetivo**: dejar el proyecto con las versiones exactas de research.md (tabla de versiones) y ADR 0006, 0007, 0008, 0013 y 0014.
  - **Ficheros**: `.nvmrc` (`26.13.1`), `package.json` (`"type": "module"`, `engines.node` con 26.13.1, `dependencies`: `@11ty/eleventy` 3.1.8, `yaml` 2.9.1, `ajv` 8.20.0, `ajv-formats` 3.0.1; `devDependencies`: `html-validate` 11.21.1, `linkinator` 8.1.0, `@playwright/test` 1.65.1, `@axe-core/playwright` 4.14.0, `@lhci/cli` 0.16.1; todas sin `^` ni `~`), `package-lock.json`, `.gitignore` (añade `_site/`, `_site-fixtures/`, `test-results/`, `playwright-report/`, `.lighthouseci/`).
  - **Antes de instalar**: comprobar en el registro de npm que cada versión sigue siendo la última estable (`/latest`). Si alguna ha cambiado desde el 2026-11-11, PARAR y avisar: hay que leer las notas y actualizar su ADR (AGENTS.md, «Mantenibilidad»). No tocar el script `validar` ni `site/` en esta tarea.
  - **Hecho cuando**: `npm ci` termina sin errores con Node 26.13.1 y `package.json` no tiene rangos.
  - **Comprobación**: `node --version` → `v26.13.1`; `npm ci` (código 0); `npm ls --depth=0` muestra las 9 versiones exactas; `grep -E '"[\^~][0-9]' package.json` no devuelve nada; `npm run validar` sigue en verde (aún valida `site/`).

- [x] T002 Pasar el flujo `.github/workflows/despliegue.yml` a Node 26 y fijar las versiones de `actions/checkout`, `actions/setup-node` y `actions/upload-artifact` (H18, N11)
  - **Rama**: `tarea/001-T002-actions-node-26` · **Depende de**: T001
  - **Objetivo**: ADR 0007 («`.github/workflows/despliegue.yml` pasa a Node 26») y decisión N11 (`actions/upload-artifact` es una acción oficial de GitHub; se fija y se anota aquí para usarla en T014).
  - **Ficheros**: `.github/workflows/despliegue.yml` (solo `node-version-file: .nvmrc` en lugar de `node-version: 22`, y la versión de `checkout` y `setup-node`; `upload-artifact` aún no se usa). Propuesta de actualización en `docs/decisiones/0007-compilacion-y-servidor.md` con las versiones de las tres acciones y sus fuentes, que confirma el webmaster.
  - **Hecho cuando**: las tres acciones tienen su última versión estable comprobada en su página de versiones de GitHub (fuente anotada, notas leídas buscando cambios incompatibles) y el flujo usa Node 26.13.1.
  - **Comprobación**: el flujo «Comprobar y desplegar» de la PR de esta rama sale en verde y su registro muestra `Node.js v26.13.1`; la propuesta de ADR lista las tres versiones con su fuente.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR (toca `.github/workflows/`).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: esquemas, validador, capa de datos, contenido real de partida, esqueleto de
Eleventy y todas las comprobaciones automáticas en local y en Actions.

**⚠️ CRITICAL**: ninguna historia empieza hasta terminar esta fase.

- [x] T003 [P] Copiar los contratos JSON Schema a `schemas/curso.schema.json`, `schemas/reto.schema.json` y `schemas/sitio.schema.json`
  - **Rama**: `tarea/001-T003-esquemas` · **Depende de**: T001
  - **Objetivo**: ADR 0008 («un JSON Schema por tipo de fichero, en `schemas/`, copia de `specs/001-reto-octubre/contracts/`»).
  - **Hecho cuando**: los tres ficheros son copia idéntica de `specs/001-reto-octubre/contracts/*.schema.json`.
  - **Comprobación**: `diff specs/001-reto-octubre/contracts/reto.schema.json schemas/reto.schema.json` (y los otros dos) sin diferencias. La compilación en modo estricto se prueba en T006.

- [x] T004 [P] Crear el contenido inventado de pruebas en `tests/fixtures/completo/`, `tests/fixtures/pendientes/`, `tests/fixtures/sin-reto-en-curso/` y `tests/fixtures/sin-reto-ni-anuncio/`
  - **Rama**: `tarea/001-T004-fixtures` · **Depende de**: T001
  - **Objetivo**: cubrir los casos límite de la especificación sin tocar `content/` (ADR 0014). Cada carpeta tiene `curso.yml`, `sitio.yml`, `retos/*.yml` y, si hace falta, `materiales/`. Todo inventado y evidente («Reto de prueba inventado», «Patio de ejemplo», URLs `https://example.org/…`); ningún dato real de personas.
  - **Contenido mínimo**:
    - `completo`: un reto `publicado` y `en_curso` de `noviembre` con todos los campos (pasos, 2 fuentes con `url`, `desde`/`hasta` en los tres retos, motriz con fecha, hora y lugar, `adaptado_por_etapas: true`), un material de cada `tipo` con fichero pequeño (≤ 50 KB, inventados, en `materiales/2026-2027-noviembre/`: PDF para `documento`, `ficha` y `justificante`; PNG para el `cartel` y JPG para la `infografia`, para cubrir la regla M7), una infografía con `version_texto`, un texto con `<script>alert(1)</script>` y `<b>negrita</b>` dentro de una descripción (para la prueba de escape) y un reto `borrador` de `diciembre` incompleto y sin fuentes.
    - `pendientes`: reto `publicado` y `en_curso` con `motriz.descripcion`, `fecha`, `hora` y `lugar` vacíos en las tres formas aceptadas (`""`, `null` y ausente, research R1), `tutoria.nombre` y `familia.nombre` vacíos, materiales sin `archivo`, sin `desde`/`hasta`, y en `curso.yml` el `tema` de un mes SIN reto publicado vacío.
    - `sin-reto-en-curso`: `en_curso` vacío, `proximo_mes: enero`, retos `publicado` de `octubre` y `noviembre` (el último publicado es `noviembre`) y un `borrador`.
    - `sin-reto-ni-anuncio`: `en_curso` y `proximo_mes` vacíos y ningún reto publicado.
  - **Hecho cuando**: existen las cuatro carpetas con ese contenido y siguen los contratos de `specs/001-reto-octubre/contracts/` y `data-model.md`.
  - **Comprobación**: revisión de que no hay datos reales (`grep -ri '@' tests/fixtures` solo devuelve direcciones `example.org`); `du -k tests/fixtures/*/materiales/*/*` ≤ 50 por fichero. La validez se demuestra en el grupo T006 + T009 (las fixtures son los casos válidos).

- [x] T005 [P] Escribir las pruebas unitarias del formato en español en `tests/unit/format.test.js` (en rojo)
  - **Rama**: `tarea/001-T005-formato` (grupo T005 + T008; primer commit) · **Depende de**: T001
  - **Objetivo**: fijar con `node:test` el comportamiento de `src/lib/format.js` (plan, «Source Code»): `Intl`, sin dependencias.
  - **Interfaz que fijan las pruebas** (ESM, exports con nombre desde `src/lib/format.js`):
    - `formatDate(isoDate: string) => string`: `'2026-10-09'` → «viernes, 9 de octubre de 2026».
    - `formatTime(hhmm: string) => string`: `'11:30'` → «11:30».
    - `formatFileType(archivo: string) => string`: recibe la ruta tal como viene en el campo `archivo` del contenido y compara la extensión sin distinguir mayúsculas; `'/materiales/2026-2027-noviembre/ficha-prueba.pdf'` → «PDF», `…/cartel-prueba.png` → «Imagen PNG», `…/infografia-prueba.jpg`, `….jpeg` y `….JPG` → «Imagen JPG».
    - `formatFileSize(bytes: number) => string`: `870400` → «850 KB»; `1258291` → «1,2 MB» (N8).
    - `formatWeekRange(desde: string, hasta: string) => string`: mismo formato de fecha que `formatDate`; `'2026-10-12'`, `'2026-10-23'` → «del lunes, 12 de octubre de 2026 al viernes, 23 de octubre de 2026» (N8).
    - `yearForMonth(curso: string, mes: string) => number`: `mes` es un valor del esquema (`octubre`…`junio`); `('2026-2027', 'octubre' | 'noviembre' | 'diciembre')` → 2026; `('2026-2027', 'enero'…'junio')` → 2027. No se prueba ningún valor fuera del esquema (el validador no lo admite).
    - `toParagraphs(text: string) => string[]`: separa por líneas en blanco y devuelve los párrafos sin vacíos.
  - **Casos**: fecha `2026-10-09` → «viernes, 9 de octubre de 2026»; hora `11:30` → «11:30»; formato por extensión: `pdf` → «PDF», `png` → «Imagen PNG», `jpg`/`jpeg`/`JPG` → «Imagen JPG»; tamaño `870400` bytes → «850 KB» y `1258291` → «1,2 MB» (N8); rango de semana `2026-10-12`/`2026-10-23` → «del lunes, 12 de octubre de 2026 al viernes, 23 de octubre de 2026» (N8); año del mes dentro del curso (`2026-2027`: octubre a diciembre → 2026, enero a junio → 2027); texto en párrafos: un texto con líneas en blanco → lista de párrafos sin vacíos.
  - **Hecho cuando**: las pruebas existen y fallan porque `src/lib/format.js` no existe.
  - **Comprobación**: `node --test tests/unit/format.test.js` falla con «Cannot find module» (o equivalente), en local, antes del primer commit.

- [x] T006 [P] Escribir las pruebas unitarias del validador en `tests/unit/validate-content.test.js` y `tests/unit/check-schemas-sync.test.js` (en rojo)
  - **Rama**: `tarea/001-T006-validador` (grupo T006 + T009; primer commit) · **Depende de**: T003, T004
  - **Objetivo**: FR-014, ADR 0008 y quickstart A2. Interfaz que fijan las pruebas: `validateContent(contentDir)` de `scripts/validate-content.js` devuelve `{ errors: [{ file, field, message }] }`; como orden, imprime los errores y sale con código 1, o imprime «Contenido correcto» y sale con 0. Las rutas de `en_curso` (y cualquier otra que empiece por `content/`) se resuelven contra `CONTENT_DIR`, quitando el prefijo `content/`; así las fixtures funcionan con CONTENT_DIR=tests/fixtures/<nombre>.
  - **Detalles de la interfaz**:
    - `scripts/validate-content.js` es ESM y exporta `export async function validateContent(contentDir)`. Funciona como orden solo si `import.meta.main`: imprime un error por línea con el formato `<file> · <field>: <message>` por la salida de error y sale con 1; sin errores, imprime «Contenido correcto» por la salida estándar y sale con 0.
    - `file`: ruta relativa a `contentDir`, con `/`. `field`: ruta del campo en notación de JavaScript con índices desde 0 (`curso`, `meses[3].tema`, `materiales[2].archivo`); si el error es del fichero entero (YAML ilegible), `field` es `""`. `message`: solo qué corregir, en español, sin fichero, sin campo y sin comillas invertidas.
    - Un error por campo: ningún par `file` + `field` se repite en el resultado.
    - Reglas entre ficheros: con un `mes` repetido en el mismo `curso`, el error va en el fichero que va después por orden alfabético de su ruta (el de `sort()` de JavaScript, por unidades de código) y su `message` nombra el otro fichero; los errores de `en_curso` van en el fichero que contiene `en_curso`, con `field` `en_curso`.
    - `scripts/check-schemas-sync.js` es ESM y exporta `export async function checkSchemasSync(schemasDir, contractsDir)`, que devuelve `{ mismatches: [<nombre de fichero>, …] }`: esquemas que faltan en uno de los dos lados o que no son idénticos byte a byte. Solo compara los ficheros `*.schema.json` de las dos carpetas (contracts/ tiene además .md y ejemplos/). Como orden (solo si `import.meta.main`, con `schemas` y `specs/001-reto-octubre/contracts`), imprime cada nombre y sale con 1, o imprime «Esquemas sincronizados» y sale con 0. Sus pruebas van en `tests/unit/check-schemas-sync.test.js`: las carpetas reales no dan diferencias; una copia temporal con un byte cambiado y otra con un esquema borrado sí.
    - Un reto puede ser de un `curso` anterior al de `curso.yml` (los retos pasados siguen consultables). Las reglas que dependen de `curso.yml` (el `tema` de su mes) solo se aplican a los retos de su mismo `curso`; `mes` único y `motriz.fecha` se comprueban con el `curso` del propio reto.
    - Las reglas entre campos y entre ficheros solo se aplican a valores que ya pasan el esquema; así, un dato mal formado da un solo error.
  - **Casos válidos**: las cuatro fixtures de T004; los tres esquemas compilan con `ajv` en modo estricto; un campo opcional `""`, `null` o ausente cuenta como vacío.
  - **Casos que DEBEN fallar** (cada uno da exactamente un error y la prueba comprueba su `file` y su `field`; el texto de `message` solo se compara literalmente en los tres mensajes de patrón de T009 y en los de M7; se generan copiando una fixture a una carpeta temporal y modificándola, sin añadir ficheros grandes al repositorio):
    - `curso`: no cumple `^\d{4}-\d{4}$` o «el segundo año es el primero + 1» no se cumple.
    - `meses`: no son «exactamente 9, en el orden de octubre a junio, sin repetir»; `tema` > 80.
    - `en_curso`: el fichero no existe, es de otro `curso` o su `estado` no es `publicado` (ADR 0011).
    - Reto: `mes` repetido en el mismo `curso` («único por `curso`»); `estado` fuera de `borrador`/`publicado`; `nombre` > 80; `objetivo` > 600; `descripcion` > 1 500; `pasos` con más de 10 o un paso > 200; `publicado` sin `fuentes` («≥ 1 si `publicado`»); `publicado` con el `tema` de su mes vacío; fuente con `titulo` > 200 o `url` que no empieza por `https://` o > 300; `publicado` sin `objetivo` (ADR 0011: lo publicado tiene todos sus obligatorios).
    - Retos: `motriz.nombre` vacío en un `publicado`; `descripcion` > 1 200; solo uno de `desde`/`hasta` («las dos o ninguna»); `hasta` < `desde`; fecha imposible `2026-02-30`; más de 10 materiales.
    - Motriz: `fecha` fuera del curso («del 1 de septiembre del primer año al 30 de junio del segundo»); `hora` `25:00` (patrón `^([01]\d|2[0-3]):[0-5]\d$`) con el mensaje «Escribe la hora así: 11:30»; `lugar` > 120.
    - Material: `titulo` > 120; `tipo` o `destinatario` fuera de sus valores; `archivo` que no empieza por `/materiales/`, contiene `..`, no existe en `<CONTENT_DIR>/materiales/…`, tiene extensión distinta de `pdf`, `png`, `jpg`, `jpeg` (mayúsculas o minúsculas) o pesa más de 10 MB (10 MB = 10 485 760 bytes: un fichero de exactamente 10 485 760 bytes pasa y uno de 10 485 761 falla; el fichero de prueba se crea en la carpeta temporal con `fs.truncate` y no se versiona); infografía sin `version_texto` o con más de 3 000; una `ficha` (y también un `documento` y un `justificante`) con `archivo` `.png`, `.jpg` o `.JPEG` falla con el mensaje que corresponda al tipo: «Una ficha solo puede ser PDF. PNG y JPG solo para carteles e infografías.», «Un documento solo puede ser PDF. PNG y JPG solo para carteles e infografías.» o «Un justificante solo puede ser PDF. PNG y JPG solo para carteles e infografías.» (M7). Caso válido: un `cartel` en PNG y una `infografia` en JPG pasan. Una `ficha` con `archivo` `.PDF` (mayúsculas) pasa.
    - `sitio.yml`: `genially.nombre` vacío o > 80; `genially.url` sin `https://` o > 300.
    - Borrador incompleto sin fuentes: NO falla (ADR 0011).
  - **Hecho cuando**: las pruebas de los dos ficheros existen y fallan porque los módulos no existen.
  - **Comprobación**: `node --test tests/unit/validate-content.test.js tests/unit/check-schemas-sync.test.js` falla por módulo inexistente, en local, antes del primer commit.

- [x] T007 [P] Escribir las pruebas unitarias de los datos derivados en `tests/unit/content-data.test.js` (en rojo)
  - **Rama**: `tarea/001-T007-capa-de-datos` (grupo T007 + T010; primer commit) · **Depende de**: T004 y, para cerrar la rama, T008
  - **Objetivo**: fijar con `node:test` `loadSite(contentDir)` de `src/lib/content.js` según data-model.md («Derivado», «Fijo», «Relaciones», «Estados») y lo que consumen las plantillas (contracts/paginas-web.md; T016, T017, T019, T043, T044, T046). Las plantillas acceden a todo por `site.…` (nombre del fichero `src/_data/site.js`).
  - **Interfaz que fijan las pruebas**:
    - `src/lib/content.js` es ESM y exporta `export async function loadSite(contentDir)`. Es asíncrona porque lee ficheros y hace `stat` de los materiales. Lee `<contentDir>/curso.yml`, `<contentDir>/sitio.yml` y los `*.yml` de `<contentDir>/retos/` (si `retos/` no existe, no hay retos). Una ruta relativa en `contentDir` se resuelve desde `process.cwd()` (comportamiento normal de `node:fs`).
    - Qué NO hace: no valida (lo hace `scripts/validate-content.js` antes de compilar; `loadSite` da por bueno el contenido); no lanza por datos vacíos (ni sin retos, ni sin `en_curso`, ni sin `proximo_mes`); no escapa HTML (lo hace Nunjucks); no escribe «Por confirmar», «Por anunciar», «Disponible próximamente» ni el texto de situación («Reto en curso» / «Reto de <mes> de <año>. No es el reto en curso.»): los ponen las plantillas (data-model «Convenciones», paginas-web.md). Si falta un fichero de material, el error de `fs` se propaga (el validador lo impide antes).
    - Nombres: propiedades del dominio en español y camelCase (AGENTS.md, «Lenguaje del dominio»); los campos YAML con guion bajo pasan a camelCase (`en_curso` → `enCurso`, `proximo_mes` → `proximoMes`, `adaptado_por_etapas` → `adaptadoPorEtapas`, `version_texto` → `versionTexto`). Un texto ya preparado para mostrar termina en `Texto` (`fechaTexto`, `fechasTexto`, `destinatarioTexto`); el valor crudo conserva su nombre.
    - Vacíos, una sola forma por tipo: un texto o una fecha opcional `""`, `null`, ausente o solo con espacios → `null`; los textos con valor se devuelven tal cual (sin recortar). Una lista (`pasos`, `fuentes`, `materiales`) vacía o ausente → `[]`. Un sí/no ausente o vacío → `false`.
    - Textos largos en párrafos: `descripcion` (del reto del mes y de cada reto) y `versionTexto` se devuelven como lista de párrafos con `toParagraphs` de `src/lib/format.js`; si no queda ningún párrafo, `null`. `objetivo` se devuelve como texto.
    - Objeto devuelto (exactamente estas claves):
      - `curso`: el `curso` de `curso.yml` (texto).
      - `genially`: `{ nombre, url }` de `sitio.yml`, tal cual.
      - `retos`: lista de los retos `publicado` (los `borrador` no aparecen en ninguna parte del resultado), ordenados por `curso` (de menor a mayor) y dentro de cada curso de octubre a junio (no por orden alfabético).
      - `enCurso`: el reto de `en_curso` (el MISMO objeto que está en `retos`, comparable con `===`) o `null` si `en_curso` está vacío. `en_curso` se resuelve contra `contentDir` quitando el prefijo `content/`, como el validador: `content/retos/2026-2027-noviembre.yml` → `<contentDir>/retos/2026-2027-noviembre.yml`.
      - `proximoMes`: `{ mes, tema }` solo si `enCurso` es `null` y `proximo_mes` tiene valor; `tema` es el de ese mes en `curso.yml` o `null`. En cualquier otro caso, `null`.
      - `ultimoPublicado`: de los retos de `retos` con el mismo `curso` que `curso.yml`, el que tiene el mes más tardío de octubre a junio (el mismo objeto que en `retos`); `null` si no hay ninguno. Se calcula también cuando hay reto en curso.
      - `calendario`: 9 elementos, en el orden de `meses` de `curso.yml` (octubre a junio), cada uno exactamente `{ mes, tema, url, esEnCurso }`: `tema` o `null`; `url` del reto publicado de ese `curso` y `mes`, o `null` si no lo hay; `esEnCurso` `true` solo en el mes de `enCurso`.
    - Cada reto de `retos` (exactamente estas claves): `curso`, `mes`, `anio` (número, con `yearForMonth(curso, mes)`), `tema` (el del mes en `curso.yml` solo si el reto es del mismo `curso`; si no, o si está vacío, `null`), `url` (`/retos/<curso>/<mes>/`), `esEnCurso` (`true` solo si es `enCurso`; no se llama `enCurso` para no confundirlo con `site.enCurso`), `nombre`, `objetivo`, `descripcion` (párrafos), `pasos` (lista de textos, en orden), `fuentes` (lista de `{ titulo, url }`, `url` o `null`), `motriz`, `tutoria`, `familia`. No se exponen `estado` ni la ruta del fichero.
    - Parte común de `motriz`, `tutoria` y `familia` (exactamente estas claves, más las propias de cada tipo): `tipo` (`'motriz'`, `'tutoria'` o `'familia'`), `nombre`, `semana`, `paraQuien`, `descripcion` (párrafos o `null`), `desde`, `hasta` (crudos, `AAAA-MM-DD` o `null`, para un posible `<time datetime>`), `fechasTexto` (`formatWeekRange(desde, hasta)` si están las dos; si no, `null`), `materiales`.
      - `nombre`: motriz, el suyo (obligatorio); tutoría y familia, el suyo o, si está vacío, «Reto de tutoría» / «Reto en familia» (data-model, «Reto»).
      - Textos fijos de data-model: `semana` «1.ª semana» / «2.ª y 3.ª semanas» / «Última semana»; `paraQuien` «Todo el centro» / «Cada grupo con su tutor/a» / «El alumnado con su familia, en casa».
      - Solo `motriz`, además: `fecha` (cruda o `null`), `fechaTexto` (`formatDate(fecha)` o `null`), `hora` (`HH:MM` o `null`), `lugar` (o `null`), `recreo` «En el recreo» y `autoria` «Lo ha diseñado alumnado de 2.º de Bachillerato» (FR-003).
      - Solo `tutoria`, además: `adaptadoPorEtapas` (`true`/`false`) y `avisoEtapas`: si es `true`, «Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a» (FR-030); si no, `null`.
    - Cada material (exactamente estas claves): `titulo`, `tipo`, `destinatario` (crudo), `destinatarioTexto` (`alumnado` → «Alumnado», `familias` → «Familias», `tutores` → «Tutor/a», `todo-el-centro` → «Todo el centro», FR-008), `archivo` (la ruta tal cual, que sirve como `href` porque T012 copia `materiales/` a la salida; o `null`), `formato` (`formatFileType(archivo)` o `null`), `tamano` (`formatFileSize` del tamaño real de `<contentDir>/materiales/<archivo sin el prefijo /materiales/>`, o `null`), `entrega` («Se entrega en papel o por la plataforma educativa, no a través de esta web» si `tipo` es `ficha` o `justificante`, tenga o no `archivo` (FR-011); si no, `null`), `versionTexto` (párrafos o `null`).
  - **Cómo se escriben las pruebas**: rutas de fixtures con `fileURLToPath(new URL('../fixtures/<nombre>/', import.meta.url))` (no dependen del directorio de trabajo); igualdad con `assert.deepStrictEqual`; las claves de cada objeto (sitio, reto, cada uno de los tres retos, material, elemento del calendario) se comparan con `Object.keys(x).sort()` frente a las listas de arriba. Los tamaños se comparan con `formatFileSize((await fs.stat(<fichero de la fixture>)).size)`, nunca con un número escrito a mano, salvo en el caso de la copia temporal agrandada. Las copias temporales se hacen con `fs.mkdtemp` en `os.tmpdir()` y `fs.cp(…, { recursive: true })`, se modifican reemplazando texto en el YAML y se borran al terminar con `t.after` (`fs.rm(…, { recursive: true, force: true })`); no se añade ningún fichero al repositorio.
  - **Casos** (contenido de T004):
    - `completo`: `curso` `'2026-2027'`; `genially` `{ nombre: 'Genially de prueba inventado', url: 'https://example.org/genially-de-prueba' }`; `retos` tiene un solo reto, `noviembre` (el `borrador` de `diciembre` no aparece en `retos`, ni como `url` en el calendario); ese reto: `anio` 2026, `tema` 'Tema de prueba de noviembre', `url` '/retos/2026-2027/noviembre/', `esEnCurso` `true`; `enCurso === retos[0]` y `ultimoPublicado === retos[0]`; `proximoMes` `null`; `calendario`: 9 meses en orden con `tema` 'Tema de prueba de <mes>', solo `noviembre` con `url` '/retos/2026-2027/noviembre/' y `esEnCurso` `true`, los demás `url` `null` y `esEnCurso` `false`.
      - Reto: `objetivo` 'Objetivo de prueba inventado: comprobar que la web muestra todos los campos de un reto completo.'; `descripcion` ['Descripción de prueba inventada del reto completo.']; 3 `pasos` en orden; 2 `fuentes` con su `url`.
      - `motriz`: `nombre` 'Reto motriz de prueba', `semana` '1.ª semana', `paraQuien` 'Todo el centro', `recreo` y `autoria` con sus textos, `fecha` '2026-11-13', `fechaTexto` 'viernes, 13 de noviembre de 2026', `hora` '11:30', `lugar` 'Patio de ejemplo', `desde` '2026-11-09', `hasta` '2026-11-13', `fechasTexto` 'del lunes, 9 de noviembre de 2026 al viernes, 13 de noviembre de 2026'.
      - `tutoria`: `nombre` 'Reto de tutoría de prueba', `semana` '2.ª y 3.ª semanas', `paraQuien` 'Cada grupo con su tutor/a', `adaptadoPorEtapas` `true` y `avisoEtapas` con el texto de FR-030; `descripcion` con 2 párrafos, el segundo con `<script>alert(1)</script>` y `<b>negrita</b>` literales (sin escapar); `fechasTexto` 'del lunes, 16 de noviembre de 2026 al viernes, 27 de noviembre de 2026'. `familia`: `nombre` 'Reto en familia de prueba', `semana` 'Última semana', `paraQuien` 'El alumnado con su familia, en casa'.
      - Materiales (objeto completo con `deepStrictEqual`): cartel → `formato` 'Imagen PNG', `destinatarioTexto` 'Todo el centro', `entrega` `null`, `versionTexto` `null`; documento → 'PDF', 'Tutor/a', `entrega` `null`; ficha → 'PDF', 'Alumnado', `entrega` con el texto de FR-011; infografía → 'Imagen JPG', 'Todo el centro', `entrega` `null`, `versionTexto` ['1. Primer punto de la infografía de prueba.', '2. Segundo punto de la infografía de prueba.', '3. Tercer punto de la infografía de prueba.']; justificante (en `familia`) → 'PDF', 'Familias', `entrega` con el texto de FR-011. En todos, `archivo` es la ruta tal cual ('/materiales/2026-2027-noviembre/…') y `tamano` el del fichero real.
    - `pendientes`: un reto, `octubre`, `esEnCurso` `true`, `enCurso === retos[0] === ultimoPublicado`; `proximoMes` `null`; en `calendario`, `diciembre` tiene `tema` `null` y `url` `null`. `motriz`: `descripcion`, `fecha`, `fechaTexto`, `hora`, `lugar`, `desde`, `hasta` y `fechasTexto` son `null` (las tres formas de vacío dan lo mismo). `tutoria.nombre` 'Reto de tutoría' (venía `""`), `familia.nombre` 'Reto en familia' (venía `null`); `tutoria.adaptadoPorEtapas` `false` y `avisoEtapas` `null`. Los cuatro materiales tienen `archivo`, `formato` y `tamano` `null` (venían `""`, `null` y ausente); la ficha y el justificante tienen `entrega` con su texto aunque no haya archivo. `fuentes` es `[{ titulo: 'Fuente de prueba inventada', url: null }]`.
    - `sin-reto-en-curso`: `retos` son `octubre` y `noviembre` en ese orden (los ficheros van alfabéticamente al revés) y sin el `borrador` de `diciembre`; los dos con `esEnCurso` `false`; `enCurso` `null`; `ultimoPublicado === retos[1]` y su `mes` es 'noviembre'; `proximoMes` `{ mes: 'enero', tema: 'Tema de prueba de enero' }`; en `calendario` tienen `url` solo `octubre` y `noviembre`, y ningún mes tiene `esEnCurso` `true`. `tutoria.nombre` 'Reto de tutoría', `familia.nombre` 'Reto en familia'; `pasos` `[]` y `materiales` `[]` en los tres retos (ausentes).
    - `sin-reto-ni-anuncio`: `retos` `[]`; `enCurso`, `proximoMes` y `ultimoPublicado` `null`; `calendario` con los 9 meses y su tema, todos con `url` `null` y `esEnCurso` `false`; `genially` como en `completo`.
    - Copias temporales (valores límite):
      - Reto de un curso anterior: copia de `sin-reto-en-curso` en la que `retos/2026-2027-octubre.yml` se renombra a `retos/2025-2026-mayo.yml` con `curso: "2025-2026"` y `mes: mayo` (ya no hay octubre de 2026-2027). Ese reto va el primero de `retos`, con `tema` `null`, `anio` 2026, `url` '/retos/2025-2026/mayo/' y `esEnCurso` `false`; `ultimoPublicado` sigue siendo `noviembre` de 2026-2027 (mayo va más tarde, pero es de otro curso); el `mayo` del `calendario` sigue con `url` `null`.
      - Próximo mes sin tema: copia de `sin-reto-en-curso` con `proximo_mes: diciembre` y el tema de diciembre `"   "` (solo espacios) → `proximoMes` `{ mes: 'diciembre', tema: null }` y el `diciembre` del `calendario` con `tema` `null`.
      - Próximo mes con reto en curso: copia de `completo` con `proximo_mes: enero` → `proximoMes` `null` (solo se usa si `en_curso` está vacío).
      - Tamaño real: copia de `completo` con `ficha-prueba.pdf` agrandado con `fs.truncate` a 1 258 291 bytes → el `tamano` de la ficha es '1,2 MB' (N8).
      - Sin carpeta `retos/`: copia de `sin-reto-ni-anuncio` sin `retos/` → `retos` `[]` y no lanza.
    - `src/_data/site.js`: con `process.env.CONTENT_DIR` apuntando a `tests/fixtures/completo` (ruta absoluta), `(await import('../../src/_data/site.js')).default()` devuelve un objeto con `curso` '2026-2027' y `enCurso.mes` 'noviembre'. La prueba restaura `CONTENT_DIR` al terminar.
  - **Hecho cuando**: las pruebas existen y fallan porque `src/lib/content.js` no existe.
  - **Comprobación**: `node --test tests/unit/content-data.test.js` falla por módulo inexistente, en local, antes del primer commit.

- [x] T008 Implementar el formato en español en `src/lib/format.js`
  - **Rama**: `tarea/001-T005-formato` (grupo T005 + T008; después del primer commit) · **Depende de**: T005
  - **Objetivo**: implementar la interfaz que fija T005 («Interfaz que fijan las pruebas») sin cambiarla: mismos nombres, firmas y sistema de módulos.
  - **Hecho cuando**: todas las pruebas de T005 pasan, sin dependencias nuevas (solo `Intl`).
  - **Comprobación**: `node --test tests/unit/format.test.js` en verde; PR del grupo en verde.

- [x] T009 Implementar el validador en `scripts/validate-content.js`, `scripts/check-schemas-sync.js` y los scripts `comprobar:contenido` y `comprobar:esquemas` en `package.json`
  - **Rama**: `tarea/001-T006-validador` (grupo T006 + T009; después del primer commit) · **Depende de**: T006
  - **Objetivo**: ADR 0008. Esquemas con `ajv` + `ajv-formats` (formato `date` completo) y reglas entre campos. Se usa `Ajv2020` de `ajv/dist/2020` (los esquemas son 2020-12), con `strict: true` y `allErrors: true`; el YAML se lee con el esquema por defecto de `yaml` (core), así que las fechas quedan como texto. Traduce los mensajes de `ajv` a uno por campo en español, sin repetirlos por los `anyOf` (research R3). Lee `CONTENT_DIR` (por defecto `content`). Los mensajes de patrón coinciden con los del panel: «Escribe la hora así: 11:30», «Escribe el curso así: 2026-2027», «La dirección debe empezar por https://». La regla M7 (solo PDF salvo `cartel` e `infografia`) está en `schemas/reto.schema.json` (copia de T003) y su mensaje es el de T006. `check-schemas-sync.js` implementa la interfaz que fija T006 y T013 lo añade a `comprobar`.
  - **Hecho cuando**: todas las pruebas de T006 pasan (los dos ficheros).
  - **Comprobación**: `node --test tests/unit/validate-content.test.js tests/unit/check-schemas-sync.test.js` en verde; `CONTENT_DIR=tests/fixtures/completo npm run comprobar:contenido` sale con 0 y «Contenido correcto»; `npm run comprobar:esquemas` sale con 0 y «Esquemas sincronizados»; PR del grupo en verde.

- [x] T010 Implementar la capa de datos en `src/lib/content.js` y `src/_data/site.js`
  - **Rama**: `tarea/001-T007-capa-de-datos` (grupo T007 + T010; después del primer commit) · **Depende de**: T007, T008
  - **Objetivo**: implementar la interfaz que fija T007 («Interfaz que fijan las pruebas») sin cambiarla: mismos nombres de exports y de propiedades, mismas formas de vacío y sistema de módulos.
  - **Detalles de la implementación**:
    - `src/lib/content.js` (ESM): lee el YAML con `parse` de `yaml` y su esquema por defecto (core), como el validador, así que las fechas quedan como texto; los ficheros de `retos/` se leen en orden de `sort()` y el orden final se calcula aparte (curso y mes). Usa las funciones de `src/lib/format.js` (`formatDate`, `formatWeekRange`, `formatFileType`, `formatFileSize`, `yearForMonth`, `toParagraphs`); no duplica su lógica. Los textos fijos (semana, para quién, recreo, autoría, entrega, aviso por etapas, nombres por defecto, texto de destinatario) están una sola vez, en constantes del módulo, copiados literalmente de data-model.md (actualizado en T016, PR #24: esas constantes se sustituyeron por `texts` de `src/lib/texts.js`, único sitio de los textos fijos; ver la «Interfaz» de T015, a). Funciones y variables internas en inglés (p. ej. `readYaml`, `emptyToNull`, `buildChallenge`, `buildMaterial`).
    - `src/_data/site.js` (ESM): `export default function () { return loadSite(process.env.CONTENT_DIR || 'content'); }`. Eleventy 3 acepta en `_data` un `export default` que es una función y espera su resultado (`await`), y los datos quedan en la clave `site` (nombre del fichero). La ruta relativa `content` se resuelve desde `process.cwd()`, que es la raíz del repositorio al ejecutar `npm run build` (y `CONTENT_DIR` relativo, como `tests/fixtures/completo`, también).
    - Sin dependencias nuevas: solo `yaml` (ya fijada en T001) y módulos de Node.
  - **Hecho cuando**: todas las pruebas de T007 pasan.
  - **Comprobación**: `node --test tests/unit/content-data.test.js` en verde; PR del grupo en verde.

- [x] T011 [P] Escribir a mano el contenido real de partida en `content/curso.yml`, `content/sitio.yml` y `content/retos/2026-2027-octubre.yml`
  - **Rama**: `tarea/001-T011-contenido-octubre` · **Depende de**: T009
  - **Objetivo**: los datos reales de octubre de spec.md, tal como están en `specs/001-reto-octubre/contracts/ejemplos/` (FR-005, FR-006). Lo pendiente de la comisión queda vacío (H7: descripción y lugar del motriz) y los materiales sin `archivo` (H8: no hay ficheros todavía). `content/materiales/2026-2027-octubre/` se crea vacío con un `.gitkeep`. La URL del Genially era la inventada del ejemplo (H6); la real se puso en T046 (PR #32, H6 resuelto el 2026-12-04).
  - **Hecho cuando**: los tres ficheros coinciden con los ejemplos (se pueden quitar los comentarios de HUECO, nunca los datos) y pasan la validación.
  - **Comprobación**: `npm run comprobar:contenido` sale con 0 y «Contenido correcto»; `diff` con los ejemplos solo muestra comentarios.

- [x] T012 Montar el esqueleto de Eleventy en `eleventy.config.js`, `src/_includes/layouts/base.njk`, `src/assets/css/main.css`, `src/404.njk` y el script `build` de `package.json`
  - **Rama**: `tarea/001-T012-esqueleto-eleventy` · **Depende de**: T009, T010
  - **Objetivo**: ADR 0006 y contracts/paginas-web.md («Reglas comunes a todas las páginas»).
  - **Ficheros y reglas**:
    - `eleventy.config.js`: entrada `src/`, salida `process.env.OUTPUT_DIR || '_site'`, Nunjucks con escape automático (nunca `safe` con texto de la comisión), copia de `<CONTENT_DIR>/materiales/` a `<salida>/materiales/`, filtros de `src/lib/format.js` (actualizado en T016, PR #24: `eleventy.config.js` ya no registra filtros ni importa `format.js`; las plantillas usan los valores `…Texto` de la capa de datos y `texts`; ver la «Interfaz» de T015, a).
    - `package.json`: `"build": "node scripts/validate-content.js && eleventy"` (la validación es el primer paso, ADR 0008).
    - `base.njk`: `<html lang="es">`, `<meta charset="utf-8">`, `viewport`, `<meta name="robots" content="noindex">` hasta el estreno (N6, ADR 0016; lo quita T050), `<title>` único con la forma «<Página> · Comisión de Salud · IES Río Arba», `header`, `nav` con nombre accesible y los enlaces «Inicio» y «Calendario» (N9; el de «Calendario» se añade en T043 para no dejar un enlace roto), un `main`, `footer` mínimo, «Saltar al contenido» como primer elemento enfocable, sin JavaScript, sin recursos externos.
    - `main.css`: solo lo funcional (foco visible, clase de texto para lectores de pantalla, estilos de impresión que ocultan `nav` y `footer`). El diseño visual va en T020 y T021.
    - `src/404.njk` → `/404.html`: `h1` «Página no encontrada» y enlace «Volver al inicio».
    - NO se cambia aún el script `validar`, ni `site/`, ni el `Dockerfile` (los cambian T013 y T023).
  - **Hecho cuando**: compila con las fixtures y con `content/`, el HTML generado es válido y todas las páginas llevan el `noindex`.
  - **Comprobación**: `CONTENT_DIR=tests/fixtures/completo npm run build` genera `_site/404.html`; `npx html-validate "_site/**/*.html"` 0 errores; `grep -L '<meta name="robots" content="noindex">' $(find _site -name '*.html')` no devuelve ningún fichero; con una copia de `tests/fixtures/completo` en una carpeta temporal y `hora: "25:00"`, `CONTENT_DIR=<temporal> npm run build` sale con código distinto de 0 y el mensaje en español, sin llegar a Eleventy.

- [x] T013 Crear los scripts de comprobación, sus configuraciones y la prueba común en navegador, y actualizar la sección «Comprobaciones» de `AGENTS.md`
  - **Rama**: `tarea/001-T013-comprobaciones` (grupo T013 + T014; ver «Ramas y commits», hallazgo H1) · **Depende de**: T002, T011, T012
  - **Objetivo**: ADR 0013 y 0014; plan, «Flujo de publicación y despliegue» (`npm run comprobar` = la misma secuencia que Actions). Decisión N10: esta tarea actualiza AGENTS.md (solo su sección «Comprobaciones»). Notas del webmaster del 2026-11-26: abajo, en «Interfaz de los scripts nuevos».
  - **Ficheros**:
    - `package.json`: `test` (`node --test tests/unit/`), `build` (`node scripts/clean-output.js && npm run comprobar:contenido && eleventy`), `build:fixtures` (`node scripts/build-fixtures.js`), `validar` (pasa de `site/**/*.html` a `_site/**/*.html` y `_site-fixtures/**/*.html`: valida la salida de Eleventy, no `site/`), `comprobar:caracteres` (`node scripts/check-invisible-chars.js`), `comprobar:enlaces` (`node scripts/check-links.js`), `comprobar:web`, `comprobar:rendimiento` y `comprobar` (en este orden: `comprobar:caracteres` → `comprobar:esquemas` → `comprobar:contenido` → `test` → `build` → `build:fixtures` → `validar` → `comprobar:enlaces` → `comprobar:web` → `comprobar:rendimiento`; T022 añade `comprobar:cabeceras` al final).
    - `linkinator.config.json`: solo `"recurse": true` y `"skip": ["^(?!http://127\\.0\\.0\\.1:)"]` (omite todo lo que no es el servidor local de linkinator, es decir, los enlaces externos). Qué carpetas se comprueban lo decide `scripts/check-links.js`.
    - `scripts/clean-output.js`, `scripts/build-fixtures.js`, `scripts/check-invisible-chars.js`, `scripts/serve-static.js` y `scripts/check-links.js`: interfaz abajo. Sin dependencias nuevas (módulos `node:` y `linkinator`, ya fijada en T001).
    - `tests/unit/clean-output.test.js`, `tests/unit/check-invisible-chars.test.js` y `tests/unit/serve-static.test.js`: casos abajo.
    - `playwright.config.js`: solo Chromium; un proyecto `real` (sirve `_site/`) y uno por fixture (sirve `_site-fixtures/<nombre>/`), cada uno con `scripts/serve-static.js`.
    - `tests/e2e/common.spec.js`: para CADA página HTML generada en cada proyecto: `lang="es"`, `<title>` termina en « · Comisión de Salud · IES Río Arba» y es único, un `h1`, encabezados sin saltos, `header`/`nav` con nombre/`main`/`footer`, primer Tab = «Saltar al contenido» y funciona, axe con `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y 0 infracciones, 0 cookies, 0 peticiones fuera del servidor local (`http://127.0.0.1:<puerto>`, donde escucha `serve-static.js`), sin `iframe` ni `form` (FR-011, FR-022), sin `<script>` (objetivo 0 KB de JS, ADR 0013). No comprueba el `noindex` (para que T050 pueda quitarlo sin tocar esta prueba).
    - `lighthouserc.json`: `staticDistDir: "_site"`, `maxAutodiscoverUrls: 0` y `staticDirFileDiscoveryDepth: 3` (las páginas `/retos/<curso>/<mes>/` están a profundidad 3 y el valor por defecto es 2: <https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md>), `numberOfRuns: 3`, emulación móvil por defecto y las aserciones del ADR 0013 tal cual (LCP ≤ 2 500 ms, FCP ≤ 1 800 ms, CLS ≤ 0,1, TBT ≤ 200 ms, documento ≤ 30 KB, CSS ≤ 20 KB, JS ≤ 10 KB, 0 fuentes, imágenes ≤ 100 KB, total ≤ 150 KB, 0 terceros). Sin `lhci upload` a ningún servidor; informes en `.lighthouseci/` (en Actions se guardan como artefacto en T014).
    - `AGENTS.md`, SOLO la sección «Comprobaciones»: sustituir «(Se añadirán aquí…)» por la lista de órdenes (`npm run comprobar` y cada script, con una línea de qué comprueba; `validar` valida `_site/` y `_site-fixtures/`), el requisito `npx playwright install chromium`, que las comprobaciones manuales de teclado, lector de pantalla y móvil están en `specs/001-reto-octubre/quickstart.md` (C), una línea con las variables `CONTENT_DIR` (carpeta de contenido, por defecto `content`) y `OUTPUT_DIR` (carpeta de salida de Eleventy, por defecto `_site`; `build:fixtures` la usa para `_site-fixtures/<nombre>/`; solo admite `_site…`), y la regla: «U+00A0 y U+202F se generan con `String.fromCodePoint(0x00a0)` y `String.fromCodePoint(0x202f)`, nunca como carácter literal ni como escape `\u` o `\x`, en `src/`, `scripts/`, `tests/` y `eleventy.config.js`; lo comprueba `npm run comprobar:caracteres`». Se añadirá `comprobar:cabeceras` en T023.
  - **Interfaz de los scripts nuevos (notas del webmaster, 2026-11-26)**. Estilo de `scripts/check-schemas-sync.js`: ESM, `export` con nombre, orden de consola en un bloque `if (import.meta.main)` y raíz del repositorio con `fileURLToPath(new URL('../', import.meta.url))`. Toda compilación empieza con la salida limpia, porque Eleventy no vacía la carpeta de salida.
    - a) `scripts/clean-output.js` — `export async function cleanOutput(dir, root)`: resuelve `dir` respecto a `root`. Si la ruta resultante está dentro de `root`, no es `root` y su primer segmento relativo empieza por `_site` (`_site`, `_site-fixtures`, `_site-fixtures/completo`), la borra con `fs.rm(ruta, { recursive: true, force: true })` (no falla si no existe) y devuelve la ruta absoluta borrada. Si no, lanza `Error` con el mensaje literal `OUTPUT_DIR debe estar dentro del repositorio y empezar por _site (_site o _site-fixtures/<nombre>): <dir>` (con `<dir>` tal como llegó) y no borra nada. Orden de consola: borra `process.env.OUTPUT_DIR || '_site'` respecto a la raíz; si lanza, escribe el mensaje en stderr y sale con 1.
    - b) `build`: `node scripts/clean-output.js && npm run comprobar:contenido && eleventy`.
    - c) `scripts/build-fixtures.js` (script `build:fixtures`): borra `_site-fixtures` con `cleanOutput` y, para cada subcarpeta de `tests/fixtures/` en el orden de `sort()`, ejecuta `npm run build` con `CONTENT_DIR=tests/fixtures/<nombre>` y `OUTPUT_DIR=_site-fixtures/<nombre>`; para en el primer fallo y sale con su código. Sin prueba unitaria (lo prueba `comprobar`).
    - d) `scripts/check-invisible-chars.js` (script `comprobar:caracteres`) — `export async function findInvisibleChars(paths)`: `paths` son rutas absolutas de ficheros o carpetas; recorre las carpetas recursivamente e ignora `node_modules`; solo lee ficheros de texto por extensión: `.js`, `.mjs`, `.cjs`, `.json`, `.njk`, `.html`, `.css`, `.yml`, `.yaml`, `.md`, `.txt` (los PDF, PNG y JPG de las fixtures no se leen). Devuelve `Promise<Array<{ file, line, column, found }>>` ordenado por fichero, línea y columna; `line` y `column` empiezan en 1; `file` es la ruta absoluta tal como se recorrió; `found` es `'U+00A0'` o `'U+202F'` (carácter literal) o el texto exacto del escape encontrado: `\u00a0`, `\u00A0`, `\u{a0}`, `\u{00a0}`, `\u202f`, `\u202F`, `\u{202f}`, `\xa0`, `\xA0` (sin distinguir mayúsculas en los dígitos hexadecimales). Fichero sin hallazgos o carpeta vacía → `[]`. Orden de consola: revisa `src`, `scripts`, `tests` y `eleventy.config.js` desde la raíz; con hallazgos escribe una línea por hallazgo `<ruta relativa>:<línea>:<columna> <found>` y al final «Usa String.fromCodePoint(0x00a0) o String.fromCodePoint(0x202f)», y sale con 1; sin hallazgos escribe «Sin caracteres invisibles». Advertencia: ni este script ni su prueba pueden contener los escapes como texto (se autodetectarían): los patrones y los casos de prueba se construyen sin escribirlos literalmente (por ejemplo, concatenando la barra invertida aparte).
    - e) `scripts/serve-static.js` — `export function createStaticServer(root)`: devuelve un `http.Server` sin escuchar. Atiende GET y HEAD (HEAD, mismas cabeceras sin cuerpo); otros métodos → 405. Decodifica la ruta; `/` y las rutas de carpeta → el `index.html` de esa carpeta; nunca sirve fuera de `root` (con `..` o `%2e%2e` → 404); ignora la cadena de consulta (`?…`); una ruta mal codificada (`decodeURIComponent` lanza) → 404 sin caerse; una carpeta pedida sin barra final → 301 con `Location` igual a la ruta con `/` al final (como nginx); fichero inexistente → 404 con el cuerpo de `<root>/404.html` si existe (`text/html; charset=utf-8`) o texto plano si no. `Content-Type` por extensión: `.html` → `text/html; charset=utf-8`, `.css` → `text/css; charset=utf-8`, `.js`, `.json`, `.svg`, `.png`, `.jpg`/`.jpeg`, `.pdf`, `.txt` con su tipo; el resto `application/octet-stream`. Orden de consola: `node scripts/serve-static.js <carpeta> <puerto>` escucha en `127.0.0.1`.
    - f) `scripts/check-links.js` (script `comprobar:enlaces`): lee `linkinator.config.json` (`recurse`, y su `skip` se pasa como `linksToSkip`) y, con `import { LinkChecker } from 'linkinator'` y `check({ path, serverRoot, recurse, linksToSkip })`, comprueba `_site` y cada `_site-fixtures/<nombre>` por separado, con `serverRoot` en esa carpeta y `path: '**/*.html'` (el patrón es relativo a `serverRoot`). Solo si esa carpeta no tiene `index.html` añade a `linksToSkip` el patrón de la raíz `^http://127\.0\.0\.1:\d+/$` (con el esqueleto solo existe `/404.html` y el enlace «/» de la cabecera y del 404 saldría roto; cuando T017 cree `src/index.njk`, la raíz se comprueba sin tocar nada). Escribe los enlaces rotos con su carpeta y sale con 1 si hay alguno. Sin prueba unitaria (lo prueba `comprobar`).
    - g) Pruebas unitarias nuevas, escritas y comprobadas en rojo antes de implementar los scripts (AGENTS.md, «Cómo se trabaja una tarea», paso 2); carpetas temporales con `fs.mkdtemp` y limpieza con `t.after`; los caracteres con `String.fromCodePoint`; el servidor en el puerto 0:
      - `tests/unit/clean-output.test.js`: borra `_site`, `_site-fixtures` y `_site-fixtures/completo` con contenido y devuelve la ruta absoluta; no falla si no existen; con `.`, `''`, `..`, `src`, `_site/../src` y una ruta absoluta fuera de `root`, lanza el mensaje literal de a) y no borra nada.
      - `tests/unit/check-invisible-chars.test.js`: detecta cada carácter literal y cada forma de escape de d) con su `line`, `column` y `found`; orden por fichero, línea y columna; ignora extensiones fuera de la lista y `node_modules`; fichero limpio y carpeta vacía → `[]`.
      - `tests/unit/serve-static.test.js`: `/` y `/<carpeta>/` → `index.html`; tipos de e); HEAD sin cuerpo; POST → 405; `..` y `%2e%2e` → 404; `/%E0%A4%A` → 404 y el servidor sigue respondiendo; `/404.html?x=1` → 200; `/<carpeta>` sin barra → 301 a `/<carpeta>/`; inexistente → 404 con el cuerpo de `404.html` y, sin él, texto plano.
  - **Hecho cuando**: `node --test tests/unit/` en verde, con las tres pruebas nuevas; `npm run comprobar` termina en verde en local con el esqueleto (solo existe `/404.html` en cada salida); `AGENTS.md` cambia solo en «Comprobaciones». La PR no se abre hasta terminar T014 en la misma rama.
  - **Comprobación**: `node --test tests/unit/` con código 0; `npm run comprobar` con código 0; salida de axe con 0 infracciones; Lighthouse cumple las aserciones; `OUTPUT_DIR=. npm run build` sale con 1 y el mensaje de a) sin borrar nada; un fichero temporal creado con `node -e "require('node:fs').writeFileSync('tests/tmp-nbsp.txt', 'a' + String.fromCodePoint(0x00a0))"` hace fallar `npm run comprobar:caracteres` con la línea `tests/tmp-nbsp.txt:1:2 U+00A0` (después se borra); `git diff AGENTS.md` solo cambia la sección «Comprobaciones».

- [x] T014 Ampliar el trabajo «comprobar» de `.github/workflows/despliegue.yml` con toda la secuencia
  - **Rama**: `tarea/001-T013-comprobaciones` (grupo T013 + T014) · **Depende de**: T013
  - **Objetivo**: principio VII y ADR 0014: «desplegar» solo si todo pasa (ya `needs: comprobar`).
  - **Hecho cuando**: «comprobar» ejecuta `npm ci`, `npx playwright install --with-deps chromium` y los mismos pasos que `npm run comprobar`, en su orden, cada uno como paso con nombre en español (empezando por «comprobar:caracteres» e incluido «build:fixtures»), y guarda `.lighthouseci/` como artefacto con `actions/upload-artifact` en la versión fijada en T002 (también si falla). «desplegar» no cambia. El `Dockerfile` sigue copiando `site/` (la web publicada no cambia todavía).
  - **Comprobación**: la PR del grupo T013 + T014 sale en verde en Actions, con un paso por script (también «comprobar:caracteres»), y el artefacto con los informes de Lighthouse aparece en la ejecución; en local, sin integrar, un `content/curso.yml` con `curso: "2026-2028"` hace fallar `npm run comprobar` en el paso de contenido con el mensaje en español (Actions ejecuta los mismos scripts). Aquí no se demuestra en Actions que el contenido roto bloquea el despliegue: eso se demuestra en T041 (D8), con un commit real del panel (hallazgo L7).
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (toca `.github/workflows/`).

**Checkpoint**: base lista. Desde aquí, cada historia añade pruebas y plantillas.

---

## Phase 3: User Story 1 - Ver el reto del mes (Priority: P1) 🎯 MVP

**Goal**: en `/` y en `/retos/<curso>/<mes>/` se ve el reto del mes: tema, nombre,
objetivo, descripción, pasos, los tres retos con su semana, los datos del motriz y las
fuentes, con «Por confirmar» donde falte un dato.

**Independent Test**: con `content/` (octubre), una persona que no conoce el proyecto dice
el tema, los tres retos, la semana de cada uno y cuándo y dónde es el motriz (quickstart
B: US1-1 a US1-5).

**Rama del grupo**: `tarea/001-T015-reto-del-mes` (T015 + T016 + T017).

### Tests for User Story 1 ⚠️

- [x] T015 [P] [US1] Escribir los escenarios del reto del mes en `tests/e2e/challenge-of-the-month.spec.js` y la prueba de los textos fijos en `tests/unit/texts.test.js` (en rojo)
  - **Rama**: `tarea/001-T015-reto-del-mes` (primer commit) · **Depende de**: T013
  - **Casos** (regla de AGENTS.md, «Comprobaciones», aprobada por el webmaster el 2026-12-03, hallazgo M1 del revisor en la PR #24: las pruebas no fijan el contenido real de `content/`; los datos exactos se prueban con las fixtures y sobre el proyecto `real` solo se comprueban estructura y textos fijos, para que una edición normal de la comisión desde el panel no rompa `comprobar:web` ni bloquee el despliegue):
    - Proyecto `real`, solo estructura y textos fijos (ningún dato de `content/`: ni mes, ni tema, ni nombre, ni curso, ni fechas, ni textos de la comisión):
      - En `/`: o bien el `h1` empieza por «Reto del mes: », hay un `.challenge` y su situación es «Reto en curso»; o bien el `h1` es «Próximo reto» y no hay ningún `.challenge` (las dos formas valen: la comisión puede vaciar `en_curso` desde el panel).
      - En cada página `/retos/<curso>/<mes>/` que exista (se recorren las carpetas `retos/<curso>/<mes>/` de `testInfo.project.metadata.dir`; si no hay ninguna, no se comprueba nada) y en el bloque de `/` si lo hay: en las páginas de reto, el `h1` y el `<title>` empiezan por «Reto de »; los hijos directos de `.challenge`, en este orden: `p.challenge-status`, `p.challenge-theme`, `h2`, `h3` «Objetivo», `p`, `h3` «En qué consiste», uno o más `p`, opcionalmente `h3` «Pasos» seguido de un `ol` (los dos o ninguno), tres `section.challenge-part`, `h3` «Fuentes» y `ul`; la situación es «Reto en curso» o tiene la forma «Reto de <mes> de <año>. No es el reto en curso.» (expresión regular con la parte fija literal); las tres secciones llevan, en orden, las clases `challenge-part--motriz`, `challenge-part--tutoria` y `challenge-part--familia` y los `h3` «Reto motriz», «Reto de tutoría» y «Reto en familia»; los `dt` de cada `dl`, en orden: «Semana», «Para quién», «Nombre», (solo motriz) «Fecha», «Hora», «Lugar», y «En qué consiste»; el primer `dd` de «Semana» es «1.ª semana», «2.ª y 3.ª semanas» o «Última semana» según la sección, y «Semana» tiene uno o dos `dd`; «Para quién» es «Todo el centro», «Cada grupo con su tutor/a» o «El alumnado con su familia, en casa»; en el motriz, un `p` «En el recreo» y otro «Lo ha diseñado alumnado de 2.º de Bachillerato» entre el `h3` y el `dl`; hay al menos un `dd` y ninguno está vacío; ningún `dl` tiene un `div` dentro; «Fuentes» tiene al menos un `li`; todo enlace dentro de la lista de fuentes tiene un nombre accesible que acaba en « (sitio externo)» y no tiene atributo `target`.
    - Proyecto `completo` (noviembre, reto en curso, con todos los campos; datos inventados de `tests/fixtures/completo/retos/2026-2027-noviembre.yml`), en `/` y en `/retos/2026-2027/noviembre/` (la misma función para las dos URL salvo `h1` y `<title>`): `h1` «Reto del mes: noviembre · Tema de prueba de noviembre» en `/` y «Reto de noviembre de 2026: Tema de prueba de noviembre» en la página del reto (N8); situación «Reto en curso» como primer elemento del bloque; `.challenge-theme` «noviembre · Tema de prueba de noviembre»; `h2` «Reto de prueba inventado»; el objetivo «Objetivo de prueba inventado: comprobar que la web muestra todos los campos de un reto completo.»; la descripción «Descripción de prueba inventada del reto completo.»; los 3 pasos en una `ol`, en orden y con el texto exacto (FR-006); secciones «Reto motriz», «Reto de tutoría» y «Reto en familia» en ese orden, con sus «Semana» y «Para quién» fijos y las clases por tipo; motriz con «Reto motriz de prueba», «viernes, 13 de noviembre de 2026», «11:30», «Patio de ejemplo» y «Actividad motriz de prueba inventada, sin datos reales.»; tutoría «Reto de tutoría de prueba», su «En qué consiste» con dos `p` (el primero «Descripción de prueba inventada de la tutoría.»; el escape del segundo lo prueba T026) y el aviso de adaptación por etapas de data-model.md (FR-030); familia «Reto en familia de prueba» y su descripción; los datos de cada reto en `dl` (US1-5); las fechas de las semanas junto a la semana con el formato «del <fecha desde> al <fecha hasta>» (N8); fuentes con `url` como enlace cuyo texto incluye «(sitio externo)» y sin `target` (decisión 7 del plan); el `borrador` de diciembre no genera página (`/retos/2026-2027/diciembre/` da 404).
    - Proyecto `pendientes` (SC-008), en `/` y en `/retos/2026-2027/octubre/`: ningún `dd` vacío; «Por confirmar» en fecha, hora, lugar y descripción del motriz; no aparecen fechas de semana ni «Por confirmar» para ellas (FR-004); tutoría y familia sin nombre → «Reto de tutoría» y «Reto en familia» (nombres por defecto); tutoría sin `adaptado_por_etapas` → sin aviso de etapas; la fuente sin `url` («Fuente de prueba inventada») es texto, sin enlace.
    - Proyecto `sin-reto-en-curso`: lo de e).
  - **Interfaz (notas del webmaster, 2026-12-02)**. T015 son las pruebas en rojo de T016 y T017 (un solo commit en rojo para las tres tareas). Fija lo que comprueban las pruebas y lo que construyen T016 y T017. Sustituye lo que decían T010 («textos fijos en constantes del módulo») y T012 («filtros de `src/lib/format.js`» en `eleventy.config.js`). Reglas para las tres: sin estilos visuales, solo estructura semántica y clases (el diseño va en T020 y T021); los textos de cabecera y pie de `base.njk` no cambian (provisionales, T048); sin `| safe` en bloques ni páginas; las plantillas usan los valores `…Texto` ya formateados por la capa de datos (`fechaTexto`, `fechasTexto`, `destinatarioTexto`) y ningún filtro.
    - a) `src/lib/texts.js` (T016): único sitio de los textos fijos. ESM, `export const texts = Object.freeze({ … })`, congelado en profundidad (`Object.freeze` también en cada objeto anidado). Propiedades en español y camelCase (AGENTS.md, «Lenguaje del dominio»), exactamente estas y con estos valores, copiados de data-model.md y de contracts/paginas-web.md:
      - `semana`: `{ motriz: '1.ª semana', tutoria: '2.ª y 3.ª semanas', familia: 'Última semana' }`.
      - `paraQuien`: `{ motriz: 'Todo el centro', tutoria: 'Cada grupo con su tutor/a', familia: 'El alumnado con su familia, en casa' }`.
      - `nombrePorDefecto`: `{ tutoria: 'Reto de tutoría', familia: 'Reto en familia' }`.
      - `recreo`: 'En el recreo'; `autoria`: 'Lo ha diseñado alumnado de 2.º de Bachillerato'.
      - `avisoEtapas`: 'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a'.
      - `entrega`: 'Se entrega en papel o por la plataforma educativa, no a través de esta web'.
      - `destinatario`: `{ alumnado: 'Alumnado', familias: 'Familias', tutores: 'Tutor/a', 'todo-el-centro': 'Todo el centro' }`.
      - `porConfirmar`: 'Por confirmar'; `porAnunciar`: 'Por anunciar'; `disponibleProximamente`: 'Disponible próximamente'.
      - `situacion`: `{ enCurso: 'Reto en curso', noEnCurso: 'No es el reto en curso.' }` (agrupado en `situacion` y no `enCurso` suelto, para no confundirlo con `site.enCurso`, el mismo criterio que `esEnCurso` en T007).
      - `sitioExterno`: '(sitio externo)'.
      - `src/_data/texts.js` (T016): `import { texts } from '../lib/texts.js'; export default texts;` → dato global `texts` en todas las plantillas. Ninguna plantilla define la clave `texts` en su front matter: Eleventy usa tal cual un objeto congelado si no hay nada que fusionar, pero fallaría al fusionar sobre él (`@11ty/eleventy-utils` 2.0.7, `src/Merge.js`, `getMergedItem`).
      - `src/lib/content.js` (T016, refactor): importa `texts` y sustituye sus constantes (`WEEK_TEXT`, `FOR_WHOM_TEXT`, `DEFAULT_NAME`, `RECREO_TEXT`, `AUTORIA_TEXT`, `STAGES_NOTICE`, `DELIVERY_TEXT`, `RECIPIENT_TEXT`) por `texts.semana`, `texts.paraQuien`, `texts.nombrePorDefecto`, `texts.recreo`, `texts.autoria`, `texts.avisoEtapas`, `texts.entrega` y `texts.destinatario`, sin cambiar ningún valor ni ninguna clave de `loadSite` (`tests/unit/content-data.test.js` no se toca y sigue en verde). `loadSite` sigue sin escribir «Por confirmar», «Por anunciar», «Disponible próximamente» ni la situación: los pone la plantilla con `texts`.
      - `eleventy.config.js` (T016): se quitan los siete `addFilter` y el `import` de `src/lib/format.js` (con esta interfaz no se usa ningún filtro); lo demás no cambia. `src/lib/format.js` no cambia. La hora se muestra tal cual: `hora` ya viene validada como `HH:MM` y no se añade `horaTexto` (las claves de `loadSite` están fijadas).
    - b) Situación (FR-028; FR-019: se dice con texto, no con color): `<p class="challenge-status">`, primer elemento del bloque. Si `reto.esEnCurso`, `{{ texts.situacion.enCurso }}` → «Reto en curso». Si no, `Reto de {{ reto.mes }} de {{ reto.anio }}. {{ texts.situacion.noEnCurso }}` → «Reto de octubre de 2026. No es el reto en curso.»
    - c) Bloques (T016):
      - `src/_includes/partials/challenge.njk`: usa solo la variable `reto` (un elemento de `site.retos`) y `texts`. Todo dentro de `<div class="challenge">`, en este orden (contracts/paginas-web.md, «Bloque "Reto del mes"»):
        1. La situación de b).
        2. `<p class="challenge-theme">` «<mes> · <tema>»; si `reto.tema` es `null` (reto de un curso anterior), solo «<mes>».
        3. `<h2>` con `reto.nombre`.
        4. `<h3>Objetivo</h3>` y un `<p>` con `reto.objetivo`.
        5. `<h3>En qué consiste</h3>` y un `<p>` por párrafo de `reto.descripcion`.
        6. Si `reto.pasos` no está vacía: `<h3>Pasos</h3>` y un `<ol>` con un `<li>` por paso, en orden y con el texto exacto (FR-006). Sin pasos, ni encabezado ni lista.
        7. Tres `<section class="challenge-part challenge-part--<tipo>">` (`<tipo>` = `motriz`, `tutoria` o `familia`; ver f), en este orden: `reto.motriz`, `reto.tutoria`, `reto.familia`. Cada una:
           - `<h3>` «Reto motriz», «Reto de tutoría» o «Reto en familia» (de `texts.tipoReto`; ver f).
           - Solo motriz: un `<p>` con `recreo` y otro con `autoria`, entre el `h3` y el `dl` (FR-003).
           - Un `<dl>` con pares `<dt>`/`<dd>` en este orden, sin `div` dentro: «Semana» (un `dd` con `semana` y, solo si `fechasTexto` no es `null`, un segundo `dd` con `fechasTexto`; sin fechas no hay segundo `dd` ni «Por confirmar», FR-004), «Para quién» (`paraQuien`), «Nombre» (`nombre`), solo en motriz «Fecha» (`fechaTexto`), «Hora» (`hora`) y «Lugar» (`lugar`), y «En qué consiste» (un `<p>` por párrafo de `descripcion` dentro del `dd`). Un valor `null` → `texts.porConfirmar` en su `dd`: nunca un `dd` vacío (FR-004, SC-008).
           - Solo tutoría, si `avisoEtapas` no es `null`: un `<p>` con `avisoEtapas` después del `dl` (FR-030).
           - Al final, el comentario `{# Materiales: T019 #}`, sin HTML (T019 añade la lista con sus encabezados `h4`). (Actualizado en T018, «Interfaz (notas del webmaster, 2026-12-03)», d): T019 sustituye el comentario por un único `h4` «Materiales» y `ul.materials`, solo si la sección tiene materiales; dentro de cada material, la infografía lleva un `h5` «Texto de la infografía».)
        8. `<h3>Fuentes</h3>` y un `<ul>` con un `<li>` por fuente: con `url`, el enlace de `external-link.njk`; sin `url`, el título como texto, sin enlace.
        Niveles: `h1` de la página → `h2` nombre → `h3`; sin saltos (lo comprueba `common.spec.js`).
      - `src/_includes/partials/external-link.njk`: usa la variable `link` = `{ url, text }`, que fija quien lo incluye justo antes del `include` (`{% set link = { url: fuente.url, text: fuente.titulo } %}`), y escribe `<a href="{{ link.url }}">{{ link.text }} {{ texts.sitioExterno }}</a>`: texto visible y nombre accesible «<título> (sitio externo)», sin `target` ni `rel` (decisión 7 del plan). T046 lo reutiliza para el Genially. Nunjucks 3.2.4 (la que instala Eleventy 3.1.8) hace el `include` con el contexto y el marco actuales, así que ve `link`, `reto`, `texts` y las variables del bucle (`node_modules/nunjucks/src/compiler.js`, `compileInclude`); lo demuestra la prueba de `completo`.
      - `src/_includes/partials/challenge-of-the-month.njk`: la parte de inicio con reto en curso: `<h1>Reto del mes: {{ site.enCurso.mes }} · {{ site.enCurso.tema }}</h1>`, después `{% set reto = site.enCurso %}` y el `include` de `challenge.njk`. El `tema` del reto en curso no es `null`: el validador exige el tema de un reto publicado de su curso y `en_curso` es del mismo curso.
    - d) Páginas (T017):
      - `src/index.njk`: front matter `layout: layouts/base.njk` y `title: Inicio` (enlace permanente por defecto: `/`). Con `site.enCurso`, el `include` de `challenge-of-the-month.njk`; sin él, solo `<h1>Próximo reto</h1>` (lo completa T044). T043 añade después del bloque «Ver el calendario del curso» y T046 el Genially.
      - `src/retos.njk`: front matter `layout: layouts/base.njk`; `pagination` con `data: site.retos`, `size: 1` y `alias: reto`; `permalink: "{{ reto.url }}"` (la URL sale de la capa de datos; acaba en `/` y Eleventy escribe `index.html`); `eleventyComputed` con `title: "Reto de {{ reto.mes }} {{ reto.curso }}"` (N8). Cuerpo: `<h1>` «Reto de <mes> de <anio>: <tema>» o, si `reto.tema` es `null`, «Reto de <mes> de <anio>», sin dos puntos (N8), y el `include` de `challenge.njk`. Con `site.retos` vacío Eleventy no genera ninguna página (<https://www.11ty.dev/docs/pagination/>: «if the specified data set is empty, Eleventy will not render any pages»). Los borradores no están en `site.retos`.
      - `src/404.njk` y `src/_includes/layouts/base.njk` no cambian.
    - e) Pruebas (T015):
      - `tests/e2e/challenge-of-the-month.spec.js`: ESM, `import { test, expect } from '@playwright/test'`. Cada prueba es de un solo proyecto y empieza con `test.skip(testInfo.project.name !== '<proyecto>', 'Solo en el proyecto <proyecto>')`: en Playwright 1.65.1 la forma con función solo recibe fixtures, no `testInfo` (<https://playwright.dev/docs/api/class-test#test-skip>). No cambia `playwright.config.js` ni `common.spec.js`. Localiza por semántica y por las clases de c): el bloque es `.challenge`; la situación, su primer hijo (`.challenge > :first-child`, que es `p.challenge-status`); cada sección, `section.challenge-part` con su `h3`; los valores de un dato, los `dd` que siguen a su `dt` hasta el siguiente `dt` (una función auxiliar en el propio fichero). Textos exactos con `toHaveText` (normaliza los espacios).
      - Además de los «Casos» de arriba:
        - `real`: solo lo de «Casos» (estructura y textos fijos); ningún mes, tema, nombre, curso, fecha, título de fuente ni texto de `content/` en la prueba (regla de AGENTS.md, «Comprobaciones», 2026-12-03). En `/`, el `<title>` es «Inicio · Comisión de Salud · IES Río Arba» (texto fijo) en las dos formas. La forma con bloque y la forma «Próximo reto» se comprueban en la misma prueba con una rama según lo que haya en la página, no con dos pruebas que se salten.
        - `pendientes`, en `/` y en `/retos/2026-2027/octubre/`: hay al menos un `dd` (si no, la prueba pasaría sin páginas) y ninguno está vacío; «Semana» tiene un solo `dd` en las tres secciones; «Nombre» de tutoría «Reto de tutoría» y de familia «Reto en familia»; la fuente sin `url` es texto sin enlace (ningún `a` en la lista de fuentes).
        - `completo`, en `/` y en `/retos/2026-2027/noviembre/`: los datos exactos de «Casos»; títulos «Inicio · Comisión de Salud · IES Río Arba» y «Reto de noviembre 2026-2027 · Comisión de Salud · IES Río Arba»; el segundo `dd` de «Semana» es «del lunes, 9 de noviembre de 2026 al viernes, 13 de noviembre de 2026» en motriz y «del lunes, 16 de noviembre de 2026 al viernes, 27 de noviembre de 2026» en tutoría y familia; las dos fuentes son enlaces con `href` igual a su `url`, nombre accesible «Fuente de prueba inventada uno (sitio externo)» y «Fuente de prueba inventada dos (sitio externo)», y sin atributo `target`; en la misma prueba, `/retos/2026-2027/noviembre/` responde 200 y `/retos/2026-2027/diciembre/` responde 404 (juntas, para que la prueba esté en rojo antes de implementar).
        - `sin-reto-en-curso`: `/` tiene `h1` «Próximo reto» y ningún `.challenge`; `/retos/2026-2027/octubre/` y `/retos/2026-2027/noviembre/` responden 200 con la situación «Reto de octubre de 2026. No es el reto en curso.» y «Reto de noviembre de 2026. No es el reto en curso.» (FR-028); `/retos/2026-2027/diciembre/` (borrador) responde 404.
        - `sin-reto-ni-anuncio`: `/` tiene `h1` «Próximo reto» y ningún `.challenge`; en la carpeta del proyecto (`testInfo.project.metadata.dir`) no existe `retos/`.
        - No comprueba lo que añaden T019 (materiales), T043 y T044 (calendario y próximo reto) ni T046 (Genially), ni el escape (T026). El `h1` sin tema no tiene fixture (ninguna tiene un reto de un curso anterior y añadir una cambiaría los proyectos de todas las pruebas): se comprueba en T017 con una copia temporal.
      - `tests/unit/texts.test.js` (`node:test`, `import { texts } from '../../src/lib/texts.js'`): las claves de `texts` y de cada objeto anidado son exactamente las de a) (`Object.keys(…).sort()`); los valores, los de a) (`assert.deepStrictEqual` con el objeto escrito en la prueba); `Object.isFrozen` es `true` en `texts` y en cada objeto anidado; asignar una propiedad lanza `TypeError` (los módulos ESM van en modo estricto). No compara `loadSite` con `texts`: los valores ya los fija `content-data.test.js` y que no estén duplicados lo comprueba el `grep` de T016.
      - Rojo con doble vacío (ESTADO, 2026-11-26): `texts.test.js` contra un `src/lib/texts.js` temporal con `export const texts = Object.freeze({});` (no se hace commit de él), y la e2e contra la compilación actual (solo `404.html`). Todos los fallos deben ser de aserción (`AssertionError` o `expect`), ninguno de módulo inexistente, de sintaxis ni porque se agote el tiempo de la prueba entera (el tiempo de espera de un `expect` sí cuenta como aserción).
    - f) Ampliación (PR #24, nota del webmaster, 2026-12-03). Sustituye lo que a) a d) dejaban en las plantillas:
      - Las etiquetas, los encabezados y los textos fijos de las páginas también salen de `texts` (ninguno queda escrito en `src/_includes/partials/` ni en `src/*.njk`). Claves nuevas de `texts`, congeladas igual que las demás:
        - `encabezados`: `{ objetivo: 'Objetivo', enQueConsiste: 'En qué consiste', pasos: 'Pasos', fuentes: 'Fuentes', proximoReto: 'Próximo reto' }`.
        - `tipoReto`: `{ motriz: 'Reto motriz', tutoria: 'Reto de tutoría', familia: 'Reto en familia' }` (encabezado de cada sección).
        - `etiquetas`: `{ semana: 'Semana', paraQuien: 'Para quién', nombre: 'Nombre', fecha: 'Fecha', hora: 'Hora', lugar: 'Lugar', enQueConsiste: 'En qué consiste' }` (los `dt`).
        - `paginas`: `{ inicio: 'Inicio', noEncontrada: 'Página no encontrada' }` (títulos de página; `index.njk` y `404.njk` los toman con `eleventyComputed.title`, y el `h1` del 404 también).
        - `enlaces`: `{ volverAlInicio: 'Volver al inicio' }` (404).
        - `compose`: funciones (nombres en inglés, AGENTS.md) para los textos que llevan datos dentro: `challengeOfTheMonthHeading(mes, tema)` → «Reto del mes: <mes> · <tema>»; `challengeHeading(mes, anio, tema)` → «Reto de <mes> de <anio>: <tema>» o, con `tema` `null`, «Reto de <mes> de <anio>»; `challengePageTitle(mes, curso)` → «Reto de <mes> <curso>»; `notCurrentStatus(mes, anio)` → «Reto de <mes> de <anio>. » + `situacion.noEnCurso`. Las plantillas las llaman; no componen texto con fragmentos.
        - `layouts/base.njk` no cambia (cabecera, pie, «Saltar al contenido» y el nombre de la `nav` son provisionales, T048).
      - Cada `section.challenge-part` lleva además la clase `challenge-part--<tipo>` (`reto.motriz.tipo`, etc.), para que T020 le dé color sin tocar plantillas. Sin estilos.
      - Pruebas: `texts.test.js` añade las claves y valores nuevos y comprueba `compose` por su resultado (con y sin tema); la prueba `real` comprueba las tres clases por tipo. Primero en rojo (commit propio) y después el cambio.
  - **Hecho cuando**: las pruebas existen y fallan porque no hay página de inicio ni de reto, ni `src/lib/texts.js`.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/challenge-of-the-month.spec.js` falla en los casos anteriores, en local, antes del primer commit; `node --test tests/unit/texts.test.js` falla contra el doble vacío de e).

### Implementation for User Story 1

- [x] T016 [US1] Crear los bloques `src/_includes/partials/challenge-of-the-month.njk`, `src/_includes/partials/challenge.njk` y `src/_includes/partials/external-link.njk`, y los textos fijos en `src/lib/texts.js` y `src/_data/texts.js` (con `src/lib/content.js` y `eleventy.config.js`)
  - **Rama**: `tarea/001-T015-reto-del-mes` · **Depende de**: T015
  - **Objetivo**: el bloque «Reto del mes» de contracts/paginas-web.md, en su orden: situación → mes, tema y nombre → objetivo y descripción (párrafos separados por línea en blanco, cada uno en `<p>`, con escape) → pasos (`ol`) → los tres retos (sección con encabezado, `dl`; semana + fechas si las hay; textos fijos; «Por confirmar») → fuentes (con `external-link.njk` si tienen `url`: texto «<título> (sitio externo)», misma pestaña). Situación: «Reto en curso» o «Reto de <mes> de <año>. No es el reto en curso.» Hueco para la lista de materiales vacío (lo rellena T019). Además, los textos fijos en `src/lib/texts.js` con su dato global, `src/lib/content.js` usándolos y los filtros fuera de `eleventy.config.js`. Todo según la «Interfaz (notas del webmaster, 2026-12-02)» de T015, a) a c).
  - **Hecho cuando**: los bloques existen y no usan `safe` ni HTML de la comisión; los textos fijos están solo en `src/lib/texts.js`; `node --test tests/unit/` en verde (con `texts.test.js` y `content-data.test.js` sin cambios).
  - **Comprobación**: `grep -rn "| safe" src/_includes/partials` no devuelve nada (el `{{ content | safe }}` de `layouts/base.njk` es el único permitido); `node --test tests/unit/` con código 0; `grep -nE "1\.ª semana|Cada grupo con su tutor|En el recreo|Lo ha diseñado|Se adapta por etapas|Se entrega en papel|'Tutor/a'" src/lib/content.js` no devuelve nada; `grep -rnwE "Por confirmar|Por anunciar|Disponible próximamente|Reto en curso|No es el reto en curso|sitio externo|Reto del mes|Reto de |Reto motriz|Reto en familia|Próximo reto|Objetivo|En qué consiste|Pasos|Fuentes|Semana|Para quién|Nombre|Fecha|Hora|Lugar|Inicio|Página no encontrada|Volver al inicio" src/_includes/partials src/*.njk` no devuelve nada (f); `grep -nE "addFilter|format\.js" eleventy.config.js` no devuelve nada; las pruebas de T015 en navegador se comprueban al terminar T017.

- [x] T017 [US1] Crear las páginas `src/index.njk` (con reto en curso) y `src/retos.njk` (`/retos/<curso>/<mes>/` de cada reto publicado)
  - **Rama**: `tarea/001-T015-reto-del-mes` · **Depende de**: T016
  - **Objetivo**: FR-001 a FR-006, FR-028 (texto de situación) y FR-030. `index.njk`: si hay `en_curso`, `h1` «Reto del mes: <mes> · <tema>» y el bloque completo. Si no lo hay, de momento solo `h1` «Próximo reto» (se completa en T044). Sin enlace al calendario todavía (lo añade T043). `retos.njk`: paginación de los retos `publicado`, enlace permanente `/retos/<curso>/<mes>/`, `h1` «Reto de <mes> de <año>: <tema>» o, si el reto no tiene tema (reto de un curso anterior), «Reto de <mes> de <año>», sin dos puntos. Títulos de página según N8. Todo según la «Interfaz (notas del webmaster, 2026-12-02)» de T015, d).
  - **Hecho cuando**: todas las pruebas de T015 pasan y `npm run comprobar` sigue en verde.
  - **Comprobación**: `npx playwright test tests/e2e/challenge-of-the-month.spec.js` en verde; `npm run comprobar` con código 0; recorrido con teclado de `/` descrito en la PR (AGENTS.md: tarea con interfaz); PR del grupo en verde. `h1` sin tema (sin fixture, anotado en la PR): copia temporal de `tests/fixtures/sin-reto-en-curso` (con `fs.mkdtemp` o `mktemp -d`) en la que `retos/2026-2027-octubre.yml` se renombra a `retos/2025-2026-mayo.yml` con `curso: "2025-2026"` y `mes: mayo` (la misma de `content-data.test.js`); `CONTENT_DIR=<temporal> OUTPUT_DIR=_site-fixtures/reto-anterior npm run build` sale con 0 y `_site-fixtures/reto-anterior/retos/2025-2026/mayo/index.html` tiene el `h1` exactamente «Reto de mayo de 2026» (sin «:»), el título «Reto de mayo 2025-2026 · Comisión de Salud · IES Río Arba», `.challenge-theme` «mayo» y la situación «Reto de mayo de 2026. No es el reto en curso.»; después se borran la copia y `_site-fixtures/reto-anterior` (también lo vacía `build:fixtures`).

**Checkpoint**: US1 funciona y se comprueba sola con `content/` y las fixtures. Revisión
del subagente `revisor` sobre la PR del grupo antes de integrar (cierre de historia).

---

## Phase 4: User Story 2 - Descargar los materiales de cada reto (Priority: P1)

**Goal**: cada reto muestra sus materiales con título, para quién, formato y tamaño; la
infografía tiene su texto en la web; ficha y justificante dicen cómo se entregan.

**Independent Test**: con `tests/fixtures/completo`, un tutor/a encuentra y descarga la
guía y la ficha; la infografía se lee entera como texto (quickstart B: US2-1 a US2-6).

**Rama del grupo**: `tarea/001-T018-materiales` (T018 + T019). Empieza cuando el grupo
de US1 está integrado (T019 modifica `challenge.njk`).

### Tests for User Story 2 ⚠️

- [x] T018 [P] [US2] Escribir los escenarios de materiales en `tests/e2e/materials.spec.js` (en rojo)
  - **Rama**: `tarea/001-T018-materiales` (primer commit) · **Depende de**: T017
  - **Casos**:
    - Proyecto `completo`: cada material aparece dentro de la sección de su reto (US2-1 a US2-3); con `archivo`, el texto del enlace incluye título, formato y tamaño, p. ej. «<título> (PDF, <n> KB)», y aparte «Para: <destinatario>» con «Alumnado», «Familias», «Tutor/a» o «Todo el centro» (FR-008); el enlace descarga el fichero (respuesta 200); la infografía tiene la sección «Texto de la infografía» con su `version_texto` completo y en el mismo orden, en el HTML (FR-010, SC-007); `ficha` y `justificante` muestran «Se entrega en papel o por la plataforma educativa, no a través de esta web» (FR-011).
    - Proyecto `pendientes` (materiales sin `archivo` en sus tres formas de vacío: `""`, `null` y ausente): los cuatro materiales («Cartel pendiente de prueba», «Ficha pendiente de prueba», «Documento pendiente de prueba» y «Justificante pendiente de prueba») aparecen con su título y «Disponible próximamente», sin enlace; la ficha y el justificante muestran el texto de entrega aunque no tengan fichero. Además, la infografía sin fichero que se añade en esta tarea («Infografía pendiente de prueba»; ver «Fixture» abajo), con su texto.
    - Proyecto `real` (regla de AGENTS.md, «Comprobaciones», 2026-12-03: solo estructura y textos fijos, ningún dato de `content/`), en `/` si tiene bloque y en cada página `/retos/<curso>/<mes>/` que exista: cada material es un `li` de una lista dentro de su `section.challenge-part`; cada uno tiene o bien un enlace cuyo texto acaba en «(<formato>, <tamaño>)» (expresión regular: `PDF`, `PNG` o `JPG`, y `KB` o `MB`; precisada en la Interfaz, e): `PDF|Imagen PNG|Imagen JPG` y `\d+ KB|\d+,\d MB`) y aparte «Para: » seguido de «Alumnado», «Familias», «Tutor/a» o «Todo el centro», o bien «Disponible próximamente» y ningún enlace; si hay una infografía, tiene la sección «Texto de la infografía» con al menos un párrafo no vacío. No fija cuántos materiales hay, ni sus títulos, ni el texto de la infografía.
    - **Fixture** (se añade en esta tarea, en el primer commit y con datos inventados): en `tests/fixtures/pendientes/retos/2026-2027-octubre.yml`, al final de la lista `materiales` de `tutoria` (para no mover los índices que usa `content-data.test.js`), una infografía sin `archivo` con `titulo` «Infografía pendiente de prueba», `destinatario: todo-el-centro` y un `version_texto` inventado de dos párrafos separados por una línea en blanco, «Primer párrafo de prueba de la infografía pendiente.» y «Segundo párrafo de prueba de la infografía pendiente.» (fijado el 2026-12-03 para que la prueba los escriba tal cual); la prueba de `pendientes` comprueba que aparece con «Disponible próximamente», sin enlace, y con la sección «Texto de la infografía» con su `version_texto` completo y en el mismo orden (lo que antes cubría octubre en `real`). Esto obliga a cambiar en `tests/unit/content-data.test.js` la prueba «los cuatro materiales tienen archivo, formato y tamano null»: SOLO el recuento de materiales de `pendientes` (`assert.equal(materiales.length, 4)` pasa a `5`) y el nombre de la prueba («los cinco materiales tienen archivo, formato y tamano null»); nada más de ese fichero. Y a comprobar que `CONTENT_DIR=tests/fixtures/pendientes npm run comprobar:contenido` sigue con «Contenido correcto». Lo decidió el webmaster el 2026-12-03 (se descarta la alternativa de una fixture nueva, que añadía un proyecto a todas las pruebas).
  - **Interfaz (notas del webmaster, 2026-12-03)**. T018 son las pruebas en rojo de T019 (un solo commit en rojo para las dos tareas). Fija lo que comprueban las pruebas y lo que construye T019. Reglas para las dos: los datos exactos se prueban con las fixtures y sobre `real` solo estructura y textos fijos (regla de AGENTS.md, «Comprobaciones»); todos los textos fijos de los materiales salen de `src/lib/texts.js` y ninguno queda escrito a mano en las plantillas (tampoco en sus comentarios, para que el `grep` de f) no los encuentre); cada material lleva una clase por tipo, sin estilos (el diseño va en T020 y T021); sin `| safe` y sin filtros; las plantillas usan los valores que ya da la capa de datos (`titulo`, `tipo`, `destinatarioTexto`, `archivo`, `formato`, `tamano`, `entrega`, `versionTexto`). No cambian `loadSite`, `src/lib/content.js`, `src/lib/format.js` ni `eleventy.config.js`.
    - a) `src/lib/texts.js` (T019): claves nuevas, congeladas como las demás (el mismo `Object.freeze` en profundidad de T015 a):
      - En `encabezados`: `materiales: 'Materiales'` y `textoInfografia: 'Texto de la infografía'`.
      - En `compose`: `materialLinkText(titulo, formato, tamano)` → «<titulo> (<formato>, <tamano>)», p. ej. «Guía del tutor/a (PDF, 850 KB)»; `formato` y `tamano` llegan tal como los da la capa de datos («PDF», «Imagen PNG», «Imagen JPG»; «850 KB», «1,2 MB»). `recipient(destinatarioTexto)` → «Para: <destinatarioTexto>», p. ej. «Para: Tutor/a».
      - `disponibleProximamente` ya existe y no cambia. El aviso de entrega no es una clave nueva: lo da la capa de datos en `material.entrega` (que sale de `texts.entrega`).
    - b) `tests/unit/texts.test.js` (T018, en rojo): añade al objeto esperado `encabezados.materiales` y `encabezados.textoInfografia` con esos valores, y a los casos de `compose` (por su resultado): `materialLinkText('Guía del tutor/a', 'PDF', '850 KB')` → «Guía del tutor/a (PDF, 850 KB)»; `materialLinkText('Cartel de prueba', 'Imagen PNG', '1,2 MB')` → «Cartel de prueba (Imagen PNG, 1,2 MB)»; `recipient('Tutor/a')` → «Para: Tutor/a». Lo demás del fichero no cambia.
    - c) `src/_includes/partials/material.njk` (T019): variables de entrada `material` (un elemento de `materiales` de la capa de datos) y `texts`. Escribe un `<li class="material material--<tipo>">` (`<tipo>` = `material.tipo`: `cartel`, `ficha`, `documento`, `justificante` o `infografia`). Sus hijos directos, en este orden:
      1. Con `archivo`: `<p><a href="{{ material.archivo }}">` + `texts.compose.materialLinkText(material.titulo, material.formato, material.tamano)` + `</a></p>`. Enlace normal: sin `target`, sin `download`, sin JS. Sin `archivo`: un `<p>` con `material.titulo` y otro `<p>` con `texts.disponibleProximamente`, sin ningún `a`.
      2. Siempre (también sin `archivo`, FR-008): `<p>` con `texts.compose.recipient(material.destinatarioTexto)`.
      3. Si `material.entrega` no es `null` (ficha y justificante): `<p>` con `material.entrega` (FR-011).
      4. Si `material.tipo` es `infografia` y `material.versionTexto` no es `null`: `<section class="infographic-text">` con `<h5>` `texts.encabezados.textoInfografia` y un `<p>` por párrafo de `versionTexto`, en orden (FR-010; en el HTML, sin JS). El esquema exige `version_texto` con texto en toda infografía, así que con contenido válido la sección siempre está.
    - d) `src/_includes/partials/challenge.njk` (T019): el comentario `{# Materiales: T019 #}` se sustituye por: si la sección tiene materiales (`datos.materiales` no vacía), `<h4>` con `texts.encabezados.materiales` y `<ul class="materials">` con un `include` de `partials/material.njk` por material, en el orden del contenido (`{% for material in datos.materiales %}`; el `include` ve la variable del bucle, como en T015 c). Sin materiales, nada: ni encabezado ni lista vacía. Va al final de cada `section.challenge-part`, después del aviso de etapas de tutoría. Niveles `h3` (sección) → `h4` «Materiales» → `h5` «Texto de la infografía», sin saltos (lo comprueba `common.spec.js`). Los `p` del material quedan dentro del `li`, no como hijos directos de la sección (las pruebas de T015 cuentan los `:scope > p` de cada sección y no cambian).
    - e) Pruebas en navegador (T018): `tests/e2e/materials.spec.js`, con el mismo patrón que `challenge-of-the-month.spec.js` (ESM; cada prueba de un solo proyecto con `test.skip(testInfo.project.name !== '<proyecto>', …)`; localiza por semántica y por las clases de c) y d): `section.challenge-part` con su `h3`, `ul.materials`, `li.material`, `section.infographic-text`; textos exactos con `toHaveText`). No cambia `playwright.config.js`, `common.spec.js` ni `challenge-of-the-month.spec.js`. Casos:
      - `completo`, en `/` y en `/retos/2026-2027/noviembre/`: en cada sección, el `h4` «Materiales» seguido de `ul.materials` y sus `li` en el orden de la fixture, cada uno con su clase (`material material--cartel` en motriz; `--documento`, `--ficha` e `--infografia` en tutoría; `--justificante` en familia); el texto exacto de cada enlace: «Cartel de prueba inventado (Imagen PNG, <tamaño>)», «Documento de prueba inventado (PDF, <tamaño>)», «Ficha de prueba inventada (PDF, <tamaño>)», «Infografía de prueba inventada (Imagen JPG, <tamaño>)» y «Justificante de prueba inventado (PDF, <tamaño>)», con `<tamaño>` calculado en la prueba con `fs.statSync` del fichero de `tests/fixtures/completo` + `formatFileSize` importada de `src/lib/format.js` (elegido: una sola regla, ya fijada por `format.test.js`; copiarla en la prueba sería una segunda versión que podría separarse; hoy los cinco ficheros dan «1 KB»); `href` igual a `archivo`; sin atributo `target` ni `download`; un GET del `href` (`page.request.get`) responde 200; los `p` de cada `li`, exactos: el enlace, «Para: Todo el centro», «Para: Tutor/a», «Para: Alumnado», «Para: Todo el centro» y «Para: Familias», y en la ficha y el justificante «Se entrega en papel o por la plataforma educativa, no a través de esta web»; la infografía tiene `section.infographic-text` con `h5` «Texto de la infografía» y los tres `p` «1. Primer punto de la infografía de prueba.», «2. Segundo punto de la infografía de prueba.» y «3. Tercer punto de la infografía de prueba.», en ese orden; ningún otro material tiene `section.infographic-text`.
      - `pendientes`, en `/` y en `/retos/2026-2027/octubre/`: ningún `a` dentro de ningún `ul.materials`; los cinco `li` con su clase y, en orden, sus `p`: título, «Disponible próximamente», «Para: …» y, en la ficha y el justificante, el texto de entrega; la infografía nueva con `section.infographic-text`, `h5` «Texto de la infografía» y sus dos párrafos exactos (ver «Fixture»).
      - `real` (solo estructura y textos fijos), en `/` si tiene `.challenge` y en cada `/retos/<curso>/<mes>/` que exista (las carpetas de `testInfo.project.metadata.dir`, como en T015): en cada `section.challenge-part`, o bien ningún `h4` ni `ul.materials`, o bien un `h4` «Materiales» seguido inmediatamente de un único `ul.materials`; cada `li` de `ul.materials` tiene la clase `material` y exactamente una clase `material--<tipo>` de las cinco; con enlace, un solo `a` cuyo texto cumple `/^.+ \((PDF|Imagen PNG|Imagen JPG), (\d+ KB|\d+,\d MB)\)$/`, sin `target` ni `download`; sin enlace, un `p` «Disponible próximamente»; siempre un `p` que cumple `/^Para: (Alumnado|Familias|Tutor\/a|Todo el centro)$/`; `material--ficha` y `material--justificante` llevan el `p` de entrega; `material--infografia` lleva `section.infographic-text` con `h5` «Texto de la infografía» y al menos un `p` no vacío, y ningún otro tipo la lleva. No fija cuántos materiales hay, ni sus títulos, ni el texto de la infografía.
      - `sin-reto-en-curso` (propuesta del planificador, confirmada por el webmaster el 2026-12-03): sus retos publicados no tienen materiales, así que en `/retos/2026-2027/octubre/` y `/retos/2026-2027/noviembre/` no hay ningún `h4` ni `ul.materials` (d: sin materiales, nada). No falla en el rojo (no hay lista que buscar): es prueba de regresión.
      - Rojo con doble vacío (como en T015 e): `tests/unit/texts.test.js` contra el `src/lib/texts.js` actual (sin las claves nuevas) y la e2e contra la compilación actual (`npm run build && npm run build:fixtures` sin T019, ya con la fixture nueva: sin lista de materiales). Todos los fallos deben ser de aserción (`AssertionError` o `expect`), ninguno de módulo inexistente, de sintaxis ni porque se agote el tiempo de la prueba entera. Deben fallar los casos de `completo` y `pendientes` y los de `compose` y `encabezados` en `texts.test.js`; los de `real` y `sin-reto-en-curso` pueden pasar sin lista (no fijan cuántos materiales hay). `content-data.test.js`, con el recuento a 5, está en verde ya con la fixture nueva.
    - f) Comprobación de T019: ver su «Comprobación».
  - **Ficheros**: `tests/e2e/materials.spec.js`, `tests/unit/texts.test.js` (b), `tests/fixtures/pendientes/retos/2026-2027-octubre.yml` y `tests/unit/content-data.test.js` (solo el recuento de materiales de `pendientes` y el nombre de esa prueba).
  - **Hecho cuando**: las pruebas existen y fallan porque no hay lista de materiales ni claves nuevas en `texts`; `content-data.test.js` y `CONTENT_DIR=tests/fixtures/pendientes npm run comprobar:contenido` siguen en verde con la fixture nueva.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/materials.spec.js` falla en los casos de `completo` y `pendientes`, en local, antes del primer commit; `node --test tests/unit/texts.test.js` falla contra el `texts.js` actual; todos los fallos son de aserción (e); `node --test tests/unit/content-data.test.js` con código 0; `CONTENT_DIR=tests/fixtures/pendientes npm run comprobar:contenido` dice «Contenido correcto».

### Implementation for User Story 2

- [x] T019 [US2] Crear `src/_includes/partials/material.njk` e integrarlo en `src/_includes/partials/challenge.njk`, con los textos nuevos en `src/lib/texts.js`
  - **Rama**: `tarea/001-T018-materiales` · **Depende de**: T018
  - **Objetivo**: «Material (dentro de cada reto)» de contracts/paginas-web.md: lista (`ul`) de materiales; enlace normal (sin JS, sin `download`); sin `archivo` → título + «Disponible próximamente» sin enlace. Todo según la «Interfaz (notas del webmaster, 2026-12-03)» de T018, a), c) y d).
  - **Ficheros**: `src/_includes/partials/material.njk` (nuevo), `src/_includes/partials/challenge.njk` y `src/lib/texts.js`. Nada más (ni `src/lib/content.js`, ni `src/_data/texts.js`, ni `eleventy.config.js`).
  - **Hecho cuando**: todas las pruebas de T018 pasan (`materials.spec.js` y `texts.test.js`), las de T015 siguen en verde sin cambios y `npm run comprobar` sigue en verde (incluido `comprobar:enlaces`: los materiales de `completo` existen); los textos fijos de los materiales están solo en `src/lib/texts.js`.
  - **Comprobación**: `grep -rn "| safe" src/_includes/partials` no devuelve nada; `grep -rnwE "Por confirmar|Por anunciar|Disponible próximamente|Reto en curso|No es el reto en curso|sitio externo|Reto del mes|Reto de|Reto motriz|Reto en familia|Próximo reto|Objetivo|En qué consiste|Pasos|Fuentes|Semana|Para quién|Nombre|Fecha|Hora|Lugar|Inicio|Página no encontrada|Volver al inicio|Materiales|Texto de la infografía|Para:|Se entrega|KB|MB" src/_includes/partials src/_includes/partials/material.njk src/*.njk` no devuelve nada (la lista de T016 ampliada, con «Reto de» sin espacio final: con `-w` el patrón «Reto de » no encuentra nada; `material.njk` se nombra aunque ya esté en `src/_includes/partials`); `git diff --quiet main -- src/lib/content.js eleventy.config.js` con código 0; `npx playwright test tests/e2e/materials.spec.js` en verde; `npm run comprobar` con código 0; recorrido con teclado de la lista de materiales descrito en la PR (AGENTS.md: tarea con interfaz); PR del grupo en verde.

**Checkpoint (MVP P1)**: US1 y US2 funcionan con el contenido escrito a mano. Parar:
revisión del subagente `revisor` sobre la PR de US2 (cierre de historia) y sobre el MVP
completo antes de seguir.

---

## Phase 5: Diseño visual (H13) — BLOQUEADA

**Purpose**: aspecto de la web. No cambia estructura, textos ni comportamiento.

**BLOQUEADA hasta que el webmaster revise e instale la skill `frontend-design`** (plan, H13).
Ninguna otra tarea depende de estas: US3, US4 y US5 pueden avanzar sin ellas, y deberán
seguir en verde cuando se apliquen.

- [x] T020 [BLOQUEADA] Diseño visual base (colores, tipografía del sistema, disposición) en `src/assets/css/main.css`
  - **Rama**: `tarea/001-T020-diseno-base` · **Depende de**: T019 y el desbloqueo
  - **Límites**: CSS ≤ 20 KB transferidos, 0 fuentes web, 0 imágenes decorativas pesadas (ADR 0013); contraste AA; foco visible; la situación de un reto nunca solo por color (FR-019, FR-028); no se cambian plantillas salvo clases necesarias, ni textos.
  - **Hecho cuando**: `npm run comprobar` en verde (axe 0 infracciones, incluido contraste; Lighthouse dentro del presupuesto).
  - **Comprobación**: `npm run comprobar`; quickstart C1 (teclado) descrito en la PR.

- [x] T021 [BLOQUEADA] Adaptación a móvil, zoom e impresión en `src/assets/css/main.css`
  - **Rama**: `tarea/001-T021-movil-zoom-impresion` · **Depende de**: T020
  - **Hecho cuando**: a 320 px y al 200 % no hay desplazamiento horizontal; al imprimir `/retos/2026-2027/octubre/` solo sale el contenido, legible y sin menús (caso límite «Impresión»).
  - **Comprobación**: `npm run comprobar`; quickstart C4 y C5 descritos en la PR; prueba en Playwright con ventana de 320 px que comprueba `scrollWidth <= clientWidth` en las páginas (añadida a `tests/e2e/common.spec.js`, escrita primero y en rojo en la misma rama).

---

## Phase 6: Imagen de la web y despliegue en el VPS (transversal)

**Purpose**: Dockerfile en dos etapas, nginx con CSP y sin cookies, y la prueba de H16.
Integrar el grupo T022 + T023 en `main` despliega la web nueva en el VPS (ADR 0001): es
un lanzamiento sin anunciar, con `noindex` hasta el estreno (N6, ADR 0016, T012 y T050).

**Requisito previo (principio I, hallazgo C2)**: la PR del grupo T022 + T023 NO se
integra hasta que la funcionalidad 002 (páginas legales: declaración de accesibilidad,
aviso legal e información de privacidad) esté especificada, implementada e integrada en
`main`, con sus enlaces en el pie de `base.njk`. Así la web nueva nunca está publicada
sin declaración de accesibilidad. La declaración puede publicarse como «parcialmente
conforme, en revisión», con fecha, y se actualiza en el estreno (T050) con el resultado
de las comprobaciones a mano (T047).

**Rama del grupo**: `tarea/001-T022-imagen-y-nginx` (T022 + T023).

- [x] T022 Escribir la comprobación de cabeceras de la imagen en `scripts/check-headers.js`, el script `comprobar:cabeceras` y su paso al final de `comprobar` en `package.json` (en rojo con la imagen actual)
  - **Rama**: `tarea/001-T022-imagen-y-nginx` (primer commit) · **Depende de**: T014, T019 y, para integrar la PR del grupo, lo que pide el «Checkpoint (integración de la 002)» de `specs/002-paginas-legales/tasks.md` (las tres páginas legales en `main`, C2)
  - **Objetivo**: plan, flujo («docker build + comprobación de cabeceras (CSP, sin Set-Cookie)»); FR-022, FR-024, SC-005; ADR 0007. `comprobar:cabeceras` forma parte de `npm run comprobar` (último paso), para que la secuencia local y la de Actions coincidan (hallazgo M4). Necesita Docker en local.
  - **Qué hace**: `comprobar:cabeceras` construye la imagen, la arranca en un puerto local, pide `/`, `/calendario/` (integrado desde T042–T044: un 404 es un fallo), `/privacidad/`, `/404.html`, la hoja de estilos (la ruta se lee del `<link rel="stylesheet">` de la portada, no va fija en el script) y una ruta inexistente, y comprueba: `Content-Security-Policy` con `default-src 'self'`; `X-Robots-Tag: noindex` en todas las respuestas mientras no se haya hecho el estreno, que se decide con el HTML de `/` que sirve el contenedor (si lleva `noindex`, no hay estreno) (L3, ADR 0016; T050 cambia esta comprobación); ninguna respuesta con `Set-Cookie`; ruta inexistente → 404 con la página en español y los tres enlaces legales del pie (`/accesibilidad/`, `/aviso-legal/`, `/privacidad/`; FR-002 de la 002); contenido comprimido si el cliente lo pide; tras las peticiones, `docker logs` del contenedor sin ninguna IP (`\b\d{1,3}(\.\d{1,3}){3}\b`) ni líneas de acceso `GET /` (ADR 0018); al acabar, para y borra el contenedor. Si Docker no está disponible, falla con un mensaje claro en español (no se salta en silencio).
  - **Hecho cuando**: con el `Dockerfile` actual (hola mundo, sin CSP) la orden falla en la CSP.
  - **Comprobación**: `npm run comprobar:cabeceras` sale con código distinto de 0 y dice qué cabecera falta, en local, antes del primer commit.
  - **Nota (revisión de la PR #47)**: ver la «Actualización 2026-12-11» del ADR 0007 (CSP completa y exacta, cabeceras nuevas, IP en IPv4/IPv6/«client:», 403 → 404, página 50x propia).

- [x] T023 Sustituir el `Dockerfile` por el de dos etapas, crear `nginx/nginx.conf` y `nginx/default.conf`, borrar `site/` y añadir `comprobar:cabeceras` a `.github/workflows/despliegue.yml` y a `AGENTS.md`
  - **Rama**: `tarea/001-T022-imagen-y-nginx` · **Depende de**: T022, lo que pide el «Checkpoint (integración de la 002)» de `specs/002-paginas-legales/tasks.md` (las tres páginas legales integradas en `main`, con sus enlaces en el pie, C2), y la tarea MANUAL del proxy de la 002 (002-T002, ADR 0018; su resultado puede cambiar el texto de `/privacidad/`): la PR del grupo no se integra antes
  - **Objetivo**: ADR 0007, ADR 0016 y ADR 0018. Etapa 1 `node:26.13.1-alpine3.24`: `npm ci --omit=dev`, validación y compilación (`npm run build && npm run comprobar:legal`). Etapa 2 `nginx:1.30.9-alpine3.24`: solo la carpeta generada, `nginx/nginx.conf` (sustituye la configuración principal de la imagen: `access_log off` en `http`, `error_log stderr notice` a nivel principal, `error_log stderr emerg` en `http`, `log_not_found off`; ADR 0018) y `nginx/default.conf` (CSP `default-src 'self'`, `X-Robots-Tag: noindex` en todas las respuestas hasta el estreno (L3, ADR 0016), compresión, caché larga para `/materiales/`, `error_page 404 /404.html`, sin cookies). Etiquetas completas, nunca `stable`.
  - **Hecho cuando**: la imagen se construye, `comprobar:cabeceras` pasa, está como paso de «comprobar» en Actions (mismo orden que `npm run comprobar`) y como línea en «Comprobaciones» de AGENTS.md, que dice que necesita Docker en local. En `despliegue.yml`, el job `desplegar` lleva `permissions: {}` y la clave `concurrency` usa un grupo que no mezcla las PR con los despliegues de `main` (p. ej. `group: despliegue-${{ github.ref }}`, o separado por evento); con el grupo único `despliegue` y `cancel-in-progress: false`, una ejecución de PR puede sustituir a un despliegue de `main` pendiente (hallazgo de la revisión de T002).
  - **Comprobación**: `docker build .` correcto; `npm run comprobar` con código 0 (incluye `comprobar:cabeceras`); en local, con `content/curso.yml` estropeado a propósito (sin integrar), `docker build .` falla en el paso de validación con el mensaje en español (quickstart A8); con un dato pendiente (`null`) en `src/legal/datos.yml` y el estreno activado (portada sin `noindex`; en local, sin integrar), `docker build .` falla en `comprobar:legal` con su mensaje en español; PR del grupo en verde.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (toca `.github/workflows/` y `nginx/`).
  - **Nota (revisión de la PR #47)**: ver la «Actualización 2026-12-11» del ADR 0007 (CSP completa y exacta, cabeceras nuevas, IP en IPv4/IPv6/«client:», 403 → 404, página 50x propia).

- [ ] T024 [MANUAL · webmaster] Probar en Easypanel qué pasa cuando falla la compilación (HUECO H16, quickstart D12); resultado en `docs/decisiones/0007-compilacion-y-servidor.md`
  - **Aplazada (2026-12-11) a antes de T040**: hoy solo despliega Actions (la fuente es GitHub sin token: sin webhook ni Auto Deploy, comprobado el 2026-12-11) y Actions no despliega si `comprobar` falla, así que un fallo de compilación no llega a producción.
  - **Rama**: no aplica (se usa una rama de ensayo `ensayo/h16`, que se borra al acabar: excepción autorizada por el webmaster a «no borres ramas remotas», recogida en AGENTS.md por la sesión principal, hallazgo M2) · **Depende de**: T023
  - **Pasos**:
    1. En Easypanel, crear un servicio de ensayo aparte de producción (p. ej. `web-ensayo`), con Auto Deploy desactivado, que construya el `Dockerfile` desde la rama `ensayo/h16`.
    2. Desplegar una versión buena y anotar lo que sirve (p. ej. el texto del `h1`).
    3. En `ensayo/h16`, estropear el contenido (p. ej. `hora: "25:00"`) y lanzar el despliegue del servicio de ensayo desde Easypanel.
    4. Ver si el servicio sigue sirviendo la versión buena o queda caído.
    5. Aprovechar para comprobar si la URL del Deployment Trigger de producción empieza por `https://` (pregunta abierta de ESTADO.md), sin copiarla en ningún sitio.
    6. Borrar el servicio de ensayo y la rama remota `ensayo/h16` (excepción M2).
  - **Hecho cuando**: el resultado está anotado como «Actualización» en el ADR 0007 (lo redacta la sesión principal).
  - **Comprobación**: captura o descripción de lo que sirvió el servicio tras el fallo. Si NO conserva la versión anterior: PARAR; se pasa a compilar en Actions y publicar la imagen en GitHub Container Registry con un ADR nuevo (ADR 0007, «Consecuencias»), y hay que replanificar T023.
  - **Enmienda 2026-12-29 (ADR 0023, aceptado)**: T024 queda sustituida por T064. Con la imagen compilada en Actions (T062) un fallo de compilación ya no llega al VPS, así que sobran los pasos 3 y 4; lo que sigue haciendo falta (el contenedor anterior sigue sirviendo si falla la descarga o el arranque, si el aviso vuelve a descargar `produccion`, si cambia la URL del aviso, y el paso 5) pasa a T064. T024 se da por hecha cuando lo esté T064.

---

## Phase 7: User Story 3 - Publicar o cambiar el reto del mes sin tocar código (Priority: P2)

**Goal**: la comisión publica y corrige retos desde Pages CMS, sin tocar código y sin
poder romper la web; lo mal formado no llega a la web y se avisa por correo.

**Independent Test**: una persona de la comisión, solo con `docs/guia-publicar.md`,
publica un reto de prueba con un material y corrige la hora del motriz (quickstart D6 y
D7, SC-003).

**Ramas de grupo**: `tarea/001-T025-pages-yml` (T025 + T027),
`tarea/001-T031-control-commits-app` (T031 + T032) y `tarea/001-T033-correo-aviso`
(T033 + T034).

**Permisos de la GitHub App (decisión N2, mínimo privilegio)**: se ensaya SIN
«Administration» con escritura (sin ese permiso o, si hace falta, solo lectura), SIN
«Actions» con escritura (no se usan las acciones de Pages CMS) y SIN «Workflows». Si
Pages CMS necesita «Administration» con escritura: PARAR. El webmaster decide con un ADR,
porque con ese permiso la app podría cambiar los rulesets de `main`.
Enmienda 2026-12-25 (Pages CMS 3.x): el asistente de 3.8.1 pide Contents (lectura y escritura),
Actions (lectura y escritura, solo para las acciones), Metadata (lectura) y Email addresses
(lectura); «Administration» con escritura solo con `--templates`, que no se usa; nunca
«Workflows» (<https://pagescms.org/docs/self-hosting/github-app/>). N2 se mantiene: se quita
«Actions» con escritura. Checks y Commit statuses ya no se piden.

Enmienda 2026-12-25 (Pages CMS 3.x): versión 3.8.1 con SQLite en un volumen, sin PostgreSQL (ADR 0005,
actualización del 2026-12-25; ADR 0021, aceptada el 2026-12-25). Nueva tarea T053 (proyecto del panel).

### Tests for User Story 3 ⚠️

- [x] T025 [P] [US3] Escribir la prueba de coherencia entre `.pages.yml` y los esquemas en `tests/unit/pages-config.test.js` (en rojo)
  - **Rama**: `tarea/001-T025-pages-yml` (grupo T025 + T027; primer commit) · **Depende de**: T003
  - **Casos** (contracts/panel-pages-cms.md, «Reglas»): cada campo de `schemas/*.schema.json` aparece con la misma clave, el mismo carácter obligatorio y el mismo patrón; los `select` tienen los mismos valores que los `enum`; los campos derivados y fijos no aparecen; ningún campo `rich-text` ni de código; `commit.identity: app`; plantillas de commit sin `{userName}` ni `{userEmail}` y con los textos del contrato («docs(contenido): crea {path}», etc.); una sola fuente de medios `materiales` con `input: content/materiales`, `output: /materiales` y extensiones `pdf`, `png`, `jpg`, `jpeg`; las tres entradas («Curso y calendario», «Retos del mes», «Enlace al Genially») con sus rutas; ninguna sección `actions` (no se usan las acciones de Pages CMS); la descripción de la lista `materiales` y la del campo `archivo` contienen «No subas fotos de los retos» y dicen que PNG y JPG son solo para carteles e infografías (decisión del 2026-11-19, hallazgos M3 y M6); el campo `archivo` tiene `extensions: [pdf, png, jpg, jpeg]` (M7; la restricción por tipo la prueba T006, no esta prueba).
  - **Casos añadidos** (Enmienda 2026-12-25 (Pages CMS 3.x), contracts/panel-pages-cms.md, reglas 5, 7, 8 y 9 y «Entradas de contenido»): en ningún nivel (`settings`, cada colección, cada fichero, cada fuente de medios) hay `commit.identity: user`, `allowCustomMessage: true` ni plantillas con `{userName}`, `{userEmail}` o `{user}`; ninguna clave `actions` en ningún nivel; «Retos del mes» con `operations.delete: false` y `operations.rename: false`; «Curso y calendario» y «Enlace al Genially» con `operations: false`; `meses` con `list.min: 9` y `list.max: 9`; la fuente `materiales` con `maxsize: 10MB`; `settings.content.merge` ausente o `false`; `settings.config: false` (regla 9, aceptada el 2026-12-25).
  - **Hecho cuando**: la prueba existe y falla porque no hay `.pages.yml`.
  - **Comprobación**: `node --test tests/unit/pages-config.test.js` falla, en local, antes del primer commit.

- [x] T026 [P] [US3] Escribir las pruebas de regresión de contenido mal formado y de escape en `tests/unit/build-rejects-invalid.test.js` y `tests/e2e/escaping.spec.js`
  - **Rama**: `tarea/001-T026-pruebas-rechazo-y-escape` · **Depende de**: T013, T017
  - **Casos**: US3-3: `npm run build` con una copia temporal inválida de `tests/fixtures/completo` (fecha imposible, infografía sin texto, `publicado` sin fuentes) sale con código distinto de 0, con mensaje en español, y no crea la carpeta de salida indicada si no existía; si ya existía, `scripts/clean-output.js` la borra antes de validar, y la web publicada no cambia porque en el Dockerfile el build falla y no se construye la imagen nueva (enmienda 2026-12-24: antes decía «no crea ni modifica la carpeta de salida indicada»). US3-4 / FR-013: en el proyecto `completo`, el texto `<script>alert(1)</script>` y `<b>negrita</b>` se ven como texto literal y no existe ningún `<script>` ni `<b>` generado a partir de ellos.
  - **Hecho cuando**: las pruebas pasan (protegen algo ya construido en T009, T012 y T016). Es una rama propia: no hay implementación que añadir.
  - **Comprobación**: `node --test tests/unit/build-rejects-invalid.test.js` y `npx playwright test tests/e2e/escaping.spec.js` en verde; para demostrar que la prueba sirve, quitar temporalmente el escape (sin integrar) y ver que falla.

### Implementation for User Story 3

- [x] T027 [US3] Escribir la configuración del panel en `.pages.yml`
  - **Rama**: `tarea/001-T025-pages-yml` (grupo T025 + T027; después del primer commit) · **Depende de**: T025
  - **Objetivo**: contracts/panel-pages-cms.md, con Pages CMS 2.1.8 (<https://pagescms.org/docs/configuration/>; Enmienda 2026-12-25 (Pages CMS 3.x): con Pages CMS 3.8.1, la misma dirección, y las reglas nuevas del contrato: `operations`, `list.min`/`list.max`, `maxsize`, sin `actions` y sin `{user}`). Todo en español claro; descripciones de los campos tal cual en el contrato (p. ej. la de `estado`: «Marca Publicado solo cuando la comisión haya revisado todo el contenido, también lo hecho con IA. Ojo: los borradores se ven en el repositorio público de GitHub.»). Además (M3, M6, M7), las descripciones de la lista `materiales` y del campo `archivo` son las del contrato («No subas fotos de personas: los carteles e infografías llevan texto, iconos o ilustraciones…»; ficha, justificante y documento solo PDF; cartel e infografía PDF, PNG o JPG), y `archivo` lleva `extensions: [pdf, png, jpg, jpeg]`. La restricción por tipo NO se puede poner en el panel (la opción `extensions` es fija por campo, <https://pagescms.org/docs/configuration/fields/file/>): la impone el validador (T006, T009). Lo marcado «comprobar» en el contrato (clave de operaciones, carpeta por reto en `file`, lista fija de 9) se escribe según la documentación y se confirma en T030. (Enmienda 2026-12-25 (Pages CMS 3.x): la clave de operaciones y la lista fija ya están en la documentación de 3.8.1; la carpeta por reto sigue sin confirmar.)
  - **Hecho cuando**: la prueba de T025 pasa.
  - **Comprobación**: `node --test tests/unit/pages-config.test.js` en verde; `npm run comprobar` con código 0; PR del grupo en verde.

- [ ] T028 [P] [US3] [MANUAL · webmaster] Crear la cuenta del centro solo para enviar correo, con verificación en dos pasos y contraseña de aplicación (ADR 0009; sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: — (puede hacerse ya)
  - **Pasos**: pedir a quien administra el Google Workspace del centro una cuenta del centro (no personal) dedicada a enviar; activar la verificación en dos pasos; generar una contraseña de aplicación; guardarla solo donde el centro guarde sus credenciales (nunca en el repositorio, en mensajes ni en `tasks.md`); dejar anotado (ESTADO.md, sin la contraseña) qué cuenta es y quién la administra (HUECO N14).
  - **Hecho cuando**: la cuenta existe, es del centro y tiene contraseña de aplicación.
  - **Comprobación**: desde el Mac, un correo de prueba enviado por `smtp.gmail.com` (587 con STARTTLS o 465 con SSL) con esa cuenta llega a un buzón del centro; la contraseña se introduce sin quedar en el historial del terminal.
  - Enmienda 2026-12-25 (Pages CMS 3.x): la tarea no cambia. En la 3.x el panel usa esta cuenta con el plugin SMTP del paquete (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`; ADR 0009, actualización del 2026-12-25), para las invitaciones y para los códigos de acceso.

- [ ] T029 [P] [US3] [MANUAL · webmaster] Crear una GitHub App de ensayo de la organización, con permisos mínimos, para el panel en local (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: —
  - **Pasos**:
    1. Crear en `iesrioarba` una app de ensayo (p. ej. «…-ensayo») con base `http://localhost:3000`. El asistente de Pages CMS (`npm run setup:github-app` con `--owner-type org --org iesrioarba`, <https://pagescms.org/docs/guides/installing/github-app/>) la crea con los permisos de su documentación, que incluyen «Administration» y «Actions» con escritura: después de crearla, o creándola a mano, dejar los permisos así:
       - Contents: lectura y escritura. Metadata: lectura. Checks y Commit statuses: lectura. Email addresses (cuenta): lectura.
       - Administration: ninguno (si el ensayo demuestra que hace falta, solo lectura).
       - Actions: ninguno o solo lectura. Workflows: ninguno.
    2. Instalarla SOLO en `iesrioarba/web-comision-salud`.
    3. Las claves quedan solo en el `.env.local` de la copia de Pages CMS del Mac, fuera de este repositorio. Se borra al terminar T030.
  - **Enmienda 2026-12-25 (Pages CMS 3.x)**: los pasos 1 y 3 pasan a ser estos (el resto no cambia):
    1. En el Mac, en una carpeta fuera de este repositorio: `npm create pagescms@3.8.1 -- panel-ensayo --target node` (crea el proyecto con `Dockerfile`, <https://pagescms.org/docs/self-hosting/>). Dentro, `npm run setup:github-app -- --mode local --base-url http://localhost:3000 --org iesrioarba --webhook-url <URL>` (<https://pagescms.org/docs/self-hosting/github-app/>). El modo local exige una URL pública para el webhook; la guía propone smee.io, que es un tercero. Decidido por el webmaster (2026-12-25, ADR 0021): no usar smee.io; dar una URL que no se usará y desactivar el webhook («Active») en la configuración de la app al crearla; T030 anota si el panel funciona sin webhook (la caché se revisa sola cada pocos minutos, <https://pagescms.org/docs/self-hosting/environment-variables/#cache-tuning>).
    2. Después de crearla, en GitHub dejar los permisos así: Contents lectura y escritura; Metadata lectura; Email addresses (cuenta) lectura; Actions ninguno (si el ensayo demuestra que hace falta, solo lectura); Administration ninguno; Workflows ninguno; sin Checks ni Commit statuses. Quitar «Actions» puede obligar a quitar el evento `workflow_run`: se acepta. Desactivar «Expire user authorization tokens» (lo pide la guía).
    3. Las claves quedan solo en el `.env.local` del proyecto `panel-ensayo` del Mac, fuera de este repositorio. Se borra al terminar T030.
  - **Hecho cuando**: la app existe, instalada solo en este repositorio, sin «Workflows», sin «Administration» con escritura y sin «Actions» con escritura.
  - **Comprobación**: página de permisos de la app en la organización (descrita, sin claves), con los permisos de la lista.

- [ ] T030 [US3] [MANUAL · webmaster] Ensayar Pages CMS 2.1.8 (Enmienda 2026-12-25 (Pages CMS 3.x): 3.8.1) en local en el Mac con Docker antes de montarlo en el VPS (H15, H16 del panel y permisos mínimos); resultado en `docs/decisiones/0005-panel-de-edicion-pages-cms.md`
  - **Rama**: rama de ensayo `ensayo/panel` del repositorio de la web (se borra al acabar: excepción autorizada por el webmaster a «no borres ramas remotas», recogida en AGENTS.md por la sesión principal, hallazgo M2) · **Depende de**: T027, T028, T029 y la tarea de la 002 que crea `tests/panel/panel-accessibility.spec.js` (002-T012)
  - **Pasos**:
    1. PostgreSQL 16 en Docker, como dice la guía local (<https://pagescms.org/docs/guides/installing/>).
    2. Pages CMS en la etiqueta 2.1.8, en una carpeta fuera de este repositorio, con `.env.local` (base de datos, `BETTER_AUTH_SECRET`, `CRYPTO_KEY`, claves de la app de T029, `EMAIL_PROVIDER=smtp` y SMTP de la cuenta de T028). `npm run db:migrate`, `npm run build`, `npm run start`.
    3. Probar también a construir y arrancar Pages CMS dentro de un contenedor: la guía de autoalojamiento no trae imagen ni Dockerfile oficial (HUECO N1); anotar qué funciona para Easypanel.
    4. **Permisos mínimos (N2)**: con la app de T029 (sin «Administration» con escritura y sin «Actions» con escritura), anotar qué funciona y qué no en cada punto del paso 5 y cualquier error de permisos. Si algo exige «Administration» con escritura: PARAR y no seguir con T036; el webmaster decide con un ADR. Si algo exige «Administration» o «Actions» de lectura, anotarlo y probar con ese permiso de lectura.
    5. Abrir el panel sobre `ensayo/panel` y comprobar: que lee `.pages.yml` de esa rama (H15); que las tres entradas y sus etiquetas salen en español; que «25:00» en la hora muestra «Escribe la hora así: 11:30» y no guarda (D8); cómo guarda un campo opcional vacío (`""`, `null` o ausente); si la lista de 9 meses se puede fijar; si la carpeta del campo `file` admite variables; la clave de operaciones; que el commit lo firma la app, con el mensaje del contrato y sin nombre ni correo de quien edita (D11); y el autor exacto (nombre y correo) de los commits de la app, para la variable `PANEL_APP_AUTOR` (HUECO N3).
    6. Invitar como colaboradora una dirección de prueba del centro (no `example.org`, que no recibe correo: HUECO N4) y entrar con ella.
    7. **Accesibilidad del panel (FR-011a y SC-009 de la 002, research R6 de la 002)**: ejecutar `PANEL_URL=http://localhost:3000 npx playwright test --project=panel --headed` (`tests/panel/panel-accessibility.spec.js`), entrar a mano en la pausa y recorrer inicio de sesión, lista de entradas, edición de un reto, subida de un material, lista de materiales y colaboradores; después, recorrer las mismas pantallas con teclado y con lector de pantalla (NVDA + Firefox o VoiceOver + Safari). Anotar los fallos sin datos personales (pantalla, regla o problema, impacto). Anotar también qué guarda Pages CMS como «datos técnicos de la sesión» (H9 de la 002).
    8. Si algo obliga a cambiar `.pages.yml`, los esquemas o el validador: nueva tarea, no se arregla aquí.
    9. Borrar la app de ensayo, la base de datos y la rama remota `ensayo/panel` (excepción M2).
  - **Enmienda 2026-12-25 (Pages CMS 3.x)**: los pasos 1 a 3 pasan a ser estos (sin PostgreSQL; los pasos 4 a 9 siguen):
    1. En el proyecto `panel-ensayo` de T029: añadir el plugin SMTP en `pagescms.config.ts` (`import { smtp } from 'pagescms/plugins/smtp'` y `plugins: [smtp()]`) y en `.env.local` las variables SMTP de la cuenta de T028, `SMTP_FROM`, `PAGESCMS_DEFAULT_LANGUAGE=es` y `ADMIN_EMAILS` con el correo del webmaster.
    2. Primero sin contenedor: `npm run migrate -- --local` y `npm run dev` (<https://pagescms.org/docs/self-hosting/>).
    3. Después con el contenedor del proyecto, como lo hará Easypanel: `npm install` (crea `package-lock.json`), copiar las variables a `.env.production.local` (con `BETTER_AUTH_URL=http://localhost:3000`), `docker compose up -d --build` y `docker compose logs cms` (<https://pagescms.org/docs/self-hosting/node/#docker-compose>). Comprobar que la base de datos queda en el volumen `/data` (al recrear el contenedor siguen los colaboradores) y que el contenedor aplica las migraciones al arrancar. Resuelve N1.
    Además de lo del paso 5, anotar: que los commits de una persona colaboradora los firma la app y los del webmaster salen con su cuenta (D11); que el panel pide un nombre visible al entrar por primera vez y qué pasa con unas iniciales (ADR 0010); si la tabla `session` guarda IP y navegador (H9 de la 002); si `docker compose logs cms` muestra correos o IP (ADR 0018); si funciona sin webhook (T029) y sin el permiso «Actions»; si al guardar se pierden los comentarios del YAML; que la interfaz y los correos salen en español; que «Admin → Sign-in access» con una regla impide entrar a un correo no invitado (D9). Y cómo aparece la app como autor de sus commits (nombre y correo exactos), para `PANEL_APP_AUTOR` (enmienda 2026-12-27, T031).
    Y el paso 9 queda: borrar la app de ensayo, el proyecto `panel-ensayo` (con su `.env*` y su volumen: `docker compose down -v`) y la rama remota `ensayo/panel`.
    Paso 0, antes de todo lo anterior (decisión del webmaster, 2026-12-25): volver a comprobar cuál es la última versión 3.x estable de Pages CMS (marcada `Latest`, sin beta ni rc, en <https://github.com/hunvreus/pagescms/releases> y `dist-tags.latest` de <https://registry.npmjs.org/pagescms>). Si no es la 3.8.1, actualizar antes el ADR 0021 (versión, fecha y notas de versión leídas buscando cambios incompatibles) y usar esa versión en este ensayo y en T029, T036 y T053.
  - **Sin confirmar desde 001-T027 (2026-12-26, PR #69)**: (a) carpeta por reto en `archivo`: en 3.8.1 `options.path` es una ruta fija («Folder to open first», <https://pagescms.org/docs/configuration/fields/file/>) sin variables documentadas, así que `.pages.yml` no la pone y el selector abre `content/materiales`; comprobar si admite variables y, si no, cómo se ordenan los materiales por reto. (b) Objetos vacíos de `tutoria` y `familia`: en el panel son `required: true` como en el esquema (que exige las claves aunque todos sus campos sean opcionales), y en 3.8.1 `required: true` en un objeto significa que no puede quedar vacío; comprobar si se puede guardar un reto con la tutoría o la familia sin rellenar y qué escribe en el fichero (`{}`, ausente o con claves vacías), y que el validador lo acepte. Según el código de 3.8.1, `familia` vacía se guardaría sin la clave (hallazgo N4 de la revisión de la PR #69, «Para la fase 7»).
  - **Hecho cuando**: cada punto de los pasos 4 y 5 tiene resultado escrito, con la lista final de permisos necesarios (lo redacta la sesión principal como «Actualización» del ADR 0005, y en ESTADO.md); y existe la tabla de fallos de accesibilidad del paso 7, que alimenta una PR de la 002 (002-T029: declaración y `panel_comprobado`).
  - **Comprobación**: lista de resultados con «sí/no» y observaciones, incluida la lista de permisos con los que funciona; ningún secreto en ella.
  - **Enmienda 2026-12-29 (ADR 0023, medida 2a)**: añadir al ensayo: tras dar un alta con la cuenta de GitHub del webmaster, retirar la autorización de la app en GitHub (Settings → Applications → Authorized GitHub Apps → Revoke) y comprobar que la persona invitada sigue entrando por correo y guardando; y que una baja con «Sign-in access» y revocar sus sesiones impide volver a entrar. Si alguna falla, PARAR: la medida 2a no vale y decide el webmaster. Resultado en ESTADO.md.

- [ ] T053 [US3] Crear el proyecto de Pages CMS 3.8.1 en `panel/` para que Easypanel lo construya (enmienda 2026-12-25 (Pages CMS 3.x); ADR 0021)
  - **Rama**: `tarea/001-T053-proyecto-panel` · **Depende de**: T030 (que el contenedor funcione) y el visto bueno del webmaster al ADR 0021 (si elige otra ubicación que `panel/`, esta tarea se reescribe; visto bueno dado el 2026-12-25 con la opción A, `panel/`)
  - **Ficheros**: `panel/package.json`, `panel/package-lock.json`, `panel/pagescms.config.ts`, `panel/Dockerfile`, `panel/compose.yaml`, `panel/.dockerignore`, `panel/.gitignore`, `panel/README.md`; y `.dockerignore` de la raíz (añadir `panel`). Ningún `.env*` (solo `panel/.env.example`, sin valores). El generador crea `panel/.env.local` con un `BETTER_AUTH_SECRET` aleatorio: se borra sin abrirlo (está en `.gitignore`, pero no debe quedarse en la copia de trabajo).
  - **Objetivo**: generar el proyecto con `npm create pagescms@3.8.1 -- panel --target node`, sin la ayuda interactiva de la GitHub App ni de la base de datos (<https://registry.npmjs.org/create-pagescms>, <https://pagescms.org/docs/self-hosting/node/#docker-compose>), y después:
    - `pagescms` con versión exacta `3.8.1` en `panel/package.json` y en `panel/package-lock.json` (creado con `npm install` en `panel/`).
    - `panel/pagescms.config.ts` con `target: 'node'` y `plugins: [smtp()]` (`import { smtp } from 'pagescms/plugins/smtp'`), y ningún otro plugin.
    - `panel/Dockerfile` igual que el generado, salvo la imagen base, fijada a una etiqueta exacta de Node 22 en Debian bookworm slim (última 22.x publicada en <https://hub.docker.com/_/node> ese día; el 22 es el que prueba Pages CMS). Sigue con `DATABASE_URL=file:/data/pagescms.db`, usuario `node`, puerto 3000 y `npm run migrate` antes de arrancar. No escribe ninguna variable de entorno en la imagen.
    - `panel/README.md` en español: qué es, que los secretos van solo en Easypanel (ADR 0021) y cómo se actualiza (PR que cambia la versión exacta, notas leídas, ADR 0021).
    - `.dockerignore` de la raíz con `panel`, para que la imagen de la web no lo copie.
    - `panel/compose.yaml` se queda como lo genera el proyecto: Easypanel no lo usa (construye el `Dockerfile`), pero sirve para probar en local como en T030.
  - **Hecho cuando**: `panel/` tiene esos ficheros con esas condiciones; la imagen del panel se construye; la web no cambia.
  - **Comprobación**: `grep -n '"pagescms": "3.8.1"' panel/package.json`; `grep -n 'smtp()' panel/pagescms.config.ts`; `grep -n '^FROM node:22\.[0-9]*\.[0-9]*-bookworm-slim' panel/Dockerfile`; `git ls-files panel | grep -E '\.env($|\.)' | grep -v '\.env\.example$'` sin salida; `docker build panel/` termina con código 0; `npm run comprobar` con código 0 (la web no usa `panel/`); PR en verde. Revisión del `revisor` (dependencia nueva y fichero de imagen).

- [x] T054 [US3] Cerrar los hallazgos N1, N2, N3, N5, N6 y N7 de la revisión de la PR #69 en `tests/unit/pages-config.test.js`, `.pages.yml`, `scripts/validate-content.js` y `tests/unit/validate-content.test.js` (orden del webmaster, 2026-12-26; N4 no entra: se confirma en T030, nota b)
  - **Rama**: `tarea/001-T054-hallazgos-panel` · **Depende de**: T025, T027
  - **Casos de `tests/unit/pages-config.test.js`** (en rojo antes de tocar `.pages.yml`; solo debe fallar N5):
    - N1: todo campo `date` lleva `default: ""` y `options.format: yyyy-MM-dd` (sin `default: ""`, 3.8.1 rellena la fecha con la de hoy).
    - N2: ningún campo lleva `options.multiple`, `hidden: true` ni `default: true` en los booleanos; `readonly` solo en `meses.mes`.
    - N3: lista blanca de claves por nivel (raíz, `settings`, `settings.commit`, cada medio, cada entrada, cada campo y sus `options` por tipo), sacada de `src/shared/configuration-schema.ts` de la etiqueta 3.8.1 de Pages CMS (citada en un comentario), sin dependencias nuevas: una clave mal escrita impide cargar la configuración.
    - N5: «Retos del mes» con `view.primary: nombre` (contrato, enmienda 2026-12-26).
  - **`.pages.yml`** (N5, N6): `view.primary: nombre` en «Retos del mes»; el comentario de `settings.commit` dice «Los commits de las personas colaboradoras los firma la app; los de quien administra, su cuenta (ADR 0010).» (`docs/public/configuration/settings.md` de 3.8.1).
  - **Casos de `tests/unit/validate-content.test.js`** (N7, en rojo antes de la regla): el fichero de un reto se llama exactamente `${curso}-${mes}.yml`; nombre correcto pasa; mes distinto falla; curso distinto falla; con `mes` inválido sale solo el error de esquema. Mensaje en español con el fichero, por ejemplo: «El fichero se llama 2026-2027-octubre.yml pero el reto es de noviembre de 2026-2027: el nombre debe ser 2026-2027-noviembre.yml». La descripción de `mes` en `.pages.yml` no cambia (la protección es el validador).
  - **Interfaz de la regla del nombre** (decisión del webmaster, 2026-12-26: «nombre primero»): el error va en el fichero mal nombrado con `field: ''` (es del fichero, como los de lectura); solo si `curso` y `mes` no tienen error de esquema y son textos. Si el nombre correcto ya lo tiene otro reto, el mensaje lo dice: «El fichero se llama 2026-2027-diciembre.yml pero el reto es de noviembre de 2026-2027: el nombre debe ser 2026-2027-noviembre.yml, y ya hay otro reto con ese nombre.» Un reto con el nombre mal no entra en la regla de mes repetido, así que cada caso sigue dando un solo error: el caso existente «un mes repetido en el mismo curso» (cambiar el `mes` de `2026-2027-diciembre.yml` a `noviembre`) pasa a esperar el error de nombre en `retos/2026-2027-diciembre.yml`, con ese mensaje, y ninguno en `retos/2026-2027-noviembre.yml`. La regla de mes repetido se queda como red de seguridad.
  - **Hecho cuando**: las pruebas nuevas pasan; cada una falla con su mutación (quitar `default: ""` de una fecha, una clave mal escrita en un campo, `hidden: true` en un campo, la regla del validador desactivada); no cambian `src/`, `content/`, `nginx/`, `.github/` ni `package.json`.
  - **Comprobación**: `node --test tests/unit/pages-config.test.js tests/unit/validate-content.test.js` en verde; las cuatro mutaciones en rojo; `npm run comprobar` con código 0; `git diff --stat origin/main -- src content nginx .github package.json` vacío; PR en verde y revisión del `revisor`.

- [x] T031 [US3] Escribir las pruebas del control de commits de la app en `tests/unit/panel-commits.test.js` (en rojo)
  - **Rama**: `tarea/001-T031-control-commits-app` (grupo T031 + T032; primer commit) · **Depende de**: T030
  - **Enmienda 2026-12-27 (decisión del webmaster)**: se programa antes de T030; de T030 solo sale el valor de `PANEL_APP_AUTOR`, que se crea en T035 y se comprueba en T041. Mientras la variable no exista o esté vacía, el paso no revisa nada, lo dice en el registro («Sin PANEL_APP_AUTOR: todavía no hay panel; no se revisan los commits de la app») y sale con 0.
  - **Objetivo**: ADR 0005: «“comprobar” DEBE fallar si un commit hecho por la app modifica algo fuera de `content/` y `.pages.yml`». Las pruebas crean un repositorio git temporal con commits de autores inventados.
  - **Casos**: commit de la app que toca solo `content/…` o `.pages.yml` → bien; commit de la app que toca `src/`, `.github/workflows/…`, `package.json` o `contentx/…` → falla y nombra el fichero; commit de una persona que toca `src/` → no le afecta; varios commits en un mismo `push` (rango `before..after`) → se revisan todos; el autor de la app se reconoce con el valor de la variable del repositorio `PANEL_APP_AUTOR` (N5; valor obtenido en T030 y creado en T035); sin `PANEL_APP_AUTOR` o con la variable vacía → no se revisa nada, el registro dice «Sin PANEL_APP_AUTOR: todavía no hay panel; no se revisan los commits de la app» y sale con 0 (enmienda 2026-12-27).
  - **Hecho cuando**: las pruebas existen y fallan porque `scripts/check-panel-commits.js` no existe.
  - **Comprobación**: `node --test tests/unit/panel-commits.test.js` falla por módulo inexistente, en local, antes del primer commit.

- [x] T032 [US3] Implementar `scripts/check-panel-commits.js` y añadirlo como primer paso de «comprobar» en `.github/workflows/despliegue.yml`
  - **Rama**: `tarea/001-T031-control-commits-app` (grupo T031 + T032; después del primer commit) · **Depende de**: T031
  - **Enmienda 2026-12-27 (decisión del webmaster)**: se programa antes de T030; de T030 solo sale el valor de `PANEL_APP_AUTOR`, que se crea en T035 y se comprueba en T041. Mientras la variable no exista o esté vacía, el paso no revisa nada, lo dice en el registro («Sin PANEL_APP_AUTOR: todavía no hay panel; no se revisan los commits de la app») y sale con 0.
  - **Objetivo**: solo en `push` a `main`; recorre `github.event.before..github.event.after` (el `checkout` necesita el historial suficiente); lee `vars.PANEL_APP_AUTOR`; falla con un mensaje claro. Exporta también la función que dice si un commit es «de contenido hecho por la app», para T034.
  - **Hecho cuando**: las pruebas de T031 pasan y el paso está en el flujo.
  - **Comprobación**: `node --test tests/unit/panel-commits.test.js` en verde; PR del grupo en verde.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (control de commits de la app y `.github/workflows/`).
  - **Enmienda 2026-12-29 (001-T057, ADR 0022)**: T031 y T032 quedan sustituidas por T055 y T056 (PR #73): `.pages.yml` ya no es ruta admitida (D4), el control no reconoce la app por el autor ni usa `PANEL_APP_AUTOR` (D3, D9) y `scripts/check-panel-commits.js` ya no existe (D1).

**Endurecer el control de los commits de la app (ADR 0022, aceptado el 2026-12-27: opción de
conjunto 1, D1 a D10)**. Orden: T058 (pasos 1 a 4, ensayo) antes de T056; T055 y T056 en una
rama; T057 en paralelo; T058 paso 5 tras integrar T056; T059 antes de T040. T035 y T040 no se
hacen hasta que T055 a T059 estén hechas.
Enmienda 2026-12-29 (001-T057, N6 de la revisión de la PR #73): este orden cambió con la
enmienda de T056 del 2026-12-27. T055 y T056 se hicieron antes de T058 (integradas en la PR
#73); T058 (pasos 1 a 5) va después, y siempre antes de T035 y T040.

- [x] T055 [US3] Escribir las pruebas del control endurecido en `tests/unit/panel-commits.test.js` (en rojo)
  - **Rama**: `tarea/001-T055-endurecer-control-commits` (grupo T055 + T056; primer commit) · **Depende de**: ADR 0022 aceptado, T032
  - **Objetivo**: fijar con pruebas las decisiones D1 a D9 del ADR 0022 (D10 es un permiso de la app: se comprueba en T036 y T058). Repositorio git temporal con autores inventados y evidentes, como en T031. El módulo se importa desde `.github/workflows/check-panel-commits.mjs` (D1); la orden se ejecuta con `node` sobre ese fichero, con la base de confianza en un fichero temporal y la respuesta de la API de PR sustituida por un doble (sin red en las pruebas).
  - **Casos**:
    - D2/P1: un commit directo malo que quedó en `main` en un push anterior hace fallar el push siguiente aunque este solo traiga una fusión de PR buena; con la base movida por detrás del commit malo, pasa; base que no está en la cadena de primeros padres → falla (código 2).
    - D3/P2: fusión de dos padres que no es la de una PR integrada (el doble de la API no la devuelve, o devuelve otra `merge_commit_sha`) → falla aunque su diff con el primer padre esté vacío; fusión de una PR integrada por una persona (`merged_by.type` `User`) que trae cambios en `src/` → pasa; la misma fusión con `merged_by.type` `Bot` (la fusionó una app) → falla; con `merged_by` `null`, sin `merged_by` o sin `type` → falla (código 2, cerrado); commit de cero o tres padres → falla; el ataque de P2 (commit sobre un `main` antiguo que solo cambia `content/` y fusión que devuelve `src/` a la versión antigua) → falla; API que no responde → falla (código 2).
    - D3/P3a: commit directo que toca `src/` con el autor y el committer de una persona → falla (ya no importa el autor); sin ninguna variable de entorno de autor, el control actúa igual (D9).
    - D4/P3b: commit directo que solo cambia `.pages.yml` → falla; que solo cambia `content/retos/…` → pasa.
    - D5/P4: ruta con salto de línea o con otro carácter de control (U+0000 a U+001F, U+007F) dentro de `content/` → falla, y en la salida la ruta va como cadena JSON (ninguna línea de la salida empieza por `::`).
    - D6/P5: enlace simbólico (120000), submódulo (160000) o fichero ejecutable (100755) en `content/` → falla; borrar un fichero de `content/` → pasa.
    - D7/P7: `FORCED=true` (o el nombre que fije T056 para `github.event.forced`) → falla; `AFTER_SHA` de 40 ceros → falla.
    - D8/P3c: con un `.mailmap` hostil en el commit revisado, el resultado no cambia.
    - D1/P6: el módulo no importa nada que no sea `node:` (se comprueba leyendo sus `import`) y no lee ficheros de la copia de trabajo (las pruebas lo ejecutan con un directorio de trabajo cuyo `scripts/` y `package.json` son hostiles: `"type": "commonjs"` y un `scripts/check-panel-commits.js` que sale con 0).
  - **Hecho cuando**: las pruebas existen y fallan porque `.github/workflows/check-panel-commits.mjs` no existe.
  - **Comprobación**: `node --test tests/unit/panel-commits.test.js` falla por módulo inexistente, en local, antes del primer commit; con un doble vacío, todos los fallos son `AssertionError` (decisión del 2026-11-26).

- [x] T056 [US3] Implementar el control endurecido en `.github/workflows/check-panel-commits.mjs` y su paso en `.github/workflows/despliegue.yml`
  - **Rama**: `tarea/001-T055-endurecer-control-commits` (grupo T055 + T056; después del primer commit) · **Depende de**: T055, T058 pasos 1 a 4 (el paso 5 va después de integrar esta tarea; si T058 demuestra que la app SIN «Workflows» puede escribir un `.mjs` en `.github/workflows/`, PARAR: se aplica la opción B de P6 del ADR 0022 y esta tarea se reescribe)
  - **Enmienda 2026-12-27 (decisión del webmaster)**: T056 se programa antes de T058. T058 (pasos 1 a 5) se hace después de integrar T056 y siempre antes de T035 y T040, que siguen bloqueadas. Si T058 demuestra que la app sin «Workflows» puede escribir un `.mjs` en `.github/workflows/`, se aplica la opción B de P6 del ADR 0022 en una tarea nueva.
  - **Ficheros**: `.github/workflows/check-panel-commits.mjs` (nuevo), `.github/workflows/panel-commits-base.txt` (nuevo: un SHA de 40 caracteres, el de `main` al abrir la rama), `.github/workflows/despliegue.yml`, `scripts/check-panel-commits.js` (se borra), `scripts/check-invisible-chars.js` (añadir `.github/workflows/*.mjs` a lo que revisa), `tests/unit/panel-commits.test.js` (solo el `import`, si hace falta), `AGENTS.md` («Comprobaciones»: una línea sobre el control y la base).
  - **Objetivo**: D1 a D9 del ADR 0022. Para cada fusión, la PR sale de la API de G8 y `merge_commit_sha` y `merged_by.type` de «Get a pull request» de esa PR (G10: el listado no trae `merged_by`). El paso sigue siendo el primero tras `checkout` y `setup-node`, antes de `npm ci`; se ejecuta en todo `push` a `main`; pasa por `env` `BEFORE_SHA`, `AFTER_SHA`, `github.event.forced` y `GITHUB_TOKEN` (solo para la API de G8 y G10), nunca interpolados en `run:`; el trabajo «comprobar» pide `pull-requests: read` además de `contents: read` (si la documentación o una prueba en la PR demuestran que no hace falta, no se pide). Cada orden git con `--no-mailmap` o `-c log.mailmap=false` y `-c mailmap.file=`. Exporta la función que dice si un commit es un «commit directo de contenido», para T034. Ningún dato de autor en el registro.
  - **Hecho cuando**: las pruebas de T055 pasan; el flujo ejecuta el script desde `.github/workflows/`; `scripts/check-panel-commits.js` ya no existe; `comprobar:caracteres` revisa el script nuevo.
  - **Comprobación**: `node --test tests/unit/panel-commits.test.js` en verde; `npm run comprobar` con código 0; `grep -n 'check-panel-commits' .github/workflows/despliegue.yml` solo muestra la ruta de `.github/workflows/`; `git ls-files scripts/check-panel-commits.js` sin salida; pruebas de mutación a mano (decisión del 2026-12-02), sin integrar: quitar la comprobación de padres, la de modos, la de `forced` y la de la base, y ver que cada una hace fallar alguna prueba; PR en verde.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (control de commits de la app, permisos del flujo y `.github/workflows/`).

- [x] T057 [P] [US3] Llevar las decisiones del ADR 0022 a la documentación: `docs/decisiones/0005-panel-de-edicion-pages-cms.md`, `specs/001-reto-octubre/contracts/panel-pages-cms.md`, `specs/001-reto-octubre/research.md` (R11) y `specs/001-reto-octubre/tasks.md` (T034, T038, T039)
  - **Rama**: `docs/001-T057-adr-0022` · **Depende de**: ADR 0022 aceptado
  - **Objetivo**: enmienda fechada (sin borrar el texto anterior, como las enmiendas del 2026-12-25) en: ADR 0005, «Controles sobre la GitHub App»: rutas admitidas solo `content/` (D4), el control clasifica por forma (D3) y dos rulesets (D7); contrato del panel, «Comprobación» y R11 de `research.md`: lo mismo; T034: el aviso a la comisión se decide por «commit directo de contenido» y distingue «la web está en pausa por un fallo anterior» (consecuencias del ADR 0022); T038: remite a T059; T039: no cambia para la comisión; el procedimiento de incidente (pausar el panel, rotar la clave, revertir y mover la base) va en el documento para quien mantiene la web que decida el webmaster.
  - **Hecho antes (2026-12-27, al aceptar el ADR 0022, PR #72)**: las enmiendas del ADR 0005 («Controles sobre la GitHub App»: D3, D4 y D10; permisos: D10) y la de la regla 9 del contrato del panel (D3 y D4). T057 añade lo que falta: D7 en el ADR 0005, el resto del contrato, R11, T034, T038 y T039.
  - **Hecho cuando**: ningún documento de `specs/` ni de `docs/decisiones/` dice ya que `.pages.yml` es ruta admitida para la app sin una enmienda que lo corrija, y T034 y T038 remiten al ADR 0022.
  - **Comprobación**: `grep -rn 'pages.yml' specs/001-reto-octubre docs/decisiones/0005-panel-de-edicion-pages-cms.md` y revisar que cada frase que admite `.pages.yml` en los commits de la app va seguida de su enmienda; revisión del webmaster en la PR.
  - **Hecho (2026-12-29)**: en la rama `docs/adr-0023-despliegue-y-fusiones` (PR del ADR 0023, no en `docs/001-T057-adr-0022`), con enmiendas fechadas: ADR 0005 (D7, en «Protección de `main`» y en «Controles sobre la GitHub App»), contrato del panel («Comprobación»), R11 de `research.md`, `plan.md` (principio VII, flujo y FR-015: también decían `.pages.yml`), T031 y T032 (sustituidas por T055 y T056), T034, T038, T039 y N6 (párrafo de orden antes de T055 y línea de US3 en «Dependencias»). El procedimiento de incidente sigue sin documento: se propone uno en la descripción de la PR.

- [ ] T058 [US3] [MANUAL · webmaster] Ensayar las barreras de GitHub con la app de ensayo de T029 (sin ficheros del repositorio)
  - **Rama**: `ensayo/panel` (la de T030; se borra al acabar, excepción M2) · **Depende de**: T029; se puede hacer en la misma sesión que T030. El paso 5 depende además de T056 integrada (el control endurecido activo en `main`).
  - **Pasos** (con un token de instalación de la app de ensayo, sin «Workflows» ni «Pull requests» (D10; si la app de ensayo tiene «Pull requests», se le quita antes), generado en el Mac y que no se escribe en ningún fichero del repositorio ni en mensajes):
    1. Intentar crear `.github/workflows/prueba-ensayo.mjs` en `ensayo/panel` con «Create or update file contents» (<https://docs.github.com/en/rest/repos/contents>). Esperado: rechazo. Anotar el código HTTP y el mensaje (sin el token).
    2. Lo mismo con `.github/workflows/prueba-ensayo.yml` (control: debe rechazarse) y con `scripts/prueba-ensayo.txt` (control: debe aceptarse; se borra después).
    3. Guardar desde el panel de ensayo un reto, subir un material y borrarlo; en cada commit, `git log --format='%H %P' ensayo/panel` muestra un solo padre (PC5 del ADR 0022).
    4. D10: intentar abrir una PR de `ensayo/panel` hacia `main` con `POST /repos/{owner}/{repo}/pulls`. Esperado: rechazo (sin «Pull requests»). Anotar el código HTTP y el mensaje.
    5. D3 (tras integrar T056): el webmaster abre una PR inofensiva hacia `main` (por ejemplo, una línea en un documento de `docs/`) y espera a que «comprobar» salga en verde en la PR. Con el token de la app de ensayo, fusionarla con `PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge` y `merge_method: merge`. Esperado: la fusión se acepta (G11: basta Contents) y `gh api repos/{owner}/{repo}/pulls/{pull_number} --jq .merged_by.type` no es `User` (se espera `Bot`); después, «comprobar» FALLA en `main` en ese push, dice que la fusión no la hizo una persona, y `desplegar` no corre. Si el ruleset no deja fusionar a la app de ensayo, se anota el mensaje y el paso se da por bueno solo con las pruebas de T055. Al acabar, el procedimiento de incidente del ADR 0022: PR del webmaster que mueve la base de confianza por delante de esa fusión (tras revisar que la PR fusionada es la inofensiva) y `main` en verde.
  - **Hecho cuando**: los cinco pasos tienen resultado escrito y `main` vuelve a estar en verde tras el paso 5.
  - **Comprobación**: tabla «paso, esperado, obtenido» en ESTADO.md (la redacta la sesión principal), sin secretos. Si el paso 1 se acepta, T056 PARA (ver su «Depende de»). Si en el paso 4 la PR se abre, o en el paso 5 `merged_by.type` es `User` o «comprobar» pasa en `main`, PARAR y avisar al webmaster: D10 o D3 no se cumplen.
  - **Enmienda 2026-12-29 (ADR 0023, medida 1, hueco de T058)**: paso 6, con T030 o justo después: activar el «device flow» en la app de ensayo, generar en el Mac un token de **usuario** del webmaster (no se escribe en ningún fichero ni mensaje) y fusionar con él una PR inofensiva hacia `main` (`--match-head-commit`, «merge»); después `gh api repos/{owner}/{repo}/issues/{n}/events --paginate --jq '.[] | select(.event=="merged")'`. Esperado: `performed_via_github_app` **no `null`**. (6b) Con ese token, intentar fusionar una PR sin «comprobar» en verde: ¿vale la excepción de la app para su token de usuario? (6c) «Revoke» en GitHub y comprobar que `gh api user` con ese token da 401. Si la fusión entró en `main`, procedimiento de incidente del ADR 0022 (mover la base). **Hecho cuando** pasa a incluir el paso 6. Si sale `null`, se cancelan T067 y T068 y se avisa al webmaster (ADR 0023, «Si sale `null`»).

- [ ] T059 [US3] [MANUAL · webmaster] Configurar dos rulesets sobre `main` (sustituye los pasos de T038: decisión D7 del ADR 0022; sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T036 (la app definitiva), T056 integrada
  - **Pasos**: (1) ruleset «main: historia» sobre `main`, con «Restrict deletions» y «Block force pushes», SIN ninguna excepción; (2) ruleset «main: integración» sobre `main`, con «Require a pull request before merging» y tipo de fusión «merge», «Require status checks to pass» con «comprobar» (fuente: GitHub Actions) y la app de T036 como excepción «Always». Si el ruleset actual de `main` ya tiene alguna de estas reglas, se reparte entre los dos sin dejar ningún momento `main` sin la prohibición del force push.
  - **Hecho cuando**: los dos rulesets están activos así.
  - **Comprobación** (solo lectura): `gh api repos/iesrioarba/web-comision-salud/rulesets` lista los dos; `gh api repos/iesrioarba/web-comision-salud/rules/branches/main` muestra juntas las reglas de borrado, force push, PR (con el tipo de fusión) y comprobaciones obligatorias (en la API se esperan `deletion`, `non_fast_forward`, `pull_request` y `required_status_checks`; nombres sin confirmar en la documentación); en la página de cada ruleset, la lista de excepciones del primero está vacía. El guardado real desde el panel se ve en T041.
  - **Enmienda 2026-12-29 (ADR 0023, detalles aceptados)**: en «main: integración» ninguna persona figura como excepción: solo la app de T036. La comprobación lo verifica en la página del ruleset.

**ADR 0023 (aceptado el 2026-12-29): desplegar exactamente lo comprobado y que una fusión sea
de verdad de una persona.** Orden: T060 primero; T061 → T062 → T063 → T064 → T065; T058 paso 6 →
T067 → T068 (se cancelan si el paso 6 da `null`); T066 tras T060; T069 en cualquier momento.
Bloquean T035 y T040: T065, T066, T069 y, si no se cancela, T068. El estreno (T050) va antes si
llega el contenido de enero; T061 y T062 no en la misma semana que el estreno.

- [ ] T060 [US3] [MANUAL · webmaster] Reunir los datos previos del ADR 0023 (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: ADR 0023 aceptado
  - **Pasos**: anotar (1) la arquitectura del VPS (x64 o arm64); (2) los ajustes de paquetes de la organización («Package Creation» y «Default Package Settings», H3 del ADR 0023); (3) el ajuste de aprobación de ejecuciones desde forks del repositorio (H11 del ADR 0023); (4) las excepciones del ruleset actual de `main`.
  - **Hecho cuando**: los cuatro datos están en ESTADO.md, sin secretos.
  - **Comprobación**: lectura en la interfaz de GitHub y de Easypanel o pregunta a quienes gestionan el VPS.

- [ ] T061 [US3] Escribir las pruebas del flujo con imagen en GHCR (en rojo)
  - **Rama**: `tarea/001-T061-imagen-en-ghcr` (grupo T061 + T062; primer commit) · **Depende de**: ADR 0023 aceptado, T060 (arquitectura)
  - **Casos**: `tests/unit/workflow-permissions.test.js` lee `.github/workflows/despliegue.yml` con `yaml`: cuatro trabajos (`imagen`, `comprobar`, `publicar`, `desplegar`); `packages: write` solo en `publicar`; `publicar` con su `if` de `push` a `main` y `needs: [imagen, comprobar]`; `desplegar` con `needs: publicar` y `permissions: {}`; `comprobar` con `needs: imagen`, `if: always()` y un primer paso que falla si `needs.imagen.result` no es `success` (B1: la prueba falla si se quita cualquiera de las dos cosas); `publicar` y `desplegar` no usan `always()`. En `tests/unit/check-headers.test.js`: con `HEADERS_IMAGE` se usa esa imagen y sin ella se construye como hoy. `tests/unit/publish-guard.test.js` para `.github/workflows/check-publish.mjs` (solo módulos `node:`): mover `produccion` solo si `GITHUB_SHA` es la cabeza de `main`; entrada mal formada → no; comparación de identificadores de imagen.
  - **Hecho cuando**: las pruebas existen y fallan con `AssertionError` o por módulo inexistente.
  - **Comprobación**: `node --test` de los tres ficheros, salida guardada; con un doble vacío, todos los fallos son `AssertionError` (decisión del 2026-11-26).

- [ ] T062 [US3] Implementar los trabajos `imagen` y `publicar` en `.github/workflows/despliegue.yml`
  - **Rama**: `tarea/001-T061-imagen-en-ghcr` (grupo T061 + T062; después del primer commit) · **Depende de**: T061
  - **Objetivo**: diseño de la opción 1 del ADR 0023, con B1: trabajos de `despliegue.yml`; `HEADERS_IMAGE` en `scripts/check-headers.js`; `.github/workflows/check-publish.mjs`; `LABEL org.opencontainers.image.source` (en el `Dockerfile` o con `--label`); comparación del `_site/` de la imagen con el probado si la compilación es determinista; `actions/download-artifact` fijada por SHA, con sus notas de versión leídas (actualización del ADR 0007); línea en AGENTS.md («Comprobaciones»: `HEADERS_IMAGE`; «Flujo de un grupo», punto 9: `publicar`).
  - **Hecho cuando**: las pruebas de T061 y `npm run comprobar` en verde; la PR en verde (corren `imagen` y `comprobar`, no `publicar`); el registro de `comprobar:cabeceras` dice que usa la imagen del artefacto; B1 demostrado en una PR de ensayo (rama `ensayo/…`, se cierra sin integrar y se borra) con el `Dockerfile` roto: `imagen` en rojo y «comprobar» en **rojo**, no omitido. Al integrar, Easypanel sigue con la fuente GitHub: producción no cambia.
  - **Comprobación**: salidas reales en el informe del grupo; pruebas de mutación a mano: quitar `if: always()` o el primer paso de «comprobar» hace fallar T061.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR (`.github/workflows/`, `scripts/`, `Dockerfile`, permisos).

- [ ] T063 [US3] [MANUAL · webmaster] Ajustar el paquete de GHCR tras la primera publicación (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T062 integrada y `main` en verde
  - **Pasos**: en el paquete `web-comision-salud` de la organización: quitar la herencia de permisos del repositorio; dar escritura solo al flujo en «Manage Actions access»; admin solo para los propietarios; hacerlo **público** («Danger Zone» → «Change visibility»; no se puede deshacer). Si la organización no deja crear públicos, cambiar antes «Package Creation» (H3 del ADR 0023).
  - **Hecho cuando**: `docker pull ghcr.io/iesrioarba/web-comision-salud:produccion` funciona sin `docker login`; `docker image inspect` y `docker history` solo muestran la base nginx, las dos configuraciones de `nginx/`, `_site/` y las dos etiquetas; ninguna persona tiene Write en el paquete.
  - **Comprobación**: esas salidas en ESTADO.md.

- [ ] T064 [US3] [MANUAL · webmaster] Ensayar en Easypanel la fuente «Docker Image» (sustituye a T024; sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T063
  - **Pasos**: servicio `web-ensayo`, primero con fuente GitHub y luego con `ghcr.io/iesrioarba/web-comision-salud:produccion`: (c) anotar si la URL del aviso queda «igual» o «distinta» (nunca la URL); (a) tras mover `produccion`, avisar y comparar el `Last-Modified` de `/` con `curl -sI`; (b) con una etiqueta inexistente y después con una imagen que termina al arrancar, con y sin «zero-downtime», ver si el contenedor anterior sigue sirviendo; paso 5 de T024 (`https://`). Borrar el servicio al acabar.
  - **Hecho cuando**: los resultados están en el ADR 0007 («Actualización») y en ESTADO.md.
  - **Comprobación**: si (a) falla, PARAR (otra forma de avisar con `sha-<SHA>` o volver a la opción 2 del ADR 0023); si (b) falla, riesgo que decide el webmaster.

- [ ] T065 [US3] [MANUAL · webmaster] Pasar producción a «Docker Image» con `produccion` (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T064 con (a) bien
  - **Pasos**: anotar antes en ESTADO.md la configuración actual (fuente GitHub, repositorio, `main`, «Build Path», «Dockerfile», Auto Deploy desactivado; sin la URL del aviso) para poder volver; cambiar la fuente; desplegar; actualizar `EASYPANEL_DEPLOY_URL` del entorno `produccion` si (c) lo pide.
  - **Hecho cuando**: con la siguiente PR integrada, `publicar` y `desplegar` salen en verde y la web sirve el SHA nuevo.
  - **Comprobación**: `gh run list --branch main` y `curl -sI`.

- [ ] T066 [US3] [MANUAL · webmaster] Aprobar todas las ejecuciones de contribuciones externas y dejar «main: integración» sin personas como excepción (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T060
  - **Pasos**: en el repositorio, «Require approval for all external contributors» (H11 del ADR 0023); en el ruleset de `main` (o en «main: integración» si T059 ya está hecha), ninguna persona en la lista de excepciones.
  - **Hecho cuando**: los dos ajustes están así.
  - **Comprobación**: descripción de los dos ajustes en ESTADO.md.

- [ ] T067 [US3] Escribir las pruebas de la medida 1 del ADR 0023 en `tests/unit/panel-commits.test.js` (en rojo)
  - **Rama**: `tarea/001-T067-evento-merged` (grupo T067 + T068; primer commit) · **Depende de**: T058 paso 6 con `performed_via_github_app` **no** `null` (si sale `null`, se cancelan T067 y T068)
  - **Casos**: sin evento `merged`, dos `merged`, `commit_id` distinto del merge commit, `performed_via_github_app` con una app o sin la clave → falla; evento en la segunda página → se encuentra; más páginas del máximo, 403 o 5xx → código 2. Respuesta de la API sustituida por un doble (sin red).
  - **Hecho cuando**: las pruebas nuevas existen y fallan con `AssertionError`.
  - **Comprobación**: `node --test tests/unit/panel-commits.test.js`, salida guardada.

- [ ] T068 [US3] Implementar la medida 1 en `.github/workflows/check-panel-commits.mjs`
  - **Rama**: `tarea/001-T067-evento-merged` (después del primer commit) · **Depende de**: T067
  - **Objetivo**: enmienda del 2026-12-29 de D3 del ADR 0022; `issues: read` en «comprobar» solo si `pull-requests: read` no basta.
  - **Hecho cuando**: las pruebas y `npm run comprobar` en verde y, tras integrar, «comprobar» en verde en `main` sobre su propia fusión (primera prueba real de H15 del ADR 0023).
  - **Comprobación**: salidas en el informe del grupo; pruebas de mutación a mano (quitar la comprobación del campo hace fallar alguna prueba).
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR.

- [ ] T069 [US3] Escribir la guía de mantenimiento del panel en `docs/guia-mantenimiento-panel.md`
  - **Rama**: `docs/001-T069-guia-mantenimiento-panel` · **Depende de**: ADR 0023 aceptado (los resultados de T030 y T058 se añaden cuando estén)
  - **Objetivo**: para quien mantiene la web, no para la comisión: altas y bajas en el panel con la medida 2a del ADR 0023 (entrar con GitHub solo para dar altas y retirar después la autorización en GitHub); el procedimiento de incidente del ADR 0022 (pausar el panel, rotar la clave de la app, retirar la autorización del webmaster si la había, PR que revierte y mueve la base de confianza, integrar con `--match-head-commit`, `main` en verde, avisar a la comisión y anotarlo en ESTADO.md); redesplegar el panel solo con `main` en verde; y las notas que falten. La regla de `--match-head-commit` ya está en AGENTS.md (2026-12-29).
  - **Hecho cuando**: la guía cubre esos puntos; `docs/guia-publicar.md` (T039) remitirá a ella para lo que no es de la comisión.
  - **Comprobación**: revisión del webmaster en la PR.

- [ ] T033 [US3] Escribir las pruebas del correo de aviso de fallos en `tests/unit/failure-email.test.js` (en rojo)
  - **Rama**: `tarea/001-T033-correo-aviso` (grupo T033 + T034; primer commit) · **Depende de**: T009 y, para cerrar la rama, T032
  - **Objetivo**: ADR 0012. Se prueba la composición del mensaje, sin enviar nada: asunto y cuerpo en español; incluyen el mensaje del validador (qué falló y en qué fichero), «corrige el campo en el panel y vuelve a guardar; la web sigue como estaba» y el enlace al registro de Actions; si el fallo no es del validador (p. ej. accesibilidad), un texto general; ningún nombre ni correo de quien editó; cabeceras de correo bien formadas (UTF-8).
  - **Hecho cuando**: las pruebas existen y fallan porque `scripts/compose-failure-email.js` no existe.
  - **Comprobación**: `node --test tests/unit/failure-email.test.js` falla por módulo inexistente, en local, antes del primer commit.

- [ ] T034 [US3] Implementar `scripts/compose-failure-email.js` y el trabajo de aviso en `.github/workflows/despliegue.yml`
  - **Rama**: `tarea/001-T033-correo-aviso` (grupo T033 + T034; después del primer commit) · **Depende de**: T032, T033
  - **Objetivo**: ADR 0012. Un trabajo nuevo que se ejecuta si «comprobar» falla en un `push` a `main` y el commit es de contenido hecho por la app (función de T032); usa el entorno `produccion`; compone el mensaje con el script y lo envía con `curl` por SMTP con los secretos `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` y `AVISO_BUZON_COMISION` (N5), sin acciones de terceros ni dependencias. La salida del validador pasa de «comprobar» al aviso como salida del trabajo, sin acciones nuevas. Ningún secreto en el flujo ni en el registro. Si falla un cambio de código, no se avisa a la comisión.
  - **Hecho cuando**: las pruebas de T033 pasan y el flujo tiene el trabajo con esas condiciones.
  - **Comprobación**: `node --test tests/unit/failure-email.test.js` en verde; PR del grupo en verde (el aviso no se ejecuta en pull request); el envío real se prueba en T041 (D8).
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR del grupo (correo de aviso, secretos y `.github/workflows/`).
  - **Enmienda 2026-12-29 (001-T057, consecuencias del ADR 0022)**: «el commit es de contenido hecho por la app (función de T032)» pasa a ser «el push trae un commit directo de contenido» (D3 y D9; la función la exporta ahora `.github/workflows/check-panel-commits.mjs`, T056). No se usa el autor ni `PANEL_APP_AUTOR`. El correo distingue dos casos: (a) falla el contenido que acaba de guardar la comisión: el texto de siempre («corrige el campo en el panel y vuelve a guardar; la web sigue como estaba»); (b) el control falla por un commit anterior que sigue en la cadena desde la base de confianza (D2), o por una fusión, un push forzado o la API: «la web está en pausa por un fallo anterior; avisa a quien mantiene la web», sin pedir que se vuelva a guardar (si no, la comisión recibiría un correo por guardado). Las pruebas de T033 cubren los dos textos.

- [ ] T035 [US3] [MANUAL · webmaster] Crear los secretos y la variable de GitHub para el aviso de fallos y el control de commits (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T028, T030 y HUECO H3 (buzón de la comisión)
  - **Pasos**: en el entorno `produccion` del repositorio, crear los secretos `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` (contraseña de aplicación de T028) y `AVISO_BUZON_COMISION` (buzón del centro, no personal) (N5). Crear la variable del repositorio `PANEL_APP_AUTOR` con el autor de los commits de la app (dato de T030; se revisa tras T036 si la app definitiva firma con otro autor). Activar en la cuenta de GitHub de quien mantiene la web las notificaciones de flujos fallidos (ADR 0012).
  - **Hecho cuando**: secretos y variable existen con esos nombres.
  - **Comprobación**: la página de secretos del entorno lista los nombres (nunca los valores); prueba real en T041 (D8).
  - **Nota (2026-12-27, ADR 0022, aceptado el mismo día)**: Bloqueada hasta que T055 a T059 estén hechas. Con su decisión D3 (clasificar por forma y no por autor), `PANEL_APP_AUTOR` deja de hacer falta para el control; esta tarea se reescribe entonces (crear la variable solo si la usa T034, o quitarla).
  - **Nota (2026-12-29, ADR 0023, aceptado)**: además, bloqueada hasta que estén hechas T065, T066, T069 y, si no se cancela, T068.

- [ ] T036 [US3] [MANUAL · webmaster] Crear la GitHub App definitiva de la organización para Pages CMS con los permisos que salieron del ensayo, SIN «Workflows» ni «Pull requests» (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T030 (lista de permisos; si pidió «Administration» con escritura, antes el ADR del webmaster) y HUECO H1 (dominio del panel)
  - **Pasos** (Enmienda 2026-12-25 (Pages CMS 3.x): la app se crea en el Mac, desde una copia del proyecto del panel fuera de este repositorio, con `npm run setup:github-app -- --base-url <dominio del panel> --org iesrioarba` (modo producción, sin `--templates` ni `--public`), que deja las claves en `.env.production.local` de esa copia; después se ajustan los permisos en GitHub como en T029 y se desactiva «Expire user authorization tokens»; <https://pagescms.org/docs/self-hosting/github-app/>): crear la app en `iesrioarba` con base `https://<dominio del panel>` y exactamente los permisos de la lista de T030 (sin «Workflows», sin «Actions» con escritura y sin «Administration» con escritura salvo ADR); instalarla SOLO en `iesrioarba/web-comision-salud`; anotar su nombre corto (`GITHUB_APP_NAME`) en ESTADO.md; comprobar si el autor de sus commits coincide con `PANEL_APP_AUTOR` y, si no, actualizar la variable; las claves (id, cliente, secreto, clave privada, secreto del webhook) van solo a Easypanel en T037, nunca al repositorio ni a los mensajes.
  - **Permisos (2026-12-27, ADR 0005 y 0022)**: Contents con escritura; Metadata, Checks, Commit statuses y Email addresses de lectura (o la lista de T030 si cambió). Expresamente excluidos: «Workflows», «Pull requests» (ni lectura ni escritura, D10 del ADR 0022), «Actions» con escritura y «Administration» con escritura (salvo ADR).
  - **Hecho cuando**: la app existe, es de la organización, está instalada solo en este repositorio y sus permisos son los de T030, sin «Workflows» ni «Pull requests».
  - **Comprobación**: página de permisos e instalación de la app (descrita, sin claves), comparada con la lista de T030; «Pull requests» aparece como «No access».

- [ ] T037 [US3] [MANUAL · webmaster] Montar Pages CMS y PostgreSQL (Enmienda 2026-12-25 (Pages CMS 3.x): Pages CMS 3.8.1 con SQLite, sin PostgreSQL) en Easypanel con sus variables y secretos (sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T030 (forma de empaquetarlo, HUECO N1), T028, T036, HUECOS H1 y H5
  - **Pasos**: servicio PostgreSQL y servicio Pages CMS en la etiqueta 2.1.8; variables de entorno solo en Easypanel: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `CRYPTO_KEY`, `GITHUB_APP_ID`, `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_WEBHOOK_SECRET`, `GITHUB_APP_NAME`, `BASE_URL` (https), `ADMIN_EMAILS` (al menos dos personas del centro, H5), `EMAIL_PROVIDER=smtp`, `EMAIL_FROM` (la cuenta de T028), `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` (<https://pagescms.org/docs/development/environment-variables/>); `npm run db:migrate`; HTTPS delante (ADR 0005).
  - **Hecho cuando**: el panel abre por `https://<dominio>` y un administrador entra y ve las tres entradas de `.pages.yml` de `main`.
  - **Comprobación**: descripción de lo que se ve al entrar; ningún valor de variable en ella.
  - **Enmienda 2026-12-25 (Pages CMS 3.x)**: depende además de T053. Los pasos pasan a ser estos, todos en la interfaz de Easypanel, sin SSH (<https://easypanel.io/docs/services/app>; ADR 0021):
    1. Servicio «App» nuevo (p. ej. `panel`), aparte del de la web. Fuente: GitHub, `iesrioarba/web-comision-salud`, rama `main`, «Build Path» `panel/` (si el ADR 0021 elige otra ubicación, la suya); constructor «Dockerfile»; Auto Deploy desactivado. Es un repositorio público: no hace falta token.
    2. Almacenamiento: un «Volume» montado en `/data`. Es lo único que hay que conservar entre despliegues.
    3. Variables de entorno, solo en Easypanel: `BETTER_AUTH_URL` (`https://<dominio del panel>`), `BETTER_AUTH_SECRET` y `CRYPTO_KEY` (de T036; no se cambian nunca), `DATABASE_URL=file:/data/pagescms.db`, `GITHUB_APP_NAME`, `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_WEBHOOK_SECRET`, `ADMIN_EMAILS` (al menos dos personas del centro, H5), `PAGESCMS_DEFAULT_LANGUAGE=es`, `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` (la cuenta de T028) (<https://pagescms.org/docs/self-hosting/environment-variables/>, <https://pagescms.org/docs/self-hosting/node/>). NO se definen `GOOGLE_*`, `RESEND_*`, `IMAGE_RESIZE_URL` ni `IMAGE_COVER_URL`.
    4. Dominio con HTTPS hacia el puerto 3000 del contenedor. Desplegar. Las migraciones las aplica el contenedor al arrancar: no hay que ejecutar `npm run db:migrate` (era de la 2.x).
    5. Comprobar `https://<dominio del panel>/api/health`, entrar con GitHub y, antes de invitar a nadie (T040), rellenar «Admin → Sign-in access» con el dominio del centro o los correos de H5 y los de `ADMIN_EMAILS` (vacía, deja crear cuenta a cualquiera; ADR 0010).
    6. Comprobar que el proxy sustituye `X-Forwarded-For` por la IP real (lo pide la guía para el límite de intentos de acceso): sin confirmar con Traefik; si no se puede comprobar desde la interfaz, se pregunta a quienes gestionan el VPS.
    7. Anotar en ESTADO.md cómo se hace en Easypanel una copia del volumen antes de actualizar (ADR 0021; sin confirmar).

- [ ] T038 [US3] [MANUAL · webmaster] Configurar el ruleset de `main`: pull request obligatorio para personas, «comprobar» obligatorio y la app de Pages CMS como excepción (research R11; sin ficheros del repositorio)
  - **Rama**: no aplica · **Depende de**: T036
  - **Pasos**: ruleset sobre `main` que exige pull request y la comprobación «comprobar» en verde, mantiene sin force push ni borrado (ESTADO.md) y pone la app de T036 en la lista de excepciones (bypass).
  - **Hecho cuando**: el ruleset está activo con esa excepción.
  - **Comprobación**: un `push` directo a `main` desde una cuenta personal se rechaza; un guardado desde el panel llega a `main` (se ve en T041).
  - Enmienda 2026-12-25 (Pages CMS 3.x): en la 3.x, lo que guarda en el panel quien entra con GitHub y tiene escritura (el webmaster) sale con su cuenta, no con la app (<https://pagescms.org/docs/configuration/settings/#commit-identity>), así que el ruleset se lo rechazará en `main`. Es lo esperado: el webmaster publica por PR; la comisión, por el panel.
  - **Enmienda 2026-12-29 (001-T057, ADR 0022, D7)**: los pasos de esta tarea los sustituye T059 (dos rulesets: uno sin force push ni borrado y sin excepciones, y otro con PR, «comprobar» y la app como excepción). T038 se da por hecha cuando lo esté T059; su comprobación se mantiene (push directo rechazado; guardado del panel en T041).

- [ ] T039 [US3] Escribir la guía de mantenimiento para la comisión en `docs/guia-publicar.md`
  - **Rama**: `tarea/001-T039-guia-publicar` · **Depende de**: T027, T030 (lo que de verdad hace el panel)
  - **Objetivo**: FR-017, decisión 10 del plan. Lenguaje sencillo, sin jerga, con pasos numerados: entrar al panel; crear el reto de un mes; rellenar cada campo (qué poner y qué pasa si se deja vacío: «Por confirmar»); subir materiales (PDF, PNG o JPG, ≤ 10 MB) y escribir el texto de la infografía; no se suben fotos de personas: ningún material, carteles incluidos, lleva fotos de alumnado; los carteles e infografías llevan texto, iconos o ilustraciones, y PNG y JPG son solo para ellos (decisiones del 2026-11-19, M3 y L10); poner `Publicado` solo tras revisar todo, también lo hecho con IA (FR-027, principio IV) y citar al menos una fuente; marcar el reto en curso o dejarlo vacío y elegir el próximo mes (FR-029); cambiar un tema del calendario (FR-020); corregir o despublicar; cuánto tarda en verse (unos minutos) y qué hacer si llega el correo de fallo (ADR 0012); aviso de que los borradores se ven en GitHub (ADR 0011); si algún día se quieren fotos o vídeos, será una funcionalidad aparte con su especificación (principio II); quién da de alta y de baja a las personas editoras (ADR 0010); las páginas legales (accesibilidad, aviso legal y privacidad) no se editan desde el panel: un cambio se pide a quien mantiene la web o a su suplente (FR-024 de la 002). Sin capturas con datos reales de personas.
  - **Hecho cuando**: la guía cubre todos esos puntos y una persona que no programa puede seguirla.
  - **Comprobación**: revisión del `revisor` contra esta lista; prueba con una persona de la comisión en T049 (SC-003).
  - Enmienda 2026-12-25 (Pages CMS 3.x): la guía explica también cómo se entra con el código que llega por correo (no hace falta cuenta de GitHub ni de Google), que el nombre visible que pide el panel la primera vez puede ser el nombre de pila o unas iniciales y que no hace falta foto (ADR 0010; aprobado por el webmaster el 2026-12-25), que los cambios sin guardar se quedan en el navegador, y cómo dejar el panel o borrar la cuenta.
  - Enmienda 2026-12-29 (001-T057, ADR 0022): para la comisión no cambia nada; solo se añade qué hacer si llega el correo «la web está en pausa por un fallo anterior» (T034): no volver a guardar y avisar a quien mantiene la web. El procedimiento de incidente (pausar el panel, rotar la clave de la app, PR que revierte y mueve la base de confianza, `main` en verde) NO va en esta guía: es para quien mantiene la web y va en el documento que decida el webmaster.

- [ ] T040 [US3] [MANUAL · webmaster] Invitar a las personas de la comisión al panel (ADR 0010; único fichero del repositorio: `declaracion.panel_publicado` en `src/legal/datos.yml`)
  - **Rama**: `tarea/001-T040-panel-publicado` (solo para el paso 1) · **Depende de**: T024, T032, T034, T035, T037, T038, 002-T029, HUECO H5 (no se invita a nadie hasta que el control de commits, el aviso por correo y el ruleset estén activos; hallazgo M1) y la 002 integrada y desplegada con `npm run comprobar:legal -- --panel` en verde (responsable y base legal confirmados tras consultar al DPD: FR-023 y FR-024a de la 002, 002-T028) y la página `/privacidad/` publicada
  - **Pasos**:
    1. En una PR, `declaracion.panel_publicado: true` en `src/legal/datos.yml` (estreno sin panel, 2026-12-10): las páginas legales pasan a hablar del panel en uso y `--estreno` vuelve a exigir `panel_comprobado` y `tratamiento_editores.*`. Tras el estreno cada compilación aplica `--estreno`: por eso va después de 002-T028 y 002-T029, o Actions dejaría de desplegar. PR en verde con el visto bueno de la dirección (002-T017); integrarla y desplegarla antes de invitar. Antes, comprobar que 002-T029 ha corregido el hallazgo H2 de 002-T026 (los textos del panel en presente y la frase del panel de la declaración condicionada a `panelPublicado`; aplazado aquí el 2026-12-14).
    2. Invitar por correo, preferiblemente institucional, solo a las personas de la lista de H5; ningún correo se escribe en el repositorio.
  - **Hecho cuando**: cada persona invitada ha recibido la invitación y entra.
  - **Comprobación**: antes de invitar, la salida de `npm run comprobar:legal -- --panel` y la de `npm run comprobar:legal -- --estreno` en verde con `panel_publicado: true` y `curl -s https://<dominio>/privacidad/` con el responsable visible (sin «Pendiente de confirmar» en él); después, cada persona confirma que entra; un correo no invitado no puede entrar (D9).
  - **Nota (2026-12-27, ADR 0022, aceptado el mismo día)**: Bloqueada hasta que T055 a T059 estén hechas.
  - **Enmienda 2026-12-29 (ADR 0023, aceptado)**: en «Depende de», T024 pasa a ser T064 y T065; además depende de T066, T069 y, si no se cancelan, T067 y T068 (el estreno T050 no depende de nada de esto).

- [ ] T041 [US3] Recorrer los escenarios D6 a D11 de `specs/001-reto-octubre/quickstart.md` con el panel real (comprobación manual)
  - **Rama**: no aplica · **Depende de**: T032, T034, T035, T038, T039, T040
  - **Pasos**: con datos inventados (curso `2026-2027`, mes `noviembre`, «Reto de prueba inventado», «Patio de ejemplo») y una cuenta de prueba del centro: D6 publicar con la guía; D7 cambiar 11:30 por 12:00 y ver solo 12:00; D8 hora «25:00» (el panel no guarda) y una infografía sin texto (falla «comprobar», la web no cambia y llega el correo al buzón de la comisión); D9 persona no invitada; D10 borrador; D11 historial sin datos personales. Al acabar, borrar el reto de prueba y sus materiales.
  - **Hecho cuando**: los seis escenarios dan el resultado esperado del quickstart.
  - **Comprobación**: tabla de resultados en la PR de cierre o en ESTADO.md, sin datos personales.

**Checkpoint**: la comisión puede publicar sola; lo mal formado no llega a la web.
Revisión del subagente `revisor` al cierre de US3 (configuración del panel, controles y
guía) antes de dar la historia por terminada.

---

## Phase 8: User Story 4 - Ver el calendario del curso (Priority: P2)

**Goal**: `/calendario/` con los 9 meses y su tema; mes en curso marcado sin depender del
color; retos pasados consultables y marcados; aviso de «próximo reto» en `/` cuando no hay
reto en curso.

**Independent Test**: un visitante abre el calendario y dice el tema de octubre y de
cualquier otro mes (quickstart B: US4-1 a US4-4, FR-029).

**Rama del grupo**: `tarea/001-T042-calendario` (T042 + T043 + T044).

### Tests for User Story 4 ⚠️

- [x] T042 [P] [US4] Escribir los escenarios del calendario y del «próximo reto» en `tests/e2e/calendar.spec.js` (en rojo)
  - **Rama**: `tarea/001-T042-calendario` (primer commit) · **Depende de**: T017
  - **Casos** (regla de AGENTS.md, «Comprobaciones», 2026-12-03: los datos exactos con las fixtures; en `real`, solo estructura y textos fijos): proyecto `completo` (curso `2026-2027`, noviembre en curso, diciembre en borrador, octubre sin reto): `h1` «Calendario del curso 2026-2027»; `ol` con 9 elementos de octubre a junio, cada uno con su mes y «Tema de prueba de <mes>»; noviembre con el texto «Reto en curso», `aria-current="true"` y enlace a `/retos/2026-2027/noviembre/`; octubre (sin reto) y diciembre (borrador) sin enlace; ningún otro mes con `aria-current`. Proyecto `real`, solo estructura y textos fijos: `h1` que empieza por «Calendario del curso » seguido de un curso con la forma `\d{4}-\d{4}`; `ol` con 9 `li` cuyos meses son, en orden, octubre, noviembre, diciembre, enero, febrero, marzo, abril, mayo y junio (lista fija del esquema, no la elige la comisión); a lo sumo un `li` con `aria-current="true"`, que contiene «Reto en curso», y lo hay si y solo si `/` tiene un `.challenge`; todo enlace del calendario apunta a una página `/retos/<curso>/<mes>/` que responde 200; si `/` tiene un `.challenge`, tiene el enlace «Ver el calendario del curso» y, si no, el `h1` «Próximo reto» y el calendario (contracts/paginas-web.md, «`/` · Inicio»); el `nav` tiene el enlace «Calendario» (N9); no comprueba temas, nombres ni qué mes está en curso. En `completo`, además, `/` tiene el enlace «Ver el calendario del curso» y el `nav` el enlace «Calendario». Proyecto `pendientes`: el mes con tema vacío muestra «Por anunciar». Proyecto `sin-reto-en-curso`: `/retos/2026-2027/octubre/` dice «No es el reto en curso» (FR-028); en el calendario ningún mes tiene `aria-current`; `/` muestra `h1` «Próximo reto», «Próximo reto: enero · <tema>», «Ver el último reto publicado: noviembre · <nombre>» y el calendario completo. Proyecto `sin-reto-ni-anuncio`: `/` dice «El próximo reto está por anunciar» y no tiene enlace al último reto. Precisados en la «Interfaz (notas del webmaster, 2026-12-03)», h): el `aria-current="true"` del mes en curso va en su `a`, no en el `li`.
  - **Interfaz (notas del webmaster, 2026-12-03)**. T042 son las pruebas en rojo de T043 y T044 (un solo commit en rojo para las tres tareas). Fija lo que comprueban las pruebas y lo que construyen T043 y T044. Reglas para las tres: los datos exactos se prueban con las fixtures y sobre `real` solo estructura y textos fijos (regla de AGENTS.md, «Comprobaciones»); todos los textos fijos nuevos salen de `src/lib/texts.js` y ninguno queda escrito a mano en las plantillas (tampoco en sus comentarios, para que el `grep` de T043 no los encuentre); cada mes del calendario lleva clases según su estado, sin estilos (el diseño va en T020 y T021); sin `| safe`, sin filtros y sin JS; las plantillas usan los valores que ya da la capa de datos: `site.curso`, `site.calendario` (`{ mes, tema, url, esEnCurso }`, `tema` y `url` pueden ser `null`), `site.proximoMes` (`{ mes, tema }` o `null`), `site.ultimoPublicado` (un reto o `null`) y `site.enCurso`.
    - a) `src/lib/texts.js` (T043; lleva también las claves que usa T044, para que `texts.test.js` quede en verde con T043): claves nuevas, congeladas como las demás (el `Object.freeze` en profundidad de T015 a):
      - En `enlaces`: `verCalendario: 'Ver el calendario del curso'` (`/` con reto en curso) y `calendario: 'Calendario'` (enlace del `nav`).
      - En el primer nivel: `proximoRetoPorAnunciar: 'El próximo reto está por anunciar'` (`/` sin reto en curso y sin `proximoMes`).
      - En `compose`: `calendarHeading(curso)` → «Calendario del curso <curso>» (título de `/calendario/`, su `h1` y el `h2` del calendario en `/`); `calendarMonth(mes, tema)` → «<mes> · <tema>» o, con `tema` `null`, «<mes> · Por anunciar»; `nextChallenge(mes, tema)` → «Próximo reto: <mes> · <tema>» o, con `tema` `null`, «<mes> · Por anunciar» (literal del contrato, «`/` · Inicio», 2; la alternativa «Próximo reto: <mes> · Por anunciar» cambia un texto visible del contrato: DECIDIR en la PR); `lastPublishedLink(mes, nombre)` → «Ver el último reto publicado: <mes> · <nombre>».
      - No son claves nuevas: «Por anunciar» (`texts.porAnunciar`), «Reto en curso» (`texts.situacion.enCurso`) y el `h1` «Próximo reto» (`texts.encabezados.proximoReto`). Dentro del módulo, `calendarMonth` y `nextChallenge` toman «Por anunciar» de una constante del módulo que también usa `porAnunciar` (como `NOT_CURRENT`), sin repetir el literal.
    - b) `tests/unit/texts.test.js` (T042, en rojo): añade a `EXPECTED` `enlaces.verCalendario`, `enlaces.calendario` y `proximoRetoPorAnunciar` con esos valores, y a `COMPOSE_CASES` (datos inventados): `calendarHeading('2026-2027')` → «Calendario del curso 2026-2027»; `calendarMonth('octubre', 'Tema de prueba de octubre')` → «octubre · Tema de prueba de octubre»; `calendarMonth('diciembre', null)` → «diciembre · Por anunciar»; `nextChallenge('enero', 'Tema de prueba de enero')` → «Próximo reto: enero · Tema de prueba de enero»; `nextChallenge('enero', null)` → «enero · Por anunciar»; `lastPublishedLink('noviembre', 'Reto de prueba inventado')` → «Ver el último reto publicado: noviembre · Reto de prueba inventado». Lo demás del fichero no cambia.
    - c) `src/_includes/partials/calendar.njk` (T043): solo la lista, sin encabezado (lo pone cada página: `h1` en `/calendario/` y `h2` en `/`; así el bloque no necesita saber su nivel). Variables de entrada: `site.calendario` y `texts`, datos globales (sin `set` antes del `include`). Variable del bucle en inglés: `{% for entry in site.calendario %}`. Marcado (los corchetes son opcionales según el estado):
      ```
      <ol class="calendar">
        <li class="calendar-month[ calendar-month--current][ calendar-month--published][ calendar-month--no-theme]">
          <p><a href="{{ entry.url }}"[ aria-current="true"]>{{ texts.compose.calendarMonth(entry.mes, entry.tema) }}</a></p>  (con url)
          <p>{{ texts.compose.calendarMonth(entry.mes, entry.tema) }}</p>  (sin url)
          <p class="calendar-month-status">{{ texts.situacion.enCurso }}</p>  (solo si entry.esEnCurso)
        </li>
      </ol>
      ```
      - Un `li` por elemento de `site.calendario`, en su orden (octubre a junio; lo da la capa de datos).
      - Clases del `li`, en este orden y solo estas: siempre `calendar-month`; `calendar-month--current` si `entry.esEnCurso`; `calendar-month--published` si `entry.url` no es `null`; `calendar-month--no-theme` si `entry.tema` es `null`. Con contenido válido solo hay cuatro combinaciones: `calendar-month`; `calendar-month calendar-month--published`; `calendar-month calendar-month--current calendar-month--published` (el reto en curso está publicado y es del curso: validador); y `calendar-month calendar-month--no-theme` (un mes con reto publicado del curso siempre tiene tema: validador, «Escribe el tema de este mes…»).
      - Primer hijo del `li`: un `p` con `texts.compose.calendarMonth(entry.mes, entry.tema)`. Con `url`, ese texto entero (mes y tema) va dentro de `<a href="{{ entry.url }}">`, único hijo del `p`: el nombre del enlace dice a qué reto lleva sin depender del contexto. Sin `url`, el texto va en el `p`, sin enlace.
      - `aria-current="true"` en el `a` del mes en curso, no en el `li` (DECIDIR en la PR): `true` es «el elemento actual de un conjunto» (no `page`: el enlace no lleva a la página en la que se está), se pone en el elemento que representa el actual, como el ejemplo de MDN, que lo pone en el enlace, y uno solo en el conjunto (<https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current>); el enlace es además lo que se recorre con Tab, así que se anuncia al llegar con el teclado. El mes en curso siempre tiene `url` (validador).
      - Solo el mes en curso: un segundo `p class="calendar-month-status"` con `texts.situacion.enCurso` («Reto en curso»), después del `p` del enlace y fuera del `a`: el texto visible lo distingue sin depender del color (FR-019, FR-028) y no cambia el nombre del enlace. Los demás meses no llevan segundo `p` (un reto pasado dice «No es el reto en curso» en su página, FR-028).
    - d) `src/calendario.njk` (T043): front matter `layout: layouts/base.njk`, `permalink: /calendario/` y `eleventyComputed` con `title: "{{ texts.compose.calendarHeading(site.curso) }}"` (N8: la parte <Página> es «Calendario del curso <curso>»; `base.njk` añade « · Comisión de Salud · IES Río Arba»). Cuerpo: `<h1>{{ texts.compose.calendarHeading(site.curso) }}</h1>` y el `include` de `partials/calendar.njk`. Nada más.
    - e) `src/index.njk` con reto en curso (T043): después del `include` de `challenge-of-the-month.njk`, fuera de `.challenge`, `<p class="calendar-link"><a href="/calendario/">{{ texts.enlaces.verCalendario }}</a></p>`. Hijos de `main`: `h1`, `div.challenge` y `p.calendar-link` (T046 añade el Genially detrás). Sin calendario en `/` con reto en curso (el contrato solo pone el enlace).
    - f) `src/index.njk` sin reto en curso (T044), hijos de `main` en el orden del contrato:
      1. `<h1>{{ texts.encabezados.proximoReto }}</h1>` (ya está).
      2. Siempre, `<p class="next-challenge">`: con `site.proximoMes`, `texts.compose.nextChallenge(site.proximoMes.mes, site.proximoMes.tema)`; sin él, `texts.proximoRetoPorAnunciar`.
      3. Solo si `site.ultimoPublicado`: `<p class="last-published"><a href="{{ site.ultimoPublicado.url }}">{{ texts.compose.lastPublishedLink(site.ultimoPublicado.mes, site.ultimoPublicado.nombre) }}</a></p>` (`nombre` es obligatorio en el esquema).
      4. `<h2>{{ texts.compose.calendarHeading(site.curso) }}</h2>` y el `include` de `partials/calendar.njk`. Un solo `h1` en la página y `h1` → `h2` sin saltos (`common.spec.js`).
      Sin `p.calendar-link` (el calendario ya está en la página). T046 añade el Genially al final.
    - g) `src/_includes/layouts/base.njk` (T043): una sola línea nueva en el `ul` del `nav`, justo después de la de «Inicio»: `<li><a href="/calendario/">{{ texts.enlaces.calendario }}</a></li>`. Nada más cambia: «Inicio», cabecera, pie, «Saltar al contenido» y el nombre de la `nav` siguen escritos a mano hasta T048 (hallazgo M5). Sin `aria-current` en el `nav` (fuera de alcance).
    - h) Pruebas en navegador (T042): `tests/e2e/calendar.spec.js`, con el patrón de `challenge-of-the-month.spec.js` (ESM; cada prueba de un solo proyecto con `test.skip(testInfo.project.name !== '<proyecto>', …)`; textos exactos con `toHaveText`; clases comparadas como lista ordenada de `classList`). Localiza por semántica y por las clases de c) a f): `ol.calendar`, `li.calendar-month`, su primer `p` (`:scope > p:first-child`) y su `a`, `p.calendar-month-status`, `p.calendar-link`, `p.next-challenge`, `p.last-published`; el `nav` por su rol. El `aria-current` se busca solo dentro de `ol.calendar`. En `main` se comprueba el hermano siguiente (`.challenge + p.calendar-link`) o los primeros hijos en orden, nunca la lista entera, para que T046 añada el Genially sin cambiar esta prueba. Casos:
      - `completo`:
        - `/calendario/`: título «Calendario del curso 2026-2027 · Comisión de Salud · IES Río Arba»; `h1` «Calendario del curso 2026-2027»; un `ol.calendar` con 9 `li.calendar-month` cuyo primer `p` es, en orden, «octubre · Tema de prueba de octubre» … «junio · Tema de prueba de junio»; noviembre con las clases `calendar-month`, `calendar-month--current` y `calendar-month--published`, un `a` con `href` `/retos/2026-2027/noviembre/`, texto «noviembre · Tema de prueba de noviembre» y `aria-current="true"`, y `p.calendar-month-status` «Reto en curso»; los otros 8 (octubre sin reto, diciembre en borrador), solo `calendar-month` y ningún `a`; en `ol.calendar`, exactamente un `[aria-current]` y un `p.calendar-month-status`.
        - `/`: existe `.challenge + p.calendar-link` con un único `a` «Ver el calendario del curso» y `href` `/calendario/`; ningún `ol.calendar`, `p.next-challenge` ni `p.last-published`.
        - En `/` y en `/calendario/`: los enlaces del `nav` son, en orden, «Inicio» (`href` `/`) y «Calendario» (`href` `/calendario/`).
      - `pendientes`, en `/calendario/`: octubre con `calendar-month`, `calendar-month--current` y `calendar-month--published`, `aria-current="true"` en su `a` y «Reto en curso»; diciembre con el primer `p` «diciembre · Por anunciar», solo `calendar-month` y `calendar-month--no-theme`, y sin `a`; los otros 7, solo `calendar-month`. En `/`, `.challenge + p.calendar-link`.
      - `sin-reto-en-curso`:
        - `/`: los primeros hijos de `main`, en orden: `h1` «Próximo reto»; `p.next-challenge` «Próximo reto: enero · Tema de prueba de enero»; `p.last-published` con un único `a` «Ver el último reto publicado: noviembre · Reto de prueba de noviembre inventado» y `href` `/retos/2026-2027/noviembre/`; `h2` «Calendario del curso 2026-2027»; `ol.calendar`. Ningún `.challenge` ni `p.calendar-link`.
        - En `/` y en `/calendario/`, el calendario completo: 9 meses con «<mes> · Tema de prueba de <mes>»; octubre y noviembre con `calendar-month` y `calendar-month--published` y enlace a `/retos/2026-2027/octubre/` y `/retos/2026-2027/noviembre/`; los otros 7 (diciembre en borrador incluido), solo `calendar-month` y sin `a`; ningún `aria-current`, `calendar-month--current` ni `p.calendar-month-status`.
        - US4-4: en `/calendario/`, pulsar el enlace de octubre lleva a `/retos/2026-2027/octubre/` (`toHaveURL`) y su situación (`.challenge > p.challenge-status`) es «Reto de octubre de 2026. No es el reto en curso.» (FR-028).
      - `sin-reto-ni-anuncio`: en `/`, los primeros hijos de `main`, en orden: `h1` «Próximo reto», `p.next-challenge` «El próximo reto está por anunciar», `h2` «Calendario del curso 2026-2027» y `ol.calendar`; ningún `p.last-published`. En `/` y en `/calendario/`: 9 `li` solo con `calendar-month`, ningún `a` dentro de `ol.calendar` y ningún `aria-current`.
      - `real` (ningún tema, nombre, curso ni mes en curso de `content/`):
        - `/calendario/`: `h1` que cumple `/^Calendario del curso \d{4}-\d{4}$/` y título igual al `h1` seguido de « · Comisión de Salud · IES Río Arba»; un `ol.calendar` con 9 `li.calendar-month` cuyo primer `p` empieza, en orden, por «octubre · », «noviembre · », … «junio · » (lista fija del esquema) y tiene algo después; cada `li` lleva `calendar-month` y solo clases de las cuatro de c); `calendar-month--published` si y solo si su primer `p` tiene un `a`; `calendar-month--no-theme` si y solo si su primer `p` acaba en « · Por anunciar», y nunca junto a `calendar-month--published`; `calendar-month--current` si y solo si su `a` tiene `aria-current="true"` y si y solo si tiene `p.calendar-month-status` «Reto en curso», y siempre junto a `calendar-month--published`; a lo sumo un `calendar-month--current`, y lo hay si y solo si `/` tiene un `.challenge`; cada `href` del calendario cumple `/^\/retos\/\d{4}-\d{4}\/(octubre|noviembre|diciembre|enero|febrero|marzo|abril|mayo|junio)\/$/` y un GET (`page.request.get`) responde 200.
        - `/`, en la misma prueba con una rama según lo que haya (como en T015): con `.challenge`, `.challenge + p.calendar-link` con un único `a` «Ver el calendario del curso» y `href` `/calendario/`, y ningún `ol.calendar`; sin él, los primeros hijos de `main` son `h1` «Próximo reto», `p.next-challenge` (exactamente «El próximo reto está por anunciar», o con `/^Próximo reto: (octubre|…|junio) · .+$/`, o con `/^(octubre|…|junio) · Por anunciar$/`), opcionalmente `p.last-published` con un único `a` que cumple `/^Ver el último reto publicado: (octubre|…|junio) · .+$/` y cuyo `href` responde 200, un `h2` que cumple `/^Calendario del curso \d{4}-\d{4}$/` y `ol.calendar` con 9 `li`.
        - En `/` y en `/calendario/`: los enlaces del `nav` son, en orden, «Inicio» y «Calendario».
      - Sin fixture para «<mes> · Por anunciar» (`proximoMes` con tema vacío): lo cubre `texts.test.js` (b), y la plantilla hace la misma llamada a `nextChallenge`. No se añade fixture (cambiaría los proyectos de todas las pruebas).
      - Rojo con doble vacío (como en T015 e y T018 e): `texts.test.js` contra el `src/lib/texts.js` actual (sin las claves nuevas) y la e2e contra la compilación actual (`npm run build && npm run build:fixtures` sin T043: `/calendario/` da 404). Todos los fallos deben ser de aserción (`AssertionError` o `expect`), ninguno de módulo inexistente, de sintaxis ni porque se agote el tiempo de la prueba entera. Deben fallar los casos de `calendar.spec.js` de los cinco proyectos y los nuevos de `texts.test.js`.
    - i) Pruebas existentes: ninguna cambia. En `challenge-of-the-month.spec.js`, las pruebas de `sin-reto-en-curso` y `sin-reto-ni-anuncio` y la rama sin bloque de `real` solo miran el `h1` «Próximo reto» y que no haya `.challenge`, y siguen valiendo con lo que añade T044; ninguna prueba existente comprueba los hijos de `main` ni los enlaces del `nav`. `common.spec.js` recorre `/calendario/` sin cambios (título único, un `h1`, encabezados sin saltos, axe, privacidad). `lighthouserc.json` tampoco cambia: con `staticDistDir`, `maxAutodiscoverUrls: 0` (sin límite) y `staticDirFileDiscoveryDepth: 3` ya descubre `/calendario/` (<https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md>).
    - j) Qué no cambia: `src/lib/content.js` (`loadSite` y sus claves), `src/lib/format.js`, `src/_data/`, `eleventy.config.js`, `schemas/`, los contratos, `content/`, las fixtures, `playwright.config.js`, `challenge.njk`, `challenge-of-the-month.njk`, `material.njk`, `external-link.njk`, `retos.njk`, `404.njk` y las pruebas existentes salvo `texts.test.js` (b).
  - **Ficheros**: `tests/e2e/calendar.spec.js` (nuevo) y `tests/unit/texts.test.js` (b).
  - **Hecho cuando**: las pruebas existen y fallan porque no hay calendario ni claves nuevas en `texts`.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/calendar.spec.js` falla en los casos de h), en local, antes del primer commit; `node --test tests/unit/texts.test.js` falla contra el `texts.js` actual; todos los fallos son de aserción (h).

### Implementation for User Story 4

- [x] T043 [US4] Crear `src/_includes/partials/calendar.njk` y `src/calendario.njk`, y añadir el enlace «Ver el calendario del curso» en `src/index.njk` y «Calendario» en el `nav` de `src/_includes/layouts/base.njk`
  - **Rama**: `tarea/001-T042-calendario` · **Depende de**: T042
  - **Objetivo**: contracts/paginas-web.md, «`/calendario/`»; FR-018, FR-019, FR-020 (el tema sale de `curso.yml`). Todo según la «Interfaz (notas del webmaster, 2026-12-03)» de T042, a), c), d), e) y g).
  - **Ficheros**: `src/lib/texts.js`, `src/_includes/partials/calendar.njk` (nuevo), `src/calendario.njk` (nuevo), `src/index.njk` (solo la parte con reto en curso) y `src/_includes/layouts/base.njk` (solo la línea del `nav`). Nada más.
  - **Hecho cuando**: pasan los casos de T042 de los proyectos `real`, `pendientes` y `completo` (decisión del webmaster, 2026-12-03) y `node --test tests/unit/` en verde; las pruebas de T015 y T018 siguen en verde sin cambios; los textos fijos nuevos están solo en `src/lib/texts.js`.
  - **Comprobación**: `npx playwright test tests/e2e/calendar.spec.js --project=real --project=pendientes --project=completo` en verde; `node --test tests/unit/` con código 0; `grep -rn "| safe" src/_includes/partials src/*.njk` no devuelve nada; `grep -rnwE "Por confirmar|Por anunciar|Disponible próximamente|Reto en curso|No es el reto en curso|sitio externo|Reto del mes|Reto de|Reto motriz|Reto en familia|Próximo reto|Objetivo|En qué consiste|Pasos|Fuentes|Semana|Para quién|Nombre|Fecha|Hora|Lugar|Inicio|Página no encontrada|Volver al inicio|Materiales|Texto de la infografía|Para:|Se entrega|KB|MB|Calendario|Calendario del curso|Ver el calendario del curso|Ver el último reto publicado|El próximo reto está por anunciar|está por anunciar|·" src/_includes/partials src/_includes/partials/calendar.njk src/*.njk src/calendario.njk` no devuelve nada (la lista de T019 ampliada con los textos nuevos y el separador «·»; los ficheros nuevos se nombran aunque ya estén en las carpetas; `/calendario/` y `site.calendario` no coinciden porque `grep` distingue mayúsculas); en `base.njk`, que tiene textos fijos anteriores fuera de `texts.js` (hallazgo M5, queda para T048), en vez del `grep` general: `grep -n "Calendario" src/_includes/layouts/base.njk` no devuelve nada, `grep -cF '<li><a href="/calendario/">{{ texts.enlaces.calendario }}</a></li>' src/_includes/layouts/base.njk` da `1` y `git diff --numstat main -- src/_includes/layouts/base.njk` da `1	0` (una línea añadida, ninguna quitada); `git diff --quiet main -- src/lib/content.js src/lib/format.js src/_data eleventy.config.js schemas` con código 0; recorrido con teclado de `/calendario/` y del `nav` descrito en la PR (AGENTS.md: tarea con interfaz). Los casos de `sin-reto-en-curso` y `sin-reto-ni-anuncio` siguen en rojo hasta T044.

- [x] T044 [US4] Completar `src/index.njk` para cuando no hay reto en curso (FR-029)
  - **Rama**: `tarea/001-T042-calendario` · **Depende de**: T043
  - **Objetivo**: «Si no hay reto en curso» de contracts/paginas-web.md, en su orden, reutilizando `calendar.njk`. Todo según la «Interfaz (notas del webmaster, 2026-12-03)» de T042, f).
  - **Ficheros**: `src/index.njk` (solo la parte sin reto en curso). Nada más (las claves de `texts.js` ya las añadió T043).
  - **Hecho cuando**: pasan todos los casos de T042 en los cinco proyectos y `npm run comprobar` sigue en verde.
  - **Comprobación**: `npx playwright test tests/e2e/calendar.spec.js` en verde; el mismo `grep -rnwE` de T043 sobre `src/_includes/partials src/_includes/partials/calendar.njk src/*.njk src/calendario.njk` no devuelve nada; `npm run comprobar` con código 0; recorrido con teclado de `/` sin reto en curso (`_site-fixtures/sin-reto-en-curso/`) descrito en la PR; PR del grupo en verde.

**Checkpoint**: US4 funciona y no rompe US1 ni US2. Revisión del subagente `revisor`
sobre la PR del grupo antes de integrar (cierre de historia).

---

## Phase 9: User Story 5 - Ir al Genially «El Arbalquimista de la salud» (Priority: P3)

**Goal**: enlace normal al Genially que avisa de que es un sitio externo y no carga nada
antes de pulsarlo.

**Independent Test**: un alumno o alumna encuentra el enlace, entiende que sale de la web
y llega al Genially (quickstart B: US5-1 a US5-3).

**Rama del grupo**: `tarea/001-T045-enlace-genially` (T045 + T046). Empieza cuando el
grupo de US4 está integrado (comparte `src/index.njk`).

### Tests for User Story 5 ⚠️

- [x] T045 [US5] Escribir los escenarios del enlace al Genially en `tests/e2e/genially.spec.js` (en rojo)
  - **Rama**: `tarea/001-T045-enlace-genially` (primer commit) · **Depende de**: T044
  - **Casos** (regla de AGENTS.md, «Comprobaciones», 2026-12-03: el nombre y la URL del Genially son contenido de `sitio.yml`, así que sus valores exactos se prueban con las fixtures): en `/` de los proyectos `completo` (con reto en curso) y `sin-reto-en-curso` (sin él), un enlace con el texto «Genially de prueba inventado (sitio externo)» (nombre accesible igual), `href` «https://example.org/genially-de-prueba» (el `genially.url` inventado de su `sitio.yml`), sin `target`; ningún `iframe`. En `/` del proyecto `real`, solo estructura y textos fijos: exactamente un enlace fuera de `.challenge` y del `nav` cuyo nombre accesible acaba en « (sitio externo)», con `href` que empieza por `https://` y sin `target`; ningún `iframe`; no fija el nombre ni la URL. Al cargar, 0 peticiones a su dominio (ya lo vigila `common.spec.js`). Precisados en la «Interfaz (notas del webmaster, 2026-12-04)», e).
  - **Interfaz (notas del webmaster, 2026-12-04)**. T045 son las pruebas en rojo de T046 (un solo commit en rojo para las dos tareas). Fija lo que comprueban las pruebas y lo que construye T046. Reglas para las dos: los datos exactos con las fixtures y sobre `real` solo estructura y textos fijos (regla de AGENTS.md, «Comprobaciones»); el texto fijo nuevo sale de `src/lib/texts.js` y no queda escrito a mano en las plantillas (tampoco en comentarios); sin `| safe`, sin filtros y sin JS. La web nunca escribe ninguna contraseña: ni en el repositorio, ni en el contenido, ni en las pruebas, ni en la PR (contracts/paginas-web.md, «Enlace al Genially»).
    - a) `src/lib/texts.js` (T046): una clave nueva en el primer nivel del objeto `texts`, congelada como las demás: `avisoContrasena: 'Necesitarás la contraseña que te dan en clase.'`. Lo demás no cambia.
    - b) `tests/unit/texts.test.js` (T045, en rojo): añade a `EXPECTED` `avisoContrasena` con ese valor (la prueba compara el conjunto exacto de claves, así que sin esto `npm test` falla al añadir la clave). Lo demás del fichero no cambia.
    - c) `src/index.njk` (T046), en las dos ramas, como último hijo de `main`:
      ```
      <div class="genially"><p class="genially-link">{% set link = { url: site.genially.url, text: site.genially.nombre } %}{% include "partials/external-link.njk" %}</p><p class="genially-notice">{{ texts.avisoContrasena }}</p></div>
      ```
      - Con reto en curso, justo detrás de `p.calendar-link`. Sin reto en curso, justo detrás de `ol.calendar` (el `include` de `calendar.njk`).
      - Sin `h2` ni otro texto visible nuevo; sin `target`, sin `rel`, sin `iframe`. `external-link.njk` no cambia (T016): da «<nombre> (sitio externo)» como texto y nombre accesible.
      - El bloque está en `src/_includes/partials/genially.njk` (nuevo, revisión del checkpoint de US5): las dos ramas de `src/index.njk` lo incluyen con `{% include "partials/genially.njk" %}`. El HTML que genera es el mismo.
    - d) Diseño D (`docs/diseno/tablero.md`, pieza «Genially»), en `src/assets/css/main.css` (T046). No lo comprueban las pruebas salvo axe (contraste) y el reflujo a 320 px de `common.spec.js`:
      - `.genially`: bloque con fondo tinta, texto blanco, radio 22 px y borde 3 px tinta.
      - La «etiqueta amarilla» es el propio enlace (`.genially-link a`), como pastilla: fondo `--yellow`, texto tinta, borde 3 px, al menos 44 px de alto; puede partirse en dos líneas sin desbordar a 320 px.
      - Foco visible sobre el fondo tinta: el `:focus-visible` global usa contorno tinta, que no se ve sobre tinta; hace falta una regla propia para el enlace del bloque.
      - Móvil (< 600 px) e impresión: las reglas de T021. En impresión, `.genially` y su enlace con fondo blanco y texto negro (se añaden a la lista de fondos blancos de `@media print`).
    - e) Pruebas en navegador (T045): `tests/e2e/genially.spec.js`, con el patrón de `calendar.spec.js` (ESM; una prueba por proyecto con `test.skip(testInfo.project.name !== '<proyecto>', …)`; assert previo sobre la fixture leída con `yaml`; textos exactos con `toHaveText`). Casos:
      - `completo` y `sin-reto-en-curso`:
        - Assert previo: su `sitio.yml` tiene `genially.nombre` «Genially de prueba inventado» y `genially.url` «https://example.org/genially-de-prueba».
        - En `/`, un único `div.genially`, y es el último hijo de `main` (`main > div.genially:last-child`).
        - Dentro, `p.genially-link` con un solo enlace; nombre accesible exacto «Genially de prueba inventado (sitio externo)»; `href` exacto «https://example.org/genially-de-prueba»; sin atributo `target`.
        - Justo después (`p.genially-link + p.genially-notice`), el texto exacto «Necesitarás la contraseña que te dan en clase.».
        - Hermano anterior de `div.genially`: `p.calendar-link` en `completo`; `ol.calendar` en `sin-reto-en-curso`.
        - Ningún `iframe` en la página.
      - `real` (ni nombre ni URL de `content/`): en `main`, fuera de `.challenge`, exactamente un enlace cuyo nombre accesible acaba en « (sitio externo)»; está dentro de `div.genially`; su `href` empieza por `https://`; sin `target`. Justo después, `p.genially-notice` con el texto fijo exacto. Ningún `iframe`.
      - Las 0 peticiones al cargar siguen a cargo de `common.spec.js`.
      - Rojo con doble vacío (como en T042 h): `texts.test.js` contra el `src/lib/texts.js` actual y la e2e contra la compilación actual (`npm run build && npm run build:fixtures` sin T046). Todos los fallos deben ser de aserción (`AssertionError` o `expect`), ninguno de módulo inexistente, de sintaxis ni porque se agote el tiempo de la prueba entera. Deben fallar los casos de `genially.spec.js` de los tres proyectos y el de `texts.test.js`.
    - f) Pruebas existentes: ninguna cambia salvo `texts.test.js` (b). `calendar.spec.js` solo comprueba el hermano siguiente (`.challenge + p.calendar-link`) y los primeros hijos de `main` (`mainChildren` corta con `slice(0, count)`), nunca la lista entera ni el último hijo: sigue valiendo con `div.genially` al final. `challenge-of-the-month.spec.js` y `materials.spec.js` no miran los hijos de `main`. `common.spec.js` ya cubre `/` (axe, privacidad, reflujo a 320 px).
    - g) Qué no cambia: `src/lib/content.js`, `src/lib/format.js`, `src/_data/`, `eleventy.config.js`, `schemas/`, los contratos, las fixtures, `playwright.config.js`, `linkinator.config.json` (ya salta los enlaces externos), `lighthouserc.json` y todas las plantillas salvo `src/index.njk` y `src/_includes/partials/genially.njk` (nuevo, c).
  - **Ficheros**: `tests/e2e/genially.spec.js` (nuevo) y `tests/unit/texts.test.js` (b).
  - **Hecho cuando**: las pruebas existen y fallan porque no hay bloque del Genially ni clave `avisoContrasena` en `texts`.
  - **Comprobación**: `npm run build && npm run build:fixtures && npx playwright test tests/e2e/genially.spec.js` falla en los casos de e), en local, antes del primer commit; `node --test tests/unit/texts.test.js` falla contra el `texts.js` actual; todos los fallos son de aserción (e).

### Implementation for User Story 5

- [x] T046 [US5] Añadir el enlace al Genially en `src/index.njk` (con y sin reto en curso) usando `src/_includes/partials/external-link.njk`
  - **Rama**: `tarea/001-T045-enlace-genially` · **Depende de**: T045
  - **Objetivo**: contracts/paginas-web.md, «Enlace al Genially» y «`/` · Inicio» (último punto de cada rama); FR-021, FR-022. Todo según la «Interfaz (notas del webmaster, 2026-12-04)» de T045, a), c) y d).
  - **Contenido real**: además, en `content/sitio.yml`, `genially.url` pasa a `https://view.genially.com/67065607bb68ea2bf3c43b65` y se quita el comentario `# HUECO` de la URL (lo autoriza el webmaster el 2026-12-04; H6 del plan queda resuelto). `genially.nombre` no cambia. Ninguna contraseña en el fichero.
  - **Ficheros**: `src/lib/texts.js` (a), `src/index.njk` (c, las dos ramas), `src/_includes/partials/genially.njk` (c, nuevo), `src/assets/css/main.css` (d) y `content/sitio.yml` (solo `genially.url` y su comentario). Nada más.
  - **Hecho cuando**: pasan los casos de T045 y `npm run comprobar` sigue en verde; el texto del aviso está solo en `src/lib/texts.js`.
  - **Comprobación**: `npx playwright test tests/e2e/genially.spec.js` en verde; `node --test tests/unit/` con código 0; `grep -rn "| safe" src/_includes/partials src/*.njk` no devuelve nada; `grep -rnE "Necesitarás|contraseña|sitio externo" src/_includes src/*.njk` no devuelve nada; `grep -n "HUECO\|example.org" content/sitio.yml` no devuelve nada; `git diff --quiet main -- src/lib/content.js src/lib/format.js src/_data eleventy.config.js schemas tests/fixtures src/_includes ':(exclude)src/_includes/partials/genially.njk'` con código 0; `npm run comprobar` con código 0; recorrido con teclado de `/` con y sin reto en curso (foco visible en la pastilla sobre el fondo tinta) y con lector de pantalla se oye «(sitio externo)» y el aviso después (anotado en la PR); PR del grupo en verde.

**Checkpoint**: US5 funciona. Revisión del subagente `revisor` sobre la PR del grupo
antes de integrar (cierre de historia).

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: comprobaciones a mano, pruebas con personas y estreno.

- [x] T047 Comprobaciones a mano C1 a C6 de `specs/001-reto-octubre/quickstart.md` (comprobación manual; resultados en la PR de cierre o en ESTADO.md)
  - **Depende de**: T046 (y T021 si el diseño ya está aplicado; si no, repetir tras T021)
  - **Pasos**: C1 teclado en `/`, `/calendario/`, `/retos/2026-2027/octubre/`, `/accesibilidad/`, `/aviso-legal/` y `/privacidad/`; C2 NVDA + Firefox o VoiceOver + Safari, y TalkBack, en esas mismas páginas; C3 móvil modesto con «Slow 4G» (H14 resuelto: aceptado sin móvil de gama baja: prueba real en un Pixel 10 (gama alta) y gama baja simulada con Lighthouse); C4 impresión, también de las tres páginas legales (su resultado actualiza la declaración en 002-T031); C5 zoom 200 % y 320 px; C6 cada PDF de octubre con texto seleccionable o alternativa (FR-009; necesita los materiales reales, H8).
  - **Hecho cuando**: los seis puntos tienen resultado; lo que falle se convierte en tarea nueva.
  - **Comprobación**: tabla de resultados con navegador, lector y dispositivo usados.
  - **Resultado (2026-12-18)**: todo sobre la web desplegada y hecho por el webmaster, salvo C6.

| Punto | Páginas | Con qué | Resultado |
|---|---|---|---|
| C1 teclado | Inicio, El tablero, noviembre | Chrome 159.0.8154.108 (macOS 27.0.1), 2026-12-18 | OK |
| C2 lector de pantalla | Inicio, El tablero, octubre y las tres legales | VoiceOver + Safari, iPhone 15, iOS 26.3, 2026-12-16 (con octubre como reto en curso) | OK |
| C2 lector de pantalla | Web desplegada | NVDA 2026.3.2 + Chrome 159.0.8154.113, Windows 11 26H2 (compilación 26300.10253), 2026-12-18 | OK |
| C2 lector de pantalla | Web desplegada | TalkBack, Google Pixel 10, Android 17 (CP4A.261205.008.B3), 2026-12-18 | OK |
| C3 red lenta | Inicio | Chrome 159.0.8154.108 (macOS 27.0.1), «Slow 4G» simulada, 2026-12-18 | OK, menos de 3 s |
| C3 red lenta | Web desplegada | Móvil real de gama alta: Google Pixel 10, Android 17, 2026-12-18 | OK, menos de 3 s |
| C3 red lenta | Inicio | Lighthouse en `npm run comprobar`: móvil simulado, red lenta (150 ms, 1,6 Mbps) y procesador 4 veces más lento, 2026-12-18 | OK, 0,8 s (LCP) |
| C4 impresión | noviembre | Safari 27.0.1 (macOS 27.0.1), 2026-12-18 | OK |
| C4 impresión | Texto plegado de la infografía | Firefox 161.0 (macOS 27.0.1), 2026-12-18 | OK |
| C5 zoom 200 % y 400 % | Inicio, El tablero, noviembre | Chrome 159.0.8154.108 (macOS 27.0.1), 2026-12-18 | OK |
| C6 PDF con texto | los 7 PDF de octubre y noviembre | extracción de texto, por el mentor, 2026-12-18 | OK |

  - Las páginas legales: C1, C3 y C5 equivalentes ya hechas en 002-T025.
  - **H14 resuelto**: aceptado sin móvil de gama baja: prueba real en un Pixel 10 (gama alta) y gama baja simulada con Lighthouse.

- [x] T048 Revisar los textos fijos de las plantillas con la comisión (FR-025) y el proceso de revisión del contenido (FR-027) en `src/` y `docs/guia-publicar.md` (comprobación manual)
  - **Depende de**: T046, T039
  - **Hecho cuando**: la comisión confirma que los textos fijos («Por confirmar», «Disponible próximamente», semanas, «Para quién», avisos de entrega y de etapas, «Próximo reto», «No es el reto en curso») son claros para alumnado de 12 a 20 años y familias; la comisión revisa también el contenido de las cuatro infografías (la de octubre y las tres de noviembre): que sea correcto y adecuado, no solo la ortografía (FR-027, ADR 0020); los cambios que pida son tareas nuevas.
  - **Quién responde**: la comisión como grupo, con los miembros disponibles en cada momento, sin nombres; la fecha de la revisión se anota en ESTADO.md (decisión del 2026-12-19).
  - **Hecha el 2026-12-27**: la comisión da por buenos los textos fijos y las cuatro infografías (sin nombres; fecha en ESTADO.md).
  - **Comprobación**: lista de textos revisados con «de acuerdo» o el cambio pedido.

- [ ] T049 Pruebas con personas SC-001, SC-002 y SC-003 (comprobación manual, fase 7)
  - **Depende de**: T041, T047
  - **Pasos**: SC-001 con al menos 5 personas (alumnado, familias y tutores/as), sin recoger datos personales (solo «sí/no» y tiempo); SC-002 un tutor/a descarga la guía en < 1 minuto (necesita el fichero real, H8); SC-003 una persona de la comisión publica un reto de prueba completo en < 30 minutos solo con la guía.
  - **Hecho cuando**: los tres criterios tienen resultado medido.
  - **Comprobación**: tabla con resultados agregados, sin nombres.

- [x] T051 Aviso de las imágenes hechas con IA en cada material (FR-031, ADR 0020)
  - **Rama**: `tarea/001-T051-aviso-ia` · **Depende de**: T019, T021 y T047 · No es requisito de T050.
  - **Objetivo**: decisión del webmaster (2026-12-19). Campo opcional `hecho_con_ia` (sí/no) del material, vacío o ausente = no; `true` solo en `cartel` e `infografia` (esquema: tercer elemento del `allOf` de `material`, sin cambiar el orden de los otros dos, porque el validador reconoce M7 por `/allOf/1/then/`; mensaje «Solo se marca en carteles e infografías.»). Si es `true`, justo después de «Para: …», `<p class="ai-notice">` con el icono básico oficial de la UE en un `<img alt="">` (decorativo, 24 px) y el texto «Imagen creada con ayuda de IA» (`texts.avisoIa`, en la capa de datos como `avisoIa`, el texto o `null`); contracts/paginas-web.md, «Material». Contenido: los cinco materiales hechos con IA (el cartel del reto motriz y la infografía de octubre; las tres infografías de noviembre).
  - **Ficheros**: `schemas/reto.schema.json` y su copia en `contracts/`, la fixture `completo` (noviembre), `src/assets/img/eu-ai-label-basic.svg` (nuevo, el SVG oficial sin cambios), `eleventy.config.js` (copia de `src/assets/img`), `src/lib/texts.js`, `src/lib/content.js`, `scripts/validate-content.js`, `src/_includes/partials/material.njk`, `src/assets/css/main.css`, las pruebas unitarias y e2e de materiales, y `content/retos/2026-2027-octubre.yml` y `2026-2027-noviembre.yml`. Nada de `content/materiales/`, `nginx/` ni la CSP.
  - **Hecho cuando**: las pruebas nuevas pasan de rojo a verde; el aviso sale en los cinco materiales y en ninguno más; el icono se sirve del mismo origen como `image/svg+xml` y no se anuncia; `npm run comprobar` sigue en verde.
  - **Comprobación**: `npm run comprobar` con código 0; tras `npm run build`, `grep -o 'class="ai-notice"' _site/retos/2026-2027/octubre/index.html | wc -l` → 2 y en noviembre → 3; `git diff --stat origin/main -- content/materiales` vacío; capturas a 1280 y 320 px; el SVG sin `<script>`, sin atributos `on…` ni referencias externas; recorrido con teclado y lector de pantalla (el aviso se oye una vez y el icono no) descrito en la PR; revisión del subagente `revisor` sobre la PR.

- [x] T052 Aviso de IA más corto: «Creado con IA» e icono de 36 px (FR-031, actualización del ADR 0020)
  - **Rama**: `tarea/001-T052-aviso-ia-corto` · **Depende de**: T051 · No es requisito de T050.
  - **Objetivo**: decisión del webmaster (2026-12-20): el aviso anterior ocupaba dos líneas en la tarjeta. Texto `Creado con IA` (sin punto final), en su propia línea después de «Para: …» y fuera del enlace; icono a 36 px con márgenes negativos que compensan el margen propio del SVG.
  - **Ficheros**: `src/lib/texts.js`, `src/_includes/partials/material.njk`, `src/assets/css/main.css`, las pruebas que fijan el texto y los documentos que lo citan. Sin tocar el SVG, la CSP, `nginx/`, `content/` ni el esquema.
  - **Hecho cuando**: las pruebas que fijan el texto pasan de rojo a verde; el aviso «Creado con IA» cabe en una línea, con el icono de 36 px; `npm run comprobar` sigue en verde.
  - **Comprobación**: `npm run comprobar` con código 0; `grep -rn "Imagen creada con ayuda de IA" src tests` sin resultados; tras `npm run build`, 2 `class="ai-notice"` en octubre y 3 en noviembre; capturas a 1280 y 320 px: una línea, el icono no pisa las líneas vecinas y sin desplazamiento horizontal.

- [ ] T050 Estreno: lista previa a producción (decisión del webmaster) y, como último paso, quitar el `noindex` de `src/_includes/layouts/base.njk` y la cabecera `X-Robots-Tag` de `nginx/default.conf`
  - **Rama**: `tarea/001-T050-estreno` (solo para el último paso) · **Depende de**: T047 y la funcionalidad 002 (páginas legales) integrada en `main`, publicada y al día
  - **Sin T049** (decisión del 2026-12-02): las pruebas con personas van después del estreno, por eso T050 ya no depende de T049.
  - **Pasos**:
    1. **Requisito que no admite excepción (principio I, hallazgos C1 y C2)**: la funcionalidad 002 (declaración de accesibilidad con medio de contacto, aviso legal e información de privacidad, que recoge también el tratamiento del ADR 0010) está integrada en `main`, publicada y al día. Ya lo estaba desde antes de T023; en el estreno, la declaración (que pudo publicarse como «parcialmente conforme, en revisión», con fecha) se actualiza con el resultado de las comprobaciones a mano de T047 y con la fecha nueva. Resuelve H11. NO se puede aceptar como pendiente: sin ella no hay estreno.
    2. **Datos legales completos (FR-023, FR-015, SC-006, SC-009, SC-002 y SC-008 de la 002)**: `npm run comprobar:legal -- --estreno` en verde (ningún dato pendiente, `en_revision: false`); `fecha_ultima_revision` posterior a la fecha de T047; SC-002 (002-T030) y SC-008 (002-T024) hechos (enmienda 2026-12-20 de la 002: SC-008 (002-T024) ya no es requisito; va después del estreno); y la tarea del proxy (002-T002) cerrada. Lo deja listo 002-T031. Estreno sin panel (decisión del 2026-12-10): mientras `declaracion.panel_publicado` sea `false`, `panel_comprobado` y los datos del tratamiento de quienes editan (`tratamiento_editores.*`) pueden seguir en `null`, y las páginas legales dicen que el panel aún no está en uso; si es `true`, `--estreno` los exige.
    3. Resto de la lista, resuelto o aceptado por escrito en ESTADO.md: URL real del Genially en `content/sitio.yml` (H6: resuelto el 2026-12-04, PR #32); materiales reales de octubre (H8); descripción y lugar del motriz (H7) o «Por confirmar» aceptado; qué reto queda en `en_curso` al estrenar (en enero, octubre ya no es el reto en curso); dominio (H1). La consulta al DPD (H17) y los dos administradores del panel (H5) no bloquean el estreno sin panel: van antes de T040.
    4. Solo con los puntos 1 a 3 completos y el visto bueno del webmaster: quitar `<meta name="robots" content="noindex">` de `base.njk` y `X-Robots-Tag: noindex` de `nginx/default.conf`, y cambiar `scripts/check-headers.js` para que compruebe que la cabecera ya NO se envía (N6, L3, ADR 0016). A partir de aquí la dirección se puede anunciar; la sesión principal marca el ADR 0016 como cumplido.
  - **Hecho cuando**: la 002 está publicada y al día (declaración actualizada con T047), la lista está completa y la web publicada ya no lleva `noindex` ni en el HTML ni en las cabeceras.
  - **Comprobación**: las páginas de la 002 responden 200 en el dominio publicado y la fecha de la declaración es posterior a T047; `npm run comprobar:legal -- --estreno` con código 0; `grep -r "example.org" content/` no devuelve nada; `npm run build && grep -rl 'name="robots"' _site` no devuelve nada; `npm run comprobar` con código 0 (incluye `comprobar:cabeceras` sin `X-Robots-Tag`); tras el despliegue, `curl -s https://<dominio>/ | grep -c 'name="robots"'` → 0 y `curl -sI https://<dominio>/ | grep -ci 'x-robots-tag'` → 0.
  - **Revisión**: el webmaster revisa el diff y el subagente `revisor` revisa la PR (toca `nginx/`).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (fase 1)**: T001 → T002.
- **Foundational (fase 2)**: depende de T001; bloquea todas las historias. Orden por ramas:
  `T003`, `T004` y la rama T005+T008 → ramas T006+T009 y T007+T010 (esta última, tras
  T008) → `T011` (tras T009) → `T012` → rama T013+T014 (tras T002, T011 y T012; una sola
  PR, hallazgo H1).
- **US1 (fase 3)**: rama T015+T016+T017, tras la fase 2.
- **US2 (fase 4)**: rama T018+T019, tras integrar la rama de US1.
- **Diseño (fase 5)**: BLOQUEADA; cuando se desbloquee, tras la rama de US2.
- **Funcionalidad 002 (páginas legales)**: fuera de este `tasks.md` (su propio ciclo en `specs/002-paginas-legales/tasks.md`). Empieza tras T012 (pie en `base.njk`, filtros) y tras la rama T013+T014 (`common.spec.js`, `comprobar`, flujo), y antes de integrar la rama T022+T023 DEBE cumplirse su «Checkpoint (integración de la 002)» (las tres páginas legales integradas en `main`, con sus enlaces en el pie; hallazgo C2); el resto de la 002 va antes del estreno (T050).
- **Despliegue (fase 6)**: rama T022+T023 tras la rama T013+T014, la de US2, el «Checkpoint (integración de la 002)» y la tarea manual del proxy de la 002 (002-T002) (se despliega el MVP, con `noindex` en el HTML y `X-Robots-Tag`, ADR 0016). T024, aplazada a antes de T040 (2026-12-11).
- **US3 (fase 7)**: rama T025+T027 y T026 desde la base; T028 y T029 en cualquier momento; T030 tras T027, T028, T029 y la tarea de la 002 que crea `tests/panel/` (002-T012); ramas T031+T032 y luego T033+T034 tras T030; T035 a T039 como indica cada tarea; T040 (invitaciones) solo tras T024, T032, T034, T035, T037 y T038 (hallazgo M1) y 002-T028 y 002-T029; T041 al final. El panel en el VPS (T037 en adelante) depende de la fase 6 y, por tanto, también de la 002. (Enmienda 2026-12-25 (Pages CMS 3.x): T053 tras T030 y el visto bueno del ADR 0021; T037 tras T053.) (2026-12-27, ADR 0022 aceptado: T035 y T040 no se hacen hasta que T055 a T059 estén hechas; T058 (pasos 1 a 4) con T030, rama T055+T056 tras T058, T057 en paralelo, T058 paso 5 tras integrar T056, T059 tras T036 y T056.) (Enmienda 2026-12-29, 001-T057, N6: por la enmienda de T056 del 2026-12-27, la rama T055+T056 va antes de T058 y T058 (pasos 1 a 5) después de integrarla; T058 sigue pudiendo hacerse con T030.) (2026-12-29, ADR 0023 aceptado: T060 primero; T061 → T062 → T063 → T064 → T065; T058 paso 6 → T067 → T068; T066 tras T060; T069 cuando se quiera; T035 y T040 esperan además a T065, T066, T069 y, si no se cancela, T068.)
- **US4 (fase 8)**: rama T042+T043+T044, tras integrar la rama de US1.
- **US5 (fase 9)**: rama T045+T046, tras integrar la rama de US4.
- **Cierre (fase 10)**: depende de todo lo anterior; T050 (estreno) exige además que la 002 siga publicada y al día, con la declaración actualizada con el resultado de T047 (hallazgos C1 y C2), y es el último paso.

### User Story Dependencies

- **US1 (P1)**: solo la base.
- **US2 (P1)**: la base y la rama de US1 (`challenge.njk`).
- **US3 (P2)**: la base para `.pages.yml` y pruebas; la fase 6 para el panel en el VPS. Independiente de US4 y US5.
- **US4 (P2)**: la base y la rama de US1 (`src/index.njk`).
- **US5 (P3)**: la rama de US4 (`src/index.njk` con las dos variantes).

### Ficheros compartidos (impiden el paralelo entre ramas)

- `package.json`: T001, T009, T012, rama T013+T014, funcionalidad 002 (`comprobar:legal`, `build:fixtures` y `aviso:revision`), rama T022+T023.
- `.github/workflows/despliegue.yml`: T002, rama T013+T014, funcionalidad 002 (pasos «Comprobar páginas legales» y «Aviso de revisión de la declaración»), rama T022+T023, rama T031+T032, rama T033+T034.
- `tests/e2e/common.spec.js`: rama T013+T014 → funcionalidad 002 (enlaces legales del pie) → T021.
- `src/index.njk`: T017 → T043/T044 → T046.
- `src/_includes/layouts/base.njk` (y su pie): T012 → funcionalidad 002 (enlaces legales en el pie) → T043 (enlace «Calendario» en el `nav`) → T050. Si la 002 y la rama de US4 se trabajan a la vez, se integran una detrás de otra.
- `schemas/reto.schema.json`: copia del contrato en T003; si el contrato cambia después (como con M7), hay que volver a copiarlo.
- `nginx/default.conf`, `nginx/nginx.conf` y `scripts/check-headers.js`: rama T022+T023 → T050.
- `src/_includes/partials/challenge.njk`: T016 → T019.
- `src/lib/texts.js`: T016 → T019 → T043/T044 → T046 (y cualquier rama que añada textos fijos). Las ramas que lo tocan se integran una detrás de otra.
- `AGENTS.md`: rama T013+T014 → funcionalidad 002 (línea de `comprobar:legal`) → rama T022+T023.

### Within Each Group (rama)

- Primer commit (lo hace el webmaster): las pruebas, comprobadas en rojo en local (en el grupo T013+T014 no hay commit en rojo: va junto para que la PR salga en verde).
- Después: la implementación, en la misma rama.
- Antes de integrar, revisión independiente (principio VII): el webmaster revisa el diff y lo anota en la PR; el subagente `revisor` revisa además en los puntos de control (MVP y cierre de cada historia) y en las PR que tocan `.github/workflows/`, `nginx/`, el control de commits de la app o el correo de aviso.
- La PR se abre con todo en verde; el webmaster hace commit, push y PR, e integra tras la revisión.

### Parallel Opportunities (entre ramas)

- Fase 2: `T003`, `T004` y la rama T005+T008 a la vez; después las ramas T006+T009 y T007+T010 (esta, cuando T008 esté integrada); `T011` en paralelo con la rama T007+T010.
- Tras la fase 2: la rama de US1 (T015…) en paralelo con la rama T025+T027 (`.pages.yml`).
- Tras integrar la rama de US1: en paralelo la rama de US2 (T018…), la rama de US4 (T042…) y `T026`.
- Tareas manuales sin ficheros, en paralelo con el código desde ya: `T028` y `T029`.

---

## Parallel Example: después de integrar la rama de US1

```bash
# Tres ramas a la vez, sin ficheros en común:
Rama: "tarea/001-T018-materiales"   # T018 (pruebas en rojo) → T019
Rama: "tarea/001-T042-calendario"   # T042 (pruebas en rojo) → T043 → T044
Rama: "tarea/001-T026-pruebas-rechazo-y-escape"   # T026

# En la fase 2, a la vez:
Rama: "tarea/001-T003-esquemas"
Rama: "tarea/001-T004-fixtures"
Rama: "tarea/001-T005-formato"      # T005 (pruebas en rojo) → T008
```

---

## Implementation Strategy

### MVP First (US1 + US2, las dos P1)

1. Fase 1 y fase 2 (base, validador, contenido de octubre escrito a mano, comprobaciones), con las ramas de grupo T005+T008, T006+T009, T007+T010 y T013+T014.
2. Rama de US1 (T015+T016+T017) y después la de US2 (T018+T019), cada una con su revisión del `revisor` antes de integrar.
3. **Parar y comprobar**: `npm run comprobar` en verde, revisión del `revisor` sobre el MVP, recorrido con teclado.
4. Funcionalidad 002 (páginas legales) hasta su «Checkpoint (integración de la 002)»: las tres páginas integradas en `main`, con sus enlaces en el pie; la declaración puede decir «parcialmente conforme, en revisión», con fecha.
5. Fase 6: rama T022+T023 (lanzamiento sin anunciar, ADR 0016, con `noindex` y `X-Robots-Tag`; desde aquí `npm run comprobar` necesita Docker) la prueba de H16 (T024) se aplaza a antes de T040 (2026-12-11): hasta el panel solo despliega Actions, que no despliega si `comprobar` falla.

### Incremental Delivery

1. Base → US1 → US2 (MVP, contenido a mano).
2. Funcionalidad 002 hasta su «Checkpoint (integración de la 002)» (las tres páginas legales) → despliegue de la web nueva sin anunciar (fase 6).
3. Diseño visual cuando se desbloquee (no frena lo demás).
4. US3: `.pages.yml`, ensayo del panel en el Mac con permisos mínimos (ADR 0005, actualización del 2026-11-19), controles y aviso, y después el panel en el VPS.
5. US4 → US5 → cierre (comprobaciones a mano y pruebas con personas).
6. Estreno (T050): declaración de la 002 actualizada con T047; se quitan el `noindex` y el `X-Robots-Tag` (ADR 0016).

---

## Trazabilidad FR/SC → tareas

| Requisito | Tareas |
|---|---|
| FR-001 | T015, T016, T017 |
| FR-002 | T005, T008, T015, T016 |
| FR-003 | T015, T016 |
| FR-004 | T004, T007, T010, T015, T016 |
| FR-005 | T004, T011, T015, T016, T017 |
| FR-006 | T011, T015, T016 |
| FR-007 | T018, T019 |
| FR-008 | T005, T008, T018, T019 |
| FR-009 | T019, T047 (C6) |
| FR-010 | T006, T009, T018, T019 |
| FR-011 | T013, T018, T019 |
| FR-012 | T027, T030, T037, T039, T041 |
| FR-013 | T013, T025, T026, T027 |
| FR-014 | T006, T009, T012, T014, T023, T026, T033, T034, T041 |
| FR-015 | T029, T030, T031, T032, T036, T038, T040, T041 |
| FR-016 | T006, T009, T015, T016 |
| FR-017 | T039, T049 |
| FR-018 | T042, T043 |
| FR-019 | T042, T043 |
| FR-020 | T027, T039, T041, T043 |
| FR-021 | T045, T046 |
| FR-022 | T013, T022, T023, T045 |
| FR-023 | T013, T017, T019, T020, T021, T047 |
| FR-024 | T013, T022, T023 |
| FR-025 | T048 |
| FR-026 | T013, T021, T047 |
| FR-027 | T027, T039, T048 |
| FR-028 | T016, T017, T042 |
| FR-029 | T007, T042, T044 |
| FR-030 | T015, T016 |
| FR-031 | T051, T052 |
| SC-001 | T049 |
| SC-002 | T049 |
| SC-003 | T039, T041, T049 |
| SC-004 | T013, T047 |
| SC-005 | T013, T022, T023 |
| SC-006 | T013, T047 |
| SC-007 | T006, T018 |
| SC-008 | T015, T042 |

Casos límite de la especificación: dato pendiente (T015, T042), material que falta
(T018), cambio de fecha o lugar (T041, D7), entre meses (T042, T044), retos pasados
(T042), conexión lenta (T013, T047), impresión (T012, T021, T047), imágenes de menores
(T039; no automatizable).

---

## HUECOS nuevos (no escritos en `specs/` ni en los ADR)

| # | Hueco | Estado | Afecta a |
|---|---|---|---|
| N1 | La guía de autoalojamiento de Pages CMS describe `npm install`, `db:migrate`, `build` y `start`, sin imagen ni Dockerfile oficial (<https://pagescms.org/docs/guides/installing/self-host/>; el repositorio no tiene Dockerfile en la raíz). Cómo se empaqueta en Easypanel, y en el ensayo «con Docker», no está decidido | Abierto (se estudia en T030). Enmienda 2026-12-25 (Pages CMS 3.x): en la 3.x sigue sin haber imagen oficial, pero el proyecto que genera `npm create pagescms` trae `Dockerfile` y `compose.yaml` (<https://pagescms.org/docs/self-hosting/node/#docker-compose>). ADR 0021 (aceptada el 2026-12-25): proyecto en `panel/` (T053) y Easypanel lo construye (T037). Se confirma en T030 | T030, T053, T037 |
| N2 | Permisos que pide la GitHub App según la documentación: Administration y Actions con escritura, entre otros (<https://pagescms.org/docs/guides/installing/github-app/>); el ADR 0005 solo prohíbe «Workflows» | **Resuelto** (el webmaster, 2026-11-19): mínimo privilegio; se ensaya sin «Administration» ni «Actions» con escritura (T029, T030); T036 usa los permisos del ensayo. **Condición de parada**: si hace falta «Administration» con escritura, PARAR y ADR del webmaster. Registrado en el ADR 0005 («Actualización 2026-11-19»). Enmienda 2026-12-25 (Pages CMS 3.x): la 3.8.1 no pide «Administration» sin `--templates` ni «Workflows»; pide «Actions» con escritura, que se quita (ADR 0005, actualización del 2026-12-25) | T029, T030, T036, T038 |
| N3 | Cómo reconoce «comprobar» un commit de la app (nombre/correo del autor): se obtiene en T030 y se guarda en `PANEL_APP_AUTOR` | Abierto (dato de T030) | T031, T032, T034, T035 |
| N4 | El quickstart D usa `persona.prueba@example.org`, que no puede recibir la invitación: hace falta un buzón de pruebas del centro | Abierto | T030, T041 |
| N5 | Nombres de los secretos del aviso | **Resuelto**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `AVISO_BUZON_COMISION`; variable `PANEL_APP_AUTOR` | T031–T035 |
| N6 | Cada integración en `main` despliega en el VPS (ADR 0001), antes de resolver H6 y H11 | **Resuelto**: lanzamiento sin anunciar con `noindex` en el HTML (T012) y `X-Robots-Tag: noindex` en nginx (T023) hasta el estreno (T050); la dirección no se anuncia. Registrado en el ADR 0016 «Lanzamiento sin anunciar» (borrador, pendiente del visto bueno del webmaster) | T012, T022, T023, T050 |
| N7 | `OUTPUT_DIR` y compilación de las fixtures a `_site-fixtures/` | **Resuelto**: como se proponía | T012, T013 |
| N8 | Formatos de fechas de semana, tamaños, `h1` y títulos | **Resuelto**: los de «Path Conventions» | T005, T015, T017 |
| N9 | Navegación y pie (H12) | **Resuelto** para esta funcionalidad: `nav` con «Inicio» y «Calendario» y pie mínimo | T012, T043 |
| N10 | Quién actualiza «Comprobaciones» de AGENTS.md | **Resuelto**: la tarea que crea los scripts (T013, y T023 para `comprobar:cabeceras`) | T013, T023 |
| N11 | `actions/upload-artifact` para los informes de Lighthouse | **Resuelto**: acción oficial de GitHub; se fija y anota en T002 y se usa en T014 | T002, T014 |
| N12 | Quién hace los commits de las ramas `tarea/…` | **Resuelto**: el implementador no hace commits; el webmaster revisa el diff y hace commit, push y PR (ya está en AGENTS.md) | Todas las de código |
| N13 | Ramas `TNN` (AGENTS.md) frente a `T001` (Spec Kit) | **Resuelto**: tres cifras, `tarea/001-T005-…` (ya está en AGENTS.md, que admite agrupar varias tareas en una rama) | Todas |
| N14 | Quién administra la cuenta de envío y su contraseña de aplicación (ADR 0009 lo deja al centro) | Abierto | T028 |
| N15 | H11: declaración de accesibilidad (principio I), aviso legal e información de privacidad (ADR 0010) no están en la especificación 001 | **Resuelto** (webmaster): van en la funcionalidad nueva 002 (páginas legales), que se especifica e implementa antes y DEBE estar integrada en `main`, con sus enlaces en el pie, antes de integrar la rama T022+T023 (hallazgo C2; desde el 2026-12-09 basta su «Checkpoint (integración de la 002)»: las tres páginas legales); en el estreno DEBE seguir publicada y al día, con la declaración actualizada con T047 (hallazgo C1). La declaración puede publicarse antes como «parcialmente conforme, en revisión», con fecha. No se acepta como pendiente | T022, T023, T050 |
| N17 | M7: PNG y JPG en cualquier tipo de material | **Resuelto** (webmaster): PNG y JPG solo en `cartel` e `infografia`; el resto, solo PDF. En `contracts/reto.schema.json`, `contracts/panel-pages-cms.md`, T004, T006, T009 y T027. El panel no puede imponerlo por tipo; lo impone el validador | T004, T006, T009, T025, T027 |
| N16 | Borrar las ramas remotas de ensayo choca con «no borres ramas remotas» de AGENTS.md | **Resuelto** (webmaster): se borran al acabar; excepción que escribe la sesión principal en AGENTS.md (hallazgo M2) | T024, T030 |

## Notes

- `.specify/extensions.yml` no existe: no hay ganchos `before_tasks` ni `after_tasks`.
- Corregido con los hallazgos de `/speckit-analyze`; siguiente paso previsto: visto bueno del webmaster (y, si lo pide, otra pasada de `/speckit-analyze`).
- El implementador no hace commits: el webmaster revisa el diff y hace commit, push y PR de cada rama (N12, ya en AGENTS.md).
- Las tareas [MANUAL · webmaster] no las ejecuta el implementador; la sesión principal recoge sus resultados en ESTADO.md y en los ADR.
- Ninguna tarea trata datos personales de visitantes ni datos de salud. Los únicos datos personales son los correos de quienes editan, en el VPS (ADR 0010).
- **Para la fase 7** (revisión de la PR #50, materiales reales de octubre, 2026-12-11; ninguno bloqueante):
  - R2: `cartel-reto-motriz.pdf` (de Canva): título y subtítulo partidos en dos H1 y dos H2,
    y las figuras antes del título en el orden de lectura (WCAG 1.3.1 y 1.3.2). veraPDF no
    lo detecta. Corregirlo en origen (Canva) o con un editor de etiquetas.
  - R3: los PDF exportados con LibreOffice no tienen listas etiquetadas (L/LI): las viñetas
    «•» y los pasos numerados de los .docx son párrafos escritos a mano. Pasarlos a listas
    reales en los .docx de origen.
  - R4: tablas de maquetación (recuadro del título, recuadros del registro) etiquetadas
    como Table en la carta y la ficha; en la ficha, las preguntas de «Análisis de la
    situación» son TD y no cabeceras de fila.
  - R5 (para la comisión): la carta a las familias dice «¿Cómo lo ha vivido cada uno?» y
    «¿A qué acuerdo podemos llegar?», distinto de los `pasos` del reto y de la infografía.
  - R6 (decisión del webmaster): el cartel conserva la marca de contenido generado por IA en
    el XMP, y a la infografía se le quitaron las credenciales C2PA con los metadatos.
    Decidir un criterio común (¿declarar el origen sintético? Reglamento europeo de IA,
    art. 50). RESUELTO el 2026-12-19 por T051 y el ADR 0020.
  - R7: la cabecera de `content/retos/2026-2027-octubre.yml` sigue diciendo «Ejemplo de
    contrato».
  - Comprobar los PDF con PAC o con un lector de pantalla real (NVDA con Acrobat,
    VoiceOver con Vista Previa): el revisor solo ha usado veraPDF y la estructura.
- **Para la fase 7** (revisión de la PR #51, materiales en pestaña nueva y texto de la infografía plegado, 2026-12-13; ninguno bloqueante):
  - P1 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): `quickstart.md`, apartado B (líneas 39-40): la fila de la infografía sigue diciendo «Texto de la infografía», y la de US2-1 a US2-4 no menciona el aviso de pestaña nueva ni `target`.
  - P2 (RESUELTO el 2026-12-18, en `quickstart.md`): `quickstart.md`, apartado C, antes de 001-T047: C1 debe pedir llegar al `summary` con Tab y abrirlo y cerrarlo con Enter y con Espacio, viendo el foco; C2, que el enlace se anuncia con «se abre en una pestaña nueva» y el desplegable como plegado o expandido; C4, que el texto plegado se imprime también en Firefox y Safari.
  - P3 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): `docs/diseno/tablero.md:54` describe la «sección «Texto de la infografía»» (ahora es un `details`) y la línea 37 el estilo de `h5`, que ya no se usa.
  - P4 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): `src/assets/css/main.css`: las reglas de `h5` (líneas 151, 167 y 191) se han quedado sin uso.
  - P5: la impresión del texto plegado depende de `::details-content` (Chrome 131+, Safari 18.4+, Firefox 143+, sin comprobar fuera de Chromium); en Safari anteriores no se imprime. El contrato ya lo admite. En papel también sale el `summary`.
  - P6 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): `texts.pestanaNueva` se expone pero ninguna plantilla lo usa (`materialLinkText` usa la constante): quitarlo o usarlo.
  - P7 (rigor de prueba): el `details` solo se abre con Enter en las pruebas (Espacio, comprobado a mano por el revisor), y axe con el texto abierto solo se pasa en `completo`.
- **Para la fase 7** (revisión de la PR #58, contenido del reto de noviembre, 2026-12-17; ninguno bloqueante):
  - N1 (RESUELTO el 2026-12-17: el párrafo queda como cuatro frases sueltas, sin «y»): `version_texto` de «¿Cosas de alumnas? ¿Cosas de alumnos?» decía «…mejora la convivencia **y** construye una sociedad más justa»; la imagen tiene cuatro recuadros sueltos y ninguno lleva «y». Es la única palabra añadida en las tres infografías; no cambia el sentido. Quitarla o separar los cuatro recuadros como frases (el texto sale de la orden del webmaster).
  - N2 (para la comisión): la cabecera de `ficha-alumnado.pdf` dice «PROYECTO COMUNIDAD TAUSTE S» (igual que en octubre; la guía y la carta dicen «PROYECTO DE SALUD INTEGRAL»). Decidir si se unifica.
  - N3 (para la comisión): la ficha dice «Entrega esta ficha firmada» pero no tiene campo de firma.
  - N4: `infografia-corresponsabilidad.png` pesa 1,9 MB (dentro del límite de 10 MB del ADR 0013); un JPG más ligero ayudaría a quien la abra desde el móvil.
  - N5: sin comprobar con PAC o lector de pantalla real los tres PDF nuevos (ver nota de la PR #50); el revisor solo ha usado veraPDF y la estructura. Los PDF de LibreOffice siguen sin listas etiquetadas (R3 de la PR #50).
  - N6: las tres infografías conservan las credenciales C2PA (marcas de contenido generado por IA), a diferencia de la de octubre (R6 de la PR #50): decidir el criterio común. RESUELTO el 2026-12-19 por T051 y el ADR 0020.
- **Para la fase 7** (revisión del arreglo de reflujo del título del reto, PR #58, 2026-12-17; ninguno bloqueante):
  - N7: el comentario de la prueba `reflujo: a 320 px el título largo del reto no desborda` (`tests/e2e/common.spec.js`) dice que `monospace` evita depender de las fuentes del sistema; en realidad `monospace` también cambia según la máquina (DejaVu Sans Mono en Linux, Menlo o Courier en macOS), aunque todas miden ~0,6 em por carácter y la prueba falla sin el arreglo con cualquiera. Precisar el comentario («fuente de ancho fijo, ancha en cualquier sistema»).
  - N8: `hyphens: auto` depende del diccionario de guiones de `es` del navegador; sin él, Chromium parte la palabra sin guion gracias a `overflow-wrap: break-word` del `body`. Lo que evita el desbordamiento es `min-width: 0`; `hyphens: auto` solo mejora la presentación. Entre 480 y 600 px el título conserva `hyphens: manual` y tampoco desborda.
- **Para la fase 7** (revisión de la PR #59, aviso a Easypanel, 2026-12-18; ninguno bloqueante):
  - N9: si el registro de `desplegar` muestra `HTTP 200` con código de curl 28, el aviso sí llegó (cuerpo cortado) y los reintentos lo habrán repetido; está comprobado en local, no en el ejecutor.
  - N10: `${http:-desconocido}` casi nunca se usa (curl escribe `000`); solo cosmético.
  - N11 (CERRADO el 2026-12-18: no es un fallo): `gh run list --branch main` da la ejecución entera en rojo si `desplegar` falla, así que basta con ese comando. (Antes: AGENTS.md, paso 9, decía que no mostraba el trabajo `desplegar`.)
  - N12: no está comprobado cómo trata Easypanel dos avisos seguidos (pregunta para el webmaster).
- **Para la fase 7** (revisión de la PR #61, aviso de las imágenes hechas con IA, 2026-12-20; ninguno bloqueante):
  - A1 (RESUELTO el 2026-12-20: el webmaster comprobó en la web desplegada que el icono se ve con sus letras en Safari y en Firefox): el SVG oficial (`src/assets/img/eu-ai-label-basic.svg`) pinta las letras «AI» con un `<style>` interno, y nginx le envía la CSP `default-src 'self'` sin `style-src`. Chromium no aplica esa CSP a un SVG cargado con `<img>` (comprobado: se ve bien); en Firefox y Safari está sin comprobar. Si la aplicaran, el icono sería un disco negro sin «AI» (el texto del aviso no cambia). Comprobar en la web desplegada con Firefox y Safari; si falla, decide el webmaster: pasar las dos clases a atributos de presentación (`fill-rule="evenodd"` y `fill="#fff"`, el dibujo no cambia) sin tocar la CSP.
  - A2 (RESUELTO el 2026-12-20: el webmaster comprobó con VoiceOver en Safari, en la web desplegada, que el aviso se oye una vez y el icono no se anuncia): la comprobación de T051 pide un recorrido con lector de pantalla (el aviso se oye una vez y el icono no) y no se ha hecho; solo está comprobado por estructura (`alt=""` y el texto en el mismo `p`). Hacerlo con NVDA + Chrome o VoiceOver + Safari y anotarlo.
  - A3 (rigor de prueba): la prueba `real: el aviso de IA, si lo hay…` pasa sin comprobar nada si no hay avisos; «cinco y ninguno más» solo lo garantizan los `grep` de la comprobación. Encaja en el punto (a) de ESTADO.md (pasar esos `grep` a un script).
  - A4: el SVG conserva `id="Calque_1" data-name="Calque 1"` y no tiene salto de línea final; no afecta porque se carga con `<img>`.
- **Para la fase 7** (revisión de la PR #62, aviso de IA más corto, 2026-12-20; ninguno bloqueante):
  - B1 (ATENDIDO el 2026-12-20 en la descripción de la PR #62): faltaba describir la comprobación con teclado (AGENTS.md). Recorrido con Tab en Chromium a 1280 y 320 px: el aviso y el icono no reciben el foco, del enlace del material se pasa a «Ver el texto de la infografía» y el anillo de foco no queda tapado por el icono.
  - B2 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): a T052 le falta la línea «Hecho cuando» que llevan las demás tareas (se deduce de su «Comprobación»).
  - B3 (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`): `docs/decisiones/0020-aviso-de-imagenes-hechas-con-ia.md`, línea 24: sigue el texto antiguo sin aviso al lado; la actualización está más abajo. Añadir «(sustituido el 2026-12-20; ver «Actualización»)».
- **Para la fase 7** (revisión de la PR #66, limpieza previa al estreno, 2026-12-21; ninguno bloqueante):
  - NB-1: `tests/e2e/common.spec.js:208`: la prueba de ficheros ocultos pide `page` sin usarlo, así que abre un contexto de Chromium por proyecto para leer solo el sistema de ficheros. Propuesta: `async ({}, testInfo)`.
  - NB-2: con `--serve` en modo emulado, Eleventy no copia: enlaza a la carpeta de origen y no aplica `dot: false`. Hoy no afecta (ningún script usa `--serve` y no quedan ficheros ocultos en `content/materiales` ni en `src/assets`). Si se añade un script `--serve`, anotarlo en el comentario de `eleventy.config.js`.
- **Para la fase 7** (revisión de la PR #67, 001-T026, 2026-12-24; ninguno bloqueante):
  - `tests/unit/build-rejects-invalid.test.js:81-82`: el mensaje y el campo se buscan por separado en toda la salida; buscar la línea completa (`retos/2026-2027-noviembre.yml · <campo>: <mensaje>`) y, en la fecha, `motriz.fecha`.
  - `tests/unit/build-rejects-invalid.test.js:68`: `spawnSync` sin `timeout`; un build colgado esperaría a los 20 minutos del job. Propuesta: `timeout: 60_000` y comprobar `result.error`.
  - `_site-rechazo-*` no está en `.gitignore` ni en `.dockerignore`: solo quedaría si el proceso muere de golpe (no se publicaría: el Dockerfile copia solo `_site/`). Propuesta: `_site-*/`.
  - `tests/e2e/escaping.spec.js:17`: solo vigila la descripción de la tutoría; un `| safe` en otro campo no se detectaría. Propuesta: el texto trampa en más campos de `completo`, o buscar `| safe` en `src/`.
  - La enmienda de T026 solo cita el Dockerfile como barrera; en el flujo normal, `desplegar` tiene `needs: comprobar` y `comprobar:contenido` falla antes.
- **Para la fase 7** (revisión de la PR #68, panel con Pages CMS 3.8.1, 2026-12-25; ninguno bloqueante; resolver antes de T036 y T037):
  - Copia del volumen (T037 paso 7, ADR 0021 y 0005): Easypanel solo copia volúmenes a proveedores de almacenamiento externos (<https://easypanel.io/docs/backups/volumes>), lo que sacaría del VPS los datos de quienes editan (ADR 0010). Decidir: sin copia (se vuelve a invitar) o proveedor en la UE con ADR; en T037, «no configurar Volume Backups sin ADR».
  - ADR 0010: añadir la tabla `rate_limit` (3.8.1 usa `rateLimit` con `storage: 'database'`; la clave probablemente incluye la IP) y mirarla en T030 junto a `session.ip_address` (H9 de la 002).
  - T036: `setup:github-app` escribe la clave privada, `BETTER_AUTH_SECRET` y `CRYPTO_KEY` en `.env.production.local` del Mac. Usar `--output terminal` o borrar el fichero tras T037; guardar `BETTER_AUTH_SECRET` y `CRYPTO_KEY` donde el centro guarda sus credenciales.
  - ADR 0021, opción A: un commit de la app en `panel/` entra sin PR y el redespliegue manual lo construiría. Añadir el riesgo a la tabla y, antes de redesplegar, «`main` en verde y `git log main -- panel/` solo con commits de PR».
  - ADR 0021: Node 22 como excepción explícita al principio VI (fin de soporte 2027-04-30) y qué se hace al llegar esa fecha.
  - T037: «Replicas 1», sin «zero-downtime», Tini activado y sin «Create env file» (SQLite de una sola instancia; migraciones al arrancar).
  - T029: el webhook se desactiva después de crear la app y antes de instalarla, con una URL de un dominio reservado (`example.com`), nunca de un tercero real.
  - T036: depende de T053 o genera un proyecto nuevo con `npm create pagescms@3.8.1` (el de T029 se borra en T030).
  - T037: `SMTP_PORT` 587 con `SMTP_SECURE=false`, o 465 con `true`, como en T028.
  - T037 paso 5: rellenar «Sign-in access» nada más entrar por primera vez, no «antes de T040».
  - T053: aclarar si `panel/.env.example` conserva los valores no secretos que genera (`BETTER_AUTH_URL`, `DATABASE_URL`) o se vacían.
  - ADR 0005 y 0010: `{user}` da el correo (y, si no lo hay, el nombre).
  - ADR 0005:72, `BASE_URL` sin nota de enmienda (en la 3.x, `BETTER_AUTH_URL`); sangría rota en el punto 7 del contrato; «Próximo paso» 7 de ESTADO.md sin T031 a T035; `specs/002-paginas-legales/plan.md:370` sigue en 2.1.8.
- **Para la fase 7** (revisión de la PR #69, 001-T025 + T027, 2026-12-26; ninguno bloqueante):
  - N1 (→ T054): `tests/unit/pages-config.test.js` no exige `default: ""` ni `options.format: yyyy-MM-dd` en los campos `date` (con una mutación que los quita sigue en verde). Sin `default: ""`, 3.8.1 rellena la fecha con la de hoy (`src/lib/field-values.ts:438-439`). Propuesta: exigirlos en `compareFields` cuando el tipo es `date`.
  - N2 (→ T054): la prueba no rechaza `options.multiple`, `hidden`, `readonly` fuera de `meses.mes`, ni `default: true` en los booleanos (p. ej. `hecho_con_ia`, FR-031).
  - N3 (→ T054): la prueba no detecta claves desconocidas; en 3.8.1 la entrada, los campos, `settings`, los medios y la raíz son `.strict()` (`src/shared/configuration-schema.ts`), y una clave mal escrita impide cargar la configuración. Propuesta: lista blanca de claves por nivel, sin dependencia nueva.
  - N4 (ver T030, nota b): al guardar con `merge: false`, 3.8.1 quita `''`, `null`, listas vacías y objetos que quedan vacíos (`src/server/content/entry-editor.ts:697-716`, `src/lib/field-values.ts:462-480`), y `required: true` no frena `{}`. Un reto con `familia` sin rellenar se guardaría sin la clave `familia`, que `schemas/reto.schema.json` exige: el validador lo rechazaría y Actions fallaría. `tutoria` se libra porque `adaptado_por_etapas` empieza en `false`. Decidir en el plan si `tutoria` y `familia` dejan de ser obligatorias en el esquema, tras confirmarlo en T030.
  - N5 (→ T054): sin `view.primary`, el campo principal de los retos es `curso` y el editor titularía todos los retos «2026-2027» (`src/lib/content-filename.ts:32-48`). Propuesta: `view.primary: nombre`, revisando antes el contrato.
  - N6 (→ T054): `.pages.yml:14`: el comentario «Los commits los firma la app, no la persona que edita» es inexacto; con `identity: app` los de quien administra salen con su cuenta (`docs/public/configuration/settings.md`). Propuesta: «Los commits de las personas colaboradoras los firma la app; los de quien administra, su cuenta».
  - N7 (→ T054): cambiar `mes` o `curso` de un reto ya creado no renombra el fichero (`rename: false`) y el validador no comprueba que el nombre coincida con `curso-mes`. Propuesta: regla en el validador o descripción en `mes`.
- **Para la fase 7** (revisión de la PR #70, 001-T054, 2026-12-27; ninguno bloqueante):
  - R1: la lista blanca de campos de `tests/unit/pages-config.test.js` admite claves que 3.8.1 solo acepta según el tipo: `collapsible` fuera de un `object` sin `list` (`src/shared/configuration-schema.ts:704-709`), `blockKey` fuera de `type: block` (`:732-739`) y `create` o `large` en una entrada `type: file` (`:1007-1018`). Hoy `.pages.yml` no las usa. Propuesta: aceptarlas solo con su tipo.
  - R2: el `commit` de los medios se compara con la lista de `settings.commit`, que incluye `allowCustomMessage`; en los medios solo existen `templates` e `identity` (`:342-352`). Propuesta: lista propia `media.commit`.
  - R3: en el comentario de las fuentes de la prueba, `settings.content` empieza en la línea 1203 (no 1198) y los campos en la 456 (no 458); `content[].create` y `pattern` no llevan línea.
  - R4: con la regla del nombre, la de mes repetido de `scripts/validate-content.js` ya no se puede disparar y ninguna prueba la cubre. Decidir si se dice en el comentario o se quita.
  - R5: el mensaje «el nombre debe ser X.yml» pide renombrar, y el panel no deja renombrar retos (`operations.rename: false`). Propuesta: añadir «Cambia el mes o el curso para que coincidan con el nombre, o pide a quien mantiene la web que lo renombre» (o tenerlo en cuenta en el correo de aviso, T033).
- **Para la fase 7** (revisión de la PR #71, 001-T031 y T032, 2026-12-27; ninguno bloqueante mientras no exista `PANEL_APP_AUTOR`; P1 a P3 deben resolverse antes de crear la variable en T035 y de invitar a nadie en T040, con decisión del webmaster):
  - P1: el control solo revisa `before..after` del push. Si un push de la app falla el control, el commit malo se queda en `main` y el push siguiente (otro guardado del panel o una PR integrada) ya no lo revisa y despliega el árbol entero. Propuestas: revisar desde el último commit desplegado (necesita `actions: read`, ADR), revisar en cada push todos los commits de la app con una lista de SHA aceptados que solo cambia por PR, o, como mínimo, pausar el panel y revertir antes de cualquier otro push (guía).
  - P2: `scripts/check-panel-commits.js` compara cada commit solo con su primer padre. Una app comprometida puede crear un commit sobre un `main` antiguo que solo cambia `content/` y una fusión de avance rápido con ese árbol, y devolver `src/` a una versión anterior sin que el control lo vea. Propuestas: rechazar fusiones firmadas por la app; exigir que el primer padre de cada commit de la app sea `before` o un commit del rango; o comprobar el diff neto `before..after` si todo el push es de la app.
  - P3: la app se reconoce solo por el autor. (a) La app puede fijar otro autor por la API; comparar también el committer o usar quién hizo el push (`github.event.pusher`/`github.actor`, por `env`). (b) `.pages.yml` es ruta admitida y gobierna `settings.commit.identity`: un commit de la app que la pase a `user` sale del control y publicaría nombres y correos (ADR 0005 punto 6, ADR 0010); proponer sacar `.pages.yml` de las rutas admitidas (enmienda del ADR 0005). (c) Sospecha sin ejecutar: `git show` aplica `.mailmap` por defecto y podría reescribir `%an`/`%ae`; usar `--no-mailmap` y una prueba con un `.mailmap` hostil.
  - P4: la ruta se escribe sin escapar en el registro; un nombre de fichero con salto de línea puede inyectar líneas `::…::` de Actions. Propuesta: `JSON.stringify(file)` y no admitir rutas con caracteres de control.
  - P5 (sospecha): `isAllowedPath` no mira el modo; un enlace simbólico (120000) o un submódulo (160000) en `content/materiales/` pasaría y se copia a `_site/`. Propuesta: `git diff --raw -z` y rechazar esos modos en los commits de la app.
  - P6 (añadido por el webmaster el 2026-12-27; el más grave): el paso ejecuta `scripts/check-panel-commits.js` del mismo commit que revisa (en un `push`, el flujo y todo lo que lee salen del commit empujado). Un commit de la app que cambie ese script para salir siempre con 0 pasa el control con su propio script trucado; `scripts/` no es `.github/workflows/`, así que la falta del permiso «Workflows» no lo impide. El paso lee además del mismo commit `.mailmap` (P3c), `package.json` (`type`), `.nvmrc` y `package-lock.json` (clave de caché de `setup-node`). Propuestas: el script en `.github/workflows/` (si «Workflows» también protege ahí los ficheros que no son YAML), el script tal como está en una revisión de confianza, o la lógica dentro del propio flujo. Ver el ADR 0022 (propuesto).
  - P7 (añadido por el planificador el 2026-12-27, ADR 0022; pendiente de que el webmaster lo confirme): si la app está en la lista de excepciones del mismo ruleset que prohíbe el force push y el borrado de `main` (T038), también se salta esas reglas y podría devolver `main` a un commit antiguo o borrarla. Propuesta: dos rulesets (uno sin excepciones para el force push y el borrado) y que el control falle con `forced`.
- **Para la fase 7** (revisión de la PR #73, 001-T055 y T056, 2026-12-28; el bloqueante B1 se corrigió en la misma PR: la fusión solo vale si la PR se integró en `main` de este repositorio; M1 y M2 son huecos del modelo, no de esta PR, y deben decidirse con el webmaster, en un ADR, antes de T035 y T040):
  - M1 (antes de T035/T040, decisión del webmaster): `desplegar` no despliega el commit comprobado, sino el `HEAD` de `main` al avisar a Easypanel (ADR 0001 y 0007). La app podría empujar un commit bueno y, mientras corre su «comprobar», uno malo que toque `src/`: el aviso del bueno haría que Easypanel compilara el malo. Sin reproducir (necesita Easypanel). Propuestas: compilar en Actions y publicar la imagen por SHA (salida prevista en el ADR 0007), o como mínimo comprobar con `git ls-remote` que `main` sigue en `AFTER_SHA` justo antes del aviso.
  - M2 (antes de T040; comprobar en T058): `merged_by.type` `User` no prueba que una persona pulsara «fusionar». (a) Si el panel guarda un token de usuario del webmaster (los commits del webmaster desde el panel salen con su cuenta, y T036 desactiva la caducidad), un panel comprometido podría fusionar con él una PR abierta y la fusión saldría como `User`. (b) La app puede empujar a la rama de una PR abierta (solo `main` está protegida): si se fusiona tras el verde sin volver a mirar el diff, entra código sin revisar. Propuestas: exigir `performed_via_github_app: null` en el evento `merged` (`GET /repos/{o}/{r}/issues/{n}/events`), que el webmaster no entre al panel con su cuenta de GitHub, y un ruleset para las demás ramas sin la app como excepción.
  - N1 (**resuelto el 2026-12-29 en la misma PR**, a petición del webmaster: `BEFORE_SHA` de 40 ceros da código 1): `BEFORE_SHA` de 40 ceros (rama recreada) se acepta; si se borrara `main` y se recreara en un commit antiguo ya revisado, el control pasaría. Lo impide el ruleset sin excepciones de T059. Propuesta: fallar también con `BEFORE_SHA` a ceros.
  - N2 (**resuelto el 2026-12-29 en la misma PR**, a petición del webmaster: 3 intentos con 10 s de espera, `PANEL_API_RETRY_MS`; si sigue sin aparecer, código 2 con «La API aún no asocia la fusión {sha} a su PR; se puede volver a ejecutar el trabajo»): si `/commits/{sha}/pulls` aún no devuelve la PR justo tras fusionar (o da 404), sale código 1 con un mensaje que parece un ataque. Propuesta: un reintento con espera, o código 2 con «se puede volver a ejecutar».
  - N3 (**resuelto el 2026-12-29 en la misma PR**, a petición del webmaster: `--no-replace-objects` en toda orden git y `GIT_NO_REPLACE_OBJECTS=1`): sin `--no-replace-objects`, un `refs/replace/` local cambiaría el commit revisado (reproducido en local). Hoy `actions/checkout` no trae esas referencias. Propuesta: `GIT_NO_REPLACE_OBJECTS=1` o `--no-replace-objects` en `GIT_SAFE`.
  - N4: rutas de `content/` con caracteres bidi o invisibles (p. ej. U+202E) se admiten y `JSON.stringify` no los escapa; no inyectan órdenes `::`, pero confunden al leer el registro. Propuesta: escribir con `\uXXXX` todo lo que no sea ASCII imprimible.
  - N5: la prueba de D8 (`.mailmap`) no puede fallar de forma útil, porque el control ya no lee autores (aceptado en el ADR 0022, P3c-B).
  - N6 (→ T057; **resuelto el 2026-12-29 en 001-T057** con dos enmiendas fechadas): el párrafo de orden antes de T055 y la línea de US3 de «Dependencias» siguen diciendo «T058 (pasos 1 a 4) antes de T056» y «rama T055+T056 tras T058», en contra de la enmienda de T056 del 2026-12-27.
  - N7 (segunda vuelta): el mensaje de una fusión rechazada es redundante («no es la de una PR integrada por una persona: … o no la integró una persona»). Propuesta: un mensaje por motivo (otra rama u otro repositorio; no la integró una persona).
  - N8 (segunda vuelta): una PR fusionada por un `Bot` a la que además le falte `base` sale con código 2 en vez de 1. Falla cerrado igual; solo cambia el código.
