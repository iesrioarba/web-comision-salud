import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { parse, stringify } from 'yaml';
import { checkLegal, todayInMadrid } from '../../scripts/check-legal.js';

// Todo el contenido de las fixtures es inventado (AGENTS.md, privacidad).

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FIXTURES = path.join(ROOT, 'tests', 'fixtures');
const SCRIPT = path.join(ROOT, 'scripts', 'check-legal.js');
// Se compila el contrato de la funcionalidad: schemas/legal.schema.json lo crea T007.
const CONTRACT = path.join(ROOT, 'specs', '002-paginas-legales', 'contracts', 'legal.schema.json');

const TODAY = '2026-12-09';
const HOME_WITH_NOINDEX =
  '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
  '<meta name="robots" content="noindex"><title>Inicio</title></head><body></body></html>';
const HOME_WITHOUT_NOINDEX =
  '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Inicio</title></head><body></body></html>';

// ---------------------------------------------------------------------------
// Ayudas
// ---------------------------------------------------------------------------

async function readFixtureText(name) {
  return fs.readFile(path.join(FIXTURES, name, 'legal.yml'), 'utf8');
}

// Datos de una fixture (copia nueva en cada llamada).
const fixtureCache = new Map();
async function fixture(name) {
  if (!fixtureCache.has(name)) fixtureCache.set(name, parse(await readFixtureText(name)));
  return structuredClone(fixtureCache.get(name));
}

// Copia los datos, aplica fn (que los cambia) y los devuelve.
async function changed(name, fn) {
  const data = await fixture(name);
  fn(data);
  return data;
}

// Fija panel_publicado en memoria (y, si se pide, más cambios), sin fiarse del valor de la fixture.
const withPanel = (name, published, extra = () => {}) =>
  changed(name, (d) => {
    d.declaracion.panel_publicado = published;
    extra(d);
  });

const run = (data, mode = 'base', extra = {}) => checkLegal(data, { mode, today: TODAY, homeHtml: null, ...extra });
const fieldsOf = (errors) => errors.map((e) => e.field).sort();
const show = (errors) => JSON.stringify(errors, null, 2);

// El mensaje va en español y dice qué corregir: no es un mensaje de Ajv en inglés.
function assertMessageInSpanish(error) {
  assert.equal(typeof error.message, 'string', show(error));
  assert.ok(error.message.length >= 10, `Mensaje demasiado corto: ${show(error)}`);
  assert.ok(
    !/\b(must|should|shall|have|has|be|match|matches|pattern|expected|invalid|required|allowed)\b/i.test(error.message),
    `El mensaje parece estar en inglés: ${show(error)}`,
  );
  assert.ok(!error.message.includes('`'), `El mensaje lleva comillas invertidas: ${show(error)}`);
}

// Un solo error, con el campo exacto y un mensaje en español (y, si se pide, que lo contenga).
function assertOneError(result, field, messagePart) {
  assert.ok(Array.isArray(result.errors), `errors debe ser una lista: ${show(result)}`);
  assert.equal(result.errors.length, 1, `Debía dar un solo error: ${show(result.errors)}`);
  const [error] = result.errors;
  assert.equal(error.field, field);
  assertMessageInSpanish(error);
  if (messagePart) {
    assert.ok(error.message.includes(messagePart), `El mensaje debe contener «${messagePart}»: ${show(error)}`);
  }
}

function assertValid(result, mode) {
  assert.deepEqual(result.errors, []);
  assert.equal(result.modeApplied, mode);
}

// ---------------------------------------------------------------------------
// Esquema y fixtures
// ---------------------------------------------------------------------------

