import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

// Prueba de coherencia entre `.pages.yml` (panel Pages CMS 3.8.1) y `schemas/*.schema.json`.
// Contrato: specs/001-reto-octubre/contracts/panel-pages-cms.md (reglas 1 a 9). Los campos se
// sacan de los esquemas recorriéndolos: no hay listas de campos copiadas a mano, así que un
// cambio en un esquema rompe esta prueba hasta que se actualice el panel.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PAGES_FILE = new URL('../../.pages.yml', import.meta.url);

function readJson(name) {
  return JSON.parse(fs.readFileSync(new URL(`../../schemas/${name}`, import.meta.url), 'utf8'));
}

// Devuelve la configuración, o null si `.pages.yml` no existe (las pruebas fallan por aserción).
function loadConfig() {
  if (!fs.existsSync(PAGES_FILE)) return null;
  return parse(fs.readFileSync(PAGES_FILE, 'utf8'));
}

const config = loadConfig();

function requireConfig() {
  assert.ok(config, `No existe .pages.yml en la raíz del repositorio (${ROOT})`);
  return config;
}

// ---------------------------------------------------------------------------
// Recorrido de los esquemas
// ---------------------------------------------------------------------------

const EMPTY_BRANCH = ['', null];

function isEmptyBranch(node) {
  return Array.isArray(node?.enum) && node.enum.length === EMPTY_BRANCH.length
    && node.enum.every((value, i) => value === EMPTY_BRANCH[i]);
}

// Resuelve `$ref` y quita la rama `vacio` de los `anyOf`, dejando la rama no vacía.
function resolve(node, defs) {
  if (node.$ref) {
    const name = node.$ref.replace('#/$defs/', '');
    assert.ok(defs[name], `El esquema no tiene $defs.${name}`);
    return resolve(defs[name], defs);
  }
  if (node.anyOf) {
    const rest = node.anyOf.filter((branch) => !isEmptyBranch(resolve(branch, defs)));
    return rest.length === 1 ? resolve(rest[0], defs) : { ...node, anyOf: rest };
  }
  return node;
}

// Lista las propiedades de un esquema de objeto, a cualquier profundidad.
function schemaFields(objectSchema, defs, prefix = '') {
  const required = objectSchema.required ?? [];
  return Object.entries(objectSchema.properties ?? {}).map(([key, raw]) => {
    const node = resolve(raw, defs);
    const isList = node.type === 'array';
    const item = isList ? resolve(node.items, defs) : node;
    return {
      key,
      path: `${prefix}${key}`,
      required: required.includes(key),
      isList,
      list: isList ? node : null,
      item,
      children: item.type === 'object' ? schemaFields(item, defs, `${prefix}${key}.`) : null,
    };
  });
}

function loadSchemaFields(name) {
  const schema = readJson(name);
  return schemaFields(schema, schema.$defs ?? {});
}

// ---------------------------------------------------------------------------
// Utilidades del panel
// ---------------------------------------------------------------------------

function asArray(value) {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function contentEntries(cfg) {
  return asArray(cfg.content);
}

function findEntry(cfg, entryPath) {
  return contentEntries(cfg).find((entry) => entry.path === entryPath);
}

function mediaSources(cfg) {
  return asArray(cfg.media);
}

function patternRegex(pattern) {
  if (pattern === undefined || pattern === null) return undefined;
  return typeof pattern === 'string' ? pattern : pattern.regex;
}

function selectValues(field) {
  return asArray(field.options?.values).map((v) => (v !== null && typeof v === 'object' ? v.value : v));
}

function listOptions(field) {
  return field.list !== null && typeof field.list === 'object' ? field.list : {};
}

// Todos los campos del panel (de las colecciones, los ficheros y los objetos), con su ruta.
function allPanelFields(cfg) {
  const result = [];
  const visit = (fields, prefix) => {
    for (const field of asArray(fields)) {
      result.push({ ...field, fullPath: `${prefix}${field.name}` });
      if (field.fields) visit(field.fields, `${prefix}${field.name}.`);
    }
  };
  for (const entry of contentEntries(cfg)) visit(entry.fields, `${entry.path}:`);
  return result;
}

// Recorre todo el YAML: llama a visit(clave, valor, ruta) por cada clave y a visit(null, valor, ruta)
// por cada elemento de lista.
function walkAll(node, visit, route = '') {
  if (Array.isArray(node)) {
    node.forEach((item, i) => {
      visit(null, item, `${route}[${i}]`);
      walkAll(item, visit, `${route}[${i}]`);
    });
  } else if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      visit(key, value, `${route}.${key}`);
      walkAll(value, visit, `${route}.${key}`);
    }
  }
}

