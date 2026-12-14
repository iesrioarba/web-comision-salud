import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { formatDateWithoutWeekday } from '../../src/lib/format.js';
import { reviewStatus, formatReviewMessage } from '../../scripts/check-review-date.js';

// Fechas inventadas. No se usa src/legal/datos.yml ni la fecha real (AGENTS.md).
//
// Decisiones que fijan estas pruebas (T019, ADR 0019, FR-027):
// - Vencimiento = última revisión + 1 año natural.
// - Si la última revisión es un 29 de febrero, vence el 28 de febrero del año siguiente.
// - El mismo día del vencimiento el estado es 'proxima' (aún no ha pasado); 'vencida'
//   empieza el día siguiente. 'proxima' = faltan 30 días o menos; 31 días -> 'ok'.
// - formatReviewMessage en modo 'actions': 'proxima' y 'vencida' dan una línea
//   `::warning title=Declaración de accesibilidad::...`; 'ok' da cadena vacía.
// - Como orden, la salida (stdout) es siempre la de formatReviewMessage, y SIEMPRE sale
//   con código 0. Con GITHUB_STEP_SUMMARY escribe lo mismo en ese fichero (modo actions).
// - Si no puede leer el fichero de datos: modo 'actions' emite por stdout un `::warning`
//   que lo dice; modo 'issue' no escribe nada (no se abre incidencia por un fallo de lectura).
// - Modo 'issue' (para que el flujo T021 no use `${{ }}` dentro de scripts): si toca
//   avisar, stdout = primera línea el título, resto el cuerpo (línea 2 vacía no obligatoria);
//   si es 'ok', stdout vacío. El flujo decide por si la salida está vacía y usa
//   `head -n 1` y `tail -n +2`.
// - Sin --format, el modo por defecto es 'actions'.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPT = path.join(ROOT, 'scripts', 'check-review-date.js');

const LAST_REVIEW = '2026-01-10';
const DUE = '2027-01-10';
const WARNING_PREFIX = '::warning title=Declaración de accesibilidad::';

function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

describe('reviewStatus', () => {
  it('100 días tras la revisión: ok', () => {
    const s = reviewStatus(LAST_REVIEW, addDays(LAST_REVIEW, 100));
    assert.equal(s.state, 'ok');
    assert.equal(s.dueDate, DUE);
  });

  it('334 días (faltan 31): ok', () => {
    const today = addDays(LAST_REVIEW, 334);
    assert.equal(addDays(today, 31), DUE);
    assert.equal(reviewStatus(LAST_REVIEW, today).state, 'ok');
  });

  it('335 días (faltan 30): proxima', () => {
    assert.equal(reviewStatus(LAST_REVIEW, addDays(LAST_REVIEW, 335)).state, 'proxima');
  });

  it('340 días: proxima', () => {
    const s = reviewStatus(LAST_REVIEW, addDays(LAST_REVIEW, 340));
    assert.equal(s.state, 'proxima');
    assert.equal(s.dueDate, DUE);
  });

  it('el mismo día del vencimiento: proxima', () => {
    assert.equal(reviewStatus(LAST_REVIEW, DUE).state, 'proxima');
  });

  it('el día siguiente al vencimiento: vencida', () => {
    assert.equal(reviewStatus(LAST_REVIEW, '2027-01-11').state, 'vencida');
  });

  it('400 días: vencida', () => {
    const s = reviewStatus(LAST_REVIEW, addDays(LAST_REVIEW, 400));
    assert.equal(s.state, 'vencida');
    assert.equal(s.dueDate, DUE);
  });

  it('última revisión el 29 de febrero: vence el 28 de febrero del año siguiente', () => {
    const s = reviewStatus('2028-02-29', '2028-06-01');
    assert.equal(s.dueDate, '2029-02-28');
    assert.equal(s.state, 'ok');
    assert.equal(reviewStatus('2028-02-29', '2029-02-28').state, 'proxima');
    assert.equal(reviewStatus('2028-02-29', '2029-03-01').state, 'vencida');
  });

  it('una fecha no válida lanza RangeError', () => {
    assert.throws(() => reviewStatus('no-es-fecha', '2026-12-01'), RangeError);
    assert.throws(() => reviewStatus(LAST_REVIEW, '2026-02-30'), RangeError);
  });
});

