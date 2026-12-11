// Valida los datos legales (src/legal/datos.yml) contra schemas/legal.schema.json
// y aplica las reglas entre campos y por momento (FR-023, ADR 0017). En el estreno,
// declaracion.panel_publicado false exime de panel_comprobado y de tratamiento_editores.
// checkLegal devuelve { errors: [{ field, message }], modeApplied }. Los mensajes
// van en español y dicen qué corregir.
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse } from 'yaml';

const SCHEMA_FILE = fileURLToPath(new URL('../schemas/legal.schema.json', import.meta.url));

// Se compila una sola vez, al cargar el módulo.
const ajv = new Ajv2020({ strict: true, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(JSON.parse(fsSync.readFileSync(SCHEMA_FILE, 'utf8')));

// Datos que pueden ser null y que el estreno no admite como null.
const ESTRENO_NOT_NULL = [
  ['centro', 'cif'],
  ['centro', 'direccion_postal'],
  ['centro', 'correo'],
  ['centro', 'web'],
  ['accesibilidad', 'unidad_reclamaciones'],
  ['tratamiento_editores', 'responsable'],
  ['tratamiento_editores', 'base_legal'],
  ['tratamiento_editores', 'encargados'],
];
const PANEL_NOT_NULL = [
  ['tratamiento_editores', 'responsable'],
  ['tratamiento_editores', 'base_legal'],
];

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

function pointerToSegments(pointer) {
  return pointer
    .split('/')
    .slice(1)
    .map((s) => s.replaceAll('~1', '/').replaceAll('~0', '~'));
}

function segmentsToField(segments) {
  let out = '';
  for (const seg of segments) {
    if (/^\d+$/.test(seg)) out += `[${seg}]`;
    else out += out ? `.${seg}` : seg;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Traducción de los errores de Ajv (nunca se compara su texto en inglés)
// ---------------------------------------------------------------------------

const PATTERN_MESSAGES = new Map([
  ['^https://[^\\s]+$', 'La dirección debe empezar por https://'],
  ['^[A-Z0-9]{9}$', 'El CIF debe tener 9 caracteres: letras mayúsculas y cifras, sin espacios.'],
]);

// Devuelve { field, message, priority } o null si el error se ignora.
function translateError(err) {
  const { keyword, params, instancePath, schemaPath } = err;
  if (keyword === 'if') return null;
  const segments = pointerToSegments(instancePath);
  const field = (extra) => segmentsToField(extra === undefined ? segments : [...segments, extra]);
  const named = (message, priority = 1, extra) => ({ field: field(extra), message, priority });

  // Las ramas «null» de los anyOf de «valor o null» no dicen nada útil.
  if (keyword === 'type' && params.type === 'null') return null;
  // El anyOf solo sirve de respaldo si ninguna rama da un error más concreto.
  if (keyword === 'anyOf') return named('El valor no es correcto: escribe un valor válido o null.', 0);

  switch (keyword) {
    case 'required':
      return named('Falta este dato, que es obligatorio.', 1, params.missingProperty);
    case 'additionalProperties':
      return named('Este dato no existe en el formato. Bórralo o revisa cómo está escrito.', 1, params.additionalProperty);
    case 'type':
      // Prioridad máxima: con un tipo incorrecto (null, un número…) el «not» de
      // «pendiente» también falla, y su mensaje no ayuda (revisión del PR #37, H1).
      if (field() === 'accesibilidad.canal_contacto') {
        return named('El canal de contacto no puede estar pendiente: indica un correo o una dirección web.', 4);
      }
      return named(
        {
          string: 'Escribe un texto.',
          array: 'Debe ser una lista.',
          object: 'Debe ser un grupo de datos.',
          boolean: 'Elige true o false.',
          integer: 'Escribe un número entero.',
        }[params.type] ?? 'El valor no tiene el formato esperado.',
        4,
      );
    case 'enum':
      return named(`Elige uno de estos valores: ${params.allowedValues.join(', ')}.`);
    case 'const':
      return named(`El valor debe ser exactamente: ${params.allowedValue}.`);
    case 'maxLength':
      return named(`El texto es demasiado largo: máximo ${params.limit} caracteres.`);
    case 'minLength':
      return named(params.limit <= 1 ? 'No puede quedar vacío.' : `Escribe al menos ${params.limit} caracteres.`);
    case 'format':
      return params.format === 'email'
        ? named('Escribe una dirección de correo que exista, así: nombre@dominio.es', 2)
        : named('Escribe una fecha que exista, así: 2026-11-16.', 2);
    case 'minItems':
      return named(
        params.limit === 1
          ? 'La lista no puede quedar vacía: añade un elemento o escribe null.'
          : `Añade al menos ${params.limit} elementos.`,
      );
    case 'maxItems':
      return named(`Hay demasiados elementos: el máximo es ${params.limit}.`);
    case 'not':
      if (schemaPath.endsWith('/not')) {
        return named('No escribas la palabra «pendiente»: si el dato falta, escribe null y la web avisará de que falta confirmarlo.', 3);
      }
      return named('El valor no es correcto.');
    case 'pattern':
      if (params.pattern === '\\S') return named('No puede quedar vacío.');
      if (PATTERN_MESSAGES.has(params.pattern)) return named(PATTERN_MESSAGES.get(params.pattern), 3);
      return named('El texto no tiene el formato esperado.');
    default:
      return named('El valor no es correcto.');
  }
}

// Un error por campo: gana el más específico (mayor prioridad); a igualdad, el primero.
function translateAll(ajvErrors) {
  const byField = new Map();
  for (const err of ajvErrors ?? []) {
    const t = translateError(err);
    if (!t) continue;
    const previous = byField.get(t.field);
    if (!previous || t.priority > previous.priority) byField.set(t.field, t);
  }
  const all = [...byField.values()];
  // El error genérico de un anyOf sobra si hay otro más concreto dentro de él.
  return all.filter(
    (t) =>
      t.priority > 0 ||
      !all.some((o) => o !== t && (o.field.startsWith(`${t.field}.`) || o.field.startsWith(`${t.field}[`))),
  );
}

// ---------------------------------------------------------------------------
// Reglas entre campos y por momento
// ---------------------------------------------------------------------------

// name y content tienen que ser atributos propios (precedidos de un espacio): data-name
// no cuenta. Los comentarios HTML se quitan antes de buscar (revisión del PR #37, H2).
const HAS_NOINDEX = /<meta\b[^>]*\sname\s*=\s*["']robots["'][^>]*\scontent\s*=\s*["'][^"']*noindex[^"']*["'][^>]*>/i;
const HAS_NOINDEX_REVERSED = /<meta\b[^>]*\scontent\s*=\s*["'][^"']*noindex[^"']*["'][^>]*\sname\s*=\s*["']robots["'][^>]*>/i;
const HTML_COMMENT = /<!--[\s\S]*?(?:-->|$)/g;

export function hasNoindex(html) {
  const withoutComments = html.replace(HTML_COMMENT, '');
  return HAS_NOINDEX.test(withoutComments) || HAS_NOINDEX_REVERSED.test(withoutComments);
}

const MADRID_DATE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Madrid',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Día de calendario de Madrid para un instante dado.
 * @param {Date} [date] Instante (por defecto, ahora).
 * @returns {string} 'AAAA-MM-DD'.
 */
export function todayInMadrid(date = new Date()) {
  const parts = Object.fromEntries(MADRID_DATE.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * Valida los datos legales ya analizados (claves en snake_case).
 * @param {unknown} data Contenido del YAML.
 * @param {{ mode: 'base' | 'panel' | 'estreno', today: string, homeHtml: string | null }} options
 *   `today` es 'AAAA-MM-DD'; `homeHtml` es la portada compilada o null.
 * @returns {{ errors: { field: string, message: string }[], modeApplied: string }}
 */
export function checkLegal(data, { mode = 'base', today, homeHtml = null } = {}) {
  // Sin noindex en la portada compilada, la web ya está en producción: se exige el estreno.
  const modeApplied = homeHtml !== null && !hasNoindex(homeHtml) ? 'estreno' : mode;

  validate(data);
  const schemaErrors = translateAll(validate.errors);
  const errors = schemaErrors.map(({ field, message }) => ({ field, message }));
  const failed = new Set(schemaErrors.map((e) => e.field));
  const seen = new Set(failed);
  const add = (field, message) => {
    if (seen.has(field)) return;
    seen.add(field);
    errors.push({ field, message });
  };
  // Las reglas solo se aplican a valores que ya pasan el esquema.
  const hasSchemaError = (field) =>
    [...failed].some((f) => f === field || f.startsWith(`${field}.`) || f.startsWith(`${field}[`));

  if (!isObject(data)) return { errors, modeApplied };

  const declaracion = isObject(data.declaracion) ? data.declaracion : {};
  const preparacion = declaracion.fecha_preparacion;
  const revision = declaracion.fecha_ultima_revision;
  const preparacionOk = typeof preparacion === 'string' && !hasSchemaError('declaracion.fecha_preparacion');
  const revisionOk = typeof revision === 'string' && !hasSchemaError('declaracion.fecha_ultima_revision');

  if (preparacionOk && revisionOk && preparacion > revision) {
    add('declaracion.fecha_preparacion', 'La fecha de preparación no puede ser posterior a la de la última revisión.');
  }
  if (revisionOk && typeof today === 'string' && revision > today) {
    add('declaracion.fecha_ultima_revision', 'La fecha de la última revisión no puede estar en el futuro.');
  }

  // Estreno sin panel (2026-12-10): con panel_publicado false no se exigen ni la comprobación
  // del panel ni los datos del tratamiento de editores. Si es true o no pasa el esquema, se exigen.
  const panelNotInUse = declaracion.panel_publicado === false;
  const estrenoNotNull = panelNotInUse ? ESTRENO_NOT_NULL.filter(([section]) => section !== 'tratamiento_editores') : ESTRENO_NOT_NULL;
  const notNull = modeApplied === 'estreno' ? estrenoNotNull : modeApplied === 'panel' ? PANEL_NOT_NULL : [];
  for (const [section, key] of notNull) {
    if (isObject(data[section]) && data[section][key] === null) {
      add(`${section}.${key}`, `Rellena este dato: ${modeApplied === 'estreno' ? 'para el estreno' : 'para dar acceso al panel'} no puede quedar en null.`);
    }
  }
  if (modeApplied === 'estreno') {
    if (declaracion.en_revision === true) {
      add('declaracion.en_revision', 'Para el estreno la declaración no puede estar en revisión: escribe false cuando esté revisada.');
    }
    if (!panelNotInUse && declaracion.panel_comprobado === null) {
      add('declaracion.panel_comprobado', 'Para el estreno hay que comprobar la accesibilidad del panel: escribe la fecha de la comprobación.');
    }
  }

  return { errors, modeApplied };
}

// ---------------------------------------------------------------------------
// Orden de terminal
// ---------------------------------------------------------------------------

async function readHome() {
  try {
    return await fs.readFile(path.join(process.env.OUTPUT_DIR || '_site', 'index.html'), 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

if (import.meta.main) {
  const file = process.env.LEGAL_DATA_FILE || 'src/legal/datos.yml';
  const args = process.argv.slice(2);
  const mode = args.includes('--estreno') ? 'estreno' : args.includes('--panel') ? 'panel' : 'base';

  let errors;
  let modeApplied = mode;
  let data;
  let problem = null;
  try {
    data = parse(await fs.readFile(file, 'utf8'));
  } catch (err) {
    problem = err.code === 'ENOENT'
      ? 'Falta el fichero.'
      : 'El fichero no se puede leer: revisa que el texto tenga el formato correcto.';
  }
  if (problem) {
    errors = [{ field: '', message: problem }];
  } else {
    ({ errors, modeApplied } = checkLegal(data, {
      mode,
      today: todayInMadrid(),
      homeHtml: await readHome(),
    }));
  }

  if (errors.length > 0) {
    for (const e of errors) console.error(`${file} · ${e.field}: ${e.message}`);
    process.exitCode = 1;
  } else {
    console.log(`Datos legales correctos (${modeApplied})`);
  }
}
