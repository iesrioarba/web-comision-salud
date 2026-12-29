# Contrato: configuración del panel (`.pages.yml`)

**Versión de Pages CMS**: 2.1.8 (ADR 0005). Documentación de referencia:
<https://pagescms.org/docs/configuration/>.
Enmienda 2026-12-25 (Pages CMS 3.x): la versión pasa a **3.8.1** (ADR 0005, actualización
del 2026-12-25; ADR 0021). Documentación consultada el 2026-12-25 en
<https://pagescms.org/docs/configuration/> y en `docs/public/configuration/` de
<https://github.com/hunvreus/pagescms/tree/3.8.1>. Las diferencias con la 2.x que afectan a
este contrato están marcadas con «Enmienda 2026-12-25 (Pages CMS 3.x)».

Este contrato fija **qué** ve y puede hacer la comisión en el panel. La sintaxis exacta
de `.pages.yml` la escribe el implementador contra la documentación de la versión fijada;
lo que no se ha podido comprobar en la documentación está marcado como «comprobar».

## Reglas

1. Todo el texto del panel (etiquetas, descripciones, mensajes de `pattern`) en español,
   claro y sin jerga.
2. Cada campo de [data-model.md](../data-model.md) aparece con la misma clave, el mismo
   carácter obligatorio y, si tiene patrón, el mismo patrón que el esquema JSON. Una
   prueba de coherencia compara `.pages.yml` con `schemas/*.schema.json` (claves,
   obligatorios y valores de los `select`).
