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
const ROUNDS = ['Ronda 1', 'Ronda 2', 'Ronda 3'];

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
// AGENTS.md («Comprobaciones»): las pruebas no fijan el contenido real de
// content/. Sobre el proyecto real solo se comprueban estructura y textos fijos;
// los datos exactos se prueban con las fixtures (completo, pendientes...).

const FIXED = {
  'Reto motriz': { semana: '1.ª semana', paraQuien: 'Todo el centro', terms: ['Semana', 'Para quién', 'Nombre', 'Fecha', 'Hora', 'Lugar', 'En qué consiste'] },
  'Reto de tutoría': { semana: '2.ª y 3.ª semanas', paraQuien: 'Cada grupo con su tutor/a', terms: ['Semana', 'Para quién', 'Nombre', 'En qué consiste'] },
  'Reto en familia': { semana: 'Última semana', paraQuien: 'El alumnado con su familia, en casa', terms: ['Semana', 'Para quién', 'Nombre', 'En qué consiste'] },
};
const PART_CLASSES = [
  ['challenge-part', 'challenge-part--motriz'],
  ['challenge-part', 'challenge-part--tutoria'],
  ['challenge-part', 'challenge-part--familia'],
];
const NOT_CURRENT = /^Reto de (octubre|noviembre|diciembre|enero|febrero|marzo|abril|mayo|junio) de \d{4}\. No es el reto en curso\.$/;

// Orden de los hijos directos del bloque (contracts/paginas-web.md). «Las reglas del juego» y
// su ol solo están si el reto tiene pasos. Las tres secciones van juntas en div.challenge-parts
// (diseño: materiales alineados con subgrid).
function expectedChildren(hasSteps) {
  return [
    'p.challenge-status',
    'p.challenge-theme',
    'h2',
    'h3',
    'p',
    'h3',
    'p',
    ...(hasSteps ? ['h3', 'ol'] : []),
    'div.challenge-parts',
    'h3',
    'ul',
  ];
}

async function childrenOf(block) {
  return block.evaluate((el) =>
    [...el.children].map((c) => (c.classList.length ? `${c.tagName.toLowerCase()}.${c.classList[0]}` : c.tagName.toLowerCase())),
  );
}

// div.challenge-parts con exactamente las tres secciones, en orden; en cada sección,
// .challenge-part-body primero y .challenge-part-materials segundo y último solo si hay materiales.
async function checkParts(block, url) {
  const parts = block.locator(':scope > div.challenge-parts');
  await expect(parts, `${url} · un único div.challenge-parts`).toHaveCount(1);
  expect(await childrenOf(parts), `${url} · div.challenge-parts tiene exactamente las tres secciones`).toEqual([
    'section.challenge-part',
    'section.challenge-part',
    'section.challenge-part',
  ]);
  const sections = parts.locator(':scope > section.challenge-part');
  for (let i = 0; i < 3; i += 1) {
    const section = sections.nth(i);
    const hasMaterials = (await section.locator('ul.materials').count()) > 0;
    expect(await childrenOf(section), `${url} · sección ${i + 1} · cuerpo y, si hay materiales, caja de materiales al final`).toEqual(
      hasMaterials ? ['div.challenge-part-body', 'div.challenge-part-materials'] : ['div.challenge-part-body'],
    );
  }
}