describe('check-legal: esquema y fixtures', () => {
  it('el esquema del contrato compila con Ajv2020 en modo estricto', async () => {
    const schema = JSON.parse(await fs.readFile(CONTRACT, 'utf8'));
    const ajv = new Ajv2020({ strict: true, allErrors: true });
    addFormats(ajv);
    assert.doesNotThrow(() => ajv.compile(schema));
  });

  it('las fixtures tienen la forma que suponen estas pruebas', async () => {
    const completo = await fixture('completo');
    assert.deepEqual(
      completo.declaracion.contenido_no_accesible.map((e) => [e.contenido, e.grupo, e.ambito]),
      [
        ['Contenido de prueba uno', 'falta-de-conformidad', 'web'],
        ['Contenido de prueba dos', 'fuera-de-ambito', 'web'],
        ['Contenido de prueba del panel', 'falta-de-conformidad', 'panel'],
      ],
    );
    assert.equal(completo.declaracion.en_revision, false);
    assert.equal(completo.declaracion.fecha_preparacion, '2026-09-01');
    assert.equal(completo.declaracion.fecha_ultima_revision, '2026-09-15');
    assert.equal(completo.tratamiento_editores.encargados.length, 2);
    assert.equal(completo.accesibilidad.canal_contacto.tipo, 'correo');

    const pendientes = await fixture('pendientes');
    assert.equal(pendientes.declaracion.en_revision, true);
    assert.equal(pendientes.declaracion.panel_comprobado, null);
    assert.equal(pendientes.declaracion.contenido_no_accesible.length, 3);
    for (const [section, key] of [
      ['centro', 'cif'],
      ['centro', 'direccion_postal'],
      ['centro', 'correo'],
      ['centro', 'web'],
      ['accesibilidad', 'unidad_reclamaciones'],
      ['tratamiento_editores', 'responsable'],
      ['tratamiento_editores', 'base_legal'],
      ['tratamiento_editores', 'encargados'],
    ]) {
      assert.equal(pendientes[section][key], null, `${section}.${key}`);
    }
  });
});

// ---------------------------------------------------------------------------
// Datos válidos
// ---------------------------------------------------------------------------

describe('check-legal: datos válidos', () => {
  it('pendientes en modo base pasa', async () => {
    assertValid(run(await fixture('pendientes'), 'base'), 'base');
  });

  for (const mode of ['base', 'panel', 'estreno']) {
    it(`completo en modo ${mode} pasa`, async () => {
      assertValid(run(await fixture('completo'), mode), mode);
    });
  }

  it('unidad_reclamaciones con url https pasa y sin url también', async () => {
    const withUrl = await changed('completo', (d) => {
      d.accesibilidad.unidad_reclamaciones.url = 'https://example.org/tramite';
    });
    assertValid(run(withUrl, 'base'), 'base');
    const withoutUrl = await changed('completo', (d) => {
      delete d.accesibilidad.unidad_reclamaciones.url;
    });
    assertValid(run(withoutUrl, 'base'), 'base');
  });

  it('fecha_ultima_revision igual a today pasa', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.fecha_ultima_revision = TODAY;
    });
    assertValid(run(data, 'base'), 'base');
  });
});

// ---------------------------------------------------------------------------
// Esquema: cada caso rompe una sola cosa y da un solo error
// ---------------------------------------------------------------------------

const ENTRY = 'declaracion.contenido_no_accesible[0]';