// Quita saltos de línea y espacios repetidos que mete el YAML al plegar un texto.
function normalize(text) {
  return typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : text;
}

// ---------------------------------------------------------------------------
// Comparación campo a campo entre un esquema y el panel
// ---------------------------------------------------------------------------

// Campos cuyo tipo de panel no sale del esquema JSON (el esquema solo ve una cadena con patrón).
const TYPE_EXCEPTIONS = { en_curso: 'reference', archivo: 'file' };
const ALLOWED_TYPES = ['string', 'text', 'date', 'select', 'boolean', 'file', 'object', 'reference'];

function expectedTypes(field) {
  if (TYPE_EXCEPTIONS[field.key]) return [TYPE_EXCEPTIONS[field.key]];
  if (field.item.enum) return ['select'];
  if (field.item.type === 'object') return ['object'];
  if (field.item.type === 'boolean') return ['boolean'];
  if (field.item.type === 'string' && field.item.format === 'date') return ['date'];
  if (field.item.type === 'string') return ['string', 'text'];
  return [`(tipo de esquema sin correspondencia: ${field.item.type})`];
}

// Devuelve la lista de problemas (cadenas) al comparar los campos del esquema con los del panel.
function compareFields(schemaList, panelFields, where) {
  const problems = [];
  const panel = asArray(panelFields);

  for (const field of schemaList) {
    const label = `${where}: «${field.path}»`;
    const match = panel.find((p) => p.name === field.key);
    if (!match) {
      problems.push(`${label} está en el esquema y falta en el panel`);
      continue;
    }

    const types = expectedTypes(field);
    if (!types.includes(match.type)) {
      problems.push(`${label} debería ser de tipo ${types.join(' o ')} y es ${match.type}`);
    }

    if ((match.required === true) !== field.required) {
      problems.push(`${label} es ${field.required ? 'obligatorio' : 'opcional'} en el esquema y el panel dice required: ${match.required}`);
    }

    // Listas: las listas del esquema son listas del panel, con el mismo máximo y mínimo.
    if (field.isList) {
      if (!match.list) {
        problems.push(`${label} es una lista en el esquema y el panel no tiene list`);
      } else {
        const opts = listOptions(match);
        if (opts.max !== field.list.maxItems) {
          problems.push(`${label}: list.max es ${opts.max} y maxItems del esquema es ${field.list.maxItems}`);
        }
        if (opts.min !== field.list.minItems) {
          problems.push(`${label}: list.min es ${opts.min} y minItems del esquema es ${field.list.minItems}`);
        }
      }
    } else if (match.list) {
      problems.push(`${label} no es una lista en el esquema y el panel le pone list`);
    }

    // Patrón y longitud máxima: solo existen en los campos de texto del panel.
    if (['string', 'text'].includes(match.type)) {
      const expectedPattern = field.item.pattern;
      const actualPattern = patternRegex(match.pattern);
      if (actualPattern !== expectedPattern) {
        problems.push(`${label}: el patrón del panel es ${JSON.stringify(actualPattern)} y el del esquema ${JSON.stringify(expectedPattern)}`);
      }
      if (match.options?.maxlength !== field.item.maxLength) {
        problems.push(`${label}: options.maxlength es ${match.options?.maxlength} y maxLength del esquema es ${field.item.maxLength}`);
      }
    }

    // Los enum son select con exactamente los mismos valores.
    if (field.item.enum) {
      const values = selectValues(match);
      if (JSON.stringify(values) !== JSON.stringify(field.item.enum)) {
        problems.push(`${label}: los valores del select son ${JSON.stringify(values)} y los del enum ${JSON.stringify(field.item.enum)}`);
      }
    }

    if (field.children) {
      problems.push(...compareFields(field.children, match.fields, `${where}: «${field.path}»`));
    }
  }

  // Inversa: ningún campo del panel que no esté en el esquema (derivados y fijos).
  for (const p of panel) {
    if (!schemaList.some((field) => field.key === p.name)) {
      problems.push(`${where}: el panel tiene «${p.name}» y no está en el esquema (¿derivado o fijo?)`);
    }
  }
  return problems;
}