// Estructura y textos fijos del bloque, sin mirar los datos de la comisión.
async function checkBlockStructure(page, url) {
  const block = page.locator('.challenge');
  await expect(block, `${url} · debe haber un único bloque .challenge`).toHaveCount(1);

  const children = await childrenOf(block);
  const hasSteps = children.includes('ol');
  expect(children, `${url} · orden de los elementos del bloque`).toEqual(expectedChildren(hasSteps));
  const headings = ['Objetivo', 'En qué consiste', ...(hasSteps ? ['Las reglas del juego'] : []), 'Fuentes'];
  await expect(block.locator(':scope > h3'), `${url} · encabezados fijos del bloque`).toHaveText(headings);

  const status = (await block.locator(':scope > p.challenge-status').textContent()).replace(/\s+/g, ' ').trim();
  expect(
    status === 'Reto en curso' || NOT_CURRENT.test(status),
    `${url} · situación «${status}»: debe ser «Reto en curso» o «Reto de <mes> de <año>. No es el reto en curso.» (FR-028)`,
  ).toBe(true);
  await expect(block.locator(':scope > h2'), `${url} · h2 con el nombre del reto`).not.toHaveText('');

  await checkParts(block, url);
  await expect(block.locator('section.challenge-part > .challenge-part-body > h3'), `${url} · encabezados de las tres secciones, en orden`).toHaveText(SECTION_TITLES);
  await expect(block.locator('section.challenge-part > .challenge-part-body > p.challenge-round'), `${url} · rondas de las tres secciones, en orden`).toHaveText(ROUNDS);
  await expect(block.locator('section.challenge-part > .challenge-part-body > p.challenge-round:first-child + h3'), `${url} · la ronda es el primer hijo de cada sección, justo antes del h3`).toHaveCount(3);
  const partClasses = await block.locator('section.challenge-part').evaluateAll((els) => els.map((el) => [...el.classList].sort()));
  expect(partClasses, `${url} · clase por tipo en cada sección`).toEqual(PART_CLASSES);
  await expect(block.locator('dl > div'), `${url} · el dl no lleva div dentro`).toHaveCount(0);

  for (const [title, fixed] of Object.entries(FIXED)) {
    const where = `${url} · «${title}»`;
    const definitions = await readDefinitions(sectionOf(page, title), where);
    expect(termsOf(definitions), `${where} · datos del dl, en orden`).toEqual(fixed.terms);
    expect(valuesOf(definitions, 'Semana')[0], `${where} · semana`).toBe(fixed.semana);
    expect(valuesOf(definitions, 'Para quién'), `${where} · para quién`).toEqual([fixed.paraQuien]);
    for (const { term, values } of definitions) {
      expect(values.length, `${where} · «${term}» debe tener valor`).toBeGreaterThan(0);
      values.forEach((v) => expect(v.text, `${where} · «${term}» no puede estar vacío (FR-004)`).not.toBe(''));
    }
  }
  await expect(sectionOf(page, 'Reto motriz').locator(':scope > .challenge-part-body > p:not(.challenge-round)'), `${url} · «Reto motriz» · recreo y autoría (FR-003)`).toHaveText([
    'En el recreo',
    'Lo ha diseñado alumnado de 2.º de Bachillerato',
  ]);

  const sources = block.locator(':scope > h3:text-is("Fuentes") + ul > li');
  expect(await sources.count(), `${url} · al menos una fuente`).toBeGreaterThan(0);
  const links = block.locator(':scope > h3:text-is("Fuentes") + ul a');
  for (let i = 0; i < (await links.count()); i += 1) {
    const link = links.nth(i);
    await expect(link, `${url} · fuente enlazada con «(sitio externo)»`).toHaveText(/ \(sitio externo\)$/);
    expect(await link.getAttribute('target'), `${url} · las fuentes no llevan target`).toBeNull();
  }
}

// Páginas de reto que hay en la salida del proyecto (sin suponer cuáles).
function challengeUrls(dir) {
  const root = path.resolve(dir, 'retos');
  if (!fs.existsSync(root)) return [];
  const urls = [];
  for (const curso of fs.readdirSync(root).sort()) {
    for (const mes of fs.readdirSync(path.join(root, curso)).sort()) {
      if (fs.existsSync(path.join(root, curso, mes, 'index.html'))) urls.push(`/retos/${curso}/${mes}/`);
    }
  }
  return urls;
}

