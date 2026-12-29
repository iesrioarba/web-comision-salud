# AGENTS.md · Web de la Comisión de Salud · IES Río Arba

Instrucciones para cualquier agente de IA que trabaje en este repositorio.
Es la única fuente de instrucciones: no se crea CLAUDE.md (ADR 0002).

## Qué es este proyecto
Web del proyecto de innovación de salud del IES Río Arba (Tauste, Aragón), curso 2026-2027.
Público: alumnado de ESO, Bachillerato y FP, familias y profesorado de un centro público.
Quien actualiza los contenidos cada mes es profesorado sin conocimientos de programación.

## Antes de hacer nada
1. Lee `ESTADO.md`: fase actual, decisiones y tareas pendientes.
2. Lee la constitución (`.specify/memory/constitution.md`), los documentos de la
   funcionalidad en curso (`specs/NNN-nombre/`) y las decisiones en `docs/decisiones/`.
3. Si lo que te piden no encaja con la fase actual o contradice un documento, para y dilo.

## Método: fases con puerta, con GitHub Spec Kit (ADR 0004)
| Fase | Cómo | Resultado |
|---|---|---|
| 1 Principios (una vez) | `/speckit-constitution` | `.specify/memory/constitution.md` |
| 2 Especificación | `/speckit-specify` | `specs/NNN-nombre/spec.md` |
| 3 Aclaraciones | `/speckit-clarify` | `spec.md` completada |
| 4 Plan técnico | `/speckit-plan` (subagente `planificador`) + ADR | `specs/NNN-nombre/plan.md` |
| 5 Tareas | `/speckit-tasks` (subagente `planificador`) y `/speckit-analyze` | `specs/NNN-nombre/tasks.md` |
| 6 Implementación | Subagente `implementador`, una tarea cada vez. NO se usa `/speckit-implement` | Código y pruebas |
| 7 Revisión | Subagente `revisor` y `/speckit-converge` | Informe y tareas pendientes |
| 8 Despliegue y traspaso | A mano | Producción y guía de mantenimiento |

- Las fases 2 a 7 se repiten por funcionalidad (`001-…`, `002-…`). La primera es el reto de octubre.
- La funcionalidad activa de Spec Kit está en `.specify/feature.json`, que es local
  (Spec Kit lo excluye de git). `/speckit-specify` lo fija al crear una funcionalidad.
  En un clon nuevo, o para cambiar de funcionalidad, se edita ese fichero o se define
  la variable `SPECIFY_FEATURE_DIRECTORY=specs/NNN-nombre`.

- No se avanza de fase sin el visto bueno explícito del webmaster.
- En las fases 1 a 3 no se elige tecnología ni se escribe código.
- Cada decisión técnica se registra como ADR en `docs/decisiones/NNNN-titulo.md`
  (Contexto, Decisión, Consecuencias).

## Papeles
- **Webmaster: la persona que lleva esta web en el centro.** Dirige la sesión, da los
  vistos buenos y decide en las puertas. En el repositorio se la nombra por el cargo,
  nunca por su nombre.
- **Coordinador: la sesión principal.** Habla con el webmaster, lleva las fases y su puerta,
  y hace las fases 1 a 3 en diálogo con él. Decide cuándo delegar y revisa lo que
  devuelven los subagentes antes de darlo por bueno.
- **Subagentes** (`.claude/agents/`):
  - `planificador` (Opus): fases 4 y 5, a partir de documentos ya aprobados. Solo cuando
    el webmaster lo pida de forma explícita.
  - `implementador` (Sonnet): una tarea de `tasks.md` cada vez.
  - `revisor` (Opus, solo lectura): revisa frente a la tarea, el plan y estas reglas.
  - En la fase 6, la sesión principal usa el implementador y el revisor por defecto, sin
    pedir permiso cada vez, según «Flujo de un grupo (fase 6)».
- Quien escribe algo no es quien lo revisa.

## Reglas que nada puede romper