// Las tres entradas del contrato, con su esquema.
const ENTRIES = [
  { schema: 'reto.schema.json', path: 'content/retos', label: 'Retos del mes', type: 'collection' },
  { schema: 'curso.schema.json', path: 'content/curso.yml', label: 'Curso y calendario', type: 'file' },
  { schema: 'sitio.schema.json', path: 'content/sitio.yml', label: 'Enlace al Genially', type: 'file' },
];

function entryByLabel(cfg, label) {
  return contentEntries(cfg).find((entry) => entry.label === label);
}

// Busca un campo por ruta con puntos dentro de los campos de una entrada (sin índices de lista).
function panelField(entry, dottedPath) {
  let fields = entry.fields;
  let found;
  for (const name of dottedPath.split('.')) {
    found = asArray(fields).find((f) => f.name === name);
    if (!found) return undefined;
    fields = found.fields;
  }
  return found;
}

// ---------------------------------------------------------------------------
// Pruebas
// ---------------------------------------------------------------------------

describe('.pages.yml: entradas de contenido', () => {
  it('existe .pages.yml y se puede leer como YAML', () => {
    requireConfig();
    assert.equal(typeof config, 'object', '.pages.yml debe ser un objeto YAML');
  });

  for (const entry of ENTRIES) {
    it(`la entrada «${entry.label}» existe con su ruta, su tipo y formato yaml`, () => {
      const cfg = requireConfig();
      const found = findEntry(cfg, entry.path);
      assert.ok(found, `No hay ninguna entrada con path ${entry.path}`);
      assert.equal(found.label, entry.label, `label de ${entry.path}`);
      assert.equal(found.type, entry.type, `type de ${entry.path}`);
      assert.equal(found.format, 'yaml', `format de ${entry.path}`);
    });

    it(`los campos de «${entry.label}» coinciden con ${entry.schema}`, () => {
      const cfg = requireConfig();
      const found = findEntry(cfg, entry.path);
      assert.ok(found, `No hay ninguna entrada con path ${entry.path}`);
      const problems = compareFields(loadSchemaFields(entry.schema), found.fields, entry.label);
      assert.deepEqual(problems, [], `Diferencias entre el panel y el esquema:\n${problems.join('\n')}`);
    });
  }

  it('solo hay tres entradas de contenido', () => {
    const cfg = requireConfig();
    assert.equal(contentEntries(cfg).length, ENTRIES.length, 'Entradas de content');
  });
});

describe('.pages.yml: tipos de campo permitidos (sin HTML ni código)', () => {
  it('ningún campo es rich-text ni code', () => {
    const cfg = requireConfig();
    const bad = allPanelFields(cfg).filter((f) => ['rich-text', 'code'].includes(f.type));
    assert.deepEqual(bad.map((f) => f.fullPath), [], 'Campos rich-text o code');
  });

  it('todos los campos son de un tipo permitido', () => {
    const cfg = requireConfig();
    const fields = allPanelFields(cfg);
    assert.ok(fields.length > 0, 'El panel no tiene campos');
    const bad = fields.filter((f) => !ALLOWED_TYPES.includes(f.type));
    assert.deepEqual(bad.map((f) => `${f.fullPath} (${f.type})`), [], `Tipos permitidos: ${ALLOWED_TYPES.join(', ')}`);
  });
});