// [nombre, fixture, cambio, campo esperado, texto que debe contener el mensaje (opcional)]
const SCHEMA_CASES = [
  [
    'unidad_reclamaciones.url con http (no https)',
    'completo',
    (d) => { d.accesibilidad.unidad_reclamaciones.url = 'http://example.org'; },
    'accesibilidad.unidad_reclamaciones.url',
  ],
  [
    'canal_contacto null',
    'completo',
    (d) => { d.accesibilidad.canal_contacto = null; },
    'accesibilidad.canal_contacto',
    'no puede estar pendiente',
  ],
  [
    'texto opcional vacío («»)',
    'completo',
    (d) => { d.centro.direccion_postal = ''; },
    'centro.direccion_postal',
  ],
  [
    'texto opcional solo con espacios',
    'completo',
    (d) => { d.centro.direccion_postal = '   '; },
    'centro.direccion_postal',
  ],
  [
    'texto obligatorio vacío («»)',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[1].motivo = ''; },
    `${ENTRY.replace('[0]', '[1]')}.motivo`,
  ],
  [
    'texto obligatorio solo con espacios',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[1].motivo = '   '; },
    `${ENTRY.replace('[0]', '[1]')}.motivo`,
  ],
  [
    'texto que contiene «pendiente»',
    'completo',
    (d) => { d.tratamiento_editores.responsable = 'Responsable pendiente de nombrar'; },
    'tratamiento_editores.responsable',
    'escribe null',
  ],
  [
    'texto que contiene «PENDIENTE»',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[0].motivo = 'PENDIENTE de revisar'; },
    `${ENTRY}.motivo`,
    'escribe null',
  ],
  [
    'cif con ocho caracteres',
    'completo',
    (d) => { d.centro.cif = 'X0000000'; },
    'centro.cif',
  ],
  [
    'cif con minúsculas',
    'completo',
    (d) => { d.centro.cif = 'x00000000'; },
    'centro.cif',
  ],
  [
    'web sin https://',
    'completo',
    (d) => { d.centro.web = 'http://example.org'; },
    'centro.web',
  ],
  [
    'canal_contacto de tipo correo con un valor que no es un correo',
    'completo',
    (d) => { d.accesibilidad.canal_contacto = { tipo: 'correo', valor: 'esto-no-es-un-correo' }; },
    'accesibilidad.canal_contacto.valor',
  ],
  [
    'canal_contacto de tipo web sin https://',
    'completo',
    (d) => { d.accesibilidad.canal_contacto = { tipo: 'web', valor: 'http://example.org/contacto' }; },
    'accesibilidad.canal_contacto.valor',
  ],
  [
    'plazo_respuesta_dias_habiles distinto de 20',
    'completo',
    (d) => { d.accesibilidad.plazo_respuesta_dias_habiles = 15; },
    'accesibilidad.plazo_respuesta_dias_habiles',
  ],
  [
    'plazo_contenido_panel_dias_lectivos distinto de 5',
    'completo',
    (d) => { d.accesibilidad.plazo_contenido_panel_dias_lectivos = 7; },
    'accesibilidad.plazo_contenido_panel_dias_lectivos',
  ],
  [
    'situacion fuera de la lista',
    'completo',
    (d) => { d.declaracion.situacion = 'casi-conforme'; },
    'declaracion.situacion',
  ],
  [
    'grupo fuera de la lista',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[0].grupo = 'otro-grupo'; },
    `${ENTRY}.grupo`,
  ],
  [
    'ambito fuera de la lista',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[0].ambito = 'movil'; },
    `${ENTRY}.ambito`,
  ],
  [
    'contenido de 201 caracteres',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[0].contenido = 'a'.repeat(201); },
    `${ENTRY}.contenido`,
  ],
  [
    'motivo de 401 caracteres',
    'completo',
    (d) => { d.declaracion.contenido_no_accesible[0].motivo = 'a'.repeat(401); },
    `${ENTRY}.motivo`,
  ],
  [
    'encargados como lista vacía',
    'completo',
    (d) => { d.tratamiento_editores.encargados = []; },
    'tratamiento_editores.encargados',
  ],
  [
    'un elemento de encargados de 201 caracteres',
    'completo',
    (d) => { d.tratamiento_editores.encargados[1] = 'a'.repeat(201); },
    'tratamiento_editores.encargados[1]',
  ],
  [
    'dpd_correo distinto del de la Secretaría General Técnica',
    'completo',
    (d) => { d.tratamiento_editores.dpd_correo = 'otro@example.org'; },
    'tratamiento_editores.dpd_correo',
  ],
];

describe('check-legal: esquema (un solo error por caso)', () => {
  for (const [name, fixtureName, change, field, messagePart] of SCHEMA_CASES) {
    it(`${name} da un error en ${field}`, async () => {
      const data = await changed(fixtureName, change);
      assertOneError(run(data, 'base'), field, messagePart);
    });
  }
});

describe('check-legal: panel_publicado (enmienda 2026-12-10)', () => {
  it('completo sin panel_publicado da un solo error en declaracion.panel_publicado', async () => {
    const data = await changed('completo', (d) => { delete d.declaracion.panel_publicado; });
    assertOneError(run(data, 'base'), 'declaracion.panel_publicado');
  });

  for (const [name, value] of [['null', null], ['el texto «sí»', 'sí']]) {
    it(`completo con panel_publicado ${name} da un solo error con «Elige true o false.»`, async () => {
      const data = await changed('completo', (d) => { d.declaracion.panel_publicado = value; });
      assertOneError(run(data, 'base'), 'declaracion.panel_publicado', 'Elige true o false.');
    });
  }
});

describe('check-legal: valores límite del esquema', () => {
  it('contenido de 200 caracteres pasa', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.contenido_no_accesible[0].contenido = 'a'.repeat(200);
    });
    assertValid(run(data, 'base'), 'base');
  });

  it('motivo de 400 caracteres pasa', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.contenido_no_accesible[0].motivo = 'a'.repeat(400);
    });
    assertValid(run(data, 'base'), 'base');
  });

  it('un elemento de encargados de 200 caracteres pasa', async () => {
    const data = await changed('completo', (d) => {
      d.tratamiento_editores.encargados[1] = 'a'.repeat(200);
    });
    assertValid(run(data, 'base'), 'base');
  });
});

