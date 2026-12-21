# Guía de las páginas legales

Esta guía explica cómo mantener las tres páginas legales de la web: la declaración de accesibilidad, el aviso legal y la privacidad. Está escrita para quien no programa y quizá acaba de llegar al cargo de webmaster del centro.

Cómo leerla:

- Los pasos van numerados. En cada paso, «Verás…» dice qué tiene que salir. Si no sale, para y no sigas.
- Las palabras técnicas se explican la primera vez que aparecen.
- A las personas se las nombra por su cargo: webmaster del centro, dirección, DPD (delegado de protección de datos) y quienes gestionan el VPS (el servidor donde está la web).
- Los nombres de los botones de GitHub están en inglés, tal como los verás en pantalla.

## 1. Empieza aquí si eres el nuevo webmaster

GitHub es la web donde se guarda el código y los textos de esta web. Easypanel es el panel desde el que se maneja el servidor. Hay que tener acceso a los dos.

1. Crea tu propia cuenta de GitHub. No uses la cuenta de otra persona ni una cuenta compartida.
2. Activa la verificación en dos pasos. Es una regla del centro: antes de hacerte propietario, el otro propietario comprueba que tu cuenta la tiene activada (un segundo control, además de la contraseña, que evita que alguien entre con tu cuenta).
   1. Pulsa tu foto de perfil y entra en «Settings».
   2. Entra en «Password and authentication».
   3. Pulsa «Enable two-factor authentication» y sigue las instrucciones.
   4. Guarda los códigos de recuperación en un sitio seguro y marca «I have saved my recovery codes».
   - Verás que, al entrar en tu cuenta, GitHub te pide el segundo control además de la contraseña.
3. Pide a otro propietario («Owner») de la organización `iesrioarba` que te haga propietario. Mientras tengas el cargo de webmaster, eres propietario de la organización: el papel va con el cargo. Así podrás cambiar la variable `MANTENEDORES_WEB` y dar acceso a quien venga después. Lo hace así el otro propietario:
   1. Pulsa su foto de perfil y entra en «Organizations».
   2. Entra en la organización.
   3. Entra en «People» y pulsa «Invite member».
   4. Escribe tu usuario de GitHub y pulsa «Invite».
   5. En el papel en la organización, elige propietario («Owner») y pulsa «Send invitation».
   - Si ya eras miembro de la organización, no hace falta invitarte: otro propietario te cambia el papel a propietario desde la lista de personas de la organización (en «People»).
4. Si te han invitado, te llega un correo con un enlace de invitación. Púlsalo para unirte. La invitación caduca a los siete días: si caduca, pide que te la envíen otra vez.
   - Verás la organización `iesrioarba` en tu lista de «Organizations».
5. Pide a quienes gestionan el VPS que te den acceso al proyecto en Easypanel.
   - Verás el proyecto de la web al entrar en Easypanel con tu cuenta.
6. Pide que pongan tu cuenta de GitHub en la variable `MANTENEDORES_WEB`, o hazlo tú si ya tienes permiso. Explicación en el apartado 9. Así la incidencia de la revisión anual te llegará a ti.
7. Lee dos ficheros del repositorio: `ESTADO.md` (en qué punto está el proyecto y qué queda por hacer) y `AGENTS.md` (las reglas del proyecto). Se abren pulsando su nombre en la lista de ficheros de la página principal del repositorio.
   - Verás el texto del fichero en pantalla.
8. Pide a la dirección la delegación escrita para dar el visto bueno a los textos legales (apartado 5). Hazlo antes de cambiar nada.

## 2. Quién puede cambiar estas páginas

- Las cambia el webmaster del centro, por cargo. No importa quién sea la persona: importa el cargo.
- Si el webmaster deja el cargo o no está disponible, las cambia quien la dirección nombre webmaster. Esa persona usa su propia cuenta de GitHub, dentro de la organización `iesrioarba`.
- La comisión no las cambia. Tampoco desde el panel de edición: las páginas legales no se editan en el panel.
- Ninguna cuenta se comparte.