### Privacidad (RGPD)
- La web no recoge datos personales salvo decisión expresa y documentada en un ADR.
- Datos de salud: categoría especial. Ninguna funcionalidad los trata. Si una tarea
  parece necesitarlos, para y pregunta.
- Nada de analítica, fuentes, vídeos ni widgets de terceros que pongan cookies o
  rastreen sin consentimiento. Los vídeos se cargan solo cuando la persona pulsa.
- Nunca escribas datos reales de alumnado ni del personal en el código, en los
  ejemplos, en las pruebas ni en los commits. Usa datos inventados y evidentes.

### Accesibilidad (WCAG 2.1 AA, RD 1112/2018)
- HTML semántico primero; ARIA solo cuando el HTML no basta.
- Todo se usa con teclado, con foco visible, y funciona con lector de pantalla.
- Contraste AA, textos alternativos útiles, subtítulos en los vídeos, idioma `es`.
- Una tarea con interfaz no está hecha sin pasar la comprobación automática y sin
  describir cómo se ha comprobado con teclado.

### Secretos
- Ninguna clave, token, contraseña ni URL secreta en el repositorio, en los logs ni
  en los mensajes. Van en variables de entorno o en los secretos de GitHub.
- No leas ni muestres ficheros `.env`.

### Mantenibilidad
- Lo sencillo y estándar antes que lo novedoso. Si quien edita no es técnico, eso manda.
- Nada de dependencias nuevas sin justificarlas en el plan o en un ADR.
- Al añadir una herramienta o dependencia: última versión estable (nunca beta o rc),
  leer sus notas de versión buscando cambios incompatibles, fijarla y registrarla
  en un ADR.

## Cómo se trabaja una tarea (fase 6)
1. Una tarea de `specs/NNN-nombre/tasks.md` cada vez por encargo al implementador.
   Una rama puede agrupar varias tareas (ver «Ramas y commits» en `tasks.md`).
   Ramas cortas: `tarea/NNN-TNNN-descripcion` (tres cifras, como Spec Kit).
2. Primero la prueba o la comprobación que demuestra el criterio de hecho; luego el código.
   Si las pruebas y su implementación van juntas, una sola rama: primer commit con las
   pruebas en rojo, después la implementación.
