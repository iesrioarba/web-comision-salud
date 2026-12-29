# 0022 · Control de los commits de la app del panel: endurecerlo antes de activarlo

- Fecha: 2026-12-27
- Estado: aceptado el 2026-12-27 por el webmaster (opción de conjunto 1, D1 a D10).
  Redactado como propuesta por el subagente `planificador` por encargo explícito del
  webmaster; al aceptarlo, el webmaster y el mentor cambian D3 (la fusión tiene que hacerla
  una persona: `merged_by.type` igual a `User`) y añaden D10 (la app sin el permiso «Pull
  requests»). La opción de conjunto 2 queda como plan B.
- Completa los «Controles sobre la GitHub App» del ADR 0005 y enmienda sus rutas admitidas
  (D4: solo `content/`, sin `.pages.yml`). Afecta a 001-T034, T035, T036, T038 y T040.

## Contexto

La PR #71 (001-T031 y T032, integrada el 2026-12-27) añadió `scripts/check-panel-commits.js`
y su paso como primer paso de «comprobar» en `.github/workflows/despliegue.yml` (ADR 0005:
«comprobar» DEBE fallar si un commit de la app cambia algo fuera de `content/` y
`.pages.yml`). Hoy no actúa: sin la variable `PANEL_APP_AUTOR` sale con 0 (decisión del
webmaster del 2026-12-27). Antes de crear esa variable (001-T035) y de invitar a nadie
(001-T040), el control tiene que ser una barrera de verdad.

**De quién se protege.** La app del panel tiene Contents con escritura (ADR 0005 y 0021) y
estará en la lista de excepciones del ruleset de `main` (research R11, 001-T038). Su clave
privada vive en Easypanel, en el VPS (ADR 0021). Quien tenga esa clave, un fallo del panel o
un panel comprometido pueden hacer con el repositorio todo lo que permite Contents con
escritura: commits con cualquier autor, cualquier padre y cualquier ruta salvo
`.github/workflows/`, y empujarlos a `main` sin PR. Pages CMS limita lo que hace una persona
colaboradora desde la interfaz, pero la barrera tiene que aguantar aunque quien escribe sea la
app misma, no la interfaz. Lo que la app escriba dentro de `content/` se publica sin revisión
de código por diseño (principio VII): eso no cambia aquí.

### Hechos comprobados en la documentación (consultada el 2026-12-27)

- **G1. El flujo que se ejecuta en un `push` es el del commit empujado.** «Each workflow run
  will use the version of the workflow that is present in the associated commit SHA or Git ref
  of the event» (<https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows>).
  En `push`, `GITHUB_SHA` es el «Tip commit pushed to the ref»
  (<https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows>).
  Por tanto, todo lo que el flujo lee del repositorio (scripts incluidos) sale del commit que
  se está revisando.
- **G2. El permiso «Workflows» protege `.github/workflows/`, no `scripts/`.** «If your app
  specifically needs to access or edit Actions files in the `.github/workflows` directory,
  request the "Workflows" repository permission»
  (<https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app>).
  La sección «Workflows» de
  <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps> lista
  como permiso adicional `PUT` y `DELETE /repos/{owner}/{repo}/contents/{path}`,
  `POST /repos/{owner}/{repo}/git/refs` y `PATCH /repos/{owner}/{repo}/git/refs/{ref}`.
  Nada dice que proteja otras carpetas: un commit de la app puede cambiar `scripts/`.
  **Sin confirmar**: si el bloqueo afecta también a ficheros que no son YAML dentro de
  `.github/workflows/` (por ejemplo, un `.mjs`). La documentación habla de «Actions files in
  the `.github/workflows` directory» sin distinguir la extensión.