### Cuando cambia el webmaster

Al llegar la nueva persona, hay que quitar el acceso a la anterior. Es parte del relevo, no es opcional.

1. Otro propietario de la organización `iesrioarba` le quita el papel de propietario, o la saca de la organización. Se hace desde la lista de personas de la organización («People»). Busca la opción de cambiar su papel o de quitarla de la organización.
2. Quienes gestionan el VPS le quitan el acceso a Easypanel.
3. Su cuenta sale de `MANTENEDORES_WEB` y entra la de la nueva persona (apartado 9).
   - Verás que la persona anterior ya no aparece como propietaria, ni en `MANTENEDORES_WEB`.

## 3. Cambiar un dato o un texto desde la web de GitHub

No hace falta terminal. Todo se hace en el navegador. La rama principal, `main`, está protegida: no se puede cambiar directamente. Por eso el cambio va siempre a una rama nueva. Una rama es una copia de trabajo donde pruebas el cambio sin tocar la web publicada. Una PR (pull request) es la petición de pasar ese cambio a la web.

1. Entra en el repositorio de la web en GitHub, con tu cuenta.
2. Abre el fichero que quieres cambiar (el apartado 4 dice cuál) pulsando su nombre en la lista de carpetas.
   - Verás el contenido del fichero.
3. Pulsa el icono del lápiz «Edit file», arriba a la derecha del fichero.
   - Verás el fichero convertido en un cuadro de texto que puedes cambiar.
4. Haz el cambio. Cambia solo lo necesario.
5. Si quieres ver cómo queda un texto, pulsa la pestaña «Preview».
   - Verás una vista previa del texto. Con los ficheros `.yml` no hace falta.
6. Pulsa el botón «Commit changes...».
   - Verás un cuadro (diálogo) para describir el cambio.
7. Escribe una descripción corta del cambio, en español. Por ejemplo: «docs: actualiza la fecha de la última revisión».
8. En el cuadro, elige la opción de crear una rama nueva y empezar una pull request. No elijas guardar directamente en `main`.
9. Pulsa el botón final «Propose changes».
   - Verás una página para abrir la PR.
10. Pulsa «Create pull request».
    - Verás la PR creada, con su número. Las comprobaciones empiezan solas.
11. Antes de integrar, sigue el apartado 5 (visto bueno) y el apartado 6 (verde o rojo).

## 4. Qué fichero tocar

Los datos y los textos de las páginas legales están en la carpeta `src/legal/`.

| Qué quieres cambiar | Fichero |
|---|---|
| Un dato (CIF, dirección, correo, fechas, situación, contenido no accesible, canal de contacto…) | `src/legal/datos.yml` |
| Un texto de la declaración de accesibilidad | `src/legal/declaracion-accesibilidad.md` |
| Un texto del aviso legal | `src/legal/aviso-legal.md` |
| Un texto de la privacidad | `src/legal/privacidad.md` |

Reglas para los datos (`src/legal/datos.yml`):

- Antes del estreno, si un dato todavía no está confirmado, escribe `null`: la web muestra «Pendiente de confirmar».
- Después del estreno no se puede dejar ningún dato en `null`, salvo `panel_comprobado` y los de `tratamiento_editores` mientras el panel no esté en uso. Si queda alguno, las comprobaciones saldrán en rojo (lo vigila `scripts/check-legal.js`, que tras el estreno aplica las reglas de `--estreno`).
- El canal de contacto de accesibilidad no puede quedar nunca en `null`.
- Nunca escribas la palabra «pendiente» como valor.
- Respeta las comillas y la sangría (los espacios al principio de cada línea). Cambia solo lo que va después de los dos puntos.

Reglas para los textos (los ficheros `.md`):

