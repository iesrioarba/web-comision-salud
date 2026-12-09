// Escenarios de los materiales de cada reto (US2). Cada prueba es de un solo
// proyecto: el proyecto «real» sirve content/ y cada fixture sirve su carpeta de
// tests/fixtures/. Todo el contenido de las fixtures es inventado.
// Localiza por semántica y por las clases de los materiales (section.challenge-part,
// ul.materials, li.material, section.infographic-text).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { parse } from 'yaml';
import { formatFileSize } from '../../src/lib/format.js';

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));

const DELIVERY = 'Se entrega en papel o por la plataforma educativa, no a través de esta web';
const SOON = 'Disponible próximamente';
const MATERIALS_HEADING = 'Materiales';
const INFOGRAPHIC_HEADING = 'Texto de la infografía';
const TYPES = ['cartel', 'ficha', 'documento', 'justificante', 'infografia'];
const SECTION_TITLES = ['Reto motriz', 'Reto de tutoría', 'Reto en familia'];

function readFixtureYaml(name, relative) {
  return parse(fs.readFileSync(path.join(FIXTURES, name, relative), 'utf8'));
}

function onlyIn(testInfo, name) {
  test.skip(testInfo.project.name !== name, `Solo en el proyecto ${name}`);
}

function sectionOf(page, title) {
  return page
    .locator('.challenge section.challenge-part')
    .filter({ has: page.getByRole('heading', { level: 3, name: title, exact: true }) });
}

// Comprueba la lista de materiales de una sección contra lo esperado:
// items = [{ type, title, href?, link?, recipient, delivery?, paragraphs? }].
// Con href, `link` es el texto exacto del enlace; sin href, el material va sin enlace.
async function expectMaterials(page, url, sectionTitle, items) {
  const where = `${url} · «${sectionTitle}»`;
  const section = sectionOf(page, sectionTitle);
  await expect(section, `${where} · debe haber una sección con ese h3`).toHaveCount(1);
  await expect(section.locator(':scope > .challenge-part-materials > h4'), `${where} · un único h4 «Materiales»`).toHaveText([MATERIALS_HEADING]);
  await expect(section.locator(':scope > .challenge-part-materials > h4 + ul.materials'), `${where} · el h4 va seguido de ul.materials`).toHaveCount(1);
  await expect(section.locator('ul.materials'), `${where} · una sola lista de materiales`).toHaveCount(1);
  const list = section.locator('ul.materials');
  await expect(list.locator(':scope > li'), `${where} · número de materiales`).toHaveCount(items.length);
  const classes = await list.locator(':scope > li').evaluateAll((els) => els.map((el) => [...el.classList].sort()));
  expect(classes, `${where} · clase de cada material, en orden`).toEqual(items.map((item) => [`material`, `material--${item.type}`].sort()));

  for (const [index, item] of items.entries()) {
    const label = `${where} · «${item.title}»`;
    const li = list.locator(':scope > li').nth(index);
    const links = li.locator('a');
    const paragraphs = [];
    if (item.href) {
      paragraphs.push(item.link);
      await expect(links, `${label} · un solo enlace`).toHaveCount(1);
      await expect(links, `${label} · texto del enlace`).toHaveText(item.link);
      await expect(links, `${label} · href`).toHaveAttribute('href', item.href);
      expect(await links.getAttribute('target'), `${label} · sin target`).toBeNull();
      expect(await links.getAttribute('download'), `${label} · sin download`).toBeNull();
      const response = await page.request.get(item.href);
      expect(response.status(), `${label} · el fichero debe responder 200`).toBe(200);
    } else {
      paragraphs.push(item.title, SOON);
      await expect(links, `${label} · sin archivo no hay enlace`).toHaveCount(0);
    }
    paragraphs.push(item.recipient);
    if (item.delivery) paragraphs.push(DELIVERY);
    await expect(li.locator(':scope > p'), `${label} · párrafos del material, en orden`).toHaveText(paragraphs);
    if (!item.delivery) {
      await expect(li.getByText(DELIVERY), `${label} · sin aviso de entrega`).toHaveCount(0);
    }

    const text = li.locator('section.infographic-text');
    if (item.paragraphs) {
      await expect(text, `${label} · sección del texto de la infografía`).toHaveCount(1);
      await expect(text.locator(':scope > h5'), `${label} · h5 del texto`).toHaveText([INFOGRAPHIC_HEADING]);
      await expect(text.locator(':scope > p'), `${label} · texto completo de la infografía, en orden`).toHaveText(item.paragraphs);
    } else {
      await expect(text, `${label} · solo la infografía lleva texto alternativo`).toHaveCount(0);
    }
  }
}

// ---------------------------------------------------------------- real
// AGENTS.md («Comprobaciones»): sobre el proyecto real solo estructura y textos
// fijos; ni cuántos materiales hay, ni sus títulos, ni el texto de la infografía.

