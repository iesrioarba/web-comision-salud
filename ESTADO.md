# ESTADO · Web de la Comisión de Salud (IES Río Arba)
Actualizado: 2026-12-29

## Fase actual
Fase 6 (implementación). Web desplegada sin anunciar (noindex); se despliega sola
al integrar en main, solo por Actions.
- 002 (páginas legales): las tres páginas están en main (#41–#44); hechas T025,
  T026 y T027, y el aviso anual (T019–T021).
- 001-T022 y T023 hechas (#47); queda 001-T024, aplazada a antes de 001-T040.
- 001 (panel): control endurecido de los commits de la app en `main` (T055 y T056, PR #73);
  ADR 0023 aceptado el 2026-12-29 (desplegar el commit comprobado y fusiones de una persona;
  tareas T060 a T069). El panel todavía no existe; T035 y T040 siguen bloqueadas.

## Decisiones
- 2026-11-05 · Plazo: lista a finales de diciembre de 2026 para arrancar en enero. Las pruebas se hacen con el reto de octubre.
- 2026-11-05 · Solo español. Se programa desde cero; el esqueleto de IA solo sirve como mapa de contenidos.
- 2026-11-05 · Alojamiento: VPS con Easypanel. Despliegue: Actions valida y llama al Deployment Trigger; Auto Deploy desactivado (ADR 0001).
- 2026-11-05 · Datos personales al mínimo; cada funcionalidad que los trate se decide aparte. Autoevaluación sin datos de salud.
- 2026-11-05 · Aprueba la comisión de salud. Datos del alumnado: consulta al DPD antes del pasaporte.
- 2026-11-05 · Organización iesrioarba a nombre del IES Río Arba (GitHub Customer Agreement), con autorización escrita de la dirección. Creada desde la cuenta personal del webmaster.
- 2026-11-05 · Organización para todos los proyectos del centro: un equipo por proyecto, permisos base «No permission», solo los propietarios crean repositorios. Sin cuentas compartidas.
- 2026-11-05 · Un único repositorio público, iesrioarba/web-comision-salud, sin copias. Remoto por HTTPS.
- 2026-11-05 · main protegida: sin force push ni borrado. En la fase 6 se exigirán pull request y comprobación en verde.
- 2026-11-06 · Herramienta: Claude Code con plan Max. Opus 5.5 para especificar, planificar y revisar; Sonnet/Haiku 5.5 para implementar. Plan B: OpenCode + Copilot Pro. AGENTS.md como única fuente (ADR 0002).
- 2026-11-06 · Código en inglés; documentación, textos de la web y commits en español.
- 2026-11-06 · Validador de HTML: html-validate 11 como dependencia de desarrollo, versión fijada (ADR 0003).
- 2026-11-07 · Desarrollo guiado por especificaciones con GitHub Spec Kit 1.3.2, adaptado: implementación con el subagente implementador, speckit-implement desactivada, trabajo por funcionalidades (ADR 0004).
- 2026-11-07 · Herramientas y dependencias: última versión estable, notas leídas, fijada y con ADR.
- 2026-11-09 · Constitución 1.0.0 ratificada: 8 principios, reglas generales y gobierno (.specify/memory/constitution.md).
- 2026-11-09 · 001-reto-octubre aclarada: los retos pasados siguen consultables; sin reto en curso, aviso de «próximo reto»; un solo reto de tutoría (la adaptación por etapas va en la guía); fechas de las semanas opcionales; el lugar y la descripción del Banco Chipi Chipi quedan como contenido pendiente.
- 2026-11-11 · Continuidad cubierta: la organización iesrioarba tiene otros propietarios además del webmaster; el VPS es del centro y lo gestionan otras personas del centro (principio VIII).
- 2026-11-11 · Publicación: web estática + Pages CMS autoalojado en el VPS (ADR 0005). La comisión confía en el criterio del webmaster.
- 2026-11-11 · Plan de 001-reto-octubre: Eleventy 3.1.8, Node 26, nginx 1.30.6, contenido en YAML validado, borradores con campo estado, aviso de fallos por correo, presupuesto de rendimiento y pruebas (ADR 0006 a 0014).
- 2026-11-11 · Constitución 1.0.1: el principio VII aclara que la revisión independiente es para el código (ADR 0015).
- 2026-11-19 · Sin fotos de los retos. Si se publican vídeos, será una funcionalidad aparte con su especificación: nunca en el repositorio, enlazados y no incrustados, y con autorización de imagen.
- 2026-11-19 · Ningún material lleva fotos de alumnado (carteles incluidos).
- 2026-11-19 · Lanzamiento sin anunciar hasta el estreno: noindex y X-Robots-Tag (ADR 0016).
- 2026-11-19 · Las páginas legales (002: declaración de accesibilidad, aviso legal y privacidad) se integran antes de desplegar la web nueva (T023).
- 2026-11-19 · El VPS está en Fráncfort (Alemania), dentro de la UE.
- 2026-11-19 · Plan de 002-paginas-legales aprobado (ADR 0017 a 0019).
- 2026-11-24 · Interfaz de src/lib/format.js fijada en T005 y T008 de tasks.md: ocho funciones (formatDate, formatDateWithoutWeekday, formatTime, formatFileType, formatFileSize, formatWeekRange, yearForMonth, toParagraphs), ESM con exports con nombre. Si una tarea no fija la interfaz, se fija en tasks.md, en su propio commit, antes de escribir las pruebas (002-T007, #37).
- 2026-11-24 · Fechas como fechas de calendario (UTC): el formato no depende de la zona horaria de la máquina.
- 2026-11-24 · Tamaños de archivo: base 1024; por debajo de 1 MB, KB enteros (mínimo 1 KB); desde 1 MB, MB con un decimal y coma decimal.
- 2026-11-25 · Los PR de tarea se integran con merge commit, no squash, para conservar el commit en rojo.
- 2026-11-25 · Cada PR de tarea marca sus tareas con [x] en tasks.md. Desde el 2026-12-02, dentro del PR: los arreglos de la revisión pueden ir después de ese commit.
- 2026-11-25 · Interfaz del validador fijada en T006: field en notación JavaScript (meses[3].tema), message solo dice qué corregir, un error por fichero + campo, cada caso negativo da exactamente un error, y los errores entre ficheros van en el que va después según sort().
- 2026-11-25 · Un reto puede ser de un curso anterior al de curso.yml; el tema solo se toma de curso.yml si es del mismo curso (data-model.md corregido). Las reglas entre campos y entre ficheros solo se aplican a valores que ya pasan el esquema.
- 2026-11-26 · Antes de hacer commit de pruebas en rojo, se ejecutan contra un doble vacío: todos los fallos deben ser AssertionError.
- 2026-11-26 · Claude Code en auto mode, activado al abrir la sesión con --permission-mode auto; el repositorio sigue en modo manual por defecto. Las reglas deny siguen bloqueando (.env, MCP). La integración de los PR la hace el webmaster.
- 2026-11-26 · Las tareas se ejecutan con la skill de proyecto /tarea (.claude/skills/tarea/): ciclo completo (interfaz, pruebas en rojo con doble vacío, implementación, PR) sin paradas salvo en sus PUERTAS; admite tareas sueltas y notas. El mentor revisa en el PR y el webmaster integra. Las tareas de contenido de la comisión y las MANUAL se hacen aparte.
- 2026-11-26 · Lenguaje del dominio (AGENTS.md): propiedades de datos en español y camelCase (enCurso, calendario, paraQuien); funciones y nombres técnicos en inglés (loadSite).
- 2026-11-26 · Capa de datos (loadSite): da los valores ya formateados (sufijo Texto); no valida: npm run build ejecuta primero el validador.
- 2026-11-26 · Escape: Eleventy 3 usa las opciones por defecto de Nunjucks (autoescape activado); | safe solo con content en el layout.
- 2026-12-02 · Alcance del lanzamiento de enero: US1, US2, US4 (calendario), US5 (Genially), diseño (T020–T021), 002, T022–T024, T047, T048 y T050. El panel (T025–T041) y las pruebas con personas (T049) van después; mientras tanto, el webmaster publica el contenido de cada mes por PR, con el validador.
- 2026-12-02 · Actions: concurrencia por rama, límite de 20 min en «comprobar» y artefacto de Lighthouse de 14 días (revisor, PR #23).
- 2026-12-02 · Las protecciones de seguridad se vigilan con pruebas de mutación a mano: se rompe la protección, la prueba debe fallar, y se restaura.
- 2026-12-02 · Diseño: cuatro propuestas en un lienzo de claude.ai (A sereno, B tres colores, C misión, D tablero). La comisión prefiere la B; el webmaster, la D. Si la comisión no responde, la D en dos capas: el aspecto solo en CSS y el vocabulario de juego cuando la comisión lo confirme. El juego es solo visual: nada de puntos ni progreso del alumnado (eso requiere el DPD).
- 2026-12-03 · Las pruebas no fijan el contenido real de content/ (AGENTS.md): los datos exactos se prueban con las fixtures; sobre el proyecto real, solo estructura y textos fijos (revisor, PR #24).
- 2026-12-03 · Todos los textos fijos de la web, etiquetas y encabezados incluidos, están en src/lib/texts.js; las plantillas no escriben texto a mano. Cada reto y cada material llevan una clase por tipo para el diseño.
- 2026-12-03 · h1 de un reto sin tema: «Reto de <mes> de <año>», sin dos puntos (N8).
- 2026-12-03 · Los textos obligatorios no pueden ser solo espacios (patrón \S en el contrato, PR #25).
- 2026-12-03 · Una prueba intermitente se arregla o se aparta; nunca se relanza y se sigue.
- 2026-12-03 · src/lib/texts.js es fichero compartido: las ramas que lo tocan se integran una detrás de otra.
- 2026-12-04 · La comisión eligió el diseño D «El tablero del curso». Vocabulario de juego confirmado el 2026-12-04; se mantiene «Reto en curso». Guía en docs/diseno/tablero.md.
- 2026-12-04 · Instagram y Classroom no se enlazan por ahora.
- 2026-12-04 · La contraseña del Genially nunca aparece en la web (ni en el código ni en el contenido).
- 2026-12-04 · El auto mode puede denegar el push y la creación de PR; en ese caso los lanza el webmaster.
- 2026-12-04 · H6 resuelto: la URL real del Genially está en content/sitio.yml (PR #32).
- 2026-12-09 · Despliegue sin anunciar en cuanto estén las tres páginas legales (002: T009, T013, T015 y T025). El aviso anual, la guía, la prueba del panel y la revisión de textos del revisor (T012, T019–T022, T026) van antes del estreno.
- 2026-12-10 · Estreno sin panel. El estreno (001-T050) no espera al panel ni a la respuesta del DPD. 002-T028 y 002-T029 pasan al hito «con el panel»; 002-T031 deja de depender de ellas; --estreno admite panel_comprobado vacío mientras el panel no esté publicado. Corrige el choque con la decisión del 2026-12-02 sobre el alcance del lanzamiento. El cambio de dependencias va en un PR de especificación aparte.
- 2026-12-11 · Materiales de los retos: los .docx de la comisión se publican como PDF etiquetado (el contrato no cambia: documento, ficha y justificante, solo PDF); el .docx corregido queda como fuente fuera del repositorio. Sin nombres de persona en los metadatos. Las imágenes que se publican llevan su texto completo en version_texto.
- 2026-12-11 · Octubre: la carta y el justificante de las familias son un único material «Carta y justificante para las familias» (tipo justificante, para que salga el aviso de entrega). Noviembre se publica en otro grupo cuando la comisión dé lo que falta.
- 2026-12-11 · Herramientas locales para preparar materiales (no son dependencias del repositorio): LibreOffice 26.8.3, exiftool 13.68, qpdf 12.4.3 y veraPDF 1.30.4, instaladas con Homebrew.
- 2026-12-13 · Materiales (FR-008 y FR-010 enmendados, petición del webmaster): el enlace de cada material se abre en una pestaña nueva con el aviso dentro de su texto («(PDF, 101 KB, se abre en una pestaña nueva)»), para que lo lea el lector de pantalla; el texto de la infografía va en un `<details>` plegado con «Ver el texto de la infografía», sin JavaScript, y se imprime aunque esté plegado (`::details-content`). Los enlaces externos siguen en la misma pestaña.
- 2026-12-10 · Correo de delegación de la dirección confirmado (fecha 2026-12-09). Vistos buenos de #41 a #44 publicados con el formato exacto; los comentarios anteriores quedan como historia.
- 2026-12-11 · 001-T024 (ensayo de fallo en Easypanel) aplazada a antes de 001-T040: Easypanel no tiene token de GitHub, solo despliega Actions.
- 2026-12-14 · DECIDIR-3 provisional: unidad de reclamaciones = Servicio de Información y Documentación Administrativa del Gobierno de Aragón, vía el trámite n.º 595 de aragon.es (fuente: declaración de accesibilidad de aragon.es). La dirección lo confirma antes de 002-T031.
- 2026-12-14 · Hallazgos de 002-T026 aceptados salvo H2, aplazado a 001-T040 (textos del panel en presente).
- 2026-12-14 · Las PR se comentan, se aprueban y se integran por consola con gh.
- 2026-12-16 · En el repositorio se nombra al webmaster por el cargo, nunca por su nombre (#57).
- 2026-12-18 · Noviembre se publica como reto en curso. Fechas propuestas y aceptadas por el webmaster: motriz 9-13, tutoría 16-27 y familias 23-27 de noviembre.
- 2026-12-18 · «En el recreo» y «Lo ha diseñado alumnado de 2.º de Bachillerato» valen también para noviembre.
- 2026-12-18 · El cartel del reto motriz de noviembre no se publica: lleva la foto de una persona. Se añadirá si la comisión da el original sin ella.
- 2026-12-18 · Los títulos del reto se parten con guion en pantallas estrechas (WCAG 1.4.10).
- 2026-12-18 · El aviso a Easypanel tiene tiempos límite propios y reintentos (ADR 0001).
- 2026-12-18 · Un grupo no termina hasta que Actions sale en verde, en la PR y en `main` tras integrar (AGENTS.md).
- 2026-12-18 · Los originales de los materiales se guardan en `~/Documents/comision-salud-materiales/`, no en Descargas: octubre en `~/Documents/comision-salud-materiales/retos/preparados/2026-2027-octubre/`. Corregido el 2026-12-19: los materiales de noviembre PUBLICADOS salen de `~/Documents/comision-salud-materiales/2026-2027-noviembre/`; `~/Documents/comision-salud-materiales/retos/preparados/2026-2027-noviembre/` es la versión antigua, ya sustituida.
- 2026-12-19 · La web avisa de las imágenes hechas con IA con el texto «Imagen creada con ayuda de IA» y el icono oficial de la UE, en cada material (campo `hecho_con_ia`, FR-031, ADR 0020). Las credenciales C2PA de los materiales nuevos no se borran.
- 2026-12-19 · El contenido lo revisa la comisión como grupo, con los miembros disponibles en cada momento; se anota la fecha, sin nombres.
- 2026-12-20 · Mantenimiento por cargo, sin suplente previo (002, enmienda de FR-025): la web la mantiene el webmaster del centro, por cargo. Si deja el cargo o no está disponible, la mantiene quien la dirección nombre webmaster; cualquier otro propietario de la organización de GitHub le da acceso. El webmaster es propietario («Owner») de la organización mientras tiene el cargo: al dejarlo, otro propietario le quita ese papel; para serlo es obligatoria la verificación en dos pasos (añadido el 2026-12-21, revisión de la PR #63). El COFOTAP deja de ser el suplente previsto. La guía la prueba, después del estreno y sin bloquearlo, un compañero que no la ha escrito (002-T024). Riesgo aceptado: en una ausencia temporal no hay nadie preparado hasta que la dirección nombre a alguien; los avisos de accesibilidad siguen llegando al correo oficial del centro.
- 2026-12-20 · DECIDIR-3 cerrado: la unidad de reclamaciones es el Servicio de Información y Documentación Administrativa del Gobierno de Aragón, por el trámite n.º 595, como ya dice `src/legal/datos.yml`. Lo confirma el webmaster del centro, por delegación de la dirección. Comprobado por el mentor en la página de accesibilidad de aragon.es (última actualización 09/07/2026); el «Servicio de información y registro» (H-A) es el contacto general del pie de aragon.es, no la unidad que tramita las reclamaciones.
- 2026-12-20 · El aviso de las imágenes hechas con IA se acorta a «Creado con IA» y su icono pasa a 36 px (actualización del ADR 0020).
- 2026-12-25 · Panel: Pages CMS 3.x (última estable: 3.8.1), instalado en el VPS del centro (ADR 0005). La versión alojada (app.pagescms.org) queda descartada: no consta quién la gestiona ni dónde guarda los datos, y exigiría instalar una GitHub App ajena con escritura en el repositorio del centro. ADR 0021 aceptada el mismo día (proyecto en `panel/`, SQLite en un volumen).
- 2026-12-25 · Panel, decisiones del webmaster sobre la PR #68 (ADR 0021, aceptada): (1) el proyecto del panel vive en `panel/` de este repositorio (opción A); (2) imagen base con una etiqueta exacta de Node 22, que se revisa antes del 2027-04-30; (3) en el panel basta con un nombre visible de pila o unas iniciales (ADR 0010); (4) `settings.config: false` en `.pages.yml`; (5) los retos no se renombran ni se borran desde el panel, y `curso.yml` y `sitio.yml` llevan `operations: false`; (6) el ensayo se hace sin smee.io y con el webhook desactivado; (7) «Sign-in access» se rellena antes de invitar a nadie; (8) el webmaster no publica desde el panel en `main` (lo hace por PR). Antes del ensayo (001-T030) se vuelve a comprobar la última 3.x estable y, si no es la 3.8.1, se actualiza el ADR 0021.
- 2026-12-26 · Nombre del fichero de un reto (001-T054, N7), «nombre primero»: el validador exige `curso-mes.yml`; el error va en el fichero mal nombrado y ese reto no entra en la regla de mes repetido, que queda como red de seguridad.
- 2026-12-27 · 001-T048 hecha: la comisión da por buenos los textos fijos y las cuatro infografías (sin nombres).
- 2026-12-27 · Diciembre no tiene reto: la web se estrena con el reto de enero (decisión de la comisión).
- 2026-12-27 · 001-T031 y T032 se adelantan al ensayo del panel (T030): de T030 solo sale el valor de `PANEL_APP_AUTOR` (se crea en T035 y se comprueba en T041); sin la variable, el control no revisa nada y sale con 0 (decisión del webmaster).
- 2026-12-27 · ADR 0022 aceptado: la app guarda en `main` con el control endurecido; la app no tiene el permiso “Pull requests” (D10). D3 cambia al aceptarlo (webmaster y mentor): una fusión solo vale si la PR la integró una persona (`merged_by.type` igual a `User`), porque la app puede fusionar PR con Contents de escritura; la opción 2 (rama y PR) queda como plan B.
- 2026-12-28 · Revisión de la PR #73 (B1, corregido en la misma PR): una fusión solo vale si su PR se integró en `main` de este repositorio.
- 2026-12-28 · M1 (`desplegar` no despliega el commit comprobado, sino el `HEAD` de `main` al avisar a Easypanel) y M2 (`merged_by.type` `User` no prueba que una persona pulsara «fusionar») son huecos del modelo: se deciden con el webmaster, en un ADR, antes de T035 y T040.
- 2026-12-29 · ADR 0023 aceptado por el webmaster (PR #74): las cinco decisiones con su opción recomendada y los detalles en bloque. (1) Actions construye la imagen una vez, la prueba y la publica en GHCR (`sha-<SHA>` y `produccion`); Easypanel pasará a «Docker Image» con `produccion` en T065 y hasta entonces sigue compilando desde GitHub. (2) Paquete público (irreversible) y sin herencia de permisos. (3) Medida 2a: el webmaster administra el panel con correo y entra con GitHub solo para dar altas; después retira la autorización en GitHub (enmienda del ADR 0021). (4) Medida 1 (evento `merged` sin app) solo si T058 paso 6 demuestra que GitHub marca las fusiones con token de usuario (enmienda condicionada de D3 del ADR 0022). (5) Se integra siempre con `gh pr merge --merge --match-head-commit <SHA revisado>` (AGENTS.md); una ejecución antigua repetida no mueve `produccion`; la vuelta atrás es una PR que revierte. Cambio del mentor al aceptar (B1): «comprobar» lleva `if: always()` y falla si `imagen` no salió bien, para que una imagen rota no deje la comprobación obligatoria omitida.
- 2026-12-29 · N1 a N3 de la revisión de la PR #73, resueltos en la misma PR a petición del webmaster: `BEFORE_SHA` de 40 ceros falla (código 1); si la API aún no asocia la fusión a su PR, 3 intentos con 10 s de espera y después código 2 («se puede volver a ejecutar el trabajo»); toda orden git del control con `--no-replace-objects` y `GIT_NO_REPLACE_OBJECTS=1`.

## Hecho
- Inventario de la petición de la comisión.
- Organización iesrioarba creada; equipo comision-salud con Write en el repositorio.
- Esqueleto andante: hola mundo validado en Actions y desplegado automáticamente en Easypanel por Trigger.
- 2026-11-06 · Claude Code 2.1.319 instalado y verificado (plan Max, Opus 5.5).
- 2026-11-06 · AGENTS.md con las reglas de la casa y permisos del proyecto en .claude/settings.json (modo manual, .env protegido, MCP bloqueados).
- 2026-11-06 · Validación con versión fijada: package.json + package-lock.json, npm run validar en local y en Actions. Primera tarea hecha con Claude Code (Sonnet 5.5) y revisada.
- 2026-11-06 · Subagentes planificador (Opus), implementador (Sonnet) y revisor (Opus, solo lectura) en .claude/agents/; sección «Papeles» en AGENTS.md.
- 2026-11-06 · Primera revisión independiente hecha; hallazgos corregidos: reglas deny ampliadas, ADR 0003, aclaraciones en el ADR 0002 y correo noreply en los commits.
- 2026-11-07 · Spec Kit instalado en la rama chore/spec-kit y revisado; AGENTS.md y subagentes adaptados.
- 2026-11-08 · Fase 0 cerrada con el visto bueno del webmaster.
- 2026-11-09 · Fase 1 cerrada: constitución redactada con /speckit-constitution, revisada e integrada por PR.
- 2026-11-09 · Fase 2: especificación de 001-reto-octubre (specs/001-reto-octubre/spec.md).
- 2026-11-09 · Fase 3: /speckit-clarify con 5 preguntas; sin marcadores pendientes.
- 2026-11-09 · Fase 3 cerrada: especificación aclarada aprobada por el webmaster e integrada en main (PR #3).
- 2026-11-11 · Fase 4: plan de 001-reto-octubre con el subagente planificador, revisado y corregido.
- 2026-11-11 · Fase 4 cerrada: plan técnico de 001-reto-octubre aprobado por el webmaster e integrado en main (PR #4).
- 2026-11-19 · Fase 5: tareas de 001-reto-octubre (50) revisadas con tres pasadas de /speckit-analyze, sin críticos.
- 2026-11-19 · 002-paginas-legales: especificación y 7 aclaraciones, aprobadas por el webmaster e integradas en main.
- 2026-11-20 · 002: plan y tareas aprobados e integrados (PR #8).
- 2026-11-20 · 001-T001: Node 26.13.1 y dependencias fijadas; versiones de parche actualizadas en los ADR y planes; npm audit con riesgo aceptado (ADR 0014)
- 2026-11-20 · 001-T001 integrada en main sin PR por error (estaba en main); el diff se revisó antes. Desde hoy, la regla de main exige pull request.
- 2026-11-20 · 001-T002: acciones fijadas por SHA y Node desde .nvmrc (PR #9). La regla de main exige además que pase "comprobar".
- 2026-11-20 · 001-T003: esquemas copiados a schemas/ (PR #10); T006 añadirá comprobar:esquemas.
- 2026-11-21 · 001-T004: fixtures inventadas en tests/fixtures/ (PR #11); .gitattributes trata los PDF como binarios.
- 2026-11-25 · 001-T005 + T008: interfaz fijada en tasks.md, pruebas del formato en rojo y src/lib/format.js; 14/14 en local, también con TZ=America/Los_Angeles (PR #13).
- 2026-11-26 · 001-T006 + T009: interfaz enmendada en tasks.md, 88 pruebas en rojo comprobadas con un doble vacío, validador y check-schemas-sync; código revisado por el mentor (PR #15).
- 2026-11-26 · Skill /tarea y regla del lenguaje del dominio en AGENTS.md (PR #17); /tarea admite tareas sueltas y notas (PR #20).
- 2026-11-26 · 001-T007 + T010: loadSite y src/_data/site.js, 71 pruebas; primera pareja hecha con /tarea (PR #18).
- 2026-11-26 · 001-T011: contenido real de partida de octubre, copiado de los ejemplos (PR #19).
- 2026-11-26 · 001-T012: esqueleto de Eleventy (base.njk con noindex y salto al contenido, 404, CSS funcional); build = validador + Eleventy (PR #21).
- 2026-12-02 · 001-T013 + T014: npm run comprobar y la misma secuencia en Actions (caracteres invisibles, esquemas, contenido, unitarias, compilación, fixtures, HTML, enlaces, navegador con axe, Lighthouse); revisión del revisor sin bloqueantes; prueba de mutación del servidor estático (PR #23).
- 2026-12-02 · Propuestas de diseño A, B, C y D en un lienzo de claude.ai, con el contenido real de octubre.
- 2026-12-03 · 001-T015 + T016 + T017: portada y páginas de cada reto; textos fijos en texts.js; revisión del revisor (checkpoint US1) y pruebas del proyecto real sin datos de content/ (PR #24).
- 2026-12-03 · Textos obligatorios que no pueden ser solo espacios (PR #25).
- 2026-12-03 · 001-T018 + T019: materiales de cada reto; revisión del revisor (checkpoint US2); arreglo de la prueba intermitente del enlace de salto. Checkpoint MVP (US1 + US2) cerrado: 272 pruebas unitarias y 35 en navegador (PR #26).
- 2026-12-04 · 001-T042 + T043 + T044: calendario (PR #28).
- 2026-12-04 · Guía de diseño del tablero en docs/diseno/tablero.md (PR #29).
- 2026-12-04 · 001-T020 + T021: diseño D «El tablero del curso» (PR #30).
- 2026-12-04 · Vocabulario de juego y aria-current (PR #31).
- 2026-12-04 · 001-T045 + T046: enlace al Genially con aviso de contraseña y URL real; bloque en el parcial src/_includes/partials/genially.njk (PR #32).
- 2026-12-04 · Recorrido manual de T046 con teclado y VoiceOver en Safari (proyecto real y fixture sin-reto-en-curso): hecho y anotado en el PR #32. NVDA con Chrome queda para T047.
- 2026-12-09 · 002-T001 y 002-T002 (manuales, del webmaster): canal de contacto de accesibilidad confirmado por escrito por la dirección (DECIDIR-1 y DECIDIR-2 cerrados; DECIDIR-3 sigue abierto); registros de acceso del proxy (Traefik) desactivados y comprobados con una visita real, con aviso a quienes gestionan el VPS (DECIDIR-12, ADR 0018).
- 2026-12-09 · 002: tareas revisadas y alineadas con el estado de la 001; el Genially, como falta de conformidad (PR #34).
- 2026-12-09 · 002-T005: datos legales inventados en las fixtures completo y pendientes (PR #35).
- 2026-12-09 · 002: esquema legal compatible con Ajv en modo estricto (PR #36).
- 2026-12-09 · 002-T006 + T007 + T008: pruebas de la base legal, datos legales validados, capa de datos, esquema y comprobar:legal en npm run comprobar, en Actions y en AGENTS.md; hallazgos H1, H2 y H7 de la revisión corregidos; visto bueno del webmaster del centro por delegación de la dirección (PR #37).
- 2026-12-09 · Diseño: materiales alineados en las tarjetas de reto (PR #38).
- 2026-12-09 · 002: despliegue sin anunciar con las tres páginas legales; fases 6 y 7 de la 002 recortadas (PR #39).
- 2026-12-09 · Diseño: cajas de materiales alineadas arriba y con su alto natural (PR #40).
- 2026-12-10 · 002-T009 + T010 + T011: declaración de accesibilidad, layout legal y pie «Información legal» (PR #41).
- 2026-12-10 · 002-T013 + T014: información de privacidad (PR #42).
- 2026-12-10 · Información de privacidad: dos frases revisadas (PR #43).
- 2026-12-10 · 002-T015 + T016: aviso legal, con el correo del centro como enlace mailto y el Genially como excepción (PR #44).
- 2026-12-10 · #46: ESTADO actualizado tras el #45.
- 2026-12-10 · 001-T022 + T023: Dockerfile en dos etapas, nginx 1.30.9 con la configuración del ADR 0018, `comprobar:cabeceras` en Actions y en AGENTS.md, `site/` borrado (PR #47, integrada el 2026-12-11). Ajustes de la revisión: CSP con frame-ancestors/base-uri/form-action, nosniff, Referrer-Policy, `server_tokens off`, 403 → 404, página 50x propia y sin `listen [::]:80` (ADR 0007, actualización 2026-12-11).
- 2026-12-11 · Flujo de un grupo con orquestación de la sesión principal en AGENTS.md (PR #48).
- 2026-12-11 · Estreno sin panel: `panel_publicado`, dependencias de 002-T028, T029 y T031 y textos legales (PR #49).
- 2026-12-13 · Materiales en pestaña nueva y texto de la infografía plegado: especificación y contrato ajustados, pruebas en rojo y en verde, revisión sin bloqueantes (PR #51, integrada el 2026-12-13).
- 2026-12-11 · Materiales reales de octubre: guía, ficha y carta con justificante en PDF etiquetado (PDF/UA-1 en veraPDF), cartel motriz con texto alternativo y sin autor, infografía sin metadatos y con su texto completo; revisión del revisor con un bloqueante corregido (PR #50, integrada el 2026-12-12).
- 2026-12-14 · DECIDIR-3 provisional y hallazgos de 002-T026: unidad de reclamaciones con enlace y textos legales revisados; T026 hecha (PR #52).
- 2026-12-14 · 002-T027 hecha: comprobado en producción, CSP exacta, Referrer-Policy no-referrer, nosniff, Server sin versión, X-Robots-Tag noindex, Traefik 0 líneas, nginx solo [notice], 0 cookies y 0 peticiones a terceros.
- 2026-12-16 · Aviso anual de la revisión de la declaración: 002-T019 + T020 + T021 (PR #53).
- 2026-12-16 · H-B: sin espacio antes de la puntuación tras un enlace externo (PR #55).
- 2026-12-10 · 002-T025: comprobaciones a mano C1, C2 y C3 de las páginas legales, por el webmaster, en local sobre la compilación de main (36cb52f). NVDA con Chrome y VoiceOver con iPhone quedan para 001-T047, con la web desplegada.

| Comprobación | Páginas | Navegador y lector | Resultado |
|---|---|---|---|
| C1 teclado (foco visible, pie, enlaces del texto) | /accesibilidad/, /aviso-legal/, /privacidad/, /404.html | Safari (macOS) | OK |
| C2 lector de pantalla (encabezados, nav «Información legal», página actual) | las cuatro | VoiceOver + Safari (macOS) | OK |
| C3 impresión, 200 % y 320 px | las cuatro | Safari (macOS) | OK |

- 2026-12-16 a 18 · #56 (ESTADO.md al 2026-12-16, sustituye a la #54, que se cerró sin integrar), #57 (cargo en lugar de nombre), #58 (contenido de noviembre y reflujo del título) y #59 (aviso a Easypanel con tiempos límite y reintentos).
- 2026-12-18 · 001-T047 hecha: comprobaciones a mano C1 a C6 sobre la web desplegada, con NVDA + Chrome en Windows 11, TalkBack y red lenta en un Pixel 10, e impresión en Safari y Firefox (tabla en `specs/001-reto-octubre/tasks.md`).
- 2026-12-19 · #60 (ESTADO al 2026-12-18 y 001-T047 hecha), integrada el 2026-12-19, `main` en verde.
- 2026-12-19 · 001-T051: aviso de las imágenes hechas con IA en los cinco materiales que lo llevan (cartel motriz e infografía de octubre, tres infografías de noviembre), con el icono oficial de la UE; FR-031 y ADR 0020 (PR #61).
- 2026-12-20 · #61 integrada el 2026-12-20, `main` en verde. Comprobaciones a mano del webmaster en la web desplegada: el icono se ve con sus letras en Safari y en Firefox (A1), y con VoiceOver en Safari el aviso se oye una vez y el icono no se anuncia (A2).
- 2026-12-20 · 001-T052: aviso de IA más corto, «Creado con IA», con el icono a 36 px (PR #62).
- 2026-12-20 · #62 integrada el 2026-12-20, `main` en verde.
- 2026-12-20 · 002-T022: guía para mantener las páginas legales (`docs/guia-paginas-legales.md`), con la enmienda del mantenimiento por cargo y DECIDIR-3 cerrado (PR #63).
- 2026-12-21 · #63 integrada el 2026-12-21, `main` en verde.
- 2026-12-21 · 002-T004: creadas la etiqueta `revision-declaracion` y la variable `MANTENEDORES_WEB` con la cuenta de quien mantiene la web (el valor no se escribe).
- 2026-12-21 · 002-T023: ensayo en la rama `ensayo/revision-declaracion`, ya borrada, con `fecha_ultima_revision` de hace unos 400 días. Primera ejecución: la variable tenía un valor no válido; la incidencia #64 se abrió sin asignar y el flujo salió en rojo (el fallo se ve, no pasa desapercibido). Corregida la variable, la #65 se abrió asignada y en verde; la tercera ejecución, en verde, no abrió otra. #64 y #65 cerradas.
- 2026-12-21 · 002-T030: 3 personas, las 3 de 12 a 14 años; las 3 encuentran el canal de accesibilidad desde la portada (24 s, 41 s y unos 60 s). Superada (SC-002).
- 2026-12-21 · Limpieza previa al estreno: no se publican ficheros ocultos (`.gitkeep`), sin reglas de `h5` ni `texts.pestanaNueva`, y hallazgos de documentación P1, P3, B2 y B3 (PR #66).
- 2026-12-24 · 001-T026: pruebas de rechazo de contenido inválido y de escape de textos (PR #67).
- 2026-12-25 · #67 integrada el 2026-12-25, `main` en verde (Comprobar y desplegar).
- 2026-12-25 · Panel replanificado para Pages CMS 3.8.1 (enmienda de ADR 0005, 0009 y 0010, ADR 0021 propuesto, research, plan, contrato y tareas; T053 nueva) (PR #68).
- 2026-12-26 · #68 integrada el 2026-12-25, `main` en verde (Comprobar y desplegar).
- 2026-12-26 · 001-T025 y T027: `.pages.yml` del panel (Pages CMS 3.8.1) y su prueba de coherencia con los esquemas y el contrato (PR #69, integrada el 2026-12-26, `main` en verde). Sin confirmar para T030: carpeta por reto en `archivo` y guardado de `tutoria`/`familia` vacías.
- 2026-12-26 · 001-T054: hallazgos N1, N2, N3, N5, N6 y N7 de la revisión de la PR #69 (prueba de `.pages.yml` con lista blanca de claves de 3.8.1, `view.primary: nombre` y regla del nombre del fichero de cada reto en el validador) (PR #70, sin integrar). N4 sigue para T030.
- 2026-12-27 · #70 integrada el 2026-12-27, `main` en verde (Comprobar y desplegar).
- 2026-12-27 · 001-T031 y T032: control de los commits de la app del panel; «comprobar» falla en un push a `main` si un commit de la app cambia algo fuera de `content/` y `.pages.yml`; sin `PANEL_APP_AUTOR` no revisa nada (PR #71, sin integrar).
- 2026-12-27 · #71 integrada el 2026-12-27. En `main`, el aviso a Easypanel falló una vez por no poder conectar y salió en verde al repetirlo. Los hallazgos de su revisión (P1 a P5, y P6 del webmaster) están en «Para la fase 7» de `specs/001-reto-octubre/tasks.md`.
- 2026-12-27 · #72 (ADR 0022 aceptado, opción 1 con D1 a D10) integrada el 2026-12-27; `main` en verde.
- 2026-12-27 · 001-T055 y T056: control endurecido de los commits de la app en `.github/workflows/check-panel-commits.mjs` (ADR 0022, D1 a D9): cadena de primeros padres desde la base de confianza `.github/workflows/panel-commits-base.txt`, commits directos solo en `content/` con modo 100644, fusiones solo de PR integradas por una persona; activo siempre, sin `PANEL_APP_AUTOR`. Se programa antes del ensayo T058 (enmienda de T056).
- 2026-12-29 · #73 (001-T055 y T056, con B1 y N1 a N3 de su revisión) integrada el 2026-12-29 (`7658db9`); `main` en verde (Comprobar y desplegar).
- 2026-12-29 · ADR 0023 (M1 y M2 de la revisión de la PR #73) propuesto y aceptado el mismo día, con sus enmiendas (ADR 0001, 0007, 0021 y 0022, `tasks.md` con T060 a T069, regla de `--match-head-commit` en AGENTS.md), y 001-T057 hecha (decisiones del ADR 0022 en el ADR 0005, el contrato del panel, R11, el plan y T031 a T039; N6), en la PR #74 (sin integrar).
- 2026-12-27 · ADR 0022 propuesto (control de los commits de la app: endurecerlo antes de activarlo, P1 a P7) y tareas en borrador T055 a T059, pendientes de su decisión (rama `docs/endurecer-control-commits`, sin integrar).


## Pendiente en fase 0
- Instalar OpenCode y conectarlo a Copilot Pro como plan B (sin usarlo)

## Preguntas abiertas
- Cuenta webmasteriesrioarba: sin uso. Proponer a la dirección borrarla (o protegerla si se quiere reservar el nombre)
- Avisar a quienes gestionan el VPS: el panel de Easypanel se usa por HTTP (IP:3000) y conviene ponerle dominio con HTTPS. Comprobar también si la URL del Deployment Trigger empieza por http://.
- Dominio definitivo
- Huecos del plan: sección HUECOS de specs/001-reto-octubre/plan.md
- Crear la cuenta del centro solo para enviar correo, con verificación en dos pasos y contraseña de aplicación (será una tarea MANUAL de tasks.md).
- Dependabot para actualizar las acciones fijadas por SHA: ¿se añade como tarea? (propuesta sin decidir)
- Diseño: logos de IES Río Arba y Comunidad Tauste S en buena calidad.
- Pedir a la comisión: descripción y lugar del Banco Chipi Chipi.
- Para la comisión: la ficha de noviembre pide entregarla «firmada» y no tiene sitio para firmar; la cabecera de la ficha («PROYECTO COMUNIDAD TAUSTE S») y las de la guía y la carta («PROYECTO DE SALUD INTEGRAL») nombran el proyecto de forma distinta.
- Para quienes gestionan el VPS: dos fallos de conexión desde GitHub al avisar a Easypanel (2026-12-16 y 2026-12-18); qué hace Easypanel si recibe dos avisos seguidos (N12).
- «Materiales PDF aún sin revisar» (declaración) se mantiene: cambiarlo cuando se compruebe la accesibilidad de los materiales con PAC o con lector de pantalla; el texto nuevo lo aprueban el webmaster y la dirección.
- T043: añadir el proyecto completo a su comprobación.
- Cambio de curso: al pasar curso.yml a 2027-2028, los retos de 2026-2027 pierden su tema (sale de curso.yml) y su calendario. Decidir antes de junio de 2027.
- Auto mode: regla ask para gh pr merge (el push lo necesita /tarea).
- T048: revisar con la comisión todos los textos de texts.js, incluidos los provisionales de cabecera y pie (H12), y si la cabecera lleva el nombre del proyecto.
- /tarea se saltó una PUERTA en T012 (textos visibles de cabecera y pie): revisar la redacción de esa puerta.
- Vigilar la prueba del enlace de salto: si vuelve a fallar en Actions, investigar más.
- Para la fase 7: M7 detectado por /allOf/1/then/; mensaje de format siempre de fecha; mayúsculas en nombres de archivo en macOS; enlaces simbólicos en materiales/ y en clean-output.js; reto.curso sin comprobar años consecutivos ni curso futuro; error de tema que oculta el de orden de meses; error de fichero entero impreso «curso.yml · : …»; .gitkeep publicado en /materiales/ (RESUELTO el 2026-12-21); segundo error en cascada con un curso mal formado; Location de serve-static.js con la ruta decodificada; las listas de pasos de package.json y de Actions se mantienen a mano; build-fixtures.js no funciona en Windows (spawnSync de npm); pruebas con el español sin tildes; título de página escapado dos veces; lector de pantalla (situación, repeticiones); el revisor, con escritura solo en $TMPDIR; T047 C2: encabezados con el Genially sin reto en curso y lectura seguida del aviso; T047 C4: URL del Genially al imprimir; :not(.challenge a) depende de Chromium; claude doctor por el fallo de actualización automática.
- Para la fase 7, de la PR #47: (a) `/materiales/…/.gitkeep` se publica: excluir los ficheros que empiezan por punto en el passthrough de eleventy.config.js (RESUELTO el 2026-12-21, rama `tarea/limpieza-preestreno`); (b) decidir en T050 si la 404 y la 50x mantienen `noindex` tras el estreno.
- Para la fase 7, además: (a) las órdenes automatizables de las Comprobaciones de tasks.md (grep, git diff) pasan a un script que ejecute npm run comprobar, porque en el #32 un grep de T046 falló sin que comprobar lo detectara; (b) valorar ejecutar las pruebas e2e comunes (axe, teclado, reflujo) también en Firefox y WebKit, con su coste en tiempo de CI.

## Pendiente para enero
- T048: hecha el 2026-12-27 (ver «Decisiones»).
- T050: estreno.

## Próximo paso
Actualizado 2026-12-29:
1. Si llega el contenido de enero, el estreno va primero: 002-T031 (con DECIDIR-4) y 001-T050.
   Nada del ADR 0023 lo bloquea; durante el estreno, esperar a que «desplegar» salga en verde
   antes de integrar otra PR, y T061 y T062 no en la misma semana.
2. Si no, 001-T060 (datos previos del ADR 0023: arquitectura del VPS, paquetes de la
   organización, ajuste de forks y excepciones del ruleset) y después T061 + T062.
3. Después, el ensayo: T029, T030 (con lo añadido de la medida 2a) y T058 (pasos 1 a 6).
   Hasta que estén hechas T058, T059, T065, T066, T069 y, si no se cancela, T068, no se hacen
   001-T035 ni T040.
4. En paralelo: pedir a la comisión el reto de enero (diciembre no tiene reto) y el dominio
   (DECIDIR-4).
5. Después del estreno: 002-T024 (un compañero que no ha escrito la guía la prueba).
6. Para el panel (001-T040), no para el estreno: 002-T012, T028, T029, H2 y DPD; T064 y T065
   sustituyen a 001-T024.
7. Después del estreno, el panel con las tareas replanificadas para Pages CMS 3.8.1 (PR #68; ADR 0021 aceptada el 2026-12-25): comprobar de nuevo la última 3.x estable y después T028 y T029, T030, T053 (proyecto del panel), T058 y T059 (ADR 0022), T060 a T069 (ADR 0023) y T036 a T041.

Pendiente de terceros: DECIDIR-4 (dominio; bloquea centro.web), reto del mes del estreno
(comisión) y 002-T018 (DPD; solo para el panel).
