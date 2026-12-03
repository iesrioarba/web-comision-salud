// Escenarios del reto del mes (US1). Cada prueba es de un solo proyecto: el
// proyecto «real» sirve content/ y cada fixture sirve su carpeta de
// tests/fixtures/. Todo el contenido de las fixtures es inventado.
// Localiza por semántica y por las clases del bloque (.challenge,
// p.challenge-status, .challenge-theme, section.challenge-part, dl).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { parse } from 'yaml';

const TITLE_SUFFIX = ' · Comisión de Salud · IES Río Arba';
const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));

const MISSING = 'Por confirmar';
const SECTION_TITLES = ['Reto motriz', 'Reto de tutoría', 'Reto en familia'];

function readFixtureYaml(name, relative) {
  return parse(fs.readFileSync(path.join(FIXTURES, name, relative), 'utf8'));
}

function onlyIn(testInfo, name) {
  test.skip(testInfo.project.name !== name, `Solo en el proyecto ${name}`);
}

// Los datos de una sección: [{ term, values: [{ text, paragraphs }] }], donde
// values son los dd que siguen a cada dt hasta el siguiente dt.
async function readDefinitions(section, where) {
  const list = section.locator('dl');
  await expect(list, `${where} · cada reto debe tener un único dl con sus datos`).toHaveCount(1);
  return list.evaluate((dl) => {
    const norm = (text) => text.replace(/\s+/g, ' ').trim();
    const terms = [];
    let current = null;
    for (const child of dl.children) {
      if (child.tagName === 'DT') {
        current = { term: norm(child.textContent), values: [] };
        terms.push(current);
      } else if (child.tagName === 'DD' && current) {
        current.values.push({
          text: norm(child.textContent),
          paragraphs: [...child.children].filter((c) => c.tagName === 'P').map((p) => norm(p.textContent)),
        });
      } else {
        current = null;
        terms.push({ term: `<${child.tagName.toLowerCase()}> inesperado dentro del dl`, values: [] });
      }
    }
    return terms;
  });
}

const termsOf = (definitions) => definitions.map((d) => d.term);

function valuesOf(definitions, term) {
  const found = definitions.find((d) => d.term === term);
  return found ? found.values.map((v) => v.text) : null;
}

function sectionOf(page, title) {
  return page
    .locator('.challenge section.challenge-part')
    .filter({ has: page.getByRole('heading', { level: 3, name: title, exact: true }) });
}

// Comprueba los datos de una sección: términos en orden y valores de cada uno.
async function expectSectionData(page, url, title, expected) {
  const where = `${url} · «${title}»`;
  const section = sectionOf(page, title);
  await expect(section, `${where} · debe haber una sección con ese h3`).toHaveCount(1);
  const definitions = await readDefinitions(section, where);
  expect(termsOf(definitions), `${where} · datos del dl, en orden`).toEqual(Object.keys(expected));
  for (const [term, values] of Object.entries(expected)) {
    expect(valuesOf(definitions, term), `${where} · «${term}»`).toEqual(values);
  }
  return { section, definitions };
}

// ---------------------------------------------------------------- real

const REAL_PAGES = [
  {
    url: '/',
    h1: 'Reto del mes: octubre · Gestión del conflicto',
    title: `Inicio${TITLE_SUFFIX}`,
  },
  {
    url: '/retos/2026-2027/octubre/',
    h1: 'Reto de octubre de 2026: Gestión del conflicto',
    title: `Reto de octubre 2026-2027${TITLE_SUFFIX}`,
  },
];

