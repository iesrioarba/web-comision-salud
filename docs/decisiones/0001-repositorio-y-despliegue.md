# 0001 · Repositorio y despliegue

- Fecha: 2026-11-05
- Estado: aceptada

## Contexto
La web debe sobrevivir a la marcha de quien la programa. Otros profesores del centro
quieren usar GitHub para sus propios proyectos. Se aloja en una VPS con Easypanel.

## Decisión
- Un único repositorio público, `web-comision-salud`, en la organización GitHub
  `iesrioarba`. Sin copias: es la única fuente de verdad. Se fija en el perfil
  personal del desarrollador.
- La organización es del IES Río Arba (GitHub Customer Agreement, firmado con
  autorización escrita de la dirección). La administran cuentas personales, con un
  mínimo de dos propietarios. Nunca se comparten inicios de sesión; el buzón
  webmaster solo es el correo de contacto.
- Un equipo por proyecto (`comision-salud` con rol Write en este repositorio),
  permisos base «No permission» y solo los propietarios crean repositorios.
- Despliegue: GitHub Actions valida y, si pasa, llama al «Deployment Trigger» de
  Easypanel. El Auto Deploy de Easypanel queda desactivado.
- El hola mundo (HTML estático con nginx) es provisional y no condiciona la
  tecnología, que se decide en la fase 4.

## Consecuencias
- Todo lo que se sube es público: nunca datos personales ni secretos.
- Nunca se despliega código que no pase las comprobaciones.
- El relevo del webmaster se hace añadiendo a la persona nueva como propietaria y
  quitando a la anterior, sin pasar contraseñas.

## Enmienda (2026-12-18): el aviso a Easypanel tolera fallos transitorios
- Motivo: el paso «Avisar a Easypanel» de `desplegar` falló dos veces en `main` con el
  código 28 de curl, «Connection timed out after 30002 milliseconds» (ejecuciones del
  2026-12-16 y del 2026-12-18, primer intento, con ejecutores en regiones
  distintas; la repetición del 2026-12-18 funcionó). El mensaje indica que el
  tiempo se agotó antes de completar la conexión (DNS, TCP o TLS); el registro no dice
  cuál de ellas, ni si falla el ejecutor o el servidor.
- Cambio: tiempo límite de conexión de 10 s y de 60 s por intento (curl los reinicia
  en cada intento); hasta 2 reintentos con 20 s de espera, solo ante lo que `--retry`
  considera transitorio (tiempo agotado y HTTP 408, 429, 500, 502, 503 y 504; no la
  conexión rechazada). Al terminar se escribe el código de curl, el código HTTP, el
  tiempo de conexión y el total.
- Seguridad: el repositorio es público, así que se descarta la salida de errores de
  curl (nombra el host) y solo se escriben códigos y tiempos. Si fallan todos los
  intentos, el paso sigue fallando en rojo; no hay `continue-on-error`.
  `permissions: {}` no cambia.
- Un reintento puede llegar a Easypanel aunque el primer aviso sí hubiera llegado (la
  respuesta se pierde, la petición no). Easypanel compila el `HEAD` de `main` (ADR 0007),
  pero no está comprobado cómo trata dos avisos seguidos.

## Enmienda (2026-12-29): el aviso descargará la imagen comprobada (ADR 0023)
- Motivo: hallazgo M1 de la revisión de la PR #73. Easypanel compila el `HEAD` de `main` cuando
  recibe el aviso, que puede no ser el commit comprobado.
- Cambio (ADR 0023, aceptado el 2026-12-29): Actions publica en GitHub Container Registry la
  imagen que ha probado, con la etiqueta `sha-<SHA>` y la etiqueta móvil `produccion`; Easypanel
  pasa a la fuente «Docker Image» con `produccion` y el mismo aviso hace que la descargue. El
  aviso sigue igual (tiempos límite y reintentos de la enmienda del 2026-12-18); el trabajo
  `desplegar` pasa a depender de `publicar`.
- **Hasta que se haga 001-T065, nada cambia**: Easypanel sigue compilando desde GitHub
  (`main`) al recibir el aviso. Antes van 001-T060 a T064 (datos previos, flujo, paquete y
  ensayo en un servicio aparte).