- Cambia la prosa, es decir, las frases normales.
- No toques lo que va entre dobles llaves, como `{{ … }}`, ni entre llave y porcentaje, como `{% … %}`. Son huecos que la web rellena sola con los datos.
- No cambies las líneas de encabezado que empiezan por `## {{ … }}`. Son los títulos de cada apartado.
- Si cambias el texto de una página, cambia también `actualizado` al principio del fichero. Se escribe entre comillas, con año-mes-día: `actualizado: "2027-01-15"`.

Lo que no se toca desde aquí:

- Los títulos, los encabezados y las frases fijas están en `src/lib/texts.js`. Cambiarlos obliga a cambiar también `tests/unit/texts.test.js`. Eso lo hace quien programa. Si hace falta, pídeselo.

### Actualización del estreno

Antes del estreno de la web (cuando se quita el aviso de que aún no está anunciada), hay que actualizar la declaración con el resultado de las comprobaciones a mano de la primera funcionalidad (001-T047). Eso se hace en la tarea 002-T031 y consiste en lo siguiente.

1. Mira el resultado de las comprobaciones a mano (teclado, lector de pantalla, móvil, materiales). Está en `ESTADO.md` o en la PR de cierre de esa tarea.
2. En `src/legal/datos.yml`:
   1. Pon `situacion` según ese resultado (`totalmente-conforme`, `parcialmente-conforme` o `no-conforme`).
   2. Pon `en_revision` en `false`.
   3. Pon `fecha_situacion` y `fecha_ultima_revision` en la fecha de esta actualización, que tiene que ser posterior a la de las comprobaciones.
   4. Deja `contenido_no_accesible` al día: quita lo que ya se ha revisado y deja lo que sigue sin serlo.
   5. No debe quedar ningún `null`, salvo `panel_comprobado` y los datos de `tratamiento_editores`, que siguen en `null` mientras `panel_publicado` sea `false`.
3. Cambia `actualizado` en cada página cuyo texto cambie.
4. Abre la PR como en el apartado 3 y sigue los apartados 5 y 6.
   - Verás que las comprobaciones pasan, incluida la del estreno, que no admite ningún dato pendiente.

## 5. El visto bueno

Antes de la primera publicación y de cada cambio de contenido, el texto necesita el visto bueno de la dirección del centro. No hace falta para cambios solo de diseño o de formato.

1. Comprueba que tienes la delegación escrita de la dirección. Se da una sola vez y vale para todos los textos legales. Si llegas nuevo al cargo y no la tienes, pídela antes de dar ningún visto bueno. Sin ella, no lo des.
2. En la PR, escribe un comentario con este formato exacto, cambiando las fechas:

   `Visto bueno del webmaster del centro, por delegación de la dirección (correo del AAAA-MM-DD), AAAA-MM-DD`

   La primera fecha es la del correo de la delegación. La segunda es la de hoy. No pongas nombres ni datos personales: se nombra por el cargo.
   - Verás tu comentario en la conversación de la PR.
3. Si el cambio toca el tratamiento de datos de quienes editan (el responsable, la base legal o los encargados), consulta además al DPD antes de publicarlo. Anota en la PR que se ha consultado. Hasta entonces, esos datos se quedan en `null` y la web muestra «Pendiente de confirmar».

## 6. Verde o rojo

Cada PR pasa unas comprobaciones automáticas. Tienen que salir bien antes de integrar.

1. Abre la PR y entra en la pestaña «Checks».
   - Verás la lista de comprobaciones. Con una marca verde, han pasado. Con una cruz roja, han fallado. Con un círculo amarillo, siguen en marcha: espera.
2. Si todas están en verde, y ya tienes el visto bueno del apartado 5, puedes pasar a integrar (más abajo).
3. Si alguna sale en rojo, no integres. Mira qué ha fallado:
   1. Entra en la pestaña «Actions» del repositorio.
   2. En la barra lateral, pulsa el flujo que ha fallado.
   3. Abre la ejecución fallida (la más reciente, con la cruz roja).
   4. Abre el trabajo («job») que falla.
      - Verás sus pasos. Los pasos que fallan se abren solos y muestran el mensaje de error.