async function checkRealPage(page, { url, h1, title }) {
  await page.goto(url);
  await expect(page, `${url} · título de la página`).toHaveTitle(title);
  await expect(page.getByRole('heading', { level: 1 }), `${url} · h1`).toHaveText(h1);

  const block = page.locator('.challenge');
  await expect(block, `${url} · debe haber un único bloque .challenge`).toHaveCount(1);

  // Orden de los hijos directos del bloque (contracts/paginas-web.md).
  const children = await block.evaluate((el) =>
    [...el.children].map((c) => (c.classList.length ? `${c.tagName.toLowerCase()}.${c.classList[0]}` : c.tagName.toLowerCase())),
  );
  expect(children, `${url} · orden de los elementos del bloque`).toEqual([
    'p.challenge-status',
    'p.challenge-theme',
    'h2',
    'h3',
    'p',
    'h3',
    'p',
    'h3',
    'ol',
    'section.challenge-part',
    'section.challenge-part',
    'section.challenge-part',
    'h3',
    'ul',
  ]);

  const status = block.locator(':scope > :first-child');
  await expect(status, `${url} · la situación es el primer elemento y es p.challenge-status`).toHaveClass(/\bchallenge-status\b/);
  await expect(status, `${url} · situación (FR-028)`).toHaveText('Reto en curso');
  await expect(block.locator('.challenge-theme'), `${url} · mes y tema`).toHaveText('octubre · Gestión del conflicto');
  await expect(block.locator(':scope > h2'), `${url} · h2 con el nombre del reto`).toHaveText('Resolver, no ganar');

  await expect(block.locator(':scope > h3').filter({ hasText: /^Objetivo$/ }), `${url} · h3 «Objetivo»`).toHaveCount(1);
  await expect(block.locator(':scope > h3:text-is("Objetivo") + p'), `${url} · objetivo`).toHaveText(
    'Que el alumnado tome conciencia de sus respuestas automáticas ante el conflicto y practique de forma deliberada una herramienta de comunicación asertiva en sus relaciones habituales.',
  );
  await expect(block.locator(':scope > h3:text-is("En qué consiste") + p'), `${url} · descripción del reto`).toHaveText(
    'Comunicación asertiva con Mensajes-Yo en 4 pasos.',
  );

  // Pasos (FR-006): ol, en orden y con el texto exacto.
  await expect(block.locator(':scope > h3:text-is("Pasos") + ol > li'), `${url} · los 4 pasos en una ol, en orden (FR-006)`).toHaveText([
    '¿Qué ha pasado?',
    '¿Cómo lo he vivido yo?',
    '¿Cómo lo ha vivido la otra persona?',
    '¿Qué podemos hacer ahora?',
  ]);

  // Las tres secciones, en orden.
  await expect(block.locator('section.challenge-part > h3'), `${url} · encabezados de las tres secciones, en orden`).toHaveText(SECTION_TITLES);
  await expect(block.locator('dl > div'), `${url} · el dl no lleva div dentro`).toHaveCount(0);
  // Una clase por tipo de reto, para que el diseño (T020) no toque plantillas.
  const partClasses = await block.locator('section.challenge-part').evaluateAll((els) => els.map((el) => [...el.classList].sort()));
  expect(partClasses, `${url} · clase por tipo en cada sección`).toEqual([
    ['challenge-part', 'challenge-part--motriz'],
    ['challenge-part', 'challenge-part--tutoria'],
    ['challenge-part', 'challenge-part--familia'],
  ]);

  // Reto motriz.
  const motriz = await expectSectionData(page, url, 'Reto motriz', {
    Semana: ['1.ª semana'],
    'Para quién': ['Todo el centro'],
    Nombre: ['Banco Chipi Chipi'],
    Fecha: ['viernes, 9 de octubre de 2026'],
    Hora: ['11:30'],
    Lugar: [MISSING],
    'En qué consiste': [MISSING],
  });
  await expect(motriz.section.locator(':scope > p'), `${url} · «Reto motriz» · recreo y autoría (FR-003)`).toHaveText([
    'En el recreo',
    'Lo ha diseñado alumnado de 2.º de Bachillerato',
  ]);

  // Reto de tutoría: sin nombre propio y con el aviso de adaptación (FR-030).
  const tutoria = await expectSectionData(page, url, 'Reto de tutoría', {
    Semana: ['2.ª y 3.ª semanas'],
    'Para quién': ['Cada grupo con su tutor/a'],
    Nombre: ['Reto de tutoría'],
    'En qué consiste': [
      'Dos sesiones de 45-50 minutos separadas por una semana de práctica autónoma. En la primera se presenta la herramienta y se entrega la ficha. Durante la semana, cada alumno/a aplica los 4 pasos a un único desacuerdo real. En la segunda se pone en común.',
    ],
  });
  const tutoriaParagraphs = tutoria.definitions.find((d) => d.term === 'En qué consiste').values[0].paragraphs;
  expect(tutoriaParagraphs, `${url} · «Reto de tutoría» · un p por párrafo de la descripción`).toEqual([
    'Dos sesiones de 45-50 minutos separadas por una semana de práctica autónoma.',
    'En la primera se presenta la herramienta y se entrega la ficha. Durante la semana, cada alumno/a aplica los 4 pasos a un único desacuerdo real. En la segunda se pone en común.',
  ]);
  await expect(tutoria.section.locator(':scope > p'), `${url} · «Reto de tutoría» · aviso de adaptación por etapas (FR-030)`).toHaveText([
    'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a',
  ]);

  // Reto en familia.
  const familia = await expectSectionData(page, url, 'Reto en familia', {
    Semana: ['Última semana'],
    'Para quién': ['El alumnado con su familia, en casa'],
    Nombre: ['Reto en familia'],
    'En qué consiste': [
      'Una conversación en casa de 15 a 20 minutos sobre un desacuerdo cotidiano siguiendo los mismos 4 pasos, con un justificante que se devuelve en papel o por la plataforma educativa.',
    ],
  });
  await expect(familia.section.locator(':scope > p'), `${url} · «Reto en familia» · no lleva párrafos sueltos`).toHaveCount(0);

  // Fuentes: sin url, texto sin enlace.
  await expect(block.locator(':scope > h3:text-is("Fuentes") + ul > li'), `${url} · fuentes con su título`).toHaveText([
    'Modelo de los Mensajes-Yo de Thomas Gordon',
    'Comunicación no violenta de Marshall Rosenberg',
  ]);
  await expect(block.locator(':scope > h3:text-is("Fuentes") + ul a'), `${url} · las fuentes sin url no son enlaces`).toHaveCount(0);
}