describe('.pages.yml: commits', () => {
  it('settings.commit.identity es app', () => {
    const cfg = requireConfig();
    assert.equal(cfg.settings?.commit?.identity, 'app');
  });

  it('las plantillas de mensaje son las del contrato', () => {
    const cfg = requireConfig();
    assert.deepEqual(cfg.settings?.commit?.templates, {
      create: 'docs(contenido): crea {path}',
      update: 'docs(contenido): actualiza {path}',
      delete: 'docs(contenido): borra {path}',
      rename: 'docs(contenido): renombra {oldPath} a {newPath}',
    });
  });

  it('settings.commit.allowCustomMessage no está activado', () => {
    const cfg = requireConfig();
    assert.ok(cfg.settings?.commit, 'No hay settings.commit');
    assert.notEqual(cfg.settings.commit.allowCustomMessage, true);
  });

  it('en ningún nivel hay identity: user, allowCustomMessage: true ni marcadores de persona', () => {
    const cfg = requireConfig();
    const problems = [];
    walkAll(cfg, (key, value, route) => {
      if (key === 'identity' && value === 'user') problems.push(`${route}: identity: user`);
      if (key === 'allowCustomMessage' && value === true) problems.push(`${route}: allowCustomMessage: true`);
      if (typeof value === 'string') {
        for (const token of ['{userName}', '{userEmail}', '{user}']) {
          if (value.includes(token)) problems.push(`${route}: usa ${token}`);
        }
      }
    });
    assert.deepEqual(problems, []);
  });
});

describe('.pages.yml: ajustes y acciones', () => {
  it('no hay ninguna clave actions en ningún nivel', () => {
    const cfg = requireConfig();
    const routes = [];
    walkAll(cfg, (key, value, route) => {
      if (key === 'actions') routes.push(route);
    });
    assert.deepEqual(routes, [], 'Claves actions encontradas');
  });

  it('settings.content.merge no está activado', () => {
    const cfg = requireConfig();
    const merge = cfg.settings?.content?.merge;
    assert.ok(merge === undefined || merge === false, `settings.content.merge es ${merge}`);
  });

  it('settings.config es false (el editor de .pages.yml queda oculto)', () => {
    const cfg = requireConfig();
    assert.equal(cfg.settings?.config, false);
  });
});

describe('.pages.yml: operaciones', () => {
  it('«Retos del mes» no se puede borrar ni renombrar', () => {
    const cfg = requireConfig();
    const entry = entryByLabel(cfg, 'Retos del mes');
    assert.ok(entry, 'No existe «Retos del mes»');
    assert.equal(entry.operations?.delete, false, 'operations.delete');
    assert.equal(entry.operations?.rename, false, 'operations.rename');
  });

  for (const label of ['Curso y calendario', 'Enlace al Genially']) {
    it(`«${label}» solo se puede editar (operations: false)`, () => {
      const cfg = requireConfig();
      const entry = entryByLabel(cfg, label);
      assert.ok(entry, `No existe «${label}»`);
      assert.equal(entry.operations, false);
    });
  }
});