// ---------------------------------------------------------------------------
// Reglas entre campos (con valores que ya pasan el esquema)
// ---------------------------------------------------------------------------

describe('check-legal: reglas entre campos', () => {
  it('fecha_preparacion posterior a fecha_ultima_revision da un error en fecha_preparacion', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.fecha_preparacion = '2026-09-20'; // la revisión es del 2026-09-15
    });
    assertOneError(run(data, 'base'), 'declaracion.fecha_preparacion');
  });

  it('fecha_ultima_revision posterior a today da un error en fecha_ultima_revision', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.fecha_ultima_revision = '2026-12-10'; // today es 2026-12-09
    });
    assertOneError(run(data, 'base'), 'declaracion.fecha_ultima_revision');
  });

  it('una fecha imposible (2026-02-30) da un solo error en ese campo', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.fecha_ultima_revision = '2026-02-30';
    });
    assertOneError(run(data, 'base'), 'declaracion.fecha_ultima_revision');
  });
});

// ---------------------------------------------------------------------------
// Modos panel y estreno
// ---------------------------------------------------------------------------

describe('check-legal: modo panel', () => {
  it('con responsable null falla con un error en ese campo (y en base pasa)', async () => {
    const data = await changed('completo', (d) => {
      d.tratamiento_editores.responsable = null;
    });
    assertValid(run(structuredClone(data), 'base'), 'base');
    const result = run(data, 'panel');
    assertOneError(result, 'tratamiento_editores.responsable');
    assert.equal(result.modeApplied, 'panel');
  });

  it('con base_legal null falla con un error en ese campo (y en base pasa)', async () => {
    const data = await changed('completo', (d) => {
      d.tratamiento_editores.base_legal = null;
    });
    assertValid(run(structuredClone(data), 'base'), 'base');
    const result = run(data, 'panel');
    assertOneError(result, 'tratamiento_editores.base_legal');
    assert.equal(result.modeApplied, 'panel');
  });

  it('con responsable y base_legal null da un error por campo', async () => {
    const data = await changed('completo', (d) => {
      d.tratamiento_editores.responsable = null;
      d.tratamiento_editores.base_legal = null;
    });
    const result = run(data, 'panel');
    assert.equal(result.errors.length, 2, show(result.errors));
    assert.deepEqual(fieldsOf(result.errors), [
      'tratamiento_editores.base_legal',
      'tratamiento_editores.responsable',
    ]);
    for (const error of result.errors) assertMessageInSpanish(error);
  });

  it('pendientes falla solo por responsable y base_legal', async () => {
    const result = run(await fixture('pendientes'), 'panel');
    assert.deepEqual(fieldsOf(result.errors), [
      'tratamiento_editores.base_legal',
      'tratamiento_editores.responsable',
    ]);
    assert.equal(result.errors.length, 2, show(result.errors));
  });

  it('pendientes con panel_publicado false sigue fallando por responsable y base_legal', async () => {
    const result = run(await withPanel('pendientes', false), 'panel');
    assert.deepEqual(fieldsOf(result.errors), [
      'tratamiento_editores.base_legal',
      'tratamiento_editores.responsable',
    ]);
    assert.equal(result.errors.length, 2, show(result.errors));
  });
});

describe('check-legal: modo estreno', () => {
  it('pendientes con panel_publicado false: solo los datos del centro, la unidad y en_revision, un error por campo', async () => {
    const result = run(await withPanel('pendientes', false), 'estreno');
    assert.equal(result.modeApplied, 'estreno');
    assert.deepEqual(fieldsOf(result.errors), [
      'accesibilidad.unidad_reclamaciones',
      'centro.cif',
      'centro.correo',
      'centro.direccion_postal',
      'centro.web',
      'declaracion.en_revision',
    ]);
    assert.equal(result.errors.length, 6, show(result.errors));
    for (const error of result.errors) assertMessageInSpanish(error);
  });

  it('completo con panel_publicado false y panel_comprobado, responsable, base_legal y encargados null es válido', async () => {
    const data = await withPanel('completo', false, (d) => {
      d.declaracion.panel_comprobado = null;
      d.tratamiento_editores.responsable = null;
      d.tratamiento_editores.base_legal = null;
      d.tratamiento_editores.encargados = null;
    });
    assertValid(run(data, 'estreno'), 'estreno');
  });

  it('pendientes con panel_publicado true falla y nombra cada campo null, en_revision y panel_comprobado, un error por campo', async () => {
    const result = run(await withPanel('pendientes', true), 'estreno');
    assert.equal(result.modeApplied, 'estreno');
    assert.deepEqual(fieldsOf(result.errors), [
      'accesibilidad.unidad_reclamaciones',
      'centro.cif',
      'centro.correo',
      'centro.direccion_postal',
      'centro.web',
      'declaracion.en_revision',
      'declaracion.panel_comprobado',
      'tratamiento_editores.base_legal',
      'tratamiento_editores.encargados',
      'tratamiento_editores.responsable',
    ]);
    assert.equal(result.errors.length, 10, show(result.errors));
    for (const error of result.errors) assertMessageInSpanish(error);
  });

  it('completo con en_revision true falla con un solo error en declaracion.en_revision', async () => {
    const data = await changed('completo', (d) => {
      d.declaracion.en_revision = true;
    });
    assertOneError(run(data, 'estreno'), 'declaracion.en_revision');
  });

  it('completo con panel_publicado true y panel_comprobado null falla con un solo error en declaracion.panel_comprobado', async () => {
    const data = await withPanel('completo', true, (d) => {
      d.declaracion.panel_comprobado = null;
    });
    assertOneError(run(data, 'estreno'), 'declaracion.panel_comprobado');
  });
});