4. Lee el mensaje. Si es un error claro de tu cambio (por ejemplo, una fecha con formato incorrecto o una comilla que falta), corrígelo en la misma rama de la PR. Para eso, antes de abrir el fichero, elige esa rama en el selector de ramas del repositorio. Abre el fichero, edítalo y, al guardar, deja el cambio en esa misma rama (no crees otra). Las comprobaciones se repiten solas.
5. Si no entiendes el mensaje, no integres. Pide ayuda a quien programa y copia el mensaje de error en tu petición.

Una comprobación que avisa de que la revisión anual está próxima o vencida es un aviso, no un fallo: no bloquea nada.

### Integrar

Integrar es pasar el cambio de la PR a `main`, y de ahí a la web publicada.

1. Antes de integrar, alguien distinto de quien hizo el cambio revisa la PR (la regla FR-024 pide una revisión independiente).
2. Comprueba que todo está en verde (arriba) y que el visto bueno está anotado (apartado 5).
3. En la PR, pulsa el botón «Merge pull request». En este proyecto se integra con «merge commit», no con «squash». Si el botón no se muestra así, abre su desplegable y elige «Create a merge commit».
4. Pulsa «Confirm merge».
   - Verás que la PR aparece como integrada («Merged»).
5. Entra en la pestaña «Actions». La ejecución de `main` tiene que salir en verde: es la que publica la web. Si sale en rojo, sigue los pasos de arriba y pide ayuda a quien programa.

## 7. Revisión anual

La declaración de accesibilidad se revisa una vez al año. Un mes antes de que se cumpla el año desde la última revisión, se abre sola una incidencia en el repositorio, asignada a las cuentas de `MANTENEDORES_WEB`. Una incidencia («issue») es una tarea con casillas en GitHub. Lleva la etiqueta `revision-declaracion`.

1. Entra en la pestaña «Issues» del repositorio y abre la incidencia con la etiqueta `revision-declaracion`.
   - Verás una lista de casillas.
2. Haz cada punto de la lista y marca su casilla:
   1. Revisar la situación de cumplimiento (conforme, parcialmente conforme o no conforme).
   2. Revisar el contenido no accesible y los motivos que se declaran.
   3. Comprobar que el canal de contacto de accesibilidad sigue funcionando.
   4. Revisar los encargados del tratamiento.
   5. Comprobar que el flujo programado `revision-declaracion` está activo (apartado 8) y reactivarlo si GitHub lo desactivó.
   6. Cambiar `fecha_ultima_revision` en `src/legal/datos.yml` mediante una PR con el visto bueno de la dirección.
3. Actualiza `src/legal/datos.yml` con lo que haya cambiado en la revisión. Pon `fecha_ultima_revision` en la fecha de hoy, entre comillas (`"2027-12-01"`). Si cambia `situacion`, cambia también `fecha_situacion`. Y `en_revision` debe quedar en `false`: después del estreno, `true` hace fallar las comprobaciones.
4. Abre la PR como en el apartado 3, pide el visto bueno (apartado 5) y comprueba el verde (apartado 6).
5. Cuando la PR esté integrada, cierra la incidencia: ábrela y pulsa «Close issue».
   - Verás la incidencia en la lista de cerradas, y no se abrirá otra hasta el año siguiente.

Si queda una incidencia abierta, el flujo no abre otra. Ciérrala siempre al terminar.

## 8. Recordatorio fuera de GitHub

El aviso de la revisión anual lo envía un flujo automático (un trabajo que GitHub ejecuta solo, cada semana). Pero hay una regla de GitHub: «In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days.» Dicho en sencillo: si en un repositorio público pasan 60 días sin actividad, GitHub apaga los flujos programados. Entonces el aviso deja de llegar y nadie se entera.

Por eso no te fíes solo del aviso. Anota en el calendario del centro (no en GitHub) dos recordatorios:

- La revisión anual de la declaración, un mes antes de que se cumpla el año de la última revisión (la fecha está en `fecha_ultima_revision` de `src/legal/datos.yml`).
- Al empezar cada trimestre, comprobar que el flujo `revision-declaracion` está activo.