test('real: el reto en curso de octubre en la página de inicio', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await test.step(`${REAL_PAGES[0].url} · reto de octubre`, () => checkRealPage(page, REAL_PAGES[0]));
});

test('real: el reto de octubre en su propia página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await test.step(`${REAL_PAGES[1].url} · reto de octubre`, () => checkRealPage(page, REAL_PAGES[1]));
});

// ----------------------------------------------------------- pendientes

async function checkPendingPage(page, url) {
  await page.goto(url);
  const block = page.locator('.challenge');
  await expect(block, `${url} · debe haber un único bloque .challenge`).toHaveCount(1);

  const values = await block.locator('dd').evaluateAll((els) => els.map((el) => el.textContent.trim()));
  expect(values.length, `${url} · debe haber dd (si no, la comprobación de vacíos no demuestra nada)`).toBeGreaterThan(0);
  expect(values.filter((text) => text === '').length, `${url} · ningún dd puede estar vacío (SC-008)`).toBe(0);

  // Pendientes de motriz: «Por confirmar» en fecha, hora, lugar y descripción (SC-008).
  await expectSectionData(page, url, 'Reto motriz', {
    Semana: ['1.ª semana'],
    'Para quién': ['Todo el centro'],
    Nombre: ['Reto motriz de prueba'],
    Fecha: [MISSING],
    Hora: [MISSING],
    Lugar: [MISSING],
    'En qué consiste': [MISSING],
  });
  // Sin fechas de semana: un solo dd en «Semana» y sin «Por confirmar» (FR-004).
  await expectSectionData(page, url, 'Reto de tutoría', {
    Semana: ['2.ª y 3.ª semanas'],
    'Para quién': ['Cada grupo con su tutor/a'],
    Nombre: ['Reto de tutoría'],
    'En qué consiste': ['Descripción de tutoría de prueba inventada.'],
  });
  await expectSectionData(page, url, 'Reto en familia', {
    Semana: ['Última semana'],
    'Para quién': ['El alumnado con su familia, en casa'],
    Nombre: ['Reto en familia'],
    'En qué consiste': ['Descripción de familia de prueba inventada.'],
  });
}