3. Los campos *derivados* y *fijos* del modelo NO aparecen en el panel.
4. No hay campos de texto enriquecido (`rich-text`) ni de código: solo `string`, `text`,
   `date`, `select`, `boolean`, `file`, `object`, `reference` y listas. Así no se puede
   meter HTML (principio V).
   Enmienda 2026-12-25 (Pages CMS 3.x): 3.8.1 tiene además `color`, `number`, `image`, `block`,
   `uuid`, `rich-text` y `code`; ninguno se usa. Las descripciones de los campos
   admiten Markdown en línea (negrita, cursiva, código y enlaces https,
   <https://pagescms.org/docs/configuration/fields/>): los textos de este contrato no deben
   llevar `*`, `_`, comillas invertidas ni corchetes, para que se vean tal cual.
5. Commits: `settings.commit.identity: app`. Las plantillas de mensaje siguen los commits
   convencionales en español y **no** usan `{userName}` ni `{userEmail}` (ADR 0010):
   - crear: `docs(contenido): crea {path}`
   - actualizar: `docs(contenido): actualiza {path}`
   - borrar: `docs(contenido): borra {path}`
   - renombrar: `docs(contenido): renombra {oldPath} a {newPath}`
   Enmienda 2026-12-25 (Pages CMS 3.x): `identity: app` sigue siendo el valor por defecto y
   firma con la app los commits de las personas colaboradoras
   (<https://pagescms.org/docs/configuration/settings/>). En la 3.x `commit` también se
   puede poner en cada colección, fichero o fuente de medios: en ningún nivel puede haber
   `identity: user` ni plantillas con `{userName}`, `{userEmail}` o `{user}` (este último no
   está documentado, pero existe en `src/lib/commit-message.ts` de 3.8.1 y da el nombre o el
   correo de quien edita). `allowCustomMessage` no aparece (su valor por defecto es `false`)
   (ADR 0010).
6. Medios: una sola fuente `materiales` con `input: content/materiales`,
   `output: /materiales`, `extensions: [pdf, png, jpg, jpeg]`, `rename: safe`
   (<https://pagescms.org/docs/configuration/media/>).
   Enmienda 2026-12-25 (Pages CMS 3.x): las claves `input`, `output`, `extensions` y
   `rename` siguen en 3.8.1, que documenta también `maxsize` (en la fuente y en el campo,
   múltiplos de 1024): se pone `maxsize: 10MB`, el límite de la decisión 8 del plan; el
   validador sigue mandando.
7. Enmienda 2026-12-25 (Pages CMS 3.x): ninguna clave `actions` en ningún nivel (arriba,
   colecciones, ficheros ni medios). En la 3.x las personas colaboradoras pueden lanzar por
   defecto las acciones configuradas (<https://pagescms.org/docs/guides/actions/>).
8. Enmienda 2026-12-25 (Pages CMS 3.x): `settings.content.merge` se queda en `false` (por
   defecto): al guardar, la 3.x quita del fichero las claves que el formulario no describe
   (<https://pagescms.org/docs/configuration/settings/#content-merging>). Por eso la regla 2
   es obligatoria: toda clave de los esquemas DEBE estar en el panel. Si los comentarios del
   YAML se conservan al guardar: sin confirmar (T030).
9. Enmienda 2026-12-25 (Pages CMS 3.x), aceptada por el webmaster el 2026-12-25 (ADR 0021):
   `settings.config: false`
   oculta el editor de `.pages.yml` en el panel, también a quien administra; así
   `.pages.yml` solo cambia por PR, con la prueba de coherencia (T025)
   (<https://pagescms.org/docs/configuration/settings/>).
   Enmienda 2026-12-27 (ADR 0022, aceptado): la app solo puede cambiar `content/`. `.pages.yml`
   deja de ser ruta admitida para sus commits (D4), y «comprobar» falla con cualquier commit
   directo que toque otra ruta, lo firme quien lo firme: el control mira por qué camino llega
   el commit a `main`, no quién es el autor (D3).

## Entradas de contenido

| Entrada | Tipo Pages CMS | Ruta | Formato | Operaciones |
|---|---|---|---|---|
| «Curso y calendario» | `file` | `content/curso.yml` | `yaml` | Editar |
| «Retos del mes» | `collection` | `content/retos` | `yaml` | Crear, editar (sin borrar: se despublica con `estado`) — comprobar la clave de operaciones en <https://pagescms.org/docs/configuration/content/operations/> |
| «Enlace al Genially» | `file` | `content/sitio.yml` | `yaml` | Editar |

Enmienda 2026-12-25 (Pages CMS 3.x): la clave es `operations`, con `create`, `rename` y
`delete` (<https://pagescms.org/docs/configuration/content/#operations>). Por defecto un
fichero se puede crear y borrar, y una colección permite crear, renombrar y borrar.
- «Retos del mes»: `operations: { delete: false, rename: false }`. Renombrar se quita
  también: el nombre sale de `curso` y `mes`, y `en_curso` guarda la ruta del fichero.
- «Curso y calendario» y «Enlace al Genially»: `operations: false` (solo editar).

### «Retos del mes»

- Nombre de fichero: plantilla `{fields.curso}-{fields.mes}.yml` con el campo de nombre
  oculto (`field: false`, <https://pagescms.org/docs/configuration/content/filename/>).
  Enmienda 2026-12-25 (Pages CMS 3.x): en 3.8.1 `field: false` es el valor por defecto y los
  valores de los campos se pasan a formato de URL (`2026-2027`, `octubre` no cambian).
- Vista de lista: muestra `mes`, `curso`, `nombre` y `estado`.
- Enmienda 2026-12-26 (N5 de la revisión de la PR #69): `view.primary: nombre`. El campo
  principal da el título de cada reto en el editor; sin él, 3.8.1 usa `title`, `name` o
  `label` y, si no hay, el primer campo de texto, que es `curso`, y todos los retos se
  titularían «2026-2027» (<https://pagescms.org/docs/configuration/content/view/>;
  `docs/public/configuration/content/view.md` y `view.primary` en
  `src/shared/configuration-schema.ts`, etiqueta 3.8.1 de
  <https://github.com/hunvreus/pagescms>).
- Campos, en este orden y agrupados como en la web:
  1. `estado` (select, obligatorio, por defecto `borrador`). Etiquetas: «Borrador: no se
     ve en la web» / «Publicado». Descripción: «Marca Publicado solo cuando la comisión
     haya revisado todo el contenido, también lo hecho con IA. Ojo: los borradores se
     ven en el repositorio público de GitHub.»
  2. `curso` (string, obligatorio, patrón `^[0-9]{4}-[0-9]{4}$`, por defecto `2026-2027`,
     mensaje «Escribe el curso así: 2026-2027»).
  3. `mes` (select con los 9 meses).
  4. `nombre`, `objetivo`, `descripcion` (obligatorios; `text` para los largos, con
     `maxlength` del modelo y descripción «Separa los párrafos con una línea en blanco»).
  5. `pasos` (lista de `string`, máx. 10).
  6. `fuentes` (lista de `object` con `titulo` y `url`; descripción: «Obligatorio al
     menos una fuente oficial o científica para publicar»; `url` con patrón `^https://`
     y mensaje «La dirección debe empezar por https://»).
  7. `motriz` (`object`): `nombre`, `descripcion`, `fecha` (date, formato `yyyy-MM-dd`,
     `default: ""`; enmienda 2026-12-25 (Pages CMS 3.x): `default: ""` sigue documentado para
  empezar vacío, <https://pagescms.org/docs/configuration/fields/date/>), `hora` (string, patrón `^([01][0-9]|2[0-3]):[0-5][0-9]$`, mensaje
     «Escribe la hora así: 11:30»), `lugar`, `desde`, `hasta`, `materiales`.
     Descripción del objeto: «Si aún no sabes un dato, déjalo vacío: la web mostrará
     “Por confirmar”.»
  8. `tutoria` (`object`): `nombre`, `descripcion`, `adaptado_por_etapas` (boolean),
     `desde`, `hasta`, `materiales`.
  9. `familia` (`object`): `nombre`, `descripcion`, `desde`, `hasta`, `materiales`.
- `materiales` (lista de `object`, máx. 10). Descripción de la lista: «No subas fotos de
  personas: los carteles e infografías llevan texto, iconos o ilustraciones. PNG y JPG solo para carteles e infografías; el resto de materiales, en
  PDF.» (decisión del webmaster del 2026-11-19). Campos: `titulo`, `tipo` (select),
  `destinatario` (select), `archivo` (file, fuente `materiales`, `extensions: [pdf, png,
  jpg, jpeg]`, carpeta `content/materiales/{curso}-{mes}` si la versión lo permite —
  comprobar (enmienda 2026-12-25 (Pages CMS 3.x): en 3.8.1 la opción es `options.path`,
  «Folder to open first», una ruta fija del repositorio; que admita variables no está
  documentado, <https://pagescms.org/docs/configuration/fields/file/>); descripción: «No subas fotos de personas: los carteles e infografías llevan texto,
  iconos o ilustraciones. Ficha, justificante y
  documento: solo PDF. Cartel e infografía: PDF, PNG o JPG.»), `version_texto` (text;
  descripción «Obligatorio si es una infografía: copia aquí todo su texto, en el mismo
  orden»), `hecho_con_ia` (boolean; descripción «Marca Sí si la imagen se ha hecho con
  ayuda de IA. Solo para carteles e infografías.»; FR-031, ADR 0020).
- **Formato según el tipo**: PNG y JPG solo se admiten si `tipo` es `cartel` o
  `infografia`; en `documento`, `ficha` y `justificante`, solo PDF. El panel NO puede
  imponerlo: la opción `extensions` del campo `file` es fija por campo y no depende del
  valor de otro campo (<https://pagescms.org/docs/configuration/fields/file/>, consultado
  el 2026-11-19). Las defensas son la descripción del campo y el validador
  (`schemas/reto.schema.json` y `scripts/validate-content.js`), que rechaza, por ejemplo,
  una ficha en PNG con un mensaje en español; si pasa, el aviso por correo del ADR 0012.

### «Curso y calendario»

- `curso` (string, patrón como arriba).
- `meses`: lista de 9 `object` con `mes` (`readonly`) y `tema` (string, descripción
  «Déjalo vacío si aún no se ha anunciado»). Comprobar si la lista se puede fijar a 9
  elementos sin añadir ni quitar.
  Enmienda 2026-12-25 (Pages CMS 3.x): `list: { min: 9, max: 9 }` está documentado
  (<https://pagescms.org/docs/configuration/fields/#lists>). Reordenar sigue siendo
  posible: el validador rechaza los meses fuera de orden.
- `en_curso` (`reference` a la colección de retos, `value: "{path}"`,
  `label: "{mes} {curso}: {nombre}"`; descripción «Déjalo vacío si ahora no hay reto en
  curso»).
  Enmienda 2026-12-25 (Pages CMS 3.x): `value` vale `{path}` por defecto y `{mes}`, `{curso}`
  y `{nombre}` son comodines de campo válidos; `{name}` sería el nombre del fichero
  (<https://pagescms.org/docs/configuration/fields/reference/>). La 3.0.0 quitó las opciones
  remotas y creables de `select` y `reference` (CHANGELOG 3.0.0); este contrato no las usa.
- `proximo_mes` (select con los 9 meses; descripción «Solo si no hay reto en curso»).

### «Enlace al Genially»

- `genially.nombre` (string, obligatorio) y `genially.url` (string, obligatorio,
  patrón `^https://`).

## Lo que no se hace en el panel

- Editar `.pages.yml`, plantillas, estilos o código.
- Gestionar personas colaboradoras (solo quien administra el panel).
- Acciones (`actions`) de Pages CMS: no se usan en esta funcionalidad.
- Enmienda 2026-12-25 (Pages CMS 3.x): tocar `.github/`: la 3.x no deja escribir ahí a las
  personas colaboradoras aunque la configuración lo incluya
  (<https://pagescms.org/docs/guides/collaborators/>).

## Comprobación

- Automática: prueba de coherencia `.pages.yml` ↔ esquemas (ADR 0014).
- Manual: escenarios 6 a 9 de [quickstart.md](../quickstart.md).
- Enmienda 2026-12-29 (001-T057, ADR 0022, aceptado): en cada push a `main`, «comprobar»
  revisa también cómo ha llegado cada commit, en `.github/workflows/check-panel-commits.mjs`
  (D1), desde la base de confianza (D2). Un commit directo (un padre), lo firme quien lo
  firme, solo puede tocar `content/` (D4), con ficheros normales (D6) y nombres sin
  caracteres de control (D5); una fusión solo vale si es la de una PR integrada por una
  persona (D3). Lo que guarda la comisión desde el panel es un commit directo: si toca algo
  fuera de `content/`, no se despliega. Las reglas de `main` son dos rulesets (D7, 001-T059).