const LINK_TEXT = /^.+ \((PDF|Imagen PNG|Imagen JPG), (\d+ KB|\d+,\d MB)\)$/;
const RECIPIENT = /^Para: (Alumnado|Familias|Tutor\/a|Todo el centro)$/;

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

async function checkRealPage(page, url) {
  await page.goto(url);
  for (const title of SECTION_TITLES) {
    const where = `${url} · «${title}»`;
    const section = sectionOf(page, title);
    await expect(section, `${where} · debe haber una sección con ese h3`).toHaveCount(1);
    if ((await section.locator(':scope > .challenge-part-materials > h4').count()) === 0) {
      await expect(section.locator('ul.materials'), `${where} · sin h4 no hay lista`).toHaveCount(0);
      await expect(section.locator('.challenge-part-materials'), `${where} · sin materiales no hay caja de materiales`).toHaveCount(0);
      continue;
    }
    await expect(section.locator(':scope > .challenge-part-materials > h4'), `${where} · un único h4 «Materiales»`).toHaveText([MATERIALS_HEADING]);
    await expect(section.locator(':scope > .challenge-part-materials > h4 + ul.materials'), `${where} · h4 seguido de un único ul.materials`).toHaveCount(1);
    await expect(section.locator('ul.materials'), `${where} · una sola lista`).toHaveCount(1);
    const items = section.locator('ul.materials > li');
    const total = await items.count();
    expect(total, `${where} · una lista con h4 no puede estar vacía`).toBeGreaterThan(0);
    for (let i = 0; i < total; i += 1) {
      const li = items.nth(i);
      const label = `${where} · material ${i + 1}`;
      const classes = await li.evaluate((el) => [...el.classList]);
      expect(classes, `${label} · clase material`).toContain('material');
      const typeClasses = classes.filter((name) => name.startsWith('material--'));
      expect(typeClasses.length, `${label} · exactamente una clase material--<tipo>`).toBe(1);
      const type = typeClasses[0].slice('material--'.length);
      expect(TYPES, `${label} · tipo «${type}» conocido`).toContain(type);

      const links = li.locator('a');
      if ((await links.count()) > 0) {
        await expect(links, `${label} · un solo enlace`).toHaveCount(1);
        await expect(links, `${label} · texto del enlace «título (formato, tamaño)»`).toHaveText(LINK_TEXT);
        expect(await links.getAttribute('target'), `${label} · sin target`).toBeNull();
        expect(await links.getAttribute('download'), `${label} · sin download`).toBeNull();
      } else {
        await expect(li.locator(':scope > p', { hasText: new RegExp(`^${SOON}$`) }), `${label} · sin enlace, «${SOON}»`).toHaveCount(1);
      }
      await expect(li.locator(':scope > p', { hasText: RECIPIENT }), `${label} · «Para: …»`).toHaveCount(1);
      const delivery = li.locator(':scope > p', { hasText: new RegExp(`^${DELIVERY}$`) });
      await expect(delivery, `${label} · aviso de entrega solo en ficha y justificante`).toHaveCount(
        type === 'ficha' || type === 'justificante' ? 1 : 0,
      );
      const text = li.locator('section.infographic-text');
      if (type === 'infografia') {
        await expect(text, `${label} · texto de la infografía`).toHaveCount(1);
        await expect(text.locator(':scope > h5'), `${label} · h5 del texto`).toHaveText([INFOGRAPHIC_HEADING]);
        const texts = (await text.locator(':scope > p').allTextContents()).map((t) => t.trim());
        expect(texts.length, `${label} · al menos un párrafo`).toBeGreaterThan(0);
        texts.forEach((t) => expect(t, `${label} · párrafo no vacío`).not.toBe(''));
      } else {
        await expect(text, `${label} · solo la infografía lleva texto`).toHaveCount(0);
      }
    }
  }
}

test('real: estructura y textos fijos de los materiales en la página de inicio', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  if ((await page.locator('.challenge').count()) === 0) return;
  await checkRealPage(page, '/');
});

test('real: estructura y textos fijos de los materiales en cada página de reto', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  for (const url of challengeUrls(testInfo.project.metadata.dir)) {
    await test.step(`${url} · materiales`, () => checkRealPage(page, url));
  }
});

// ------------------------------------------------------------- completo