for (const url of ['/', '/retos/2026-2027/octubre/']) {
  test(`pendientes: datos por confirmar en ${url}`, async ({ page }, testInfo) => {
    onlyIn(testInfo, 'pendientes');
    // La prueba depende de cómo es la fixture: se comprueba antes.
    const challenge = readFixtureYaml('pendientes', 'retos/2026-2027-octubre.yml');
    expect(challenge.motriz.descripcion, 'fixture pendientes: la descripción del motriz debe estar vacía').toBe('');
    expect(challenge.motriz.fecha, 'fixture pendientes: la fecha del motriz debe ser null').toBeNull();
    expect(challenge.motriz.hora, 'fixture pendientes: la hora del motriz debe ser null').toBeNull();
    expect(challenge.motriz.lugar, 'fixture pendientes: el lugar del motriz debe faltar').toBeUndefined();
    for (const part of ['motriz', 'tutoria', 'familia']) {
      expect(challenge[part].desde, `fixture pendientes: ${part} no debe tener fechas de semana`).toBeUndefined();
    }
    expect(challenge.tutoria.nombre, 'fixture pendientes: la tutoría no debe tener nombre').toBe('');
    expect(challenge.familia.nombre, 'fixture pendientes: la familia no debe tener nombre').toBeNull();

    await test.step(`${url} · datos pendientes`, () => checkPendingPage(page, url));
  });
}

// ------------------------------------------------------------- completo

async function checkCompletePage(page, url) {
  await page.goto(url);
  const block = page.locator('.challenge');
  await expect(block, `${url} · debe haber un único bloque .challenge`).toHaveCount(1);

  const motriz = sectionOf(page, 'Reto motriz');
  const motrizData = await readDefinitions(motriz, `${url} · «Reto motriz»`);
  expect(valuesOf(motrizData, 'Semana'), `${url} · «Reto motriz» · semana y fechas (N8)`).toEqual([
    '1.ª semana',
    'del lunes, 9 de noviembre de 2026 al viernes, 13 de noviembre de 2026',
  ]);
  for (const title of ['Reto de tutoría', 'Reto en familia']) {
    const data = await readDefinitions(sectionOf(page, title), `${url} · «${title}»`);
    expect(valuesOf(data, 'Semana'), `${url} · «${title}» · semana y fechas (N8)`).toEqual([
      title === 'Reto de tutoría' ? '2.ª y 3.ª semanas' : 'Última semana',
      'del lunes, 16 de noviembre de 2026 al viernes, 27 de noviembre de 2026',
    ]);
  }

  // Fuentes con url: enlace con «(sitio externo)», misma pestaña (decisión 7 del plan).
  const sources = block.locator(':scope > h3:text-is("Fuentes") + ul a');
  await expect(sources, `${url} · las dos fuentes con url son enlaces`).toHaveCount(2);
  const expectedLinks = [
    ['Fuente de prueba inventada uno (sitio externo)', 'https://example.org/fuente-uno'],
    ['Fuente de prueba inventada dos (sitio externo)', 'https://example.org/fuente-dos'],
  ];
  for (const [name, href] of expectedLinks) {
    const link = block.getByRole('link', { name, exact: true });
    await expect(link, `${url} · enlace «${name}»`).toHaveCount(1);
    await expect(link, `${url} · href de «${name}»`).toHaveAttribute('href', href);
    expect(await link.getAttribute('target'), `${url} · «${name}» no debe tener target`).toBeNull();
  }
}

test('completo: fechas de semana y fuentes con enlace en la página de inicio', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await test.step('/ · fechas y fuentes', () => checkCompletePage(page, '/'));
});

