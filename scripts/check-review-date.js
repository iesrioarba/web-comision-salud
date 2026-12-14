// Aviso de la revisión anual de la declaración de accesibilidad (FR-027, ADR 0019).
// Lee declaracion.fecha_ultima_revision de LEGAL_DATA_FILE (por defecto src/legal/datos.yml)
// y avisa si la revisión vence en 30 días o menos, o ya venció. Como orden, SIEMPRE
// termina con código 0: nunca bloquea (FR-027).
//
// Uso: node scripts/check-review-date.js [--today AAAA-MM-DD] [--format actions|issue]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { formatDateWithoutWeekday } from '../src/lib/format.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const NEAR_DAYS = 30;
const WARNING_PREFIX = '::warning title=Declaración de accesibilidad::';

// Convierte 'AAAA-MM-DD' en { y, m, d } validando que sea una fecha de calendario real.
function parseIso(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!match) {
    throw new RangeError(`Fecha no válida: ${iso}`);
  }
  const [y, m, d] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() + 1 !== m || date.getUTCDate() !== d) {
    throw new RangeError(`Fecha no válida: ${iso}`);
  }
  return { y, m, d };
}

/**
 * Calcula el estado de la revisión anual. Las fechas son de calendario y se tratan en UTC.
 * El vencimiento es la última revisión más un año natural; si la última revisión es un
 * 29 de febrero, vence el 28 de febrero del año siguiente. El mismo día del vencimiento
 * el estado es 'proxima'; 'vencida' empieza el día siguiente. 'proxima' = faltan 30 días
 * o menos; con 31 o más, 'ok'.
 * @param {string} lastReview Fecha 'AAAA-MM-DD' de la última revisión.
 * @param {string} today Fecha 'AAAA-MM-DD' de hoy.
 * @returns {{ state: 'ok' | 'proxima' | 'vencida', dueDate: string }}
 * @throws {RangeError} Si alguna fecha no es válida.
 */
export function reviewStatus(lastReview, today) {
  const { y, m, d } = parseIso(lastReview);
  const { y: ty, m: tm, d: td } = parseIso(today);
  const leapDay = m === 2 && d === 29;
  const dueDay = leapDay ? 28 : d;
  const pad = (n, size = 2) => String(n).padStart(size, '0');
  const dueDate = `${pad(y + 1, 4)}-${pad(m)}-${pad(dueDay)}`;
  const dueMs = Date.UTC(y + 1, m - 1, dueDay);
  const todayMs = Date.UTC(ty, tm - 1, td);
  const daysLeft = Math.round((dueMs - todayMs) / DAY_MS);
  let state = 'ok';
  if (daysLeft < 0) {
    state = 'vencida';
  } else if (daysLeft <= NEAR_DAYS) {
    state = 'proxima';
  }
  return { state, dueDate };
}

const ISSUE_BODY = [
  'Toca la revisión anual de la declaración de accesibilidad. Marca cada punto al hacerlo:',
  '',
  '- [ ] Revisar la situación de cumplimiento (conforme, parcialmente conforme o no conforme).',
  '- [ ] Revisar el contenido no accesible y los motivos que se declaran.',
  '- [ ] Comprobar que el canal de contacto de accesibilidad sigue funcionando.',
  '- [ ] Revisar los encargados del tratamiento.',
  '- [ ] Comprobar que el flujo programado `revision-declaracion` está activo (GitHub lo desactiva tras 60 días sin actividad en el repositorio) y reactivarlo si hace falta.',
  '- [ ] Cambiar `fecha_ultima_revision` en `src/legal/datos.yml` mediante una PR con el visto bueno de la dirección.',
  '',
  'La guía `docs/guia-paginas-legales.md` explica cómo hacer el cambio.',
].join('\n');

/**
 * Da el mensaje de aviso para un estado.
 * - 'actions': línea `::warning title=Declaración de accesibilidad::...` si el estado es
 *   'proxima' o 'vencida'; cadena vacía si es 'ok'.
 * - 'issue': primera línea el título de la incidencia y el resto el cuerpo (lista con
 *   casillas); cadena vacía si es 'ok'.
 * @param {{ state: 'ok' | 'proxima' | 'vencida', dueDate: string }} status
 * @param {'actions' | 'issue'} format
 * @returns {string}
 */
export function formatReviewMessage(status, format) {
  if (status.state === 'ok') {
    return '';
  }
  const long = formatDateWithoutWeekday(status.dueDate);
  if (format === 'issue') {
    return `Revisión anual de la declaración de accesibilidad (vence el ${long})\n${ISSUE_BODY}`;
  }
  const verb = status.state === 'vencida' ? 'venció' : 'vence';
  return `${WARNING_PREFIX}La revisión anual ${verb} el ${long}`;
}

function readArgs(argv) {
  const args = { today: new Date().toISOString().slice(0, 10), format: 'actions' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--today') {
      args.today = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--format') {
      args.format = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

function main() {
  process.exitCode = 0;
  const { today, format } = readArgs(process.argv.slice(2));
  const file = process.env.LEGAL_DATA_FILE || 'src/legal/datos.yml';
  let message;
  try {
    const data = parse(fs.readFileSync(file, 'utf8'));
    const lastReview = data?.declaracion?.fecha_ultima_revision;
    if (typeof lastReview !== 'string') {
      throw new Error('falta declaracion.fecha_ultima_revision');
    }
    message = formatReviewMessage(reviewStatus(lastReview, today), format);
  } catch (error) {
    if (format === 'issue') {
      return;
    }
    const reason = String(error.message).replace(/\s+/g, ' ');
    message = `${WARNING_PREFIX}No se ha podido leer la fecha de la última revisión (${reason})`;
  }
  if (!message) {
    return;
  }
  process.stdout.write(`${message}\n`);
  if (format !== 'issue' && process.env.GITHUB_STEP_SUMMARY) {
    try {
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${message}\n`);
    } catch {
      // El resumen es un extra: nunca debe hacer fallar la orden.
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch {
    process.exitCode = 0;
  }
}