describe('.pages.yml: «Retos del mes»', () => {
  it('el nombre del fichero sale de curso y mes, con el campo de nombre oculto', () => {
    const cfg = requireConfig();
    const entry = findEntry(cfg, 'content/retos');
    assert.ok(entry, 'No existe «Retos del mes»');
    const filename = entry.filename;
    const template = typeof filename === 'string' ? filename : filename?.template;
    assert.equal(template, '{fields.curso}-{fields.mes}.yml');
    if (typeof filename === 'object') {
      assert.ok(filename.field === undefined || filename.field === false, 'filename.field debe estar oculto (false)');
    }
  });

  it('la vista de lista muestra mes, curso, nombre y estado', () => {
    const cfg = requireConfig();
    const entry = findEntry(cfg, 'content/retos');
    assert.ok(entry, 'No existe «Retos del mes»');
    assert.deepEqual(entry.view?.fields, ['mes', 'curso', 'nombre', 'estado']);
  });

  it('estado: por defecto borrador, con etiquetas y descripción del contrato', () => {
    const cfg = requireConfig();
    const field = panelField(findEntry(cfg, 'content/retos') ?? {}, 'estado');
    assert.ok(field, 'No existe el campo estado');
    assert.equal(field.default, 'borrador');
    assert.deepEqual(field.options?.values, [
      { value: 'borrador', label: 'Borrador: no se ve en la web' },
      { value: 'publicado', label: 'Publicado' },
    ]);
    assert.equal(
      normalize(field.description),
      'Marca Publicado solo cuando la comisión haya revisado todo el contenido, también lo hecho con IA. Ojo: los borradores se ven en el repositorio público de GitHub.',
    );
  });

  it('los mensajes de patrón de curso, hora y url de las fuentes son los del contrato', () => {
    const cfg = requireConfig();
    const retos = findEntry(cfg, 'content/retos') ?? {};
    const messages = {
      curso: 'Escribe el curso así: 2026-2027',
      'motriz.hora': 'Escribe la hora así: 11:30',
      'fuentes.url': 'La dirección debe empezar por https://',
    };
    for (const [route, message] of Object.entries(messages)) {
      const field = panelField(retos, route);
      assert.ok(field, `No existe el campo ${route}`);
      assert.equal(field.pattern?.message, message, `Mensaje de patrón de ${route}`);
    }
    assert.equal(panelField(retos, 'curso')?.default, '2026-2027', 'curso por defecto');
  });

  it('las descripciones de fuentes, motriz y de los campos de material son las del contrato', () => {
    const cfg = requireConfig();
    const retos = findEntry(cfg, 'content/retos') ?? {};
    const expected = {
      fuentes: 'Obligatorio al menos una fuente oficial o científica para publicar',
      motriz: 'Si aún no sabes un dato, déjalo vacío: la web mostrará “Por confirmar”.',
      'motriz.materiales.version_texto': 'Obligatorio si es una infografía: copia aquí todo su texto, en el mismo orden',
      'motriz.materiales.hecho_con_ia': 'Marca Sí si la imagen se ha hecho con ayuda de IA. Solo para carteles e infografías.',
    };
    for (const [route, description] of Object.entries(expected)) {
      const field = panelField(retos, route);
      assert.ok(field, `No existe el campo ${route}`);
      assert.equal(normalize(field.description), description, `Descripción de ${route}`);
    }
  });

  // Los tres bloques llevan la lista de materiales; se comprueba en los tres.
  // Contrato (M3, M6): «No subas fotos de personas». T025 decía «de los retos»; mandan el contrato y T027.
  const MATERIALES_DESCRIPTION = 'No subas fotos de personas: los carteles e infografías llevan texto, iconos o ilustraciones. PNG y JPG solo para carteles e infografías; el resto de materiales, en PDF.';
  const ARCHIVO_DESCRIPTION = 'No subas fotos de personas: los carteles e infografías llevan texto, iconos o ilustraciones. Ficha, justificante y documento: solo PDF. Cartel e infografía: PDF, PNG o JPG.';

  for (const block of ['motriz', 'tutoria', 'familia']) {
    it(`${block}.materiales: descripción con el aviso de no subir fotos de personas`, () => {
      const cfg = requireConfig();
      const field = panelField(findEntry(cfg, 'content/retos') ?? {}, `${block}.materiales`);
      assert.ok(field, `No existe ${block}.materiales`);
      assert.equal(normalize(field.description), MATERIALES_DESCRIPTION);
      assert.ok(normalize(field.description).includes('No subas fotos de personas'));
      assert.ok(normalize(field.description).includes('PNG y JPG solo para carteles e infografías'));
    });

    it(`${block}.materiales.archivo: fichero de la fuente materiales con pdf, png, jpg y jpeg`, () => {
      const cfg = requireConfig();
      const field = panelField(findEntry(cfg, 'content/retos') ?? {}, `${block}.materiales.archivo`);
      assert.ok(field, `No existe ${block}.materiales.archivo`);
      assert.equal(field.type, 'file');
      assert.equal(field.options?.media, 'materiales');
      assert.deepEqual(field.options?.extensions, ['pdf', 'png', 'jpg', 'jpeg']);
      assert.equal(normalize(field.description), ARCHIVO_DESCRIPTION);
      assert.ok(normalize(field.description).includes('No subas fotos de personas'));
    });
  }
});

