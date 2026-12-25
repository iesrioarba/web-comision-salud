# 0010 · Datos personales de quienes editan

- Fecha: 2026-11-11
- Estado: aceptada

## Contexto
La especificación (`specs/001-reto-octubre/spec.md`, «Assumptions») prevé que el acceso
individual de la comisión implica datos mínimos del profesorado que publica, y pide
decidirlo en un ADR en la fase de plan (principio II). Con Pages CMS (ADR 0005), cada
persona colaboradora se guarda en la base de datos del panel, no en `.pages.yml`
(<https://pagescms.org/docs/configuration/collaborators/>).

## Decisión
- Datos que se tratan: el **correo** de cada persona editora (preferiblemente su correo
  institucional) y los datos técnicos de su sesión en el panel. Nada más: ni nombre
  completo obligatorio, ni teléfono, ni datos del alumnado, ni datos de salud.
- Dónde: solo en la base de datos PostgreSQL del panel, en el VPS del centro.
  Enmienda 2026-12-25 (Pages CMS 3.x): con la 3.x es un fichero SQLite en un volumen del
  mismo VPS (ADR 0021); ver «Actualización (2026-12-25)».
  El VPS es de Hostinger. HUECO: confirmar en hPanel que su centro de datos está en la
  UE (pregunta abierta en ESTADO.md).
- Para qué: invitar, identificar y dar permiso de edición. No se usan para otra cosa.
- Historial público: los commits los firma la GitHub App (`commit.identity: app`) y las
  plantillas de mensaje de commit de `.pages.yml` NO DEBEN usar `{userName}` ni
  `{userEmail}` (<https://pagescms.org/docs/configuration/settings/>). Así ningún dato
  de quien edita aparece en el repositorio público.
- Conservación: cuando una persona deja la comisión, se le retira el acceso y se borra
  como colaboradora en el panel. La guía de mantenimiento lo explica.
- La web pública no recoge ningún dato de los visitantes (FR-024): este ADR solo cubre
  el panel.

## Alternativas consideradas
| Opción | Coste | Riesgo |
|---|---|---|
| **Correo individual en el panel del centro** (elegida) | Mínimo dato posible para un acceso individual | Hay que dar de baja a quien se va |
| Una cuenta compartida de la comisión | Ningún dato individual | Prohibido por el principio VIII y por ESTADO.md («sin cuentas compartidas»); no hay trazabilidad |
| Cuentas de GitHub individuales | Sin base de datos propia | Exige cuenta en un tercero a cada docente; descartado en el ADR 0005 |

## Consecuencias
- La base legal y la información a las personas editoras deben revisarse con quien el
  centro designe. HUECO: el webmaster decide si se consulta al DPD (ESTADO.md solo lo exige
  para datos del alumnado).
- La información de privacidad de la web debe mencionar este tratamiento si se publica
  una página de privacidad. HUECO: esa página no está en la especificación 001.

Actualización 2026-11-19: el VPS está en Fráncfort (Alemania), dentro de la UE.

## Actualización (2026-12-25): Pages CMS 3.x

Enmienda 2026-12-25 (Pages CMS 3.x). Lo que la 3.8.1 guarda o muestra de quienes editan y
cambia este ADR (fuentes consultadas el 2026-12-25; código en
<https://github.com/hunvreus/pagescms/tree/3.8.1>):

- **Dónde**: SQLite en el volumen `/data` del servicio del panel en Easypanel, en el VPS de
  Fráncfort (ADR 0021). Nada en Turso, D1 ni la versión alojada.
- **Historial público: sin cambios.** `commit.identity: app` sigue siendo el valor por
  defecto y los commits de las personas colaboradoras los firma la app
  (<https://pagescms.org/docs/configuration/settings/>). Las plantillas NO DEBEN usar
  `{userName}`, `{userEmail}` ni `{user}` (este último no está documentado, pero existe en
  `src/lib/commit-message.ts` y da el nombre o el correo), en ningún nivel (`settings`,
  colecciones, ficheros ni medios), y `commit.allowCustomMessage` se queda en `false` (su
  valor por defecto) para que nadie escriba su nombre en un mensaje de commit.
- **Nombre visible obligatorio (nuevo)**: la primera vez que alguien entra, la 3.x le pide
  confirmar un nombre visible (no vacío, hasta 120 caracteres) y guarda el correo verificado
  (`docs/development/authentication.md`, «Profile confirmation»; tabla `user` en
  `drizzle/0000_wet_overlord.sql`). Esto choca con «ni nombre completo obligatorio»:
  propuesta, que el campo es obligatorio para el panel pero la guía (001-T039) dice que basta
  con el nombre de pila o unas iniciales. Decide el webmaster. **Decidido (2026-12-25)**: el
  webmaster lo acepta; basta con el nombre de pila o unas iniciales (ADR 0021).
- **Foto de perfil (nuevo, opcional)**: se puede subir; se guarda reducida en la base de
  datos (<https://pagescms.org/docs/how-it-works/>). La guía dice que no hace falta.
- **Actividad (nuevo)**: el panel guarda las 50 últimas acciones por rama (crear, editar,
  borrar, subir, invitar) con el nombre de quien las hizo, y las enseña en «Overview» a las
  personas con acceso al proyecto (`docs/features/activity.md`; tabla `activity`). No sale
  del panel ni llega al repositorio.
- **Datos técnicos de la sesión**: la tabla `session` tiene columnas `ip_address` y
  `user_agent` (tabla de Better Auth en `drizzle/0000_wet_overlord.sql`). Si se rellenan:
  sin confirmar; se mira en 001-T030 (H9 de la 002).
- **Borradores locales**: lo que no se ha guardado se queda en el navegador de quien edita
  (<https://pagescms.org/docs/how-it-works/>), no en el VPS.
- **Lista de acceso (nuevo)**: con «Admin → Sign-in access» vacía, cualquiera puede crear una
  cuenta en el panel aunque no vea ningún repositorio
  (<https://pagescms.org/docs/self-hosting/environment-variables/>). Antes de invitar, se
  limita a los correos invitados o al dominio del centro (001-T037), para no guardar datos de
  personas ajenas.
- **Baja**: además de retirarla de «Collaborators», cada persona puede borrar su cuenta desde
  «Account»; se borran su perfil, sesiones y accesos, y la actividad pasada se queda
  (`docs/development/authentication.md`, «Account changes and deletion»).
- Estos datos nuevos (nombre visible, foto, actividad, IP y navegador si se guardan) deben
  constar en la información de privacidad del panel (002-T028) antes de 001-T040.