test('completo: fechas de semana y fuentes con enlace, y el borrador sin página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  // La prueba depende de cómo es la fixture: diciembre es borrador.
  expect(readFixtureYaml('completo', 'retos/2026-2027-diciembre.yml').estado, 'fixture completo: diciembre debe ser borrador').toBe('borrador');

  const detail = '/retos/2026-2027/noviembre/';
  await test.step(`${detail} · fechas y fuentes`, () => checkCompletePage(page, detail));
  await test.step(`${detail} · responde 200`, async () => {
    const response = await page.goto(detail);
    expect(response.status(), `${detail} · el reto publicado debe tener página`).toBe(200);
  });
  await test.step('/retos/2026-2027/diciembre/ · responde 404', async () => {
    const response = await page.goto('/retos/2026-2027/diciembre/');
    expect(response.status(), '/retos/2026-2027/diciembre/ · el borrador no debe generar página').toBe(404);
  });
});

// ----------------------------------------------------- sin-reto-en-curso

test('sin-reto-en-curso: inicio con «Próximo reto» y retos con «No es el reto en curso»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  // La prueba depende de cómo es la fixture.
  const course = readFixtureYaml('sin-reto-en-curso', 'curso.yml');
  expect(course.en_curso, 'fixture sin-reto-en-curso: no debe haber reto en curso').toBe('');
  expect(readFixtureYaml('sin-reto-en-curso', 'retos/2026-2027-diciembre.yml').estado, 'fixture sin-reto-en-curso: diciembre debe ser borrador').toBe('borrador');

  await test.step('/ · sin reto en curso', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 }), '/ · h1 sin reto en curso').toHaveText('Próximo reto');
    await expect(page.locator('.challenge'), '/ · no debe haber bloque de reto').toHaveCount(0);
  });

  for (const [month, text] of [
    ['octubre', 'Reto de octubre de 2026. No es el reto en curso.'],
    ['noviembre', 'Reto de noviembre de 2026. No es el reto en curso.'],
  ]) {
    const url = `/retos/2026-2027/${month}/`;
    await test.step(`${url} · situación`, async () => {
      const response = await page.goto(url);
      expect(response.status(), `${url} · el reto publicado debe tener página`).toBe(200);
      await expect(page.locator('.challenge > :first-child'), `${url} · situación (FR-028)`).toHaveText(text);
      await expect(page.locator('.challenge > p.challenge-status'), `${url} · la situación es p.challenge-status`).toHaveCount(1);
    });
  }

  await test.step('/retos/2026-2027/diciembre/ · borrador', async () => {
    const response = await page.goto('/retos/2026-2027/diciembre/');
    expect(response.status(), '/retos/2026-2027/diciembre/ · el borrador no debe generar página').toBe(404);
  });
});

// --------------------------------------------------- sin-reto-ni-anuncio

test('sin-reto-ni-anuncio: inicio con «Próximo reto» y sin carpeta retos/', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-ni-anuncio');
  // La prueba depende de cómo es la fixture: nada publicado ni anunciado.
  const course = readFixtureYaml('sin-reto-ni-anuncio', 'curso.yml');
  expect(course.en_curso, 'fixture sin-reto-ni-anuncio: no debe haber reto en curso').toBe('');
  expect(course.proximo_mes, 'fixture sin-reto-ni-anuncio: no debe haber próximo mes').toBe('');
  const challengesDir = path.join(FIXTURES, 'sin-reto-ni-anuncio', 'retos');
  const published = fs.existsSync(challengesDir)
    ? fs.readdirSync(challengesDir).filter((name) => name.endsWith('.yml'))
    : [];
  expect(published, 'fixture sin-reto-ni-anuncio: no debe tener retos').toEqual([]);

  await test.step('/ · sin reto ni anuncio', async () => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 }), '/ · h1 sin reto ni anuncio').toHaveText('Próximo reto');
    await expect(page.locator('.challenge'), '/ · no debe haber bloque de reto').toHaveCount(0);
  });

  const { dir } = testInfo.project.metadata;
  expect(fs.existsSync(path.resolve(dir, 'retos')), `${dir}/retos/ no debe existir: no hay retos publicados`).toBe(false);
});
