import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';
import { loadLegal } from '../../src/lib/legal.js';

// Todo el contenido de las fixtures es inventado (AGENTS.md, privacidad).
// Los valores exactos son los de la interfaz D de specs/002-paginas-legales/tasks.md.

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));
const legalFile = (name) => path.join(FIXTURES, name, 'legal.yml');

const PENDING = 'Pendiente de confirmar';
const KEYS = {
  legal: ['accesibilidad', 'centro', 'declaracion', 'tratamientoEditores'],
  centro: [
    'cif',
    'cifTexto',
    'correo',
    'correoHref',
    'correoTexto',
    'dependencia',
    'direccionPostal',
    'direccionPostalTexto',
    'nombre',
    'web',
    'webTexto',
  ],
  accesibilidad: [
    'canalContacto',
    'plazoContenidoPanelDiasLectivos',
    'plazoRespuestaDiasHabiles',
    'unidadReclamaciones',
    'unidadReclamacionesTexto',
  ],
  declaracion: [
    'contenidoNoAccesible',
    'enRevision',
    'fechaPreparacion',
    'fechaPreparacionTexto',
    'fechaSituacion',
    'fechaSituacionTexto',
    'fechaUltimaRevision',
    'fechaUltimaRevisionTexto',
    'grupos',
    'panelComprobado',
    'panelComprobadoTexto',
    'panelPublicado',
    'situacion',
    'situacionTexto',
  ],
  tratamientoEditores: ['baseLegal', 'baseLegalTexto', 'dpdCorreo', 'dpdHref', 'encargados', 'lugar', 'responsable', 'responsableTexto'],
};

const sortedKeys = (object) => Object.keys(object).sort();

// Recorre el resultado y devuelve las claves con guion bajo (snake_case).
function snakeCaseKeys(value, where = 'legal') {
  if (Array.isArray(value)) return value.flatMap((item, i) => snakeCaseKeys(item, `${where}[${i}]`));
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, inner]) => [
    ...(key.includes('_') ? [`${where}.${key}`] : []),
    ...snakeCaseKeys(inner, `${where}.${key}`),
  ]);
}

// Carga una fixture y devuelve una sección del resultado (falla con una aserción si no existe).
async function section(name, key) {
  const legal = await loadLegal(legalFile(name));
  assert.equal(typeof legal?.[key], 'object', `loadLegal debe devolver «${key}»`);
  assert.notEqual(legal[key], null, `«${key}» no debe ser null`);
  return legal[key];
}

async function readYaml(name) {
  return parse(await fs.readFile(legalFile(name), 'utf8'));
}

// ---------------------------------------------------------------------------
// completo
// ---------------------------------------------------------------------------

