# 0005 · Panel de edición: Pages CMS autoalojado

- Fecha: 2026-11-11
- Estado: aceptada

## Contexto
El principio V exige que el profesorado actualice los contenidos sin tocar código y sin
poder romper el diseño (FR-012 a FR-015 de `specs/001-reto-octubre/spec.md`). Quien publica
es profesorado de la comisión sin conocimientos de programación y, en general, sin cuenta
de GitHub. La web pública ya es estática y la sirve nginx en el VPS del centro con
Easypanel (ADR 0001). El principio VIII exige que nada dependa de una cuenta personal.

## Decisión
1. La web pública sigue siendo estática: se genera en la compilación y la sirve nginx en
   el VPS del centro, como el esqueleto actual.
2. El panel de edición es **Pages CMS 2.1.8** (última versión marcada «Latest» en
   <https://github.com/pages-cms/pages-cms/releases>, consultada el 2026-11-11),
   autoalojado en el VPS con Easypanel, con PostgreSQL solo para el estado del panel
   (colaboradores, sesiones y caché). Se instala por etiqueta de versión, no por rama.
   Enmienda 2026-12-25 (Pages CMS 3.x): pasa a **Pages CMS 3.8.1** con SQLite en un volumen
   del VPS; PostgreSQL desaparece. Ver «Actualización (2026-12-25)» y el ADR 0021.
3. La GitHub App pertenece a la organización `iesrioarba` y se instala solo en este
   repositorio. Sus claves (`GITHUB_APP_*`, `BETTER_AUTH_SECRET`, `CRYPTO_KEY`,
   `DATABASE_URL`, `SMTP_*`) viven solo en las variables de entorno del servicio en
   Easypanel, nunca en el repositorio. Enmienda 2026-12-25 (Pages CMS 3.x): con la 3.x
   `DATABASE_URL` apunta a un fichero SQLite y el correo usa `SMTP_*` con `SMTP_FROM`
   (lista completa en el ADR 0021).
4. Las personas de la comisión entran como **colaboradoras invitadas por correo**, sin
   cuenta de GitHub. Según la documentación, no pueden editar `.pages.yml` ni gestionar
   colaboradores (<https://pagescms.org/docs/configuration/collaborators/>).
5. La configuración del panel está en `.pages.yml`, en la raíz del repositorio.
6. El contenido son ficheros del repositorio. Cada publicación es un commit en `main`
   hecho por la GitHub App, que pasa por el trabajo «comprobar» antes de «desplegar».
   Los commits los firma la app (`commit.identity: app`, el valor por defecto), así que
   el nombre y el correo de quien edita no quedan en el historial público
   (<https://pagescms.org/docs/configuration/settings/>).
   Enmienda 2026-12-25 (Pages CMS 3.x): en la 3.x, con `app`, los commits de las personas
   colaboradoras los firma la app; los de quien administra con su cuenta de GitHub
   salen con esa cuenta.
7. Plan de salida: si nadie puede mantener el panel autoalojado, se pasa a la versión
   alojada de Pages CMS con el mismo `.pages.yml`. La web pública no depende del panel:
   si el panel cae, la web sigue funcionando y se puede publicar con un commit normal.
   Enmienda 2026-12-25 (Pages CMS 3.x): el webmaster descarta la versión alojada; el plan
   de salida es publicar por PR, como hasta el estreno.

## Alternativas consideradas
- **Payload CMS**: panel completo y potente, pero añade una aplicación con base de datos
  como fuente del contenido; la web dejaría de ser solo ficheros del repositorio y el
  mantenimiento (actualizaciones mayores, copias de seguridad del contenido) recae en
  alguien técnico. Descartada por mantenimiento y continuidad.
- **WordPress**: conocido por el profesorado, pero es una aplicación dinámica expuesta a
  internet con PHP, base de datos y complementos que actualizar; superficie de ataque y
  peso altos para una web de pocos contenidos. Va contra el principio VI.
- **Panel propio**: control total, pero hay que programarlo, asegurarlo y mantenerlo;
  incompatible con el plazo (finales de diciembre de 2026) y con la continuidad.
- **Directus**: igual que Payload, el contenido viviría en una base de datos y no en el
  repositorio; más piezas que mantener.
- **Decap CMS / Sveltia CMS**: también guardan en el repositorio, pero con el backend de
  GitHub las personas editoras necesitan cuenta de GitHub (o un token personal), y
  hace falta un intermediario OAuth. Choca con «sin cuenta de GitHub» y con el
  principio VIII. No se ha vuelto a comprobar su documentación en esta fase.

## Consecuencias y riesgos
- El contenido queda versionado en Git: cada cambio se puede ver y deshacer.
- Hay una pieza más en el VPS (Pages CMS + PostgreSQL) que actualizar. Las notas de
  2.1.x piden migraciones de base de datos al actualizar (`npm run db:migrate`).
  Actualizar es una decisión consciente con su ADR.
  Enmienda 2026-12-25 (Pages CMS 3.x): con la 3.x la pieza es un solo contenedor con
  SQLite en un volumen, y el contenedor aplica las migraciones al arrancar (ADR 0021).
- El panel trata datos personales mínimos de quien edita (correo y sesión): se regula
  en el ADR 0010.
- El panel necesita un dominio propio con HTTPS (`BASE_URL`, retrollamada y webhook de la
  GitHub App deben apuntar a la misma URL). HUECO: dominio.
- Los avisos de invitación y acceso se envían por correo: ver ADR 0009.
- **Protección de `main`**: ESTADO.md prevé exigir pull request en la fase 6. La GitHub
  App de Pages CMS escribe directamente en `main`, así que la regla deberá incluirla en
  la lista de excepciones (bypass) del ruleset, cosa que GitHub permite
  (<https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository>).
  Confirmado por el webmaster (research R11).
  Enmienda 2026-12-29 (001-T057, ADR 0022, D7): no es un ruleset, sino dos sobre `main`.
  «main: historia» prohíbe el force push y el borrado **sin ninguna excepción**, tampoco la
  app; «main: integración» exige pull request (tipo de fusión «merge») y «comprobar» en
  verde, con la app como única excepción. Así la excepción de la app no le deja reescribir ni
  borrar `main`. Además, el control falla si el push es forzado o si `main` desaparece
  (`after` de 40 ceros). Pasos en 001-T059, que sustituye los de 001-T038.
- **Controles sobre la GitHub App** (porque escribe en `main` sin pull request):
  - La app NO DEBE tener el permiso «Workflows». Se comprueba al crearla en la fase 6.
  - «comprobar» DEBE fallar si un commit hecho por la app modifica algo fuera de
    `content/` y `.pages.yml`.
  - Enmienda 2026-12-27 (ADR 0022, aceptado): la única ruta admitida es `content/`;
    `.pages.yml` sale de las rutas admitidas y solo cambia por PR (D4). El control ya no
    reconoce la app por el autor, sino por la forma en que el commit llega a `main` (D3):
    todo commit directo (un padre) solo puede tocar `content/`, lo firme quien lo firme, y
    una fusión solo vale si es la de una PR integrada por una persona. La app NO DEBE tener
    el permiso «Pull requests» (D10). Detalle en el ADR 0022.
  - Enmienda 2026-12-29 (001-T057, ADR 0022, D7): la excepción de la app solo está en el
    ruleset que exige PR y «comprobar»; el de «sin force push» y «sin borrado» no tiene
    excepciones (ver «Protección de `main`»).
- **Versión alojada como salida**: guardaría los correos de las personas editoras en
  un servicio de terceros. Antes de usarla hace falta un ADR nuevo (principio II).
- Copias de seguridad: el contenido está en GitHub; la base de datos del panel solo
  guarda estado reconstruible (se vuelve a invitar a las personas colaboradoras).
  Enmienda 2026-12-25 (Pages CMS 3.x): esa base de datos es ahora el volumen `/data` del
  servicio en Easypanel; se copia antes de cada actualización (ADR 0021).

Actualización 2026-11-19 (permisos mínimos de la GitHub App, decisión del webmaster): la
documentación de Pages CMS pide, entre otros, «Administration» y «Actions» con escritura
(<https://pagescms.org/docs/guides/installing/github-app/>, consultado el 2026-11-19).
Se aplica mínimo privilegio: la app NO tiene «Workflows», NI «Administration» con
escritura (ninguno o, si hace falta, solo lectura), NI «Actions» con escritura (no se
usan las acciones de Pages CMS). Contents con escritura; Metadata, Checks, Commit
statuses y Email addresses de lectura. Se ensaya primero con una app de ensayo en local
(tareas T029 y T030 de `specs/001-reto-octubre/tasks.md`) y la app definitiva (T036) se
crea con los permisos que salgan del ensayo. Si Pages CMS exige «Administration» con
escritura, se PARA: con ese permiso la app podría cambiar los rulesets de `main` que la
controlan, y el webmaster decide con un ADR nuevo.
Enmienda 2026-12-27 (ADR 0022, D10): la app tampoco tiene «Pull requests» (ni lectura ni
escritura). No impide que fusione PR, que solo pide Contents con escritura; eso lo cubre
el control (D3 del ADR 0022).

## Actualización (2026-12-25): Pages CMS 3.x

Enmienda 2026-12-25 (Pages CMS 3.x). Decisión del webmaster: el panel sigue en el VPS del
centro y se instala la última 3.x estable. Propuesta del planificador, pendiente de su visto
bueno, en el ADR 0021.

- **Versión**: Pages CMS 3.8.1, publicada el 2026-12-24 como `Latest`
  (<https://github.com/hunvreus/pagescms/releases>; el repositorio `pages-cms/pages-cms`
  redirige ahí; consultado el 2026-12-25). La 3.0.0 (2026-12-01) es una reescritura.
- **Base de datos**: SQLite en un fichero dentro de un volumen de Easypanel montado en
  `/data`. La 3.x ya no admite PostgreSQL (CHANGELOG 3.0.0, «Removed: PostgreSQL support»,
  <https://github.com/hunvreus/pagescms/blob/3.8.1/CHANGELOG.md>). Las otras opciones de la
  3.x (libSQL/Turso, Cloudflare D1) son servicios de terceros y se descartan (ADR 0021).
- **Instalación**: no hay imagen Docker oficial; se genera un proyecto con
  `npm create pagescms` que trae un `Dockerfile` y Easypanel lo construye
  (<https://pagescms.org/docs/self-hosting/node/>). Dónde vive ese proyecto: ADR 0021.
- **Por qué en el VPS y no la versión alojada** (decisión del webmaster): no consta quién
  gestiona la versión alojada ni dónde guarda los datos de quienes editan, y exigiría
  instalar en el repositorio del centro una GitHub App ajena con permiso de escritura.
  En el VPS, los datos se quedan en el centro (UE, ADR 0010) y la app es de la organización.
- **Permisos de la GitHub App** (actualización del 2026-11-19): el asistente de la 3.8.1 pide
  Contents (lectura y escritura), Actions (lectura y escritura), Metadata (lectura) y Email
  addresses (lectura); «Administration» con escritura solo con la opción `--templates`, que
  no se usa; no pide «Workflows» (<https://pagescms.org/docs/self-hosting/github-app/> y
  `scripts/setup-github-app.mjs` en la etiqueta 3.8.1). Se mantiene la decisión N2: sin
  «Administration» con escritura, sin «Actions» con escritura y sin «Workflows». Checks y
  Commit statuses ya no los pide; si el ensayo (001-T030) no los necesita, no se dan.
- **Identidad de los commits**: sigue `commit.identity: app` (valor por defecto): «managers'
  commits show their GitHub account; collaborators' commits show the GitHub App»
  (<https://pagescms.org/docs/configuration/settings/>). En el código de 3.8.1 la app solo
  pone nombre y correo de quien edita si `identity` es `user`
  (`src/server/content/entry-editor.ts`). Además del documentado `{userName}` y
  `{userEmail}`, el código tiene el comodín `{user}` (nombre o correo de quien edita,
  `src/lib/commit-message.ts`): tampoco se usa.
- **Fuera de este ADR**: el correo (ADR 0009, actualización del 2026-12-25) y los datos de
  quienes editan (ADR 0010, actualización del 2026-12-25).