describe('.pages.yml: «Curso y calendario»', () => {
  it('meses es una lista fija de 9 y el mes es de solo lectura', () => {
    const cfg = requireConfig();
    const curso = findEntry(cfg, 'content/curso.yml');
    assert.ok(curso, 'No existe «Curso y calendario»');
    const meses = panelField(curso, 'meses');
    assert.ok(meses, 'No existe el campo meses');
    assert.equal(listOptions(meses).min, 9, 'list.min');
    assert.equal(listOptions(meses).max, 9, 'list.max');
    assert.equal(panelField(curso, 'meses.mes')?.readonly, true, 'meses.mes debe ser readonly');
    assert.equal(
      normalize(panelField(curso, 'meses.tema')?.description),
      'Déjalo vacío si aún no se ha anunciado',
    );
  });

  it('en_curso es una referencia a la colección de retos', () => {
    const cfg = requireConfig();
    const curso = findEntry(cfg, 'content/curso.yml') ?? {};
    const retos = findEntry(cfg, 'content/retos');
    assert.ok(retos?.name, 'La colección de retos necesita name');
    const field = panelField(curso, 'en_curso');
    assert.ok(field, 'No existe el campo en_curso');
    assert.equal(field.type, 'reference');
    assert.equal(field.options?.collection, retos.name);
    assert.equal(field.options?.value, '{path}');
    assert.equal(field.options?.label, '{mes} {curso}: {nombre}');
    assert.equal(normalize(field.description), 'Déjalo vacío si ahora no hay reto en curso');
  });

  it('proximo_mes avisa de que solo vale si no hay reto en curso', () => {
    const cfg = requireConfig();
    const field = panelField(findEntry(cfg, 'content/curso.yml') ?? {}, 'proximo_mes');
    assert.ok(field, 'No existe el campo proximo_mes');
    assert.equal(normalize(field.description), 'Solo si no hay reto en curso');
  });
});

describe('.pages.yml: medios', () => {
  it('hay una sola fuente de medios, materiales, con las extensiones del contrato', () => {
    const cfg = requireConfig();
    const sources = mediaSources(cfg);
    assert.equal(sources.length, 1, 'Número de fuentes de medios');
    const [source] = sources;
    assert.equal(source.name, 'materiales');
    assert.equal(source.input, 'content/materiales');
    assert.equal(source.output, '/materiales');
    assert.deepEqual(source.extensions, ['pdf', 'png', 'jpg', 'jpeg']);
    assert.equal(source.rename, 'safe');
  });

  it('la fuente materiales limita cada fichero a 10MB', () => {
    const cfg = requireConfig();
    assert.equal(mediaSources(cfg)[0]?.maxsize, '10MB');
  });
});

// ---------------------------------------------------------------------------
// Endurecimiento del panel (001-T054: hallazgos N1, N2, N3 y N5 de la PR #69)
// ---------------------------------------------------------------------------

describe('.pages.yml: «Retos del mes», vista de lista', () => {
  it('la columna principal de la vista es nombre (view.primary)', () => {
    const cfg = requireConfig();
    const entry = findEntry(cfg, 'content/retos');
    assert.ok(entry, 'No existe «Retos del mes»');
    assert.equal(entry.view?.primary, 'nombre', 'view.primary de «Retos del mes»');
  });
});

describe('.pages.yml: campos de fecha', () => {
  // Sin `default: ""`, Pages CMS 3.8.1 rellena la fecha con la de hoy al crear una entrada.
  it('todo campo date lleva default vacío y options.format yyyy-MM-dd', () => {
    const cfg = requireConfig();
    const dates = allPanelFields(cfg).filter((f) => f.type === 'date');
    assert.ok(dates.length > 0, 'El panel no tiene campos date');
    const problems = [];
    for (const f of dates) {
      if (f.default !== '') problems.push(`${f.fullPath}: default debe ser "" y es ${JSON.stringify(f.default)}`);
      if (f.options?.format !== 'yyyy-MM-dd') {
        problems.push(`${f.fullPath}: options.format debe ser yyyy-MM-dd y es ${JSON.stringify(f.options?.format)}`);
      }
    }
    assert.deepEqual(problems, []);
  });
});