describe('loadLegal: completo', () => {
  it('la fixture tiene tres entradas en el orden esperado', async () => {
    const yaml = await readYaml('completo');
    assert.deepEqual(
      yaml.declaracion.contenido_no_accesible.map((e) => e.contenido),
      ['Contenido de prueba uno', 'Contenido de prueba dos', 'Contenido de prueba del panel'],
    );
    assert.equal(yaml.declaracion.contenido_no_accesible[1].alternativa, undefined);
  });

  it('tiene las claves de la interfaz y ninguna en snake_case', async () => {
    const legal = await loadLegal(legalFile('completo'));
    assert.deepEqual(sortedKeys(legal), KEYS.legal);
    for (const section of Object.keys(KEYS).filter((k) => k !== 'legal')) {
      assert.deepEqual(sortedKeys(legal[section]), KEYS[section], section);
    }
    assert.deepEqual(snakeCaseKeys(legal), []);
  });

  it('centro: datos y textos', async () => {
    const centro = await section('completo', 'centro');
    assert.deepEqual(centro, {
      nombre: 'IES Río Arba',
      dependencia: 'Departamento de Educación, Cultura y Deporte del Gobierno de Aragón',
      cif: 'X00000000',
      cifTexto: 'X00000000',
      direccionPostal: 'Calle Inventada 1, 00000 Ejemplo',
      direccionPostalTexto: 'Calle Inventada 1, 00000 Ejemplo',
      correo: 'centro@example.org',
      correoTexto: 'centro@example.org',
      correoHref: 'mailto:centro@example.org',
      web: 'https://example.org',
      webTexto: 'https://example.org',
    });
  });

  it('accesibilidad: canal de contacto con href, unidad y plazos', async () => {
    const accesibilidad = await section('completo', 'accesibilidad');
    assert.equal(accesibilidad.canalContacto?.href, 'mailto:accesibilidad@example.org');
    const unidad = {
      nombre: 'Unidad de reclamaciones de prueba',
      contacto: 'Trámite de reclamaciones de prueba',
      url: 'https://example.org/reclamaciones',
    };
    assert.deepEqual(accesibilidad, {
      canalContacto: { tipo: 'correo', valor: 'accesibilidad@example.org', href: 'mailto:accesibilidad@example.org' },
      unidadReclamaciones: unidad,
      unidadReclamacionesTexto: {
        nombre: unidad.nombre,
        contacto: unidad.contacto,
        enlace: { url: unidad.url, text: unidad.contacto },
      },
      plazoRespuestaDiasHabiles: 20,
      plazoContenidoPanelDiasLectivos: 5,
    });
  });

  it('declaracion: situación, fechas con texto y panel comprobado', async () => {
    const declaracion = await section('completo', 'declaracion');
    assert.equal(declaracion.situacion, 'no-conforme');
    assert.equal(declaracion.situacionTexto, 'no conforme');
    assert.equal(declaracion.enRevision, false);
    assert.equal(declaracion.fechaSituacion, '2026-09-15');
    assert.equal(declaracion.fechaSituacionTexto, '15 de septiembre de 2026');
    assert.equal(declaracion.fechaPreparacion, '2026-09-01');
    assert.equal(declaracion.fechaPreparacionTexto, '1 de septiembre de 2026');
    assert.equal(declaracion.fechaUltimaRevision, '2026-09-15');
    assert.equal(declaracion.fechaUltimaRevisionTexto, '15 de septiembre de 2026');
    assert.equal(declaracion.panelComprobado, '2026-09-10');
    assert.equal(declaracion.panelComprobadoTexto, '10 de septiembre de 2026');
    assert.equal(declaracion.panelPublicado, true);
  });

  it('declaracion: contenido no accesible en el orden del YAML, con alternativa null si falta', async () => {
    const declaracion = await section('completo', 'declaracion');
    assert.deepEqual(declaracion.contenidoNoAccesible, [
      {
        contenido: 'Contenido de prueba uno',
        grupo: 'falta-de-conformidad',
        ambito: 'web',
        motivo: 'Motivo de prueba uno',
        alternativa: 'Alternativa de prueba uno',
      },
      {
        contenido: 'Contenido de prueba dos',
        grupo: 'fuera-de-ambito',
        ambito: 'web',
        motivo: 'Motivo de prueba dos',
        alternativa: null,
      },
      {
        contenido: 'Contenido de prueba del panel',
        grupo: 'falta-de-conformidad',
        ambito: 'panel',
        motivo: 'Motivo de prueba del panel',
        alternativa: 'Alternativa de prueba del panel',
      },
    ]);
  });

  it('declaracion: dos grupos, en orden, sin el grupo vacío', async () => {
    const declaracion = await section('completo', 'declaracion');
    const entries = declaracion.contenidoNoAccesible;
    const grupos = declaracion.grupos;
    assert.equal(grupos?.length, 2);
    assert.deepEqual(grupos, [
      { grupo: 'falta-de-conformidad', titulo: 'Falta de conformidad', elementos: [entries?.[0], entries?.[2]] },
      { grupo: 'fuera-de-ambito', titulo: 'Fuera del ámbito de la legislación', elementos: [entries?.[1]] },
    ]);
    assert.equal(grupos?.[1]?.elementos?.[0]?.alternativa, null);
  });

  it('tratamientoEditores: textos, encargados y correo del delegado', async () => {
    const tratamientoEditores = await section('completo', 'tratamientoEditores');
    assert.equal(tratamientoEditores.dpdHref, 'mailto:protecciondatossecd@aragon.es');
    assert.deepEqual(tratamientoEditores, {
      responsable: 'Responsable de prueba inventado',
      responsableTexto: 'Responsable de prueba inventado',
      baseLegal: 'Base legal de prueba inventada',
      baseLegalTexto: 'Base legal de prueba inventada',
      dpdCorreo: 'protecciondatossecd@aragon.es',
      dpdHref: 'mailto:protecciondatossecd@aragon.es',
      encargados: ['Encargado de prueba uno', 'Encargado de prueba dos'],
      lugar: 'Servidor del centro en la Unión Europea (Fráncfort, Alemania)',
    });
  });
});