Cómo se mira si está activo, y cómo se reactiva:

1. Entra en el repositorio y pulsa la pestaña «Actions».
2. En la barra lateral izquierda, pulsa el flujo «Revisión anual de la declaración» (su fichero es `revision-declaracion.yml`).
   - Si aparece el botón «Enable workflow», el flujo está desactivado.
   - Si no aparece, está activo.
3. Si está desactivado, pulsa «Enable workflow».
   - Verás que el botón desaparece.
4. Apunta en el calendario la fecha en que lo has comprobado.

## 9. La variable `MANTENEDORES_WEB`

Es una variable del repositorio que dice a quién se asigna la incidencia de la revisión anual.

- Formato: `cuenta1,cuenta2`. Cuentas de GitHub separadas por comas, sin espacios y sin `@`.
- Lo normal es una sola cuenta: la de quien mantiene la web. Entonces solo se escribe esa, sin coma.
- Cámbiala cuando la dirección nombre a otra persona webmaster. Quita la cuenta de la persona anterior y pon la de la nueva (relevo completo: apartado 2, «Cuando cambia el webmaster»).

Cómo cambiarla:

1. Entra en el repositorio y pulsa «Settings».
2. En la barra lateral, entra en «Secrets and variables» y luego en «Actions».
3. Abre la pestaña «Variables».
   - Verás la lista de variables del repositorio.
4. Si `MANTENEDORES_WEB` ya existe, pulsa la variable o su icono de editar, cambia el valor y guarda.
5. Si no existe, pulsa «New repository variable». En «Name» escribe `MANTENEDORES_WEB`, en «Value» las cuentas y pulsa «Add variable».
   - Verás `MANTENEDORES_WEB` en la lista, con su valor.

Si la variable está vacía o no existe, la incidencia se abre igualmente, pero sin asignar a nadie.

## 10. Traefik: que el proxy no guarde las visitas

Traefik es el programa («proxy») que recibe las visitas antes de que lleguen a la web. Está en Easypanel. Por defecto puede guardar la IP, la página y el navegador de cada visita. Eso no está permitido en esta web. Ya está desactivado (decisión en el ADR 0018), pero una actualización o un reinicio de Traefik puede volver a activarlo sin que nadie se dé cuenta.

Hay que comprobarlo tras cada actualización o reinicio de Traefik en Easypanel. Si no tienes acceso al servidor, pídeselo a quienes gestionan el VPS. Lo que se comprueba:

1. El valor de `TRAEFIK_ACCESSLOG` dentro del contenedor del proxy es `false`.
   - Verás `false`. Si ves `true`, está guardando las visitas: avisa ya a quienes gestionan el VPS para que lo cambien.
2. Haz una visita a la web y mira los registros del proxy. El recuento de peticiones registradas tiene que ser 0.
   - Verás que no aparece ninguna línea de visita nueva. Si aparecen líneas con la dirección IP o la página visitada, el proxy guarda las visitas: avisa ya a quienes gestionan el VPS.
3. Anota en `ESTADO.md` la fecha de la comprobación y el resultado. No escribas direcciones IP, dominios ni identificadores del servidor.

## 11. Contenido de quien no puede usar el panel

Esto se aplica solo cuando el panel de edición esté en uso. Hoy no lo está: si el panel todavía no está publicado, salta este apartado.

Cuando el panel esté en uso, alguien de la comisión puede no poder usarlo por un problema de accesibilidad. Esa persona puede enviar su contenido por el canal de contacto de accesibilidad de la declaración.

1. Cuando llegue ese contenido, apunta la fecha en que ha llegado al canal.
2. Publícalo en un máximo de 5 días lectivos desde esa fecha. Los días lectivos son los del calendario escolar de Aragón: no cuentan sábados, domingos, festivos ni vacaciones escolares.
   - Verás el contenido publicado en la web antes de que acabe el quinto día lectivo.