3. Cambios pequeños. No toques lo que la tarea no pide.
4. Ejecuta las comprobaciones (abajo). Una tarea no está hecha sin ellas en verde.
5. El subagente `implementador` no hace commit ni push: la sesión principal revisa su diff
   y hace los commits convencionales, el push y la PR. El webmaster integra. Commits
   convencionales: `tipo: descripción en español`
   (`feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `style`, `ci`).
   El webmaster integra siempre por consola con
   `gh pr merge <n> --merge --match-head-commit <SHA>`, donde `<SHA>` es el último commit que se
   revisó (el del informe del grupo o del visto bueno). Si GitHub la rechaza porque la rama ha
   cambiado, no se reintenta con el SHA nuevo: se mira el diff nuevo y se vuelve a revisar. No se
   integra desde la web de GitHub (ADR 0023, medida 3).
6. Marca la tarea en `tasks.md`. `ESTADO.md` se actualiza al cerrar la sesión (ver «Flujo de un grupo»).
7. Nunca hagas `git push --force`, no borres ramas remotas ni reescribas historia publicada.
   Las ramas `ensayo/…` son de usar y tirar: se borran al terminar el ensayo.

## Flujo de un grupo (fase 6)
Un grupo es una rama con una o varias tareas de `tasks.md`. Lo orquesta la sesión principal.

0. Comprobaciones previas: rama desde `main` actualizado, Docker si el grupo lo necesita,
   tareas de las que depende marcadas `[x]`. Si algo falla, parar.
1. Implementador: prueba en rojo. La sesión principal la ejecuta ella misma y guarda la
   salida real.
2. Implementador: implementación. La sesión principal ejecuta `npm run comprobar` ella
   misma (no vale el resumen del subagente) y guarda la salida y el código de salida.
3. Commits convencionales, push y PR (sin integrar).
4. Revisor sobre la PR. Clasifica cada hallazgo: bloqueante o no.
   Bloqueante es lo que rompe un criterio de hecho, la web, la seguridad, la privacidad o la
   accesibilidad. Un fallo de rigor de una prueba que no abre ningún hueco real es no
   bloqueante.
5. Bloqueantes: el implementador corrige y se repiten 2 y 4 solo sobre la corrección.
   Como máximo dos vueltas; si a la segunda sigue habiendo bloqueantes, parar y avisar
   al webmaster.
6. Los no bloqueantes se anotan en el `tasks.md` de la funcionalidad («Para la fase 7»)
   y no se resuelven en el grupo.
7. Informe del grupo: en la descripción de la PR y en `informes/<rama>.md` (carpeta en
   `.gitignore`). Contiene las salidas reales (rojo, verde, códigos de salida), los
   hallazgos del revisor y cómo se resolvieron, y lo anotado para la fase 7. Sin
   resúmenes donde hay salidas.
8. El grupo no está terminado hasta que Actions sale en verde en la PR
   (`gh pr checks --watch`). Si falla, se diagnostica con `gh run view --log-failed`
   antes de informar al webmaster.
9. Después de que el webmaster integre, se comprueba que `desplegar` sale en verde
   en `main` (`gh run list --branch main`); si falla, se diagnostica y se informa.

Puertas del webmaster (la sesión principal para y pregunta):
- decisiones de producto, legales o de privacidad;
- textos legales visibles (necesitan su visto bueno);
- integrar;
- desplegar;
- Easypanel o el VPS;
- escribir en GitHub en nombre del webmaster (comentarios, vistos buenos);
- cambios fuera del alcance del grupo;
- dos fallos seguidos de la misma comprobación.

`ESTADO.md` se actualiza una vez por sesión, al cerrarla, en un solo commit.
Lo que aparezca y no bloquee se anota y no se resuelve a mitad del grupo.

## Comprobaciones
- Todas, en el orden de Actions: `npm run comprobar`.
- `npm run comprobar:caracteres`: busca U+00A0 y U+202F (literales o como escape) en `src/`, `scripts/`, `tests/`, `eleventy.config.js` y `.github/workflows/*.mjs`.
- Control de commits (`.github/workflows/check-panel-commits.mjs`, ADR 0022): en cada push a `main` recorre la cadena de primeros padres desde la base de confianza `.github/workflows/panel-commits-base.txt` (solo cambia por PR) y falla si un commit directo toca algo fuera de `content/` o si una fusión no es de una PR integrada por una persona.
- `npm run comprobar:esquemas`: comprueba que `schemas/` y los contratos de las funcionalidades son idénticos.
- `npm run comprobar:contenido`: valida el contenido (`CONTENT_DIR`) con los esquemas y las reglas entre campos.
- `npm test`: pruebas unitarias (`node --test tests/unit/`).
- `npm run build`: compila `src/` y `CONTENT_DIR` a `_site/`; `npm run build:fixtures` compila cada fixture a `_site-fixtures/<nombre>/`.
- `npm run comprobar:legal`: valida los datos legales (`LEGAL_DATA_FILE`) con el esquema y las reglas entre campos; falla si el canal de contacto de accesibilidad está pendiente (`null`). Variantes: `npm run comprobar:legal -- --panel` (antes de 001-T040: exige también responsable y base legal) y `npm run comprobar:legal -- --estreno` (en 001-T050: no admite ningún dato pendiente, ni declaración en revisión, ni panel sin comprobar; con `declaracion.panel_publicado: false` admite `panel_comprobado` y `tratamiento_editores.*` en `null`). En `npm run comprobar` va tras `build:fixtures`: si `_site/index.html` ya no lleva `noindex`, aplica las reglas del estreno.
- `npm run validar`: valida el HTML de `_site/` y `_site-fixtures/` con html-validate.
- `npm run comprobar:enlaces`: comprueba los enlaces internos de `_site/` y de cada fixture.
- `npm run comprobar:web`: pruebas en Chromium de cada página (idioma, título, encabezados, regiones, enlace de salto, axe WCAG 2.1 AA, sin cookies, sin peticiones externas, sin `iframe`, `form` ni `script`).
- `npm run comprobar:rendimiento`: Lighthouse CI sobre `_site/` con el presupuesto del ADR 0013; los informes quedan en `.lighthouseci/`.
- `npm run comprobar:cabeceras`: construye la imagen Docker, la arranca y comprueba CSP, `X-Robots-Tag: noindex` mientras no haya estreno, sin cookies, página 404, compresión y `docker logs` sin IP ni líneas de acceso. Necesita Docker en local. `npm run comprobar` lo incluye (último paso).
- Requisito: `npx playwright install chromium` (y Google Chrome para Lighthouse si no está instalado).
- Cada compilación empieza con la salida limpia (`scripts/clean-output.js`).
- Variables: `CONTENT_DIR` (carpeta de contenido, por defecto `content`), `LEGAL_DATA_FILE` (fichero de datos legales, por defecto `src/legal/datos.yml`; `build:fixtures` lo fija a `tests/fixtures/<nombre>/legal.yml` si la fixture lo trae) y `OUTPUT_DIR` (carpeta de salida de Eleventy, por defecto `_site`; `build:fixtures` la usa para compilar a `_site-fixtures/<nombre>/`; solo admite rutas que empiezan por `_site`).
- U+00A0 y U+202F se generan con `String.fromCodePoint(0x00a0)` y `String.fromCodePoint(0x202f)`, nunca como carácter literal ni como escape `\u` o `\x`, en `src/`, `scripts/`, `tests/` y `eleventy.config.js`; lo comprueba `npm run comprobar:caracteres`.
- Las comprobaciones manuales de teclado, lector de pantalla y móvil están en `specs/001-reto-octubre/quickstart.md` (apartado C).
- Las pruebas no fijan el contenido real de `content/`: los datos exactos se prueban con las fixtures; sobre el proyecto real solo se comprueban estructura y textos fijos.

## Idioma y estilo
- Documentación, textos de la web y mensajes de commit: español. Las plantillas de
  Spec Kit tienen los encabezados en inglés: se mantienen, y el contenido se escribe en español.
- Código (variables, funciones, clases, nombres de fichero de código): inglés.
- Lenguaje del dominio: las propiedades de datos que vienen del dominio usan las palabras de la especificación y del contenido, en español y en camelCase (enCurso, proximoMes, calendario, materiales, paraQuien). Las funciones, las variables internas y los nombres técnicos van en inglés (loadSite, readChallenge).
- Respuestas al usuario: español, directas y breves; di qué has comprobado y qué no.

## Cuándo parar y preguntar
- Falta información o la especificación es ambigua.
- La tarea implica datos personales, de salud, servicios de terceros o costes.
- Una comprobación falla y no sabes por qué.
- Vas a cambiar algo fuera del alcance de la tarea.

## Estructura
- `src/`: plantillas, textos fijos y estilos de la web (Eleventy). `content/`: contenido mensual editable.
- `nginx/` y `Dockerfile`: servidor e imagen que se despliega.
- `panel/`: proyecto de Pages CMS 3.x (panel de edición) que Easypanel construye como servicio aparte; la web no lo usa (ADR 0021, 001-T053).
- `.specify/`: Spec Kit (constitución, plantillas, scripts). No se edita a mano salvo la constitución.
- `.claude/skills/speckit-*`: las órdenes de Spec Kit. `.claude/agents/`: subagentes.
- `specs/NNN-nombre/`: especificación, plan y tareas de cada funcionalidad.
- `docs/decisiones/`: ADR, uno por decisión.
- `.github/workflows/`: validación y despliegue (solo despliega si todo pasa).
- `ESTADO.md`: estado del proyecto.