test('real: estructura y textos fijos en la página de inicio', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  await expect(page, '/ · título de la página').toHaveTitle(`Inicio${TITLE_SUFFIX}`);
  const h1 = (await page.getByRole('heading', { level: 1 }).textContent()).replace(/\s+/g, ' ').trim();
  if ((await page.locator('.challenge').count()) > 0) {
    expect(h1.startsWith('Reto del mes: '), `/ · con reto en curso, el h1 «${h1}» debe empezar por «Reto del mes: »`).toBe(true);
    await expect(page.locator('.challenge > p.challenge-status'), '/ · el reto de inicio es el reto en curso').toHaveText('Reto en curso');
    await checkBlockStructure(page, '/');
  } else {
    expect(h1, '/ · sin reto en curso, el h1 es «Próximo reto»').toBe('Próximo reto');
  }
});

test('real: estructura y textos fijos en cada página de reto', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  for (const url of challengeUrls(testInfo.project.metadata.dir)) {
    await test.step(`${url} · estructura`, async () => {
      await page.goto(url);
      const title = await page.title();
      expect(title.startsWith('Reto de '), `${url} · el título «${title}» debe empezar por «Reto de »`).toBe(true);
      const h1 = (await page.getByRole('heading', { level: 1 }).textContent()).replace(/\s+/g, ' ').trim();
      expect(h1.startsWith('Reto de '), `${url} · el h1 «${h1}» debe empezar por «Reto de »`).toBe(true);
      await checkBlockStructure(page, url);
    });
  }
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
  // Fuentes sin url: el título como texto, sin enlace.
  await expect(block.locator(':scope > h3:text-is("Fuentes") + ul > li'), `${url} · fuentes con su título`).toHaveText(['Fuente de prueba inventada']);
  await expect(block.locator(':scope > h3:text-is("Fuentes") + ul a'), `${url} · las fuentes sin url no son enlaces`).toHaveCount(0);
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

const COMPLETE_PAGES = [
  { url: '/', h1: 'Reto del mes: noviembre · Tema de prueba de noviembre', title: `Inicio${TITLE_SUFFIX}` },
  {
    url: '/retos/2026-2027/noviembre/',
    h1: 'Reto de noviembre de 2026: Tema de prueba de noviembre',
    title: `Reto de noviembre 2026-2027${TITLE_SUFFIX}`,
  },
];

async function checkCompletePage(page, { url, h1, title }) {
  await page.goto(url);
  await expect(page, `${url} · título de la página`).toHaveTitle(title);
  await expect(page.getByRole('heading', { level: 1 }), `${url} · h1`).toHaveText(h1);

  const block = page.locator('.challenge');
  await expect(block, `${url} · debe haber un único bloque .challenge`).toHaveCount(1);
  expect(await childrenOf(block), `${url} · orden de los elementos del bloque`).toEqual(expectedChildren(true));

  await expect(block.locator(':scope > :first-child'), `${url} · situación (FR-028)`).toHaveText('Reto en curso');
  await expect(block.locator('.challenge-theme'), `${url} · mes y tema`).toHaveText('noviembre · Tema de prueba de noviembre');
  await expect(block.locator(':scope > h2'), `${url} · h2 con el nombre del reto`).toHaveText('Reto de prueba inventado');
  await expect(block.locator(':scope > h3:text-is("Objetivo") + p'), `${url} · objetivo`).toHaveText(
    'Objetivo de prueba inventado: comprobar que la web muestra todos los campos de un reto completo.',
  );
  await expect(block.locator(':scope > h3:text-is("En qué consiste") + p'), `${url} · descripción del reto`).toHaveText(
    'Descripción de prueba inventada del reto completo.',
  );
  await expect(block.locator(':scope > h3:text-is("Las reglas del juego") + ol > li'), `${url} · los pasos en una ol, en orden (FR-006)`).toHaveText([
    'Primer paso de prueba',
    'Segundo paso de prueba',
    'Tercer paso de prueba',
  ]);
  await checkParts(block, url);
  await expect(block.locator('section.challenge-part > .challenge-part-body > h3'), `${url} · encabezados de las tres secciones, en orden`).toHaveText(SECTION_TITLES);
  await expect(block.locator('section.challenge-part > .challenge-part-body > p.challenge-round'), `${url} · rondas de las tres secciones, en orden`).toHaveText(ROUNDS);
  await expect(block.locator('section.challenge-part > .challenge-part-body > p.challenge-round:first-child + h3'), `${url} · la ronda es el primer hijo de cada sección, justo antes del h3`).toHaveCount(3);

  const motriz = await expectSectionData(page, url, 'Reto motriz', {
    Semana: ['1.ª semana', 'del lunes, 9 de noviembre de 2026 al viernes, 13 de noviembre de 2026'],
    'Para quién': ['Todo el centro'],
    Nombre: ['Reto motriz de prueba'],
    Fecha: ['viernes, 13 de noviembre de 2026'],
    Hora: ['11:30'],
    Lugar: ['Patio de ejemplo'],
    'En qué consiste': ['Actividad motriz de prueba inventada, sin datos reales.'],
  });
  await expect(motriz.section.locator(':scope > .challenge-part-body > p:not(.challenge-round)'), `${url} · «Reto motriz» · recreo y autoría (FR-003)`).toHaveText([
    'En el recreo',
    'Lo ha diseñado alumnado de 2.º de Bachillerato',
  ]);

  const tutoria = await expectSectionData(page, url, 'Reto de tutoría', {
    Semana: ['2.ª y 3.ª semanas', 'del lunes, 16 de noviembre de 2026 al viernes, 27 de noviembre de 2026'],
    'Para quién': ['Cada grupo con su tutor/a'],
    Nombre: ['Reto de tutoría de prueba'],
    'En qué consiste': [
      'Descripción de prueba inventada de la tutoría. Prueba de escape: <script>alert(1)</script> y <b>negrita</b> deben verse como texto.',
    ],
  });
  const tutoriaParagraphs = tutoria.definitions.find((d) => d.term === 'En qué consiste').values[0].paragraphs;
  expect(tutoriaParagraphs, `${url} · «Reto de tutoría» · un p por párrafo de la descripción`).toEqual([
    'Descripción de prueba inventada de la tutoría.',
    'Prueba de escape: <script>alert(1)</script> y <b>negrita</b> deben verse como texto.',
  ]);
  await expect(tutoria.section.locator(':scope > .challenge-part-body > p:not(.challenge-round)'), `${url} · «Reto de tutoría» · aviso de adaptación por etapas (FR-030)`).toHaveText([
    'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a',
  ]);

  const familia = await expectSectionData(page, url, 'Reto en familia', {
    Semana: ['Última semana', 'del lunes, 16 de noviembre de 2026 al viernes, 27 de noviembre de 2026'],
    'Para quién': ['El alumnado con su familia, en casa'],
    Nombre: ['Reto en familia de prueba'],
    'En qué consiste': ['Descripción de prueba inventada del reto en familia.'],
  });
  await expect(familia.section.locator(':scope > .challenge-part-body > p:not(.challenge-round)'), `${url} · «Reto en familia» · no lleva párrafos sueltos`).toHaveCount(0);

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

test('completo: el reto en curso de noviembre en la página de inicio', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await test.step(`${COMPLETE_PAGES[0].url} · reto de noviembre`, () => checkCompletePage(page, COMPLETE_PAGES[0]));
});

test('completo: el reto de noviembre en su página, y el borrador sin página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  // La prueba depende de cómo es la fixture: diciembre es borrador.
  expect(readFixtureYaml('completo', 'retos/2026-2027-diciembre.yml').estado, 'fixture completo: diciembre debe ser borrador').toBe('borrador');

  const detail = COMPLETE_PAGES[1].url;
  await test.step(`${detail} · reto de noviembre`, () => checkCompletePage(page, COMPLETE_PAGES[1]));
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