function completeItems() {
  const challenge = readFixtureYaml('completo', 'retos/2026-2027-noviembre.yml');
  const all = ['motriz', 'tutoria', 'familia'].flatMap((part) => challenge[part].materiales);
  // La prueba depende de cómo es la fixture: se comprueba antes.
  expect(
    all.map((m) => m.tipo),
    'fixture completo: tipos de material en el orden esperado',
  ).toEqual(['cartel', 'documento', 'ficha', 'infografia', 'justificante']);
  const size = (m) => {
    const file = path.join(FIXTURES, 'completo', m.archivo);
    expect(fs.existsSync(file), `fixture completo: debe existir ${m.archivo}`).toBe(true);
    return formatFileSize(fs.statSync(file).size);
  };
  const [cartel, documento, ficha, infografia, justificante] = all;
  const make = (m, type, format, recipient, extra = {}) => ({
    type,
    title: m.titulo,
    href: m.archivo,
    link: `${m.titulo} (${format}, ${size(m)})`,
    recipient,
    ...extra,
  });
  return {
    'Reto motriz': [make(cartel, 'cartel', 'Imagen PNG', 'Para: Todo el centro')],
    'Reto de tutoría': [
      make(documento, 'documento', 'PDF', 'Para: Tutor/a'),
      make(ficha, 'ficha', 'PDF', 'Para: Alumnado', { delivery: true }),
      make(infografia, 'infografia', 'Imagen JPG', 'Para: Todo el centro', {
        paragraphs: [
          '1. Primer punto de la infografía de prueba.',
          '2. Segundo punto de la infografía de prueba.',
          '3. Tercer punto de la infografía de prueba.',
        ],
      }),
    ],
    'Reto en familia': [make(justificante, 'justificante', 'PDF', 'Para: Familias', { delivery: true })],
  };
}

for (const url of ['/', '/retos/2026-2027/noviembre/']) {
  test(`completo: materiales en ${url}`, async ({ page }, testInfo) => {
    onlyIn(testInfo, 'completo');
    const expected = completeItems();
    await page.goto(url);
    for (const [title, items] of Object.entries(expected)) {
      await test.step(`${url} · ${title}`, () => expectMaterials(page, url, title, items));
    }
  });
}

// ----------------------------------------------------------- pendientes

for (const url of ['/', '/retos/2026-2027/octubre/']) {
  test(`pendientes: materiales sin archivo en ${url}`, async ({ page }, testInfo) => {
    onlyIn(testInfo, 'pendientes');
    // La prueba depende de cómo es la fixture: se comprueba antes.
    const challenge = readFixtureYaml('pendientes', 'retos/2026-2027-octubre.yml');
    const all = ['motriz', 'tutoria', 'familia'].flatMap((part) => challenge[part].materiales);
    expect(
      all.map((m) => m.titulo),
      'fixture pendientes: títulos de los materiales, en orden',
    ).toEqual([
      'Cartel pendiente de prueba',
      'Ficha pendiente de prueba',
      'Documento pendiente de prueba',
      'Infografía pendiente de prueba',
      'Justificante pendiente de prueba',
    ]);
    for (const m of all) {
      expect(m.archivo || null, `fixture pendientes: «${m.titulo}» no debe tener archivo`).toBeNull();
    }
    expect(
      all[3].version_texto,
      'fixture pendientes: texto de la infografía de dos párrafos',
    ).toBe('Primer párrafo de prueba de la infografía pendiente.\n\nSegundo párrafo de prueba de la infografía pendiente.');

    const item = (m, type, recipient, extra = {}) => ({ type, title: m.titulo, recipient, ...extra });
    const expected = {
      'Reto motriz': [item(all[0], 'cartel', 'Para: Todo el centro')],
      'Reto de tutoría': [
        item(all[1], 'ficha', 'Para: Alumnado', { delivery: true }),
        item(all[2], 'documento', 'Para: Tutor/a'),
        item(all[3], 'infografia', 'Para: Todo el centro', {
          paragraphs: [
            'Primer párrafo de prueba de la infografía pendiente.',
            'Segundo párrafo de prueba de la infografía pendiente.',
          ],
        }),
      ],
      'Reto en familia': [item(all[4], 'justificante', 'Para: Familias', { delivery: true })],
    };

    await page.goto(url);
    await expect(page.locator('ul.materials a'), `${url} · ningún material sin archivo lleva enlace`).toHaveCount(0);
    for (const [title, items] of Object.entries(expected)) {
      await test.step(`${url} · ${title}`, () => expectMaterials(page, url, title, items));
    }
  });
}

// ----------------------------------------------------- sin-reto-en-curso

test('sin-reto-en-curso: sin materiales no hay encabezado ni lista', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  // La prueba depende de cómo es la fixture: sus retos no tienen materiales.
  for (const month of ['octubre', 'noviembre']) {
    const challenge = readFixtureYaml('sin-reto-en-curso', `retos/2026-2027-${month}.yml`);
    for (const part of ['motriz', 'tutoria', 'familia']) {
      expect(challenge[part].materiales ?? [], `fixture sin-reto-en-curso: ${month} · ${part} sin materiales`).toEqual([]);
    }
  }
  for (const month of ['octubre', 'noviembre']) {
    const url = `/retos/2026-2027/${month}/`;
    await test.step(`${url} · sin materiales`, async () => {
      await page.goto(url);
      await expect(page.locator('.challenge'), `${url} · debe haber bloque de reto`).toHaveCount(1);
      await expect(page.locator('.challenge section.challenge-part h4'), `${url} · sin h4 «Materiales»`).toHaveCount(0);
      await expect(page.locator('ul.materials'), `${url} · sin lista de materiales`).toHaveCount(0);
    });
  }
});