describe('formatReviewMessage', () => {
  const long = formatDateWithoutWeekday(DUE);

  it('la fecha larga es la de formatDateWithoutWeekday', () => {
    assert.equal(long, '10 de enero de 2027');
  });

  it('actions + proxima: aviso exacto', () => {
    const msg = formatReviewMessage({ state: 'proxima', dueDate: DUE }, 'actions');
    assert.equal(msg, `${WARNING_PREFIX}La revisión anual vence el ${long}`);
  });

  it('actions + vencida: aviso exacto', () => {
    const msg = formatReviewMessage({ state: 'vencida', dueDate: DUE }, 'actions');
    assert.equal(msg, `${WARNING_PREFIX}La revisión anual venció el ${long}`);
  });

  it('actions + ok: cadena vacía', () => {
    assert.equal(formatReviewMessage({ state: 'ok', dueDate: DUE }, 'actions'), '');
  });

  it('issue + ok: cadena vacía', () => {
    assert.equal(formatReviewMessage({ state: 'ok', dueDate: DUE }, 'issue'), '');
  });

  for (const state of ['proxima', 'vencida']) {
    it(`issue + ${state}: título en la primera línea y cuerpo con la lista de la guía`, () => {
      const msg = formatReviewMessage({ state, dueDate: DUE }, 'issue');
      const [title, ...rest] = msg.split('\n');
      assert.equal(title, `Revisión anual de la declaración de accesibilidad (vence el ${long})`);
      const body = rest.join('\n');
      assert.ok(body.trim().length > 0);
      assert.match(body, /situaci[oó]n/i);
      assert.match(body, /contenido no accesible/i);
      assert.match(body, /contacto/i);
      assert.match(body, /encargados/i);
      assert.match(body, /flujo programado/i);
    });
  }

  it('ni los mensajes ni el título llevan U+00A0 ni U+202F', () => {
    const bad = new RegExp(`[${String.fromCodePoint(0x00a0)}${String.fromCodePoint(0x202f)}]`);
    for (const format of ['actions', 'issue']) {
      assert.doesNotMatch(formatReviewMessage({ state: 'vencida', dueDate: DUE }, format), bad);
    }
  });
});

describe('orden check-review-date', () => {
  let dir;
  let dataFile;

  before(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), 'review-date-'));
    dataFile = path.join(dir, 'legal.yml');
    await fs.writeFile(
      dataFile,
      `declaracion:\n  fecha_ultima_revision: "${LAST_REVIEW}"\n`,
      'utf8',
    );
  });

  after(async () => {
    await fs.rm(dir, { recursive: true, force: true });
  });

  function run(args, env = {}) {
    const clean = { ...process.env };
    delete clean.GITHUB_STEP_SUMMARY;
    delete clean.LEGAL_DATA_FILE;
    return spawnSync(process.execPath, [SCRIPT, ...args], {
      encoding: 'utf8',
      env: { ...clean, LEGAL_DATA_FILE: dataFile, ...env },
    });
  }

  const long = formatDateWithoutWeekday(DUE);

  it('actions + proxima: escribe el aviso y sale con 0', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 340), '--format', 'actions']);
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), `${WARNING_PREFIX}La revisión anual vence el ${long}`);
  });

  it('actions + vencida: escribe el aviso y sale con 0', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 400), '--format', 'actions']);
    assert.equal(r.status, 0);
    assert.equal(r.stdout.trim(), `${WARNING_PREFIX}La revisión anual venció el ${long}`);
  });

  it('sin --format usa actions', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 340)]);
    assert.equal(r.status, 0);
    assert.ok(r.stdout.startsWith(WARNING_PREFIX));
  });

  it('actions + ok: no emite ::warning y sale con 0', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 100), '--format', 'actions']);
    assert.equal(r.status, 0);
    assert.doesNotMatch(r.stdout, /::warning/);
    assert.equal(r.stdout.trim(), '');
  });

  it('escribe lo mismo en GITHUB_STEP_SUMMARY si existe', async () => {
    const summary = path.join(dir, 'summary.md');
    await fs.writeFile(summary, '', 'utf8');
    const r = run(['--today', addDays(LAST_REVIEW, 340), '--format', 'actions'], {
      GITHUB_STEP_SUMMARY: summary,
    });
    assert.equal(r.status, 0);
    const text = await fs.readFile(summary, 'utf8');
    assert.ok(text.includes(`${WARNING_PREFIX}La revisión anual vence el ${long}`));
  });

  it('sin GITHUB_STEP_SUMMARY no falla', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 400)]);
    assert.equal(r.status, 0);
  });

  it('issue + proxima: stdout = título y cuerpo', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 340), '--format', 'issue']);
    assert.equal(r.status, 0);
    const lines = r.stdout.split('\n');
    assert.equal(
      lines[0],
      `Revisión anual de la declaración de accesibilidad (vence el ${long})`,
    );
    assert.match(lines.slice(1).join('\n'), /flujo programado/i);
  });

  it('issue + ok: stdout vacío y sale con 0', () => {
    const r = run(['--today', addDays(LAST_REVIEW, 100), '--format', 'issue']);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });

  it('fichero de datos ilegible: sale con 0 y avisa con ::warning (actions)', () => {
    const r = run(['--today', '2026-12-01', '--format', 'actions'], {
      LEGAL_DATA_FILE: path.join(dir, 'no-existe.yml'),
    });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /^::warning title=Declaración de accesibilidad::.+/m);
  });

  it('fichero de datos sin la fecha: sale con 0 y avisa', async () => {
    const bad = path.join(dir, 'sin-fecha.yml');
    await fs.writeFile(bad, 'declaracion: {}\n', 'utf8');
    const r = run(['--today', '2026-12-01'], { LEGAL_DATA_FILE: bad });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /::warning/);
  });

  it('fichero de datos ilegible en modo issue: sale con 0 y no escribe nada', () => {
    const r = run(['--today', '2026-12-01', '--format', 'issue'], {
      LEGAL_DATA_FILE: path.join(dir, 'no-existe.yml'),
    });
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '');
  });
});