// ---------------------------------------------------------------------------
// Detección del estreno
// ---------------------------------------------------------------------------

describe('check-legal: detección del estreno', () => {
  it('con homeHtml sin noindex, el modo base aplica las reglas de estreno', async () => {
    const result = run(await fixture('pendientes'), 'base', { homeHtml: HOME_WITHOUT_NOINDEX });
    assert.equal(result.modeApplied, 'estreno');
    assert.ok(result.errors.length > 0, 'pendientes debe fallar en estreno');
    assert.ok(fieldsOf(result.errors).includes('declaracion.en_revision'), show(result.errors));
  });

  it('con homeHtml sin noindex y panel_publicado false, pendientes da los mismos errores que el modo estreno', async () => {
    const result = run(await withPanel('pendientes', false), 'base', { homeHtml: HOME_WITHOUT_NOINDEX });
    assert.equal(result.modeApplied, 'estreno');
    assert.deepEqual(fieldsOf(result.errors), [
      'accesibilidad.unidad_reclamaciones',
      'centro.cif',
      'centro.correo',
      'centro.direccion_postal',
      'centro.web',
      'declaracion.en_revision',
    ]);
    assert.equal(result.errors.length, 6, show(result.errors));
  });

  it('con homeHtml sin noindex, completo pasa y modeApplied es estreno', async () => {
    assertValid(run(await fixture('completo'), 'base', { homeHtml: HOME_WITHOUT_NOINDEX }), 'estreno');
  });

  it('con homeHtml con noindex, el modo base sigue siendo base', async () => {
    assertValid(run(await fixture('pendientes'), 'base', { homeHtml: HOME_WITH_NOINDEX }), 'base');
  });

  it('con homeHtml null se aplica el modo pedido', async () => {
    assertValid(run(await fixture('pendientes'), 'base', { homeHtml: null }), 'base');
    assert.equal(run(await fixture('completo'), 'panel', { homeHtml: null }).modeApplied, 'panel');
    assert.equal(run(await fixture('completo'), 'estreno', { homeHtml: null }).modeApplied, 'estreno');
  });
});

// ---------------------------------------------------------------------------
// Como orden
// ---------------------------------------------------------------------------

// Ejecuta la orden con LEGAL_DATA_FILE y una carpeta de salida vacía (sin portada, así no se detecta el estreno).
async function runCommand(t, file) {
  const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'check-legal-out-'));
  t.after(() => fs.rm(outputDir, { recursive: true, force: true }));
  const result = spawnSync(process.execPath, [SCRIPT], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, LEGAL_DATA_FILE: file, OUTPUT_DIR: outputDir },
  });
  assert.equal(result.error, undefined, `No se pudo ejecutar la orden: ${result.error}`);
  return result;
}