describe('.pages.yml: opciones que cambian el valor o el formato guardado', () => {
  it('ningún campo lleva options.multiple, hidden: true ni default: true en un boolean', () => {
    const cfg = requireConfig();
    const problems = [];
    for (const f of allPanelFields(cfg)) {
      if (f.options && typeof f.options === 'object' && 'multiple' in f.options) {
        problems.push(`${f.fullPath}: options.multiple (con cualquier valor) guarda una lista y rompe el esquema`);
      }
      if (f.hidden === true) problems.push(`${f.fullPath}: hidden: true`);
      if (f.type === 'boolean' && f.default === true) problems.push(`${f.fullPath}: boolean con default: true`);
    }
    assert.deepEqual(problems, []);
  });

  it('readonly solo aparece en meses.mes de «Curso y calendario»', () => {
    const cfg = requireConfig();
    const problems = [];
    for (const f of allPanelFields(cfg)) {
      if ('readonly' in f && f.fullPath !== 'content/curso.yml:meses.mes') {
        problems.push(`${f.fullPath}: readonly (${JSON.stringify(f.readonly)}) solo se admite en meses.mes`);
      }
    }
    assert.deepEqual(problems, []);
  });
});

// ---------------------------------------------------------------------------
// Lista blanca de claves por nivel (una clave mal escrita impide cargar la configuración)
// ---------------------------------------------------------------------------
// Fuente: Pages CMS, etiqueta 3.8.1 (commit f47d048e5ac1ebc1fc42a07887598b18e1f490fe).
// Las listas son literales copiadas a mano; no se importa nada de Pages CMS ni zod.
//
// src/shared/configuration-schema.ts (3.8.1), niveles ESTRICTOS (`.strict()`: una clave
// desconocida impide cargar la configuración):
//   raíz (l. 1156-1242), settings (l. 1185-1234), settings.commit.templates (l. 220-243),
//   medios (l. 269-363), entrada de content (l. 762-1004), content[].view (l. 814-935),
//   content[].view.default (l. 899-926), content[].operations (l. 435-453),
//   content[].filename en forma de objeto (l. 403-432), content[].create,
//   campos (l. 458-644), pattern en forma de objeto, list en forma de objeto (l. 380-400).
// Niveles que NO son estrictos (Zod descarta o acepta claves desconocidas sin error):
//   settings.content y settings.commit (l. 1198-1228), commit de medios y de entradas
//   (l. 342-352 y 986-996), y `options` de cada campo (l. 619: `.loose()`).
//   Aquí se aplica igualmente la lista de claves documentada: una errata ahí no daría
//   error en Pages CMS, pero la clave no haría nada.
// Las `options` de cada tipo de campo no están en el esquema (son sueltas): se toman de
//   docs/public/configuration/fields/{string,text,select,date,boolean,file,reference,object}.md
//   (3.8.1, apartado «Options»).
// Otras fuentes de 3.8.1: docs/public/configuration/settings.md (settings),
//   docs/public/configuration/content/view.md (view).

const KEYS = {
  raiz: ['hide', 'i18n', 'media', 'content', 'components', 'actions', 'settings'],
  settings: ['cache', 'config', 'hide', 'content', 'commit'],
  'settings.content': ['merge'],
  commit: ['templates', 'allowCustomMessage', 'identity'],
  'commit.templates': ['create', 'update', 'delete', 'rename'],
  media: ['input', 'output', 'path', 'extensions', 'categories', 'rename', 'commit', 'name', 'label', 'icon', 'maxsize', 'actions'],
  entry: [
    'name', 'label', 'icon', 'description', 'type', 'path', 'large', 'create', 'operations', 'filename', 'exclude',
    'view', 'format', 'delimiters', 'i18n', 'localized', 'subfolders', 'fields', 'list', 'commit', 'actions',
  ],
  'entry.create': ['label'],
  operations: ['create', 'rename', 'delete'],
  filename: ['template', 'field'],
  view: ['layout', 'checkChildren', 'foldersFirst', 'node', 'fields', 'primary', 'sort', 'search', 'default'],
  'view.default': ['search', 'sort', 'order'],
  field: [
    'name', 'type', 'list', 'collapsible', 'hidden', 'readonly', 'required', 'pattern', 'options', 'blocks', 'blockKey',
    'label', 'description', 'component', 'default', 'localized', 'fields',
  ],
  pattern: ['regex', 'message'],
  list: ['min', 'max', 'collapsible'],
};

