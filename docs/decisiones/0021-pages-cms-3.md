# 0021 · Pages CMS 3.x: proyecto de instalación propio y SQLite en un volumen

- Fecha: 2026-12-25
- Estado: aceptada (2026-12-25). Redactada como propuesta por el subagente `planificador`;
  aceptada por el webmaster con las decisiones de «Decisiones del webmaster (2026-12-25)»
- Enmienda 2026-12-25 (Pages CMS 3.x) del ADR 0005

## Contexto
El ADR 0005 eligió Pages CMS 2.1.8 con PostgreSQL. Del panel todavía no hay nada instalado:
las tareas 001-T027 a T041 están pendientes, así que no hay datos que migrar.

El 2026-12-01 salió Pages CMS 3.0.0, una reescritura. Lo que cambia para este proyecto
(fuentes consultadas el 2026-12-25):

- **Versión**: la última estable es la **3.8.1**, del 2026-12-24 (`Latest`, no es prerelease).
  Del 1 al 24 de diciembre salieron 14 versiones 3.x (de la 3.0.0 a la 3.8.1).
  Fuente: <https://github.com/hunvreus/pagescms/releases> (el repositorio
  `pages-cms/pages-cms` redirige a `hunvreus/pagescms`); npm `pagescms` y `create-pagescms`,
  `dist-tags.latest` = 3.8.1 (<https://registry.npmjs.org/pagescms>).
- **Base de datos**: «SQLite, libSQL/Turso or Cloudflare D1 replace PostgreSQL» y «Removed:
  PostgreSQL support» (CHANGELOG 3.0.0,
  <https://github.com/hunvreus/pagescms/blob/3.8.1/CHANGELOG.md>). PostgreSQL solo sirve
  como origen para pasar colaboradores desde una 2.x (orden `migrate:2x` del proyecto
  generado), que aquí no hace falta.
- **Forma de instalar**: ya no se clona el repositorio. Se genera un proyecto pequeño con
  `npm create pagescms@latest` (objetivo `node`) que depende del paquete `pagescms` y trae
  `pagescms.config.ts`, `Dockerfile`, `compose.yaml` y `.dockerignore`
  (<https://pagescms.org/docs/self-hosting/>, <https://pagescms.org/docs/self-hosting/node/>).
  **No hay imagen Docker oficial publicada**: el flujo de publicación del proyecto solo
  publica paquetes npm (`.github/workflows/release.yml` en la etiqueta 3.8.1) y la guía de
  Node.js construye la imagen desde ese `Dockerfile` (`docker compose up -d --build`).
- **Dockerfile del proyecto generado** (`packages/create-pagescms/docker/Dockerfile` en
  3.8.1): `node:22-bookworm-slim`, usuario `node`, `DATABASE_URL=file:/data/pagescms.db`,
  puerto 3000, y al arrancar ejecuta `npm run migrate` antes de `pagescms start`. La guía:
  «mount a persistent volume writable by the container's `node` user at `/data`»
  (<https://pagescms.org/docs/self-hosting/node/#docker-compose>).
- **Correo**: el proveedor por defecto es Resend (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`);
  «Other email providers need a plugin»
  (<https://pagescms.org/docs/self-hosting/environment-variables/>). El paquete trae un
  plugin SMTP que se registra en `pagescms.config.ts` con
  `import { smtp } from 'pagescms/plugins/smtp'` y `plugins: [smtp()]`, y lee `SMTP_HOST`,
  `SMTP_FROM`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_PORT` (587 por defecto) y `SMTP_SECURE`
  (`docs/development/plugins.md` y `src/package/smtp.server.ts` en
  <https://github.com/hunvreus/pagescms/tree/3.8.1>). Desaparecen `EMAIL_PROVIDER` y
  `EMAIL_FROM`.
- **Variables**: `BASE_URL` pasa a ser `BETTER_AUTH_URL`; aparecen `ADMIN_EMAILS` (ya
  existía), `PAGESCMS_DEFAULT_LANGUAGE` (admite `es`) y límites de invitaciones.
- Node: el proyecto pide `node >=22.19.0` y su integración continua prueba solo con Node 22
  (`package.json` y `.github/workflows/ci.yml` en la etiqueta 3.8.1).

Decisión del webmaster (2026-12-25): el panel sigue instalado en el VPS del centro (ADR 0005);
la versión alojada (app.pagescms.org) queda descartada; versión objetivo: la última 3.x
estable a fecha de hoy.

Easypanel (<https://easypanel.io/docs/services/app>, consultado el 2026-12-25): un servicio
«App» puede construir un `Dockerfile` desde GitHub; «Public repositories do not require a
GitHub token»; la «Build Path» puede apuntar a una subcarpeta; tiene almacenamiento de tipo
«Volume»; las variables de entorno llegan a la compilación y al contenedor.

## Decisión
1. **Versión**: Pages CMS **3.8.1** (paquetes npm `pagescms` y `create-pagescms` 3.8.1), con
   versión exacta en el `package.json` y el `package-lock.json` del proyecto del panel. Nunca
   beta ni rc. Cada actualización es una PR que cambia esos dos ficheros, con las notas de
   versión leídas y una línea en este ADR.
2. **Proyecto del panel**: el que genera `npm create pagescms@3.8.1 -- panel --target node`,
   sin secretos (los `.env*` quedan fuera de Git), con dos cambios:
   - `pagescms.config.ts` registra el plugin SMTP (`plugins: [smtp()]`), y ningún otro.
   - La imagen base del `Dockerfile` se fija a una etiqueta exacta de Node 22 (la línea que
     prueba Pages CMS), comprobada al crear el proyecto. Revisar antes del 2027-04-30
     (fin de Node 22, research R8 de la 001).
3. **Dónde vive** (opción A, aceptada el 2026-12-25): en la carpeta `panel/` de este repositorio. Easypanel
   lo construye con un servicio «App» aparte del de la web, fuente GitHub pública (sin token),
   «Build Path» `panel/`, constructor `Dockerfile` y Auto Deploy desactivado (se redespliega a
   mano en Easypanel tras integrar una actualización). La web no usa nada de `panel/`: su
   `.dockerignore` lo excluye y su «comprobar» no lo compila.
4. **Base de datos**: SQLite en un fichero, `DATABASE_URL=file:/data/pagescms.db` (el valor del
   `Dockerfile`), con un almacenamiento «Volume» de Easypanel montado en `/data`. Sin
   PostgreSQL, sin Turso ni D1 (servicios de terceros) y sin base de datos de caché aparte.
   Lo único que hay que conservar entre despliegues es ese volumen; las claves
   `BETTER_AUTH_SECRET` y `CRYPTO_KEY` DEBEN mantenerse iguales (si cambian, se cierran las
   sesiones y las credenciales guardadas dejan de poder leerse,
   <https://pagescms.org/docs/self-hosting/environment-variables/>).
5. **Migraciones**: las ejecuta el contenedor al arrancar (Dockerfile del proyecto). No hace
   falta terminal en el VPS. Antes de actualizar, copia del volumen (cómo se hace en
   Easypanel: sin confirmar; se ensaya en 001-T037).
6. **Acceso**: GitHub solo para quien administra (webmaster); la comisión entra con código
   por correo (plugin SMTP, cuenta del centro de 001-T028, ADR 0009). Sin acceso con Google
   (no se definen `GOOGLE_CLIENT_ID` ni `GOOGLE_CLIENT_SECRET`) y sin Resend.
   Enmienda 2026-12-29 (ADR 0023, medida 2a, aceptada): el webmaster administra con correo
   (`ADMIN_EMAILS`) y entra con GitHub **solo para dar de alta** personas, porque Pages CMS
   3.8.1 lo exige para invitar (`requireManager`, H21 del ADR 0023). Al terminar, retira la
   autorización de la app **en GitHub** (Settings → Applications → Authorized GitHub Apps →
   Revoke); cerrar la sesión del panel no basta. Las bajas se hacen sin GitHub («Sign-in access»
   y revocar sesiones). Mientras dura un alta el token existe; ese rato solo lo cubre la
   medida 1 del ADR 0023. Se comprueba en 001-T030 y T058 (paso 6c).
7. **Variables en Easypanel** (nunca en el repositorio): `BETTER_AUTH_URL`,
   `BETTER_AUTH_SECRET`, `CRYPTO_KEY`, `DATABASE_URL`, `GITHUB_APP_NAME`,
   `GITHUB_APP_CLIENT_ID`, `GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_ID`,
   `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_WEBHOOK_SECRET`, `ADMIN_EMAILS`,
   `PAGESCMS_DEFAULT_LANGUAGE=es`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`,
   `SMTP_PASSWORD`, `SMTP_FROM`. Sin `IMAGE_RESIZE_URL` ni `IMAGE_COVER_URL` (previas de
   imagen por un servicio externo, apagadas si no se definen).

## Decisiones del webmaster (2026-12-25)
El webmaster acepta este ADR y las ocho decisiones que proponía la PR #68:
1. **Dónde vive**: opción A, la carpeta `panel/` de este repositorio (001-T053).
2. **Imagen base**: una etiqueta exacta de Node 22 (bookworm slim), que se revisa antes del
   2027-04-30, fin del soporte de Node 22.
3. **Nombre visible** (ADR 0010): basta con el nombre de pila o unas iniciales.
4. **`settings.config: false`** en `.pages.yml`: el editor de `.pages.yml` queda oculto en el
   panel, también para quien administra; `.pages.yml` solo cambia por PR (regla 9 del contrato).
5. **Operaciones**: los retos no se pueden renombrar ni borrar desde el panel
   (`operations.rename: false` y `operations.delete: false`); `curso.yml` y `sitio.yml`, con
   `operations: false`.
6. **Ensayo sin smee.io**: en 001-T029 y T030 el webhook de la app de ensayo se desactiva.
7. **«Admin → Sign-in access»** se rellena antes de invitar a nadie (001-T037).
8. **El webmaster no publica desde el panel en `main`**: sus guardados saldrían con su cuenta y
   el ruleset los rechaza; publica por PR (001-T038).

Antes del ensayo (001-T030) se vuelve a comprobar cuál es la última 3.x estable; si no es la
3.8.1, se actualiza este ADR (versión, fecha y notas leídas) antes de seguir.

## Alternativas consideradas

### Versión
| Opción | Coste | Riesgo |
|---|---|---|
| **3.8.1** (elegida) | Rehacer los pasos de instalación (este ADR) | Versión muy joven y con publicaciones casi diarias: más actualizaciones que revisar |
| Seguir en 2.1.8 | Ninguno ahora | Incumple «última versión estable» (AGENTS.md, principio VI); PostgreSQL de más; la 2.x deja de ser la línea mantenida (sin confirmar su fin de soporte) y habría que migrar después con colaboradores ya dados de alta |

### Base de datos
| Opción | Coste | Riesgo |
|---|---|---|
| **SQLite en un volumen del VPS** (elegida) | Ninguno: viene así en el `Dockerfile` | Si se borra el volumen se pierden colaboradores, sesiones y actividad (se vuelve a invitar; el contenido está en GitHub) |
| libSQL remoto (Turso) | Cuenta y contrato con un tercero | Datos de quienes editan fuera del VPS del centro (ADR 0010, principio II); cuenta a nombre de alguien (principio VIII) |
| Cloudflare D1 | Pasar el panel a Cloudflare Workers | Igual que Turso, y además otra plataforma que mantener |

### Dónde vive el proyecto del panel
| Opción | Coste | Riesgo |
|---|---|---|
| **A. Carpeta `panel/` de este repositorio** (elegida) | Una tarea de código (001-T053); excluir `panel/` del `.dockerignore` de la web | Las PR del panel lanzan también «comprobar» de la web (unos minutos, sin efecto); dependencias del panel en el mismo repositorio (solo en `panel/package-lock.json`) |
| B. Repositorio público nuevo en `iesrioarba` | Crear y proteger otro repositorio (lo hace un propietario) | Choca con la decisión del 2026-11-05 «un único repositorio público»; más sitios que vigilar |
| C. Imagen construida en Actions y publicada en GitHub Container Registry | Flujo nuevo, permisos de paquetes y acceso de Easypanel al registro | Más piezas; si la imagen es privada, Easypanel necesita credenciales |

## Consecuencias
- Ya no hay servicio PostgreSQL en Easypanel: solo el servicio del panel con su volumen.
- El ensayo local (001-T030) usa el mismo proyecto generado y `docker compose`, sin PostgreSQL.
- Las tareas MANUAL del VPS siguen sin necesitar SSH: Easypanel construye el `Dockerfile` y
  el contenedor aplica las migraciones al arrancar.
- `npm run setup:github-app` se ejecuta en el Mac, en una copia del proyecto fuera de este
  repositorio, porque escribe las claves en `.env.production.local` o `.env.local`.
- Las variables de Easypanel también llegan a la compilación de la imagen. El `Dockerfile`
  del proyecto no las escribe en la imagen; se revisa en 001-T053 que siga sin hacerlo.
- La guía pide que el proxy **sustituya** `X-Forwarded-For` por la IP real, porque el límite
  de intentos de acceso depende de ella. Que el proxy de Easypanel (Traefik) lo haga: sin
  confirmar; se comprueba en 001-T037.
- Mientras la lista «Admin → Sign-in access» esté vacía, cualquiera puede crear una cuenta en
  el panel (sin acceso al repositorio, pero con su correo guardado en el VPS). Se rellena
  antes de invitar a nadie (001-T037, ADR 0010).
- Actualizar es más frecuente que con la 2.x: cada versión nueva se valora, no se instala por
  defecto. Las de seguridad, cuanto antes.
- Si se elige B o C en vez de A, cambian 001-T053 y 001-T037.
