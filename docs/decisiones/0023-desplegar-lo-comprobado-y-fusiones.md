# 0023 · Desplegar exactamente lo comprobado y que una fusión sea de verdad de una persona

- Fecha: 2026-12-29
- Estado: **aceptado el 2026-12-29 por el webmaster**: las cinco decisiones del «Resumen para
  decidir» con su opción recomendada y los «Detalles que se aceptan en bloque», con una
  corrección del mentor al aceptar (**B1**, en «Diseño de la opción 1»). Redactado por el
  subagente `planificador` por encargo explícito del webmaster.
- Origen: hallazgos M1 y M2 de la revisión de la PR #73 (`specs/001-reto-octubre/tasks.md`,
  «Para la fase 7 (revisión de la PR #73 …)»). Deben decidirse antes de 001-T035 y 001-T040.
- Enmendados al aceptarlo (2026-12-29, en la misma PR #74): ADR 0001 (qué descarga el aviso),
  ADR 0007 (dónde se compila), ADR 0021 (decisión 6), D3 del ADR 0022 (condicionada a T058
  paso 6), `tasks.md` (T060 a T069; T024, T030, T040, T058 y T059) y AGENTS.md (medida 3).

## Resumen para decidir

Cinco decisiones cambian la seguridad, el coste o la forma de trabajar. Las marcadas con
«[contradice un ADR]» (1 y 3) chocan con un ADR aceptado y obligan a enmendarlo.

1. **[contradice un ADR] Desplegar la imagen comprobada (Parte A, opción 1; contradice lo elegido en el ADR 0007,
   «compilar en Easypanel», aunque ese ADR la prevé como salida).** Actions construye la imagen
   una vez, la prueba y la publica en GitHub Container Registry; Easypanel descarga la etiqueta
   `produccion`. Recomendada: **sí**. Coste: dos trabajos nuevos en el flujo, una acción nueva y
   un ensayo en Easypanel que sustituye a T024.
2. **Paquete público (irreversible) y sin herencia de permisos.** Sin credenciales personales en
   Easypanel; nadie con Write en el repositorio puede mover `produccion` a mano. Recomendada:
   **sí**.
3. **[contradice un ADR] Medida 2a (contradice el ADR 0021, decisión 6, tal como está escrita).** En Pages CMS
   3.8.1 invitar exige cuenta de GitHub y token de usuario, así que el webmaster no puede dejar
   de entrar con GitHub. Recomendada: **2a**: administra con correo, entra con GitHub solo para
   dar altas y al terminar **retira la autorización en GitHub** (no basta cerrar la sesión del
   panel); las bajas, sin GitHub.
4. **Medida 1 (evento `merged` sin app), condicionada.** Se implementa solo si el paso 6 de T058
   demuestra que GitHub marca las fusiones hechas con token de usuario de la app. Es lo único
   que cubre el rato de las altas, cuando el token existe. Recomendada: **sí, con esa condición**.
5. **Forma de integrar y de volver atrás.** Siempre `gh pr merge --merge --match-head-commit
   <SHA revisado>` (medida 3, regla nueva en AGENTS.md); una ejecución antigua repetida no mueve
   `produccion`, y la vuelta atrás es una PR que revierte. Recomendada: **sí**.

**Detalles que se aceptan en bloque** (recomendación entre paréntesis): imagen construida en un
trabajo sin `npm` y pasada como artefacto (A); `packages: write` solo en `publicar`; misma
arquitectura que el VPS, sin multiarquitectura; sin limpieza automática de imágenes; comparar el
`_site/` de la imagen con el probado si la compilación es determinista; ajuste de forks «Require
approval for all external contributors»; ninguna persona como excepción en «main: integración»;
medida 4 (ruleset para las demás ramas) se decide tras T030 y T058; el estreno (T050) va antes.

## Contexto

### Lo que hay hoy (leído en el repositorio el 2026-12-29)

- `.github/workflows/despliegue.yml`: «comprobar» (`contents: read`, `pull-requests: read`)
  ejecuta el control de commits del panel (solo en `push` a `main`), `npm ci` y todas las
  comprobaciones, la última `npm run comprobar:cabeceras`. «desplegar» (`needs: comprobar`, solo
  `push` a `main`, entorno `produccion`, `permissions: {}`) llama al Deployment Trigger con `curl`
  y reintentos (ADR 0001, enmienda del 2026-12-18).
- `scripts/check-headers.js` construye su propia imagen (`docker build -q -t
  web-comision-salud-cabeceras .`), la prueba y la tira.
- `Dockerfile`: etapa 1 `node:26.13.1-alpine3.24` (`npm ci --omit=dev`, `npm run build`,
  `npm run comprobar:legal`); etapa 2 `nginx:1.30.9-alpine3.24` con solo `nginx/nginx.conf`,
  `nginx/default.conf` y `/app/_site/`. Sin `ARG` ni `ENV` con secretos.
- Easypanel compila ese `Dockerfile` desde `main` al recibir el aviso (ADR 0001 y 0007; fuente
  GitHub sin token ni Auto Deploy, ESTADO.md 2026-12-11).
- `.github/workflows/check-panel-commits.mjs` (ADR 0022, 001-T056): una fusión vale si «Get a pull
  request» da `merged_at`, `merge_commit_sha` igual al commit, `merged_by.type` `User`,
  `base.ref` `main` y `base.repo.full_name` igual al repositorio.
- El repositorio es público y de una organización (`gh api`, 2026-12-29). Las PR se integran con
  `gh` (ESTADO.md 2026-12-14) y merge commit (ESTADO.md 2026-11-25).

### Hallazgos

- **M1.** «desplegar» no despliega el commit comprobado, sino el `HEAD` de `main` cuando Easypanel
  lo lee. Si la app empuja un commit bueno y, mientras corre su «comprobar», uno malo que toque
  `src/`, el aviso del bueno hace compilar el malo. Hoy, sin panel, solo pasa si se integran dos
  PR casi a la vez.
- **M2.** `merged_by.type` `User` no prueba que una persona pulsara «fusionar»: (a) con el token
  de usuario del webmaster que guarda un panel comprometido se puede fusionar una PR abierta y
  sale como `User`; (b) la app puede empujar a la rama de una PR abierta (solo `main` está
  protegida).
- **M2 (c), PR desde un fork.** Cualquiera puede abrir una PR desde un fork con su propia cuenta;
  con el token del webmaster puede intentar fusionarla. Análisis en la Parte B.

### Hechos comprobados (consultados el 2026-12-29 salvo que se diga otra cosa)

GitHub Container Registry (GHCR) y paquetes:

- **H1.** «When you first publish a package, the default visibility is private»
  (<https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry>).
- **H2.** «Once you make a package public, you cannot make it private again»; se cambia en «Danger
  Zone» → «Change visibility» → «Public»; «public packages allow anonymous access and can be
  pulled without authentication»
  (<https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility>).
- **H3.** Ajustes de la organización: «Under "Package Creation", choose whether you want to enable
  the creation of public, private, or internal packages» y «Under "Default Package Settings",
  deselect Inherit access from source repository» (página de H2). Si hace falta permitir la
  creación de públicos para cambiar la visibilidad de uno existente: **sin confirmar**.
- **H4.** Un paquete enlazado «automatically inherits the access permissions of the linked
  repository» y los flujos del repositorio «automatically get access to the package», salvo que
  la organización desactive la herencia
  (<https://docs.github.com/en/packages/learn-github-packages/connecting-a-repository-to-a-package>);
  se enlaza con `LABEL org.opencontainers.image.source=https://github.com/OWNER/REPO`. Sin
  herencia, el flujo se autoriza en «Manage Actions access» → «Add repository». Roles: Read
  «Can download package»; Write «Can upload and download this package»; Admin «Can upload,
  download, delete, and manage this package» (página de H2). Qué rol de paquete da cada rol del
  repositorio: **sin confirmar** (se espera Write → Write).
- **H5.** «To publish, install, delete, and restore packages associated with the workflow
  repository, use `GITHUB_TOKEN`»; fuera de Actions «GitHub Packages only supports authentication
  using a personal access token (classic)»
  (<https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages>).
  El ejemplo oficial da `contents: read` y `packages: write` y entra con `github.actor` y
  `secrets.GITHUB_TOKEN`
  (<https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images>). La
  lista de permisos de GitHub Apps no tiene sección «Packages» (leída entera,
  <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps>): que el
  token de una app no pueda escribir en GHCR es deducción, **sin confirmar** expresamente.
- **H6.** «GitHub Packages usage is free for public packages»; «Container image storage and
  bandwidth for the Container registry is currently free»
  (<https://docs.github.com/en/billing/concepts/product-billing/github-packages>).
- **H7.** Borrar versiones: menú de la versión → «Delete version»; restaurable en 30 días; hace
  falta ser admin; «You cannot delete a public package if any version of the package has more
  than 5,000 downloads»; borrar con `GITHUB_TOKEN` está «in public preview»
  (<https://docs.github.com/en/packages/learn-github-packages/deleting-and-restoring-a-package>).

GitHub Actions:

- **H8.** `ubuntu-latest` es «x64»; arm64: `ubuntu-24.04-arm`, `ubuntu-22.04-arm`,
  `ubuntu-26.04-arm`; «free and unlimited on public repositories»
  (<https://docs.github.com/en/actions/reference/runners/github-hosted-runners>).
- **H9.** Repetir una ejecución usa «the same `GITHUB_SHA` (commit SHA) and `GITHUB_REF`» y «the
  privileges of the actor who initially triggered the workflow», hasta «30 days»
  (<https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs>).
  Si un trabajo repetido baja artefactos del intento anterior: **sin confirmar**.
- **H10.** El `GITHUB_TOKEN` está limitado al repositorio y caduca «when the job finishes»
  (<https://docs.github.com/en/actions/concepts/security/github_token>); permisos mínimos por
  defecto y subirlos «for individual jobs»
  (<https://docs.github.com/en/actions/reference/security/secure-use>). Que el de un fork sea de
  solo lectura: no está en esas páginas (**sin confirmar con cita**; no afecta al diseño).
- **H11.** Forks: «Require approval for first-time contributors who are new to GitHub»,
  «Require approval for first-time contributors» y «Require approval for all external
  contributors» («Anyone who is not a member or owner of the repository, or a member of its
  organization»); por defecto «all first-time contributors require approval»
  (<https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository>,
  <https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks>).
  Aprobar por la API pide «Actions» con escritura (`…/actions/runs/{run_id}/approve | write`,
  página de permisos de H5). El ajuste actual del repositorio no está escrito (**hueco**).
- **H12.** Rulesets: «you can select an app as the expected source of status updates»; «Restrict
  updates»: «only users with bypass permissions can push to branches or tags whose name matches»
  (<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets>).

API de GitHub (Parte B):

- **H13.** `GET /repos/{owner}/{repo}/issues/{issue_number}/events`: `per_page` «max 100»;
  `commit_id` «required, string or null»; `performed_via_github_app` «required», con `null`
  admitido en unos esquemas y no en otros (<https://docs.github.com/en/rest/issues/events>).
  Evento `merged`: «The `commit_id` attribute is the object ID of the `HEAD` commit that was
  merged» (<https://docs.github.com/en/rest/using-the-rest-api/issue-event-types>). No se explica
  cuándo `performed_via_github_app` no es `null`.
- **H14. Observado (solo lectura, `gh api`).** El `merged` de la PR #73 (integrada con `gh`)
  trae `commit_id` `7658db9e25e602b161da9744ce4bda1cb7f84ade`, que es el **merge commit**, no la
  cabeza de la rama (`937e748…`), en contra de la frase de H13; y `performed_via_github_app`
  presente y `null`. `gh` es una OAuth App: no dice nada del token de usuario de una GitHub App.
- **H15.** Ese endpoint figura en «Issues» y en «Pull requests», ambos de lectura (página de H5).
  Que baste `pull-requests: read` en el `GITHUB_TOKEN`: **sin confirmar** (para «Get a pull
  request» sí: `main` salió en verde tras la PR #73, `gh run list`, 2026-12-29).
- **H16.** Fusionar pide «Contents» con escritura, «UAT, IAT» (G11 del ADR 0022).
- **H17.** `gh pr merge --match-head-commit <SHA>`: «Commit SHA that the pull request head must
  match to allow merge» (<https://cli.github.com/manual/gh_pr_merge>).
- **H18.** Tokens de usuario de una app: «expires after eight hours, and the refresh token
  expires after six months»; renovar pide `client_id` y `client_secret`; la caducidad se puede
  reactivar «for newly issued tokens»
  (<https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens>).
  Retirar: Settings → Applications → «Authorized GitHub Apps» → «Revoke»; «can only be revoked by
  the person who authorized the GitHub App»
  (<https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps>);
  qué pasa con el token: no lo dice (**sin confirmar**). Generar un token de usuario fuera del
  panel: «device flow», que se activa en la app
  (<https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app>).

Easypanel (<https://easypanel.io/docs/services/app>):

- **H19.** «Docker Image»: «Enter an image with a tag»; «Image sources are pulled rather than
  built»; «Prefer an immutable version or digest over `latest`»; registro privado: «provide its
  username and password». Deployment Trigger: «Sending a request to that URL starts a
  deployment»; «Refreshing the token immediately invalidates the previous URL». «**Deploy**
  builds or pulls the image». Hay «zero-downtime deployments» sin detalle. **No dice**: (a) si el
  aviso vuelve a descargar una etiqueta con el mismo nombre; (b) si el contenedor anterior sigue
  sirviendo cuando falla la descarga o el arranque; (c) si la URL del aviso cambia al cambiar la
  fuente.

Pages CMS 3.8.1 (código de la etiqueta `3.8.1` en <https://github.com/hunvreus/pagescms>, leído
con `gh api`, y documentación):

- **H20.** `ADMIN_EMAILS`: «Comma-separated verified sign-in emails for instance-wide Admin
  access»; «does not bypass sign-in rules»
  (<https://pagescms.org/docs/self-hosting/environment-variables/>). La administración por correo
  (`isDeploymentAdmin` en `src/server/admin/access.ts`; `src/server/services/admin.ts`,
  `src/server/admin/admin.ts`) da el panel general, revocar sesiones, vaciar la caché y «Sign-in
  access». **No** invita ni quita colaboradores.
- **H21. Comprobado (planificador, y confirmado por el mentor el 2026-12-29).** `requireManager`
  en `src/server/collaborators/collaborators.ts` rechaza sin usuario de GitHub («Only GitHub
  users can manage collaborators»), exige token de usuario («A GitHub user token is required to
  manage collaborators») y escritura en el repositorio. Para dar altas, el webmaster tiene que
  entrar con GitHub, y el panel guarda su token.
- **H22.** El token se guarda cifrado con `CRYPTO_KEY` («Encrypts stored GitHub credentials»,
  página de H20), con el de renovación si existe, y se renueva al caducar
  (`src/server/auth/oauth-account.ts`, `src/server/auth/oauth-token-adapter.ts`). Con la base de
  datos, `CRYPTO_KEY` y `GITHUB_APP_CLIENT_SECRET` (todo en el VPS) se tiene y se renueva.
  001-T029 y T036 desactivan la caducidad porque lo pide la guía de Pages CMS. Instalar la app es
  en GitHub (T036), no en el panel.

## Parte A (M1): desplegar exactamente el commit comprobado

| Opción | Coste | Riesgo |
|---|---|---|
| **1. Actions publica en GHCR la imagen probada (`sha-<SHA>` y `produccion`); Easypanel usa «Docker Image» con `produccion` y el aviso la descarga (recomendada, también por el mentor)** | Medio: trabajos `imagen` y `publicar`, `actions/download-artifact`, un parámetro en `check-headers.js`, ajustes del paquete y ensayo en Easypanel | Bajo: `produccion` solo apunta a imágenes que pasaron «comprobar». Quedan H19 (a), (b) y (c), que se ensayan antes de tocar producción |
| 2. `git ls-remote` antes del aviso: si `main` ya no está en `GITHUB_SHA`, no se avisa | Muy bajo | Medio: **queda una ventana** desde la consulta hasta que Easypanel lee `main` (cola, clonado y, con los reintentos del ADR 0001, unos 3 minutos más); un push de la app ahí se compila sin comprobar. El VPS sigue compilando (H16 del plan abierto) |
| 3. Dejarlo como está | Ninguno | Alto en cuanto la app escriba en `main` (T035/T040); hoy, bajo |

### Diseño de la opción 1

1. **`imagen`** (`push` y `pull_request`; `contents: read`): checkout sin credenciales y
   `docker build` con `org.opencontainers.image.source` (H4) y `org.opencontainers.image.revision`
   = `GITHUB_SHA`. Sin `npm` en el ejecutor (Docker hace dentro lo mismo que hoy en el VPS).
   `docker save` como artefacto (`actions/upload-artifact`, ya fijada en el ADR 0007; 1 día) y el
   identificador de la imagen como salida.
2. **`comprobar`** (`needs: imagen`, `if: always()`; sin `packages`): su primer paso falla si
   `needs.imagen.result` no es `success` (B1, abajo); después `docker load`, comprueba el identificador, y
   `comprobar:cabeceras` prueba **esa** imagen con `HEADERS_IMAGE` (en local, sin la variable,
   construye como hoy). Recomendado: comparar `/usr/share/nginx/html` de la imagen con el `_site/`
   probado por Playwright, axe y Lighthouse, si la compilación es determinista.
3. **`publicar`** (`needs: [imagen, comprobar]`; solo `push` a `main`; `contents: read`,
   `packages: write`; sin checkout ni `npm`): `docker load`, vuelve a comprobar el identificador,
   comprueba que `GITHUB_SHA` es la cabeza de `main` (`GET /repos/{owner}/{repo}/commits/main`),
   `docker login ghcr.io --password-stdin` con el `GITHUB_TOKEN` (sin acciones de terceros),
   empuja `sha-<SHA>`, mueve `produccion` y `docker logout`.
4. **`desplegar`** (`needs: publicar`; como hoy).

**B1 (cambio del mentor al aceptar, 2026-12-29).** Si `imagen` falla, un trabajo con
`needs: imagen` se **omite**, y una comprobación obligatoria omitida puede no bloquear la fusión
(«Handling skipped but required checks»,
<https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks>,
fuente aportada por el mentor). Por eso «comprobar» lleva `if: always()` y su **primer paso
falla** si `needs.imagen.result` no es `success`: con la imagen rota, «comprobar» sale en
**rojo**, no omitido. `publicar` y `desplegar` **no** usan `always()`: si algo anterior falla o se
omite, ellos se omiten y no se publica ni se despliega nada.

Solo `publicar` mueve `produccion`, solo tras «comprobar» (control del panel incluido) sobre ese
SHA, y empuja el artefacto probado. Si otra ejecución mueve `produccion` entre el aviso y la
descarga, Easypanel baja otra imagen **también comprobada**: la carrera de M1 deja de importar.

**Qué imagen se publica**

| Opción | Coste | Riesgo |
|---|---|---|
| **A. Construir una vez en `imagen` y pasarla como artefacto, verificando el identificador (recomendada)** | `actions/download-artifact` (última estable v8.0.2, 2026-10-07, <https://github.com/actions/download-artifact/releases>; notas de v5 a v8 sin leer: se leen y se fija por SHA en la tarea); 1 a 2 minutos más | Bajo: se publica byte a byte lo probado, construido sin `npm` en el ejecutor ni permisos de escritura |
| B. Construir en «comprobar» y pasarla como artefacto | Igual, sin trabajo nuevo | Medio: antes de `docker build` ese trabajo ha ejecutado `npm ci` con dependencias de desarrollo; un paquete comprometido podría cambiar el contexto |
| C. Recompilar en `publicar` | Bajo | Medio: no es la imagen probada (las imágenes base van por etiqueta, no por digest, y Docker las reconstruye); el trabajo con `packages: write` ejecutaría código del commit |

Cómo comparar el identificador (`{{.Id}}` o digest de la configuración) depende del Docker del
ejecutor y del almacén de containerd: **sin confirmar**; se fija en la tarea con una prueba real.

**Permisos.** `packages: write` solo en `publicar`, que no corre en `pull_request` (tampoco de
forks). El flujo sigue con `contents: read` arriba (H10). Una prueba unitaria lee
`despliegue.yml` con `yaml` y falla si `packages` aparece en otro trabajo o si `publicar` o
`desplegar` pierden su `if` o sus `needs`.

**La app del panel no puede publicar ni mover `produccion`**: sin «Workflows» no añade pasos (ADR
0005; G2 del ADR 0022); un commit suyo fuera de `content/` (`Dockerfile`, `nginx/`, `scripts/`)
hace fallar el control y `publicar` no corre (D3); no hay permiso «Packages» para apps (H5,
deducción **sin confirmar**). Lo que escriba en `content/` y pase «comprobar» se publica por
diseño (principio VII). **Riesgo nuevo**: con la herencia activa (H4), quien tenga Write en el
repositorio (equipo `comision-salud`, ADR 0001) podría mover `produccion` con un token clásico,
saltándose «comprobar». Se cierra quitando la herencia en el paquete, dando escritura solo al
flujo en «Manage Actions access» y dejando como admin solo a los propietarios.

**Repetir una ejecución antigua** (H9: mismo SHA; movería `produccion` hacia atrás):

| Opción | Coste | Riesgo |
|---|---|---|
| **A. `publicar` solo mueve `produccion` si `GITHUB_SHA` es la cabeza de `main`; si no, empuja solo `sha-<SHA>`, lo dice en el registro y `desplegar` no avisa (recomendada)** | Una llamada a la API y una prueba | Bajo. Si se integran A y B seguidas y B falla, A no se despliega hasta arreglar B: no se sirve nada sin comprobar |
| B. Permitirlo como vuelta atrás | Ninguno | Medio: una repetición por error despliega código antiguo; pasado un día el artefacto ya no existe |

Vuelta atrás de versión con A: PR que revierte. En una urgencia, el webmaster apunta Easypanel a
`sha-<SHA>` y despliega a mano (puerta del webmaster), y luego vuelve a `produccion`.

**Visibilidad.** Con paquete privado Easypanel necesitaría usuario y contraseña (H19), es decir,
un token personal clásico (H5) en el VPS, contra el principio VIII. Se propone **público**, como
ya decía el ADR 0007: tras la primera publicación (privada, H1), un propietario lo cambia en
«Danger Zone» (H2). **No se puede deshacer**; sí borrar el paquete o versiones (H7; si las
descargas de Easypanel cuentan para el límite de 5 000: **sin confirmar**). En la organización:
«Package Creation» puede tener que permitir públicos (H3, **sin confirmar**); desmarcar la
herencia por defecto afecta a todos los proyectos (a criterio del webmaster). La imagen final
solo lleva la base `nginx:1.30.9-alpine3.24`, las dos configuraciones de `nginx/` y `_site/`; la
etapa 1 (fuente, `node_modules`, `content/`) no entra; todo es ya público. T063 lo comprueba con
`docker image inspect` y `docker history`.

**Arquitectura.** `ubuntu-latest` construye x64 (H8). La del VPS **no está escrita** (**hueco**;
solo consta Fráncfort, ESTADO.md 2026-11-19); hasta hoy no importaba. Si es arm64, `imagen` y
`comprobar` corren en `ubuntu-24.04-arm` (gratis, H8) para probar la misma arquitectura. Sin
imagen multiarquitectura mientras no haga falta.

**Limpieza.** Sin automatizar: con paquete público es gratis (H6). Si molesta, se borran a mano
versiones `sha-…` de más de un curso, nunca la de `produccion` (H7). Automatizarla añadiría una
acción y permiso de admin del paquete (y el borrado con `GITHUB_TOKEN` está en vista previa).

**T024 (H16 del plan).** Sobran los pasos 3 y 4 (fallo de **compilación** en Easypanel): la
compilación pasa a Actions y, si falla, no llega nada al VPS. Siguen haciendo falta, en un
servicio de ensayo y **sin confirmar** (H19): (a) que el aviso vuelve a descargar `produccion`;
(b) que el contenedor anterior sigue sirviendo si falla la descarga o el arranque, con y sin
«zero-downtime»; (c) si cambia la URL del aviso al pasar a «Docker Image»; y el paso 5 de T024
(`https://`). T024 se sustituye por T064.

**Vuelta atrás del cambio.** Antes de cambiar la fuente de producción se anota en ESTADO.md la
configuración actual (GitHub, repositorio, `main`, «Build Path», «Dockerfile», Auto Deploy
desactivado), sin la URL. Si algo falla, se vuelve a esa fuente: el `Dockerfile` no cambia (como
mucho, la etiqueta `LABEL`), así que sigue compilando en el VPS; si (c) cambia la URL, se
actualiza `EASYPANEL_DEPLOY_URL` del entorno `produccion`. `publicar` puede quedarse (solo
publica). Alternativa no recomendada: un segundo servicio y mover el dominio (vuelta instantánea,
pero servicio duplicado; T064 ya cubre el riesgo).

**Fuera de alcance, para anotar.** El servicio del panel (ADR 0021) compila desde `main`
(`panel/`) cuando el webmaster lo redespliega a mano: solo debe hacerlo con «comprobar» en verde
en `main` (a la guía de mantenimiento).

## Parte B (M2): que una fusión sea de verdad de una persona

### Escenario del fork con el token del webmaster

Supuestos de los ADR aceptados: la app tiene Contents con escritura y lecturas menores, sin «Pull
requests», «Actions» con escritura ni «Workflows» (ADR 0005, 0021, 0022); «main: integración»
exige PR, fusión «merge» y «comprobar» con origen GitHub Actions, con la app como excepción (D7,
001-T059); el panel guarda el token del webmaster (H21, H22).

Con el panel comprometido, el atacante abre una PR desde su fork (sin tokens del proyecto) e
intenta fusionarla con el token del webmaster, que tiene Contents con escritura (H16). Lo frena:

- **«comprobar» obligatorio con origen fijo** (H12): no puede fabricarlo (la app no escribe
  Checks ni Commit statuses).
- **Aprobación de las ejecuciones de forks** (H11): aprobar pide «Actions» con escritura, que no
  tiene. **Pero** con el ajuste por defecto solo se aprueba a quien contribuye por primera vez:
  si el atacante ya tuvo algo integrado, «comprobar» corre solo y, si lo pasa, puede fusionar.
  Ajuste actual: **hueco**.
- **«comprobar» mismo**: sin `script`, `iframe` ni peticiones externas, CSP, axe. Limita el daño a
  textos y enlaces de `src/`, no lo impide.
- **Personas como excepción del ruleset**: si las hay, fusiona sin «comprobar». Lista actual:
  **hueco**. Propuesta: ninguna.
- **Sin confirmar**: si la excepción «Always» de la app vale también para su **token de
  usuario**. Si vale, puede fusionar sin «comprobar» de la PR; aun así, «comprobar» corre en
  `main` y `publicar` solo publica si pasa.

La fusión saldría con `merged_by.type` `User` y D3 la daría por buena; solo la medida 1 la
frenaría, si GitHub marca el campo (hueco de T058). Conclusión: **es viable** si el ajuste de
forks deja correr «comprobar» sin aprobación y el cambio lo pasa, o si la excepción de la app vale
para su token de usuario. Lo frenan, de más a menos: que el panel no guarde un token válido
(medida 2a), aprobar todas las PR externas, la medida 1 y «comprobar».

### Medidas (se suman)

**Medida 1. Evento `merged` existente, del commit y sin app.** Además de D3, el control lee
`GET /repos/{owner}/{repo}/issues/{n}/events` (de 100 en 100 siguiendo `Link`, con un máximo de
páginas) y exige **exactamente un** `merged` con `commit_id` igual al merge commit (lo observado
en H14; si GitHub cambia, falla cerrado) y la clave `performed_via_github_app` **presente e igual
a `null`**. Si falta algo, falla (código 2 si no se pudo consultar). Permiso: solo
`pull-requests: read` (H15, sin confirmar); si da 403 en `main`, una PR añade `issues: read`
(fallo cerrado, no abierto).

**Medida 2. Que el panel no guarde un token útil del webmaster.** «El webmaster no entra al panel
con su cuenta de GitHub» **no es posible en 3.8.1** (H21, comprobado) y choca con el ADR 0021,
decisión 6: **punto a decidir**.

| Opción | Coste | Riesgo |
|---|---|---|
| **2a. Administrar con correo (`ADMIN_EMAILS`) y entrar con GitHub solo para dar altas; al terminar, retirar la autorización de la app **en GitHub** (Settings → Applications → Authorized GitHub Apps → Revoke, H18). Cerrar la sesión del panel **no basta**: el token sigue guardado. Bajas sin GitHub: quitar el correo de «Sign-in access» y revocar sus sesiones (H20) (recomendada)** | Un paso más en cada alta (pocas, al empezar el curso), escrito en la guía de mantenimiento | Bajo fuera de las altas. **Durante las altas el token existe y es válido; ese rato solo lo cubre la medida 1.** Sin confirmar: que «Revoke» invalide el token guardado (T058 paso 6c); que tras retirarla las personas invitadas sigan entrando y guardando, y que una baja así impida volver a entrar (T030) |
| 2b. Reactivar la caducidad de los tokens | Contradice la guía de Pages CMS y 001-T029/T036; probar que 3.8.1 funciona así (sabe renovar, H22) | Medio: el panel tiene el token de renovación y el `client_secret`, válidos seis meses (H18) |
| 2c. Cuenta de GitHub aparte para el panel | Otra cuenta que custodiar | Alto: cuenta compartida contra el ADR 0001 y el principio VIII. Descartada |
| 2d. Altas con `collaborators import` (`scripts/collaborators.mjs`) dentro del contenedor | Terminal en el contenedor (el ADR 0021 la evita) y un «invitador» ya existente | Medio y **sin confirmar** (no envía la invitación; pensada para migrar) |

**Medida 3. Integrar con `--match-head-commit` y el SHA revisado** (H17): si alguien empuja a la
rama tras la revisión, la fusión se rechaza. Ya se hace; texto propuesto para AGENTS.md («Cómo se
trabaja una tarea», punto 5, tras «El webmaster integra.»), que **no se toca en esta PR**:

> El webmaster integra siempre por consola con
> `gh pr merge <n> --merge --match-head-commit <SHA>`, donde `<SHA>` es el último commit que se
> revisó (el del informe del grupo o del visto bueno). Si GitHub la rechaza porque la rama ha
> cambiado, no se reintenta con el SHA nuevo: se mira el diff nuevo y se vuelve a revisar. No se
> integra desde la web de GitHub.

**Medida 4, opcional (de M2). Ruleset para las demás ramas**: «Restrict creations» y «Restrict
updates» en todas salvo `main` (H12), con excepción solo para personas. La app ya no podría
empujar a ramas de PR ni crearlas (cierra también PC3 del ADR 0022). Riesgo: si Pages CMS usa
otras ramas al guardar o subir medios, dejaría de funcionar (**sin confirmar**, T030 y T058). Con
la medida 3 ya no hace falta para M2 (b).

### Hueco para T058: ¿marca GitHub las fusiones hechas con token de usuario?

H13 solo lo enseña en ejemplos y H14 es con una OAuth App. Se propone un **paso 6 en 001-T058**:
activar el «device flow» en la app de ensayo (H18), generar en el Mac un token de **usuario** del
webmaster (sin escribirlo en ningún sitio) y fusionar con él una PR inofensiva hacia `main`
(`--match-head-commit`, «merge»); luego `gh api repos/{owner}/{repo}/issues/{n}/events --paginate
--jq '.[] | select(.event=="merged")'`. Esperado: `performed_via_github_app` **no `null`**. Y:
(6b) con ese token, intentar fusionar una PR sin «comprobar» en verde (¿vale la excepción de la
app para su token de usuario?); (6c) «Revoke» y comprobar que `gh api user` con el token da 401.
Si la fusión entró en `main`, procedimiento de incidente del ADR 0022 (mover la base).

**Si sale `null`**, la medida 1 no protege y T067/T068 se cancelan. Queda: medida 2a (cierra el
escenario salvo durante las altas, que entonces quedan sin cubrir: riesgo a aceptar por el
webmaster), aprobar todas las PR externas, ninguna persona como excepción, medida 3 y «comprobar»
en la PR y en `main`.

## Consecuencias

- El VPS ya no compila ni necesita npm para la web. La validación sigue siendo doble («comprobar»
  y el `Dockerfile`), las dos en Actions.
- Easypanel depende de GHCR para desplegar, no para servir (si se confirma H19 b).
- Lo publicado en `ghcr.io/iesrioarba/web-comision-salud` es público para siempre o hasta
  borrarlo: solo debe llevar la web compilada y la configuración de nginx (prueba de T061,
  comprobación de T063).
- «comprobar» hace una llamada más a la API por fusión (medida 1): si cae, no se despliega.
- Cada alta en el panel pide al webmaster entrar con GitHub y retirar después la autorización.
- Enmiendas al aceptar (hechas el 2026-12-29 en la PR #74 por la sesión principal): ADR 0001 (el aviso descarga
  `produccion`); ADR 0007 (se elige compilar en Actions y publicar en GHCR; desaparece «El VPS
  necesita acceso a npm»); ADR 0021 (decisión 6, si se elige 2a); ADR 0022 (D3 con la medida 1);
  `tasks.md` (T024 sustituida; T040 depende de T064, T065 y, si se hacen, T067 y T068; T058 con
  el paso 6; T059 sin personas como excepción; T030 con lo de 2a); AGENTS.md (medida 3;
  «Comprobaciones» con `HEADERS_IMAGE`; punto 9 del «Flujo de un grupo» con `publicar`).

## Tareas propuestas

Añadidas a `specs/001-reto-octubre/tasks.md` el 2026-12-29, al aceptar el ADR (con B1 en T061 y T062); allí manda el texto de cada tarea. Desde la siguiente libre (la última era T059).
Pruebas en rojo antes de implementar.

**Parte A**

- **T060** [MANUAL · webmaster] Datos previos, sin ficheros: arquitectura del VPS; ajustes de
  paquetes de la organización (H3); ajuste de forks del repositorio (H11); excepciones del ruleset
  actual. · Depende de: —. · Hecho cuando: los cuatro están en ESTADO.md, sin secretos.
- **T061** Pruebas en rojo: `tests/unit/workflow-permissions.test.js` (lee `despliegue.yml` con
  `yaml`: cuatro trabajos; `packages: write` solo en `publicar`; su `if` de `push` a `main` y sus
  `needs`; `desplegar` con `needs: publicar` y `permissions: {}`; `comprobar` con `needs:
  imagen`, `if: always()` y un primer paso que falla si `needs.imagen.result` no es `success`
  (B1: la prueba falla si se quita cualquiera de las dos cosas); ni `publicar` ni `desplegar`
  usan `always()`); en `tests/unit/check-headers.test.js`, construir o usar `HEADERS_IMAGE`;
  `tests/unit/publish-guard.test.js` para `.github/workflows/check-publish.mjs` (solo `node:`:
  publicar o no según SHA y cabeza de `main`, entrada mal formada → no; comparar identificadores).
  · Rama: `tarea/001-T061-imagen-en-ghcr` (primer commit) · Depende de: aceptación y T060. ·
  Hecho cuando: fallan con `AssertionError` o módulo inexistente. · Comprobación: `node --test` de
  los tres, salida guardada.
- **T062** Implementación: trabajos de `despliegue.yml`; `HEADERS_IMAGE` en `check-headers.js`;
  `check-publish.mjs`; `LABEL org.opencontainers.image.source` (o `--label`); comparación del
  `_site/` si procede; `actions/download-artifact` fijada por SHA con notas leídas (actualización
  del ADR 0007); línea de AGENTS.md. · Rama: la de T061 · Depende de: T061. · Hecho cuando:
  pruebas y `npm run comprobar` en verde; la PR en verde (corren `imagen` y `comprobar`, no
  `publicar`); el registro de `comprobar:cabeceras` dice que usa la imagen del artefacto; B1
  demostrado en una PR de ensayo (rama `ensayo/…`, se cierra sin integrar y se borra) con el
  `Dockerfile` roto: `imagen` en rojo y «comprobar» en **rojo**, no omitido. ·
  Revisión: `revisor` (toca `.github/workflows/`, `scripts/`, `Dockerfile`). Al integrar,
  Easypanel sigue en GitHub: producción no cambia.
- **T063** [MANUAL · webmaster] Tras la primera publicación en `main`: quitar herencia, escritura
  al flujo en «Manage Actions access», hacerlo público. · Depende de: T062 integrada y en verde. ·
  Hecho cuando: `docker pull ghcr.io/iesrioarba/web-comision-salud:produccion` funciona sin
  `docker login`; `docker image inspect` y `docker history` solo muestran base nginx, las dos
  configuraciones, `_site/` y las dos etiquetas; ninguna persona con Write en el paquete. Salidas
  en ESTADO.md.
- **T064** [MANUAL · webmaster] Ensayo en Easypanel (sustituye a T024): servicio `web-ensayo`
  primero con fuente GitHub y luego con `…:produccion` (c: URL «igual» o «distinta», nunca la
  URL); (a) tras mover `produccion`, avisar y comparar `Last-Modified` de `/` con `curl -sI`; (b)
  etiqueta inexistente y luego una imagen que termina al arrancar, con y sin «zero-downtime»; paso
  5 de T024. Borrar el servicio al acabar. · Depende de: T063. · Hecho cuando: resultados en el
  ADR 0007 («Actualización») y ESTADO.md. Si (a) falla: PARAR (otra forma de avisar con
  `sha-<SHA>` o volver a la opción 2). Si (b) falla: riesgo que decide el webmaster.
- **T065** [MANUAL · webmaster] Producción a «Docker Image» (`…:produccion`): anotar antes la
  configuración (vuelta atrás), cambiar, desplegar, actualizar `EASYPANEL_DEPLOY_URL` si (c) lo
  pide, y con la siguiente PR integrada comprobar `publicar` y `desplegar` en verde y la web con el
  SHA nuevo. · Depende de: T064 con (a) bien. · Comprobación: `gh run list --branch main` y
  `curl -sI`.

**Parte B**

- **T058, paso 6** (enmienda; ver «Hueco para T058»), con T030 o justo después.
- **T030, añadido** (medida 2a): tras dar un alta, retirar la autorización en GitHub y comprobar
  que la persona invitada sigue entrando por correo y guardando; y que una baja con «Sign-in
  access» y revocar sesiones impide volver a entrar.
- **T066** [MANUAL · webmaster] «Require approval for all external contributors» (H11) y «main:
  integración» sin personas como excepción. · Depende de: T060. · Comprobación: descripción de los
  dos ajustes en ESTADO.md.
- **T067** Pruebas en rojo de la medida 1 en `tests/unit/panel-commits.test.js`: sin `merged`,
  dos `merged`, `commit_id` distinto, `performed_via_github_app` con app o sin la clave → falla;
  evento en la segunda página → se encuentra; más páginas del máximo, 403 o 5xx → código 2. ·
  Rama: `tarea/001-T067-evento-merged` · Depende de: T058 paso 6 con el campo **no** `null` (si
  no, se cancelan T067 y T068).
- **T068** Implementación en `.github/workflows/check-panel-commits.mjs` (y `issues: read` solo si
  hace falta). · Depende de: T067. · Hecho cuando: pruebas y `npm run comprobar` en verde y, tras
  integrar, «comprobar» en verde en `main` sobre su propia fusión (primera prueba real de H15). ·
  Revisión: `revisor`.
- **T069** Documentación (sesión principal, PR aparte): guía de mantenimiento del panel
  `docs/guia-mantenimiento-panel.md` (altas y bajas con la medida 2a, procedimiento de incidente
  del ADR 0022 y redesplegar el panel solo con `main` en verde) y las notas que falten. · Depende
  de: aceptación. (Enmienda 2026-12-29, al aceptar: la medida 3 ya está en AGENTS.md y la
  enmienda del ADR 0021 ya está hecha, en la PR #74.)

**Orden y bloqueos**

- T060 primero. T061 → T062 → T063 → T064 → T065. T058 paso 6 → T067 → T068. T066 tras T060.
  T069 en cualquier momento tras la aceptación.
- **Bloquean T035 y T040**: T065, T066, T069 y, si no se cancela, T068 (además de lo del ADR
  0022). T040 cambia T024 por T064 y T065.
- **Estreno (T050)**: si llega el contenido de enero, **va primero**. Nada de esto lo bloquea: la
  app todavía no existe; M1 hoy solo se da con dos integraciones casi simultáneas (durante el
  estreno, esperar a que «desplegar» salga en verde antes de integrar otra PR) y M2 necesita un
  panel. T061 y T062 no en la misma semana que el estreno.

## Fuentes (consultadas el 2026-12-29)

- <https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry> (H1)
- <https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility> (H2 a H4)
- <https://docs.github.com/en/packages/learn-github-packages/connecting-a-repository-to-a-package> (H4)
- <https://docs.github.com/en/packages/learn-github-packages/about-permissions-for-github-packages> (H5)
- <https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images> (H5)
- <https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps> (H5, H11, H15, H16)
- <https://docs.github.com/en/billing/concepts/product-billing/github-packages> (H6)
- <https://docs.github.com/en/packages/learn-github-packages/deleting-and-restoring-a-package> (H7)
- <https://docs.github.com/en/actions/reference/runners/github-hosted-runners> (H8)
- <https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs> (H9)
- <https://docs.github.com/en/actions/concepts/security/github_token> y <https://docs.github.com/en/actions/reference/security/secure-use> (H10)
- <https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks> y
  <https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository> (H11)
- <https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets> (H12)
- <https://docs.github.com/en/rest/issues/events> y <https://docs.github.com/en/rest/using-the-rest-api/issue-event-types> (H13)
- `gh api repos/iesrioarba/web-comision-salud/issues/73/events` y `…/pulls/73`; `gh run list --branch main` (solo lectura; H14, H15)
- <https://cli.github.com/manual/gh_pr_merge> (H17)
- <https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/refreshing-user-access-tokens>,
  <https://docs.github.com/en/apps/using-github-apps/reviewing-and-revoking-authorization-of-github-apps> y
  <https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app> (H18)
- <https://easypanel.io/docs/services/app> (H19)
- <https://pagescms.org/docs/self-hosting/environment-variables/> (H20, H22)
- Pages CMS, etiqueta `3.8.1` (<https://github.com/hunvreus/pagescms/tree/3.8.1>):
  `src/server/admin/access.ts`, `src/server/services/admin.ts`, `src/server/admin/admin.ts`,
  `src/server/collaborators/collaborators.ts` (H21, confirmado también por el mentor),
  `src/server/routes/collaborators.ts`, `src/features/admin/repository-admin-access.ts`,
  `src/server/auth/oauth-account.ts`, `src/server/auth/oauth-token-adapter.ts`,
  `scripts/collaborators.mjs` (H20 a H22)
- <https://github.com/actions/download-artifact/releases> (v8.0.2, 2026-10-07)

## Sin confirmar (y dónde se resuelve)

1. Easypanel: H19 (a), (b), (c) y la descarga anónima de GHCR (T064).
2. Arquitectura del VPS; ajuste de forks; excepciones del ruleset actual (T060).
3. Rol del paquete según el rol del repositorio (H4); si hay que permitir públicos en la
   organización (H3) (T063).
4. Que una GitHub App no pueda escribir en GHCR (H5, deducción).
5. Si las descargas de Easypanel cuentan para el límite de 5 000 (H7).
6. Cómo comparar el identificador de la imagen; si una repetición baja artefactos del intento
   anterior (H9); si Eleventy es determinista; notas de `download-artifact` v5 a v8.0.2 (T062).
7. Que baste `pull-requests: read` para los eventos (H15) (T068).
8. Que GitHub rellene `performed_via_github_app` con token de usuario de una GitHub App (T058
   paso 6); si la excepción de la app vale para su token de usuario (6b); que «Revoke» invalide
   el token guardado (6c).
9. Que tras retirar la autorización las personas invitadas sigan entrando y guardando, y que una
   baja con «Sign-in access» impida volver a entrar (T030).
10. Si 3.8.1 funciona con caducidad (solo 2b) y si usa otras ramas (solo medida 4) (T030).
11. Que el `GITHUB_TOKEN` de un fork sea de solo lectura (sin cita; no afecta al diseño).