const OPTION_KEYS = {
  string: ['minlength', 'maxlength'],
  text: ['minlength', 'maxlength'],
  select: ['values', 'multiple', 'min', 'max', 'placeholder'],
  date: ['time', 'timezone', 'format', 'min', 'max', 'step'],
  boolean: [],
  file: ['media', 'path', 'multiple', 'unique', 'rename', 'maxsize', 'categories', 'extensions'],
  reference: ['collection', 'value', 'label', 'search', 'multiple', 'min', 'max'],
  object: [],
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Añade un problema por cada clave de `obj` que no esté en `allowed`.
function checkKeys(obj, allowed, route, problems) {
  if (!isPlainObject(obj)) return;
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) problems.push(`${route}: clave desconocida ${key}`);
  }
}

function checkCommit(commit, route, problems) {
  checkKeys(commit, KEYS.commit, route, problems);
  checkKeys(commit?.templates, KEYS['commit.templates'], `${route}.templates`, problems);
}

function checkField(field, route, problems) {
  checkKeys(field, KEYS.field, route, problems);
  if (isPlainObject(field.pattern)) checkKeys(field.pattern, KEYS.pattern, `${route}.pattern`, problems);
  if (isPlainObject(field.list)) checkKeys(field.list, KEYS.list, `${route}.list`, problems);
  if (isPlainObject(field.options)) {
    if (OPTION_KEYS[field.type]) {
      checkKeys(field.options, OPTION_KEYS[field.type], `${route}.options`, problems);
    } else {
      problems.push(`${route}.options: tipo ${field.type} sin lista de opciones conocida`);
    }
  }
  asArray(field.fields).forEach((child) => checkField(child, `${route}.${child.name}`, problems));
}

describe('.pages.yml: claves permitidas por nivel (Pages CMS 3.8.1)', () => {
  it('la raíz, settings y los commits solo usan claves conocidas', () => {
    const cfg = requireConfig();
    const problems = [];
    checkKeys(cfg, KEYS.raiz, 'raíz', problems);
    if (isPlainObject(cfg.settings)) {
      checkKeys(cfg.settings, KEYS.settings, 'settings', problems);
      checkKeys(cfg.settings.content, KEYS['settings.content'], 'settings.content', problems);
      checkCommit(cfg.settings.commit, 'settings.commit', problems);
    }
    assert.deepEqual(problems, []);
  });

  it('cada fuente de medios solo usa claves conocidas', () => {
    const cfg = requireConfig();
    const problems = [];
    mediaSources(cfg).forEach((source) => {
      const route = `media.${source.name}`;
      checkKeys(source, KEYS.media, route, problems);
      if (isPlainObject(source.commit)) checkCommit(source.commit, `${route}.commit`, problems);
    });
    assert.deepEqual(problems, []);
  });

  it('cada entrada de content solo usa claves conocidas', () => {
    const cfg = requireConfig();
    const problems = [];
    for (const entry of contentEntries(cfg)) {
      const route = entry.name ?? entry.path;
      checkKeys(entry, KEYS.entry, route, problems);
      checkKeys(entry.create, KEYS['entry.create'], `${route}.create`, problems);
      if (isPlainObject(entry.operations)) checkKeys(entry.operations, KEYS.operations, `${route}.operations`, problems);
      if (isPlainObject(entry.filename)) checkKeys(entry.filename, KEYS.filename, `${route}.filename`, problems);
      checkKeys(entry.view, KEYS.view, `${route}.view`, problems);
      checkKeys(entry.view?.default, KEYS['view.default'], `${route}.view.default`, problems);
      if (isPlainObject(entry.commit)) checkCommit(entry.commit, `${route}.commit`, problems);
      if (isPlainObject(entry.list)) checkKeys(entry.list, KEYS.list, `${route}.list`, problems);
    }
    assert.deepEqual(problems, []);
  });

  it('cada campo y sus options solo usan claves conocidas según su tipo', () => {
    const cfg = requireConfig();
    const problems = [];
    for (const entry of contentEntries(cfg)) {
      const route = entry.name ?? entry.path;
      asArray(entry.fields).forEach((field) => checkField(field, `${route}.${field.name}`, problems));
    }
    assert.deepEqual(problems, []);
  });

  it('una clave desconocida se detecta y el mensaje dice la ruta', () => {
    const problems = [];
    checkField({ name: 'motriz', type: 'object', fields: [{ name: 'fecha', type: 'date', requird: true }] }, 'retos.motriz', problems);
    assert.deepEqual(problems, ['retos.motriz.fecha: clave desconocida requird']);
  });
});