// ---------------------------------------------------------------------------
// pendientes
// ---------------------------------------------------------------------------

describe('loadLegal: pendientes', () => {
  it('la fixture tiene los datos a null que suponen estas pruebas', async () => {
    const yaml = await readYaml('pendientes');
    assert.equal(yaml.centro.cif, null);
    assert.equal(yaml.accesibilidad.unidad_reclamaciones, null);
    assert.equal(yaml.declaracion.panel_comprobado, null);
    assert.equal(yaml.tratamiento_editores.encargados, null);
  });

  it('tiene las claves de la interfaz y ninguna en snake_case', async () => {
    const legal = await loadLegal(legalFile('pendientes'));
    assert.deepEqual(sortedKeys(legal), KEYS.legal);
    for (const section of Object.keys(KEYS).filter((k) => k !== 'legal')) {
      assert.deepEqual(sortedKeys(legal[section]), KEYS[section], section);
    }
    assert.deepEqual(snakeCaseKeys(legal), []);
  });

  it('centro: cada dato null da «Pendiente de confirmar» en su texto', async () => {
    const centro = await section('pendientes', 'centro');
    assert.deepEqual(centro, {
      nombre: 'IES Río Arba',
      dependencia: 'Departamento de Educación, Cultura y Deporte del Gobierno de Aragón',
      cif: null,
      cifTexto: PENDING,
      direccionPostal: null,
      direccionPostalTexto: PENDING,
      correo: null,
      correoTexto: PENDING,
      correoHref: null,
      web: null,
      webTexto: PENDING,
    });
  });

  it('accesibilidad: con url la unidad la lleva y el texto tiene enlace; sin url, url null y enlace null', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'legal-url-'));
    try {
      const base = await readYaml('completo');
      const write = async (name, unidad) => {
        const file = path.join(dir, name);
        await fs.writeFile(file, stringify({ ...base, accesibilidad: { ...base.accesibilidad, unidad_reclamaciones: unidad } }));
        return (await loadLegal(file)).accesibilidad;
      };
      const con = await write('con.yml', { nombre: 'Unidad de prueba', contacto: 'Trámite de prueba', url: 'https://example.org/tramite' });
      assert.deepEqual(con.unidadReclamaciones, { nombre: 'Unidad de prueba', contacto: 'Trámite de prueba', url: 'https://example.org/tramite' });
      assert.deepEqual(con.unidadReclamacionesTexto, {
        nombre: 'Unidad de prueba',
        contacto: 'Trámite de prueba',
        enlace: { url: 'https://example.org/tramite', text: 'Trámite de prueba' },
      });
      const sin = await write('sin.yml', { nombre: 'Unidad de prueba', contacto: 'reclamaciones@example.org' });
      assert.deepEqual(sin.unidadReclamaciones, { nombre: 'Unidad de prueba', contacto: 'reclamaciones@example.org', url: null });
      assert.deepEqual(sin.unidadReclamacionesTexto, {
        nombre: 'Unidad de prueba',
        contacto: 'reclamaciones@example.org',
        enlace: null,
      });
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it('accesibilidad: la unidad es null y su texto tiene nombre y contacto pendientes', async () => {
    const accesibilidad = await section('pendientes', 'accesibilidad');
    assert.equal(accesibilidad.unidadReclamaciones, null);
    assert.deepEqual(accesibilidad.unidadReclamacionesTexto, { nombre: PENDING, contacto: PENDING, enlace: null });
    assert.deepEqual(accesibilidad.canalContacto, {
      tipo: 'correo',
      valor: 'accesibilidad@example.org',
      href: 'mailto:accesibilidad@example.org',
    });
    assert.equal(accesibilidad.plazoRespuestaDiasHabiles, 20);
    assert.equal(accesibilidad.plazoContenidoPanelDiasLectivos, 5);
  });

  it('declaracion: panelComprobadoTexto es null (aún sin comprobar), no «Pendiente de confirmar»', async () => {
    const declaracion = await section('pendientes', 'declaracion');
    assert.equal(declaracion.panelComprobado, null);
    assert.equal(declaracion.panelComprobadoTexto, null);
    assert.equal(declaracion.panelPublicado, false);
    assert.equal(declaracion.situacion, 'parcialmente-conforme');
    assert.equal(declaracion.situacionTexto, 'parcialmente conforme');
    assert.equal(declaracion.enRevision, true);
    assert.equal(declaracion.fechaSituacionTexto, '1 de octubre de 2026');
    assert.equal(declaracion.fechaPreparacionTexto, '1 de octubre de 2026');
    assert.equal(declaracion.fechaUltimaRevisionTexto, '1 de octubre de 2026');
  });

  it('declaracion: sin las entradas del panel (panel_publicado false): dos entradas y dos grupos de un elemento', async () => {
    const declaracion = await section('pendientes', 'declaracion');
    assert.deepEqual(declaracion.contenidoNoAccesible, [
      {
        contenido: 'Contenido de prueba A',
        grupo: 'falta-de-conformidad',
        ambito: 'web',
        motivo: 'Motivo de prueba A',
        alternativa: 'Alternativa de prueba A',
      },
      {
        contenido: 'Contenido de prueba B',
        grupo: 'fuera-de-ambito',
        ambito: 'web',
        motivo: 'Motivo de prueba B',
        alternativa: null,
      },
    ]);
    assert.deepEqual(
      declaracion.grupos?.map((g) => [g.grupo, g.titulo, g.elementos?.map((e) => e.contenido)]),
      [
        ['falta-de-conformidad', 'Falta de conformidad', ['Contenido de prueba A']],
        ['fuera-de-ambito', 'Fuera del ámbito de la legislación', ['Contenido de prueba B']],
      ],
    );
    assert.ok(!declaracion.grupos.some((g) => g.grupo === 'carga-desproporcionada'), 'el grupo que solo tenía una entrada de panel no debe salir');
    assert.ok(!declaracion.contenidoNoAccesible.some((e) => e.ambito === 'panel'), 'ninguna entrada de panel');
  });

  it('tratamientoEditores: responsable y base legal pendientes, encargados null', async () => {
    const tratamientoEditores = await section('pendientes', 'tratamientoEditores');
    assert.deepEqual(tratamientoEditores, {
      responsable: null,
      responsableTexto: PENDING,
      baseLegal: null,
      baseLegalTexto: PENDING,
      dpdCorreo: 'protecciondatossecd@aragon.es',
      dpdHref: 'mailto:protecciondatossecd@aragon.es',
      encargados: null,
      lugar: 'Servidor del centro en la Unión Europea (Fráncfort, Alemania)',
    });
  });
});