describe('check-legal como orden', () => {
  it('con canal_contacto null sale con 1 e imprime «<fichero> · accesibilidad.canal_contacto: …»', async (t) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'check-legal-data-'));
    t.after(() => fs.rm(dir, { recursive: true, force: true }));
    const file = path.join(dir, 'legal.yml');
    const data = await changed('completo', (d) => {
      d.accesibilidad.canal_contacto = null;
    });
    await fs.writeFile(file, stringify(data, { lineWidth: 0 }));

    const result = await runCommand(t, file);
    assert.equal(result.status, 1, `stdout: ${result.stdout}\nstderr: ${result.stderr}`);
    const lines = `${result.stdout}\n${result.stderr}`.split('\n');
    const line = lines.find((l) => l.startsWith(`${file} · accesibilidad.canal_contacto: `));
    assert.ok(line, `Falta la línea del error:\n${result.stdout}\n${result.stderr}`);
    assert.ok(line.includes('no puede estar pendiente'), line);
  });

  it('con completo sale con 0 e imprime «Datos legales correctos (base)»', async (t) => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'check-legal-data-'));
    t.after(() => fs.rm(dir, { recursive: true, force: true }));
    const file = path.join(dir, 'legal.yml');
    await fs.copyFile(path.join(FIXTURES, 'completo', 'legal.yml'), file);

    const result = await runCommand(t, file);
    assert.equal(result.status, 0, `stdout: ${result.stdout}\nstderr: ${result.stderr}`);
    assert.equal(result.stdout.trim(), 'Datos legales correctos (base)');
  });
});

// ---------------------------------------------------------------------------
// Hallazgos de la revisión del PR #37 (H1, H2 y la fecha de hoy de H7)
// ---------------------------------------------------------------------------

describe('check-legal: tipo incorrecto (revisión, H1)', () => {
  it('lugar: null da un solo error, de tipo, sin la palabra «pendiente»', async () => {
    const base = await fixture('completo');
    assert.equal(typeof base.tratamiento_editores.lugar, 'string', 'completo debe traer lugar como texto');
    const result = run(await changed('completo', (d) => { d.tratamiento_editores.lugar = null; }));
    assertOneError(result, 'tratamiento_editores.lugar');
    assert.ok(!/pendiente/i.test(result.errors[0].message), `El mensaje no debe hablar de «pendiente»: ${show(result.errors)}`);
    assert.ok(/texto/i.test(result.errors[0].message), `El mensaje debe pedir un texto: ${show(result.errors)}`);
  });

  it('un número en un texto que admite null da un solo error, de tipo, sin «pendiente»', async () => {
    const result = run(await changed('completo', (d) => { d.centro.direccion_postal = 123; }));
    assertOneError(result, 'centro.direccion_postal');
    assert.ok(!/pendiente/i.test(result.errors[0].message), `El mensaje no debe hablar de «pendiente»: ${show(result.errors)}`);
  });
});

describe('check-legal: la detección del estreno no se engaña (revisión, H2)', () => {
  const head = (inner) =>
    `<!doctype html><html lang="es"><head><meta charset="utf-8">${inner}<title>Inicio</title></head><body></body></html>`;

  it('un noindex dentro de un comentario HTML no cuenta: se aplica el modo estreno', async () => {
    const html = head('<!-- <meta name="robots" content="noindex"> -->');
    assert.ok(html.includes('noindex'), 'la portada de la prueba debe contener noindex dentro del comentario');
    assert.equal(run(await fixture('completo'), 'base', { homeHtml: html }).modeApplied, 'estreno');
  });

  it('un meta con data-name="robots" no cuenta: se aplica el modo estreno', async () => {
    const html = head('<meta data-name="robots" content="noindex">');
    assert.equal(run(await fixture('completo'), 'base', { homeHtml: html }).modeApplied, 'estreno');
  });

  it('un noindex de verdad después de un comentario sigue contando: modo base', async () => {
    const html = head('<!-- comentario --><meta name="robots" content="noindex">');
    assert.equal(run(await fixture('completo'), 'base', { homeHtml: html }).modeApplied, 'base');
  });
});

describe('check-legal: la fecha de hoy es la de Madrid (revisión, H7)', () => {
  it('a las 00:30 de Madrid en invierno (aún el día anterior en UTC) devuelve el día de Madrid', () => {
    const date = new Date('2026-12-09T23:30:00Z');
    assert.equal(date.toISOString().slice(0, 10), '2026-12-09', 'en UTC todavía es el 9');
    assert.equal(todayInMadrid(date), '2026-12-10');
  });

  it('a las 00:30 de Madrid en verano (UTC+2) devuelve el día de Madrid', () => {
    assert.equal(todayInMadrid(new Date('2026-07-09T22:30:00Z')), '2026-07-10');
  });

  it('a mediodía devuelve el mismo día que UTC, con la forma AAAA-MM-DD', () => {
    assert.equal(todayInMadrid(new Date('2026-03-05T12:00:00Z')), '2026-03-05');
  });
});