- **G3. La API deja fijar el autor y el committer.** En «Create or update file contents»,
  `committer`: «The person that committed the file. Default: the authenticated user»;
  `author`: «Default: The `committer` or the authenticated user if you omit `committer`»
  (<https://docs.github.com/en/rest/repos/contents>). El autor de un commit no prueba quién lo
  hizo.
- **G4. Restringir rutas con un ruleset no está disponible para este repositorio.** «Restrict
  file paths» es una regla de los *push rulesets*
  (<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets>),
  y «You can create a push ruleset for private or internal repositories»
  (<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository>).
  `iesrioarba/web-comision-salud` es público (ESTADO.md, 2026-11-05): no se puede, sea cual
  sea el plan.
- **G5. Excepciones (bypass) y PR.** Se puede dar excepción a GitHub Apps; la opción «For pull
  requests only» obliga a quien la tiene a abrir una PR y solo le deja saltarse las reglas al
  integrarla (creating-rulesets-for-a-repository, arriba). La excepción se da por ruleset
  («allow certain users to bypass the rules in the ruleset»), y si varios rulesets afectan a la
  misma rama, «the rules in each of these rulesets are aggregated» y manda la versión más
  restrictiva
  (<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets>).
  «Require a pull request before merging» puede exigir un tipo de fusión («Optionally, you can
  require a merge type of merge, squash, or rebase») y «Require status checks to pass» puede
  exigir que el estado lo ponga una app concreta (available-rules-for-rulesets, arriba).
  Disponibilidad de los rulesets de repositorio en este plan: las páginas consultadas no lo
  dicen para repositorios públicos de GitHub Free (solo que los de organización son para Team
  y Enterprise). **Sin confirmar en la documentación**, pero `main` ya tiene un ruleset activo
  que exige PR y «comprobar» (ESTADO.md, 2026-11-20).
- **G6. Datos del evento `push` sobre quién empujó.** `before`: «The SHA of the most recent
  commit on ref before the push»; `after`: «… after the push»; `forced`: «Whether this push
  was a force push of the ref»; `pusher`: «Metaproperties for Git author/committer
  information» (<https://docs.github.com/en/webhooks/webhook-events-and-payloads>, evento
  `push`). La descripción de `pusher` no garantiza que sea la cuenta autenticada: **sin
  confirmar**. `sender` no sale en la tabla de `push` que se ha podido leer: **sin
  confirmar**. En el contexto de Actions, `github.actor`: «The username of the user that
  triggered the initial workflow run»; `github.actor_id`: «The account ID of the person or app
  that triggered the initial workflow run»
  (<https://docs.github.com/en/actions/reference/workflows-and-actions/contexts>). Al
  autenticarse como instalación, la actividad se atribuye a la app («authenticate as an app
  installation when you want to attribute app activity to the app»,
  <https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app>).
  Qué valor exacto toma `github.actor` en un push de la app (se espera `<nombre>[bot]`):
  **sin confirmar**.
- **G7. Un trabajo con `environment` crea un objeto de despliegue**: «it creates a deployment
  object with the `environment` property set to the name of your environment»
  (<https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments>).
- **G8. La API dice qué PR integrada introdujo un commit de la rama por defecto**: «Lists the
  merged pull request that introduced the commit to the repository»
  (<https://docs.github.com/en/rest/commits/commits#list-pull-requests-associated-with-a-commit>).
  Qué permiso pide al `GITHUB_TOKEN`: la página no lo dice (**sin confirmar**; se espera
  `pull-requests: read` o ninguno en un repositorio público).
- **G9. Lo que crea `GITHUB_TOKEN` no lanza flujos nuevos**: «other `GITHUB_TOKEN`-triggered
  events do not create workflow runs at all», y las PR que abre un flujo con `GITHUB_TOKEN`
  crean ejecuciones de `pull_request` «that require approval» (events-that-trigger-workflows,
  arriba).
- **G10. Quién fusionó una PR: `merged_by`, con `type`** (añadido al aceptar el ADR,
  consultado el 2026-12-27). «Get a pull request» (`GET /repos/{owner}/{repo}/pulls/{pull_number}`)
  responde con el mismo esquema que «Create a pull request», que trae «`merged_by`: required,
  any of: null, Simple User», y «Simple User» trae «`type`: required, string»
  (<https://docs.github.com/en/rest/pulls/pulls#get-a-pull-request>). La misma página dice que,
  tras fusionar con merge commit, «merge\_commit\_sha represents the SHA of the merge commit».
  `merged_by` solo está en la respuesta de una PR concreta: en «List pull requests» y en
  «List pull requests associated with a commit» (G8), que usan el esquema reducido, no
  aparece. La documentación no enumera los valores de `type`: que una persona dé `User` y
  una app dé `Bot` está **sin confirmar** (se ve en 001-T058).
- **G11. Fusionar una PR por la API pide «Contents», no «Pull requests»** (añadido al aceptar
  el ADR, consultado el 2026-12-27). En
  <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps>,
  la tabla «Repository permissions for "Contents"» trae
  «`PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge` | write | UAT, IAT | ✗» (y lo mismo
  `…/merge-async`); la ✗ de «Additional Permissions» quiere decir que no hace falta ningún otro
  permiso. Abrir una PR sí está en «Repository permissions for "Pull requests"»:
  «`POST /repos/{owner}/{repo}/pulls` | write | UAT, IAT | ✗». La app, que necesita Contents
  con escritura para guardar, puede por tanto fusionar cualquier PR abierta, aunque no pueda
  abrirla.

### Hechos comprobados en Pages CMS 3.8.1 (documentación y código de la etiqueta 3.8.1)

- **PC1.** «You work on one branch at a time, and each branch has its own `.pages.yml`»;
  «Each save is one commit to the current branch» (<https://pagescms.org/docs/how-it-works/>).
- **PC2.** Pages CMS no abre PR: «Saving creates a commit on the selected branch. Open the pull
  request in GitHub if your team reviews changes before merging»
  (<https://pagescms.org/git-based-cms/>).
- **PC3.** Limitar a las personas colaboradoras a ciertas ramas solo se puede con roles, «On
  hosted Pro projects» (<https://pagescms.org/docs/guides/collaborators/>). En el autoalojado,
  sin complementos, la política de acceso es abrir todo (`allowAllAccessPolicy` en
  `src/server/access/policy.ts`): una persona colaboradora ve todas las ramas y puede crear
  otras (`src/server/collaborators/branches.ts`, `src/server/repository/branches.ts`).
- **PC4.** La rama va en la dirección del panel (rutas `github.$owner.$repo.$branch.*` en
  `src/routes/`): se puede dar a la comisión un enlace que abra una rama concreta.
- **PC5.** Al guardar, 3.8.1 crea commits de un solo padre (`parents: [headSha]`) y mueve la
  rama sin forzar (`force: false`) (`src/server/github/api.ts`, líneas 1302 a 1322). Que todos
  los guardados (también subir medios y borrar) sean así: **sin confirmar**; se mira en
  001-T030.

### Hallazgos

P1 a P5 son los de la revisión de la PR #71 (`specs/001-reto-octubre/tasks.md`, «Para la fase
7»). P6 lo añade el webmaster. P7 lo añade este ADR.

- **P1.** Si un push de la app hace fallar «comprobar», el commit malo se queda en `main` y el
  push siguiente (otro guardado o una PR integrada) ya no lo revisa y despliega el árbol entero.
- **P2.** Cada commit se compara solo con su primer padre: una fusión o un cambio de ascendencia
  hecho por la app puede devolver `src/` a una versión anterior sin que ningún commit «toque»
  `src/` respecto a su primer padre.
- **P3.** La app se reconoce solo por el autor: (a) la app puede poner otro autor (G3);
  (b) `.pages.yml` es ruta admitida y gobierna `settings.commit.identity`: pasarla a `user`
  pondría nombres y correos de quien edita en el historial público (ADR 0010); (c) `git show`
  podría aplicar el `.mailmap` del propio commit y cambiar el autor que se lee.
- **P4.** La ruta se escribe sin escapar en el registro: un nombre de fichero con salto de
  línea puede inyectar órdenes `::…::` de Actions.
- **P5.** No se mira el modo: un enlace simbólico (120000) o un submódulo (160000) dentro de
  `content/` pasa el control.
- **P6.** El paso ejecuta el `scripts/check-panel-commits.js` del mismo commit que revisa (G1).
  Un commit de la app que cambie ese script para salir siempre con 0 pasa el control con su
  propio script, y la falta del permiso «Workflows» no lo impide (G2).
- **P7.** Si la app está en la lista de excepciones del mismo ruleset que prohíbe el force push
  y el borrado de `main`, también se salta esas dos reglas (G5): podría devolver `main` a un
  commit antiguo (sin commits nuevos que revisar) o borrarla.

**Ficheros del commit revisado que lee hoy el paso** (P6, revisado en
`.github/workflows/despliegue.yml`):

| Fichero | Quién lo lee | Efecto si la app lo cambia |
|---|---|---|
| `.github/workflows/despliegue.yml` | Actions (G1) | Protegido por «Workflows» (G2) |
| `scripts/check-panel-commits.js` | el paso | **Crítico**: decide el resultado |
| `.mailmap` | `git show` (P3c) | Puede cambiar el autor leído; hoy decide si un commit es de la app |
| `package.json` (`type`) | Node, para saber si el `.js` es ESM | Solo puede romper el script (falla cerrado) |
| `.nvmrc` | `actions/setup-node` (`node-version-file`) | Elige otra versión oficial de Node o hace fallar el paso; riesgo bajo |
| `package-lock.json` | `actions/setup-node` (`cache: npm`, clave de la caché) | Ninguno sobre el control: `npm ci` va después |
| `.gitattributes` | git | Sin efecto conocido sobre `--name-status` o `--raw` (sin confirmar) |

`actions/checkout` y `actions/setup-node` van fijadas por SHA en el propio flujo, que está
protegido. El paso va antes de `npm ci`, así que no se ejecuta ningún script de `package.json`
antes del control. Si el control falla, el trabajo se para y `desplegar` (`needs: comprobar`)
no corre.

## Decisión

Se **mantiene el modelo actual (la app guarda directamente en `main`) con el control
endurecido** (D1 a D10), y no se pasa al modelo «rama y PR» (ver «Opción de conjunto»).
La idea central: el control deja de preguntar «¿quién firmó este commit?» y pregunta «¿cómo
llegó este commit a `main`?». En `main` solo pueden entrar dos cosas: fusiones de PR integradas
por una persona (las personas no pueden empujar sin PR por el ruleset) y commits directos de
la app. Todo commit directo se revisa como si fuera de la app, lo firme quien lo firme.

- **D1 (P6). El código del control sale de un sitio que la app no puede escribir.** El script
  pasa a `.github/workflows/check-panel-commits.mjs` (extensión `.mjs`: es ESM sin depender de
  `package.json`) y el flujo lo ejecuta desde ahí. Solo usa módulos `node:` y git; no lee
  ningún fichero de la copia de trabajo. Requisito previo: 001-T058 confirma con la app de
  ensayo que sin «Workflows» la API rechaza crear o cambiar un `.mjs` en `.github/workflows/`
  (G2, sin confirmar). Si no lo rechaza, se usa la opción B de P6 (el script tal como está en
  la base de confianza de D2).
- **D2 (P1). Base de confianza y cadena completa.** En cada push a `main`, el control recorre la
  cadena de primeros padres desde una **base de confianza** hasta `after`, no solo
  `before..after`. La base es un SHA escrito en `.github/workflows/panel-commits-base.txt`, que
  solo cambia por PR. Si la base no está en esa cadena, falla. Un commit malo que se quede en
  `main` hace fallar todos los pushes siguientes hasta que el webmaster lo revierta por PR y
  mueva la base por detrás de él (falla cerrado).
- **D3 (P2 y P3a). Clasificar por forma, no por autor.** Cada commit de la cadena:
  - con **un padre** es un «commit directo»: su diff con el padre solo puede tocar rutas
    admitidas (D4), con modos admitidos (D6) y nombres sin caracteres de control (D5);
  - con **dos padres** tiene que ser la fusión de una PR integrada **por una persona**: la API
    de G8 da la PR, y «Get a pull request» (G10) de esa PR tiene que devolver `merged_at`,
    `merge_commit_sha` igual al commit y `merged_by.type` igual a `User`. Si la fusionó un bot
    o una app (cualquier otro `type`), falla: la app puede fusionar PR abiertas con su permiso
    Contents (G11), y sin esta condición su fusión pasaría por buena. Si la API no responde,
    o la respuesta no trae `merged_by` o su `type`, falla (cerrado). Su segundo padre no se
    revisa (lo revisó la persona que integró la PR);
  - con cero o más de dos padres, falla.
  El ruleset exige además el tipo de fusión «merge» (G5), coherente con la decisión del
  2026-11-25 (las PR se integran con merge commit). Con esto `PANEL_APP_AUTOR` deja de hacer
  falta para el control: un autor falso no sirve de nada. El paso necesita
  `pull-requests: read` en el trabajo «comprobar» (G8 y G10, permiso sin confirmar).
  (Cambio del webmaster y del mentor al aceptar el ADR, 2026-12-27: la propuesta solo pedía
  `merged_at` y `merge_commit_sha`.)
  Enmienda 2026-12-29 (ADR 0023, medida 1, aceptada **con condición**): si el paso 6 de
  001-T058 demuestra que GitHub rellena `performed_via_github_app` en una fusión hecha con un
  token de usuario de la app, D3 exige además que el evento `merged` de la PR
  (`GET /repos/{owner}/{repo}/issues/{n}/events`, paginado) exista una sola vez, tenga
  `commit_id` igual al merge commit y `performed_via_github_app` presente e igual a `null`; si
  falta algo, falla cerrado (001-T067 y T068). Si el campo sale `null`, la medida no protege,
  T067 y T068 se cancelan y D3 se queda como está.
- **D4 (P3b). Rutas admitidas: solo `content/`.** `.pages.yml` sale de las rutas admitidas
  (enmienda del ADR 0005 y del contrato del panel). Ya solo cambia por PR (`settings.config:
  false`, regla 9 del contrato).
- **D5 (P4). Registro sin inyección.** Cada ruta se escribe con `JSON.stringify`; una ruta con
  caracteres de control (U+0000 a U+001F y U+007F) es por sí sola una infracción.
- **D6 (P5). Modos.** El diff se lee con `git diff-tree --raw -z`; en un commit directo solo se
  admite el modo de fichero normal (100644) o el borrado; enlaces simbólicos (120000),
  submódulos (160000) y ejecutables (100755) fallan.
- **D7 (P7). Dos rulesets.** Uno con «sin force push» y «sin borrado» sobre `main` **sin
  excepciones**; otro con «PR obligatoria» (tipo de fusión «merge»), «comprobar» obligatorio y
  la app como excepción («Always»). Las reglas se suman (G5). Además, el control falla si
  `github.event.forced` es `true` o si `after` son 40 ceros.
- **D8 (P3c). Sin `.mailmap`.** Toda orden git del control lleva `--no-mailmap` o
  `-c log.mailmap=false` y `-c mailmap.file=` vacío. Con D3 el control ya no usa el autor, pero
  001-T034 (correo de aviso) sí podría.
- **D9. Activo siempre.** El control endurecido no depende de ninguna variable: actúa desde que
  se integra. El aviso «Sin PANEL_APP_AUTOR…» desaparece. Para 001-T034, «commit de contenido
  hecho por la app» pasa a ser «commit directo de contenido» (D3).
- **D10. La app no tiene el permiso «Pull requests»** (ni de lectura ni de escritura; añadido
  por el mentor al aceptar el ADR, 2026-12-27). Es mínimo privilegio: Pages CMS no abre PR
  (PC2), así que no lo necesita, y sin él la app no puede abrir una PR (G11). **D10 NO impide
  que la app fusione una PR**: `PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge` está en la
  tabla de «Contents» con escritura (G11), el permiso que la app necesita para guardar. Ese caso
  lo cubre D3: una fusión que no haya hecho una persona (`merged_by.type` distinto de `User`)
  hace fallar el control.

`.nvmrc` y `package-lock.json` se siguen leyendo del commit revisado: riesgo aceptado (tabla de
P6). Si el webmaster no lo acepta, el paso puede usar una versión de Node escrita en el propio
flujo, a costa de mantenerla en dos sitios.

## Alternativas consideradas

Cada tabla: la opción recomendada va primero y en negrita.

### P1 · el commit malo se queda en `main`
| Opción | Coste | Riesgo |
|---|---|---|
| **A. Base de confianza en `.github/workflows/` y cadena de primeros padres desde ella (D2)** | Cambiar el script; un fichero de una línea; tras un incidente, PR de reversión que mueve la base | Bajo. El recorrido crece con el historial (se acorta moviendo la base); un despiste al mover la base podría saltarse un commit malo (la PR la revisa el webmaster) |
| B. Revisar desde el último despliegue correcto (objetos de despliegue del entorno `produccion`, G7) | Permiso `deployments: read`, llamada a la API y filtrar por creador `github-actions[bot]` y estado correcto | Medio. Depende de que la app no pueda crear despliegues (sin confirmar: no tiene ese permiso, pero no se ha probado) y del primer despliegue |
| C. Solo procedimiento: pausar el panel y revertir (guía) | Ninguno en código | Alto. Depende de que alguien lo vea a tiempo; el siguiente guardado de la comisión despliega el commit malo |

### P2 · fusiones y cambios de ascendencia
| Opción | Coste | Riesgo |
|---|---|---|
| **A. Clasificar por número de padres; las fusiones, solo si son de una PR integrada por una persona: `merge_commit_sha` igual al commit y `merged_by.type` igual a `User` (D3, aceptada)** | Dos llamadas a la API por fusión en la cadena (G8 y G10); `pull-requests: read` | Bajo. Si la API cae o no trae `merged_by`, no se despliega hasta que vuelva. La app no puede hacer pasar su propia fusión (G11) |
| A′. Como A, pero solo con `merged_at` y `merge_commit_sha` (propuesta inicial) | Una llamada a la API por fusión | Alto. La app fusiona con Contents cualquier PR abierta (G11), aunque no haya pasado «comprobar» ni la haya revisado nadie, y su fusión pasaría por buena |
| A″. A′ y quitar a la app el permiso «Pull requests» (D10 solo) | Ninguno aparte de A′ | Alto. Sin «Pull requests» la app no abre PR, pero sigue pudiendo fusionar las que estén abiertas (G11). D10 se mantiene como mínimo privilegio, no como barrera |
| B. Diff neto `before..after` cuando quien empuja es la app (`github.actor_id`, G6) | Bajo; una variable nueva con el id de la app | Medio. No tiene memoria (P1) y depende de identificar el push |
| C. Rechazar las fusiones cuyo autor sea la app | Muy bajo | Alto. El autor se puede falsear (G3) |

### P3 · cómo se reconoce la app
| Opción | Coste | Riesgo |
|---|---|---|
| **(a) A. No reconocerla: todo commit directo se revisa (D3)** | Ninguno aparte de P1-A y P2-A | Bajo. Un push directo de quien administra que toque código también falla (deseable) |
| (a) B. `github.actor_id` del push más autor o committer | Bajo; variable nueva | Medio. Solo cubre el push actual; los commits que quedaron de un push anterior vuelven a depender del autor |
| (a) C. Seguir con el autor (hoy) | Ninguno | Alto (G3) |
| **(b) A. Sacar `.pages.yml` de las rutas admitidas (D4)** | Enmendar el ADR 0005 y el contrato | Ninguno conocido: el editor de `.pages.yml` ya está oculto |
| (b) B. Dejarla y confiar en la prueba de `.pages.yml` (001-T025) | Ninguno | Alto. El panel lee `.pages.yml` de la rama al momento: los guardados siguientes ya llevarían nombres al historial público aunque no se despliegue nada |
| **(c) A. `--no-mailmap` y prueba con un `.mailmap` hostil (D8)** | Trivial | Ninguno |
| (c) B. No hacer nada porque con D3 el autor no decide | Ninguno | Bajo, pero 001-T034 podría usar el autor |

### P4 · inyección en el registro
| Opción | Coste | Riesgo |
|---|---|---|
| **A. `JSON.stringify` y rechazar caracteres de control (D5)** | Trivial | Ninguno conocido |
| B. No escribir rutas, solo cuántas | Trivial | Quien mantiene la web no sabe qué fichero falla |
| C. Rodear la salida con `::stop-commands::` | Bajo | Más difícil de leer y de probar |

### P5 · enlaces simbólicos y submódulos
| Opción | Coste | Riesgo |
|---|---|---|
| **A. `--raw` y solo modo 100644 en commits directos (D6)** | Bajo | Ninguno conocido |
| B. Confiar en la compilación (ya está en «Para la fase 7»: enlaces simbólicos en `materiales/`) | Ninguno aquí | Medio: depende de otra pieza |
| C. A y B | Bajo | Ninguno: defensa en dos capas |

### P6 · el script se revisa a sí mismo
| Opción | Coste | Riesgo |
|---|---|---|
| **A. Script en `.github/workflows/check-panel-commits.mjs` (D1)** | Mover el fichero, cambiar el `import` de las pruebas y ampliar `comprobar:caracteres` a esa carpeta | Bajo si 001-T058 confirma G2 para ficheros no YAML; si no, se pasa a B |
| B. Ejecutar el script tal como está en la base de confianza (`git show <base>:…` a `$RUNNER_TEMP`) | Medio: un cambio del script solo actúa cuando la base pasa por delante | Bajo en seguridad; más difícil de entender al mantenerlo |
| C. La lógica dentro del YAML (`run:`) | Se pierden las pruebas unitarias del script o hay que duplicarlo | Bajo en seguridad; alto en mantenimiento |
| D. El script tal como está en `before` (propuesta inicial) | Bajo | Alto: si un commit malo se quedó en `main` (P1), `before` es ese commit y su script está trucado |

### P7 · force push y borrado
| Opción | Coste | Riesgo |
|---|---|---|
| **A. Dos rulesets y el control falla con `forced` o con `after` a ceros (D7)** | Un ruleset más (001-T059) | Bajo |
| B. Un ruleset y solo el control | Ninguno | Alto: el borrado de `main` no lo para el control, y un force push a un commit ya revisado devuelve código antiguo |

### Opción de conjunto: la app escribe en una rama y el contenido llega por PR

Descripción: la app deja de estar en la lista de excepciones. La comisión guarda en una rama
fija (por ejemplo `contenido`), con un enlace del panel que abre esa rama (PC4). Un flujo
abre la PR hacia `main` (Pages CMS no la abre, PC2), «comprobar» pasa sobre la PR y el
webmaster la integra.

Lo que resuelve: `main` solo cambia por PR, así que su historia es de confianza; P1 y P2
desaparecen, P3a deja de importar (lo revisa una persona), P6 y P7 se resuelven con la base de
la PR, que es `main`.

Lo que cuesta a la comisión y al proyecto:
- **Quién integra**: la comisión no tiene cuenta de GitHub (ADR 0005), así que integra el
  webmaster. Cada publicación y cada corrección (también cambiar una hora, D7 del quickstart)
  espera a que el webmaster la vea: horas o días. Es un cuello de botella en una persona por
  cargo (principio VIII) y choca con FR-012 («DEBEN poder publicar») y SC-003 («publica […]
  en menos de 30 minutos»): habría que enmendar la especificación (fases 2 y 3).
- **Qué ve quien edita**: en Pages CMS, «guardado»; pero la web no cambia hasta que se integra.
  Si alguien abre el panel en `main` (la rama por defecto) y guarda, GitHub rechaza el push y
  el panel enseña un error (qué texto: sin confirmar). En el autoalojado no se puede limitar a
  la comisión a la rama `contenido` (PC3): ve todas las ramas y puede crear otras.
- **Mantener la rama**: cada rama tiene su `.pages.yml` (PC1). Cuando una PR de código cambie
  `.pages.yml` o los esquemas, hay que llevar ese cambio a `contenido`; si a la vez se editó
  contenido en las dos ramas, hay conflictos que resolver a mano.
- **Quién abre la PR**: a mano (el webmaster) o con un flujo que use `GITHUB_TOKEN`; las PR que
  abre `GITHUB_TOKEN` piden aprobación para ejecutar `pull_request`, y lo que integra
  `GITHUB_TOKEN` no lanza el despliegue (G9). Una integración automática necesitaría otra app o
  un token: más piezas.
- **Correo de aviso** (ADR 0012): habría que rehacerlo para fallos en la PR.

| Opción | Coste | Riesgo |
|---|---|---|
| **1. App en `main` con el control endurecido (D1 a D10; elegida)** | Dos tareas de código (T055, T056), una de documentación (T057) y dos manuales (T058, T059) | Bajo para el código de la web; la app comprometida sigue pudiendo publicar contenido falso dentro de `content/` (aceptado por diseño, principio VII) |
| 2. App en una rama y PR integrada por el webmaster | Enmendar FR-012 y SC-003, un flujo para abrir la PR, guía nueva, rehacer el correo de aviso y mantener la rama | Bajo en seguridad; alto en uso: retraso en cada publicación, dependencia del webmaster, errores de rama en el panel |

Recomendación: la opción 1. La 2 queda como plan B si 001-T058 demuestra que ni D1 ni la
opción B de P6 son fiables, o si el webmaster prefiere revisar cada cambio de contenido.
Decisión del webmaster (2026-12-27): opción 1, con D3 cambiada y D10.

## Consecuencias

- Tareas nuevas en `specs/001-reto-octubre/tasks.md`: T055 y T056 (pruebas e implementación),
  T057 (documentación), T058 (ensayo de las barreras de GitHub con la app de ensayo, también
  D10 y la fusión hecha por la app) y T059 (dos rulesets; sustituye los pasos de T038).
- 001-T036 crea la app definitiva sin el permiso «Pull requests» (D10).
- 001-T035 y 001-T040 no se hacen hasta que T055 a T059 estén hechas.
  Con D3 y D9, `PANEL_APP_AUTOR` ya no hace falta para el control; T035 decide si se crea
  igualmente (por ejemplo, para el correo de aviso) o se quita.
- 001-T034 cambia su criterio: avisa a la comisión si falla un «commit directo de contenido».
  Después de un incidente (D2), cada guardado siguiente fallará hasta que se mueva la base: el
  correo de aviso tiene que decirlo de forma distinta («la web está en pausa: avisa a quien
  mantiene la web»), o la comisión recibirá un correo por guardado.
- «comprobar» depende de la API de GitHub en cada push a `main` (D3): si la API cae, no se
  despliega (falla cerrado). En pull request no cambia nada.
- Procedimiento de incidente, para quien mantiene la web (no para la comisión; dónde se
  escribe lo decide T057): pausar el panel, rotar la clave de la app en GitHub y en Easypanel,
  PR que revierte y mueve la base, comprobar `main` en verde.
- `comprobar:caracteres` debe cubrir también `.github/workflows/*.mjs`, y AGENTS.md
  («Comprobaciones») tiene que nombrar el script nuevo (lo hace la tarea de implementación).
- Riesgo que queda: quien tenga la clave de la app puede publicar contenido dentro de
  `content/` (textos, enlaces, PDF). Lo limitan el validador y la revisión de la comisión, no
  este control. Se acepta por diseño (principio VII).

## Fuentes y lo que queda sin confirmar

Fuentes (todas consultadas el 2026-12-27):
- <https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows> (G1)
- <https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows> (G1, G9)
- <https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/choosing-permissions-for-a-github-app> (G2)
- <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps> (G2)
- <https://docs.github.com/en/rest/repos/contents> (G3)
- <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets> (G4, G5)
- <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository> (G4, G5)
- <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets> (G4, G5)
- <https://docs.github.com/en/webhooks/webhook-events-and-payloads> (G6, evento `push`)
- <https://docs.github.com/en/actions/reference/workflows-and-actions/contexts> (G6)
- <https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app> (G6)
- <https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments> (G7)
- <https://docs.github.com/en/rest/commits/commits#list-pull-requests-associated-with-a-commit> (G8)
- <https://docs.github.com/en/rest/pulls/pulls> (G10)
- <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps>, tablas
  de «Contents» y «Pull requests» (G11)
- <https://pagescms.org/docs/how-it-works/>, <https://pagescms.org/git-based-cms/>,
  <https://pagescms.org/docs/guides/collaborators/> y el código de la etiqueta 3.8.1 en
  <https://github.com/hunvreus/pagescms/tree/3.8.1> (PC1 a PC5)

Sin confirmar (se resuelve en 001-T058 o en 001-T030):
1. Que sin «Workflows» la app no pueda crear ni cambiar ficheros no YAML en
   `.github/workflows/` (D1).
2. Qué permiso pide al `GITHUB_TOKEN` la API de G8 en un repositorio público (D3).
3. Que todos los guardados de Pages CMS 3.8.1 (también medios y borrados) sean commits de un
   solo padre (PC5, D3).
4. El valor exacto de `github.actor` y el significado de `pusher` en un push de la app (G6);
   con D3 no hacen falta.
5. Si `git show --format=%an` aplica `.mailmap` por defecto (P3c); con D8 da igual.
6. Que la app sin el permiso «Deployments» no pueda crear despliegues (solo importa si se elige
   P1-B).
7. Que los rulesets de repositorio estén disponibles para repositorios públicos en el plan de la
   organización: la documentación consultada no lo dice, pero `main` ya tiene uno activo. El
   plan de la organización no está escrito en el repositorio.
8. Si `.gitattributes` puede cambiar la salida de `git diff-tree --raw -z`.
9. Qué mensaje enseña Pages CMS si GitHub rechaza un guardado (solo opción de conjunto 2).
10. Que la app sin el permiso «Pull requests» no pueda abrir PR (D10; según G11 sí puede
    fusionarlas, y eso lo cubre D3), y que en una PR fusionada por la app `merged_by.type` no
    sea `User` (G10, D3). Se prueba en 001-T058.
