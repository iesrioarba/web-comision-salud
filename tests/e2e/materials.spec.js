// Escenarios de los materiales de cada reto (US2). Cada prueba es de un solo
// proyecto: el proyecto «real» sirve content/ y cada fixture sirve su carpeta de
// tests/fixtures/. Todo el contenido de las fixtures es inventado.
// Localiza por semántica y por las clases de los materiales (section.challenge-part,
// ul.materials, li.material, details.infographic-text).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { parse } from 'yaml';
import { formatFileSize } from '../../src/lib/format.js';

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));

const DELIVERY = 'Se entrega en papel o por la plataforma educativa, no a través de esta web';
const AI_NOTICE = 'Imagen creada con ayuda de IA';
const SOON = 'Disponible próximamente';
const MATERIALS_HEADING = 'Materiales';
const INFOGRAPHIC_SUMMARY = 'Ver el texto de la infografía';
const NEW_TAB = 'se abre en una pestaña nueva';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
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

// El enlace se abre en pestaña nueva, con el aviso dentro del texto (y del nombre accesible).
async function expectNewTabLink(li, links, text, label) {
  expect(await links.getAttribute('target'), `${label} · target _blank`).toBe('_blank');
  expect(((await links.getAttribute('rel')) ?? '').split(/\s+/), `${label} · rel con noopener`).toContain('noopener');
  expect(await links.getAttribute('download'), `${label} · sin download`).toBeNull();
  const own = (await links.textContent()).trim();
  expect(own, `${label} · el texto del enlace lleva el aviso`).toContain(`, ${NEW_TAB})`);
  await expect(li.getByRole('link', { name: text ?? own, exact: true }), `${label} · nombre accesible del enlace`).toHaveCount(1);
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
      await expectNewTabLink(li, links, item.link, label);
      const response = await page.request.get(item.href);
      expect(response.status(), `${label} · el fichero debe responder 200`).toBe(200);
    } else {
      paragraphs.push(item.title, SOON);
      await expect(links, `${label} · sin archivo no hay enlace`).toHaveCount(0);
    }
    paragraphs.push(item.recipient);
    if (item.aviso) paragraphs.push(AI_NOTICE);
    if (item.delivery) paragraphs.push(DELIVERY);
    await expect(li.locator(':scope > p'), `${label} · párrafos del material, en orden`).toHaveText(paragraphs);
    if (!item.delivery) {
      await expect(li.getByText(DELIVERY), `${label} · sin aviso de entrega`).toHaveCount(0);
    }

    const text = li.locator('details.infographic-text');
    if (item.paragraphs) {
      await expect(text, `${label} · details del texto de la infografía`).toHaveCount(1);
      expect(await text.getAttribute('open'), `${label} · details plegado`).toBeNull();
      expect(await text.evaluate((el) => el.firstElementChild.tagName), `${label} · primer hijo summary`).toBe('SUMMARY');
      const summary = text.locator(':scope > summary');
      await expect(summary, `${label} · texto del summary`).toHaveText(INFOGRAPHIC_SUMMARY, { useInnerText: true });
      await expect(text.locator('h5'), `${label} · sin h5 dentro`).toHaveCount(0);
      const ps = text.locator(':scope > p');
      await expect(ps, `${label} · texto completo de la infografía, en orden`).toHaveText(item.paragraphs);
      for (const p of await ps.all()) await expect(p, `${label} · párrafo oculto al cargar`).toBeHidden();
      await summary.focus();
      await page.keyboard.press('Enter');
      expect(await text.getAttribute('open'), `${label} · details abierto con el teclado`).not.toBeNull();
      for (const p of await ps.all()) await expect(p, `${label} · párrafo visible tras abrir`).toBeVisible();
    } else {
      await expect(text, `${label} · solo la infografía lleva texto alternativo`).toHaveCount(0);
    }
  }
}

// ---------------------------------------------------------------- real
// AGENTS.md («Comprobaciones»): sobre el proyecto real solo estructura y textos
// fijos; ni cuántos materiales hay, ni sus títulos, ni el texto de la infografía.

const LINK_TEXT = /^.+ \((PDF|Imagen PNG|Imagen JPG), (\d+ KB|\d+,\d MB), se abre en una pestaña nueva\)$/;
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
        await expect(links, `${label} · texto del enlace «título (formato, tamaño, aviso)»`).toHaveText(LINK_TEXT);
        await expectNewTabLink(li, links, null, label);
      } else {
        await expect(li.locator(':scope > p', { hasText: new RegExp(`^${SOON}$`) }), `${label} · sin enlace, «${SOON}»`).toHaveCount(1);
      }
      await expect(li.locator(':scope > p', { hasText: RECIPIENT }), `${label} · «Para: …»`).toHaveCount(1);
      const delivery = li.locator(':scope > p', { hasText: new RegExp(`^${DELIVERY}$`) });
      await expect(delivery, `${label} · aviso de entrega solo en ficha y justificante`).toHaveCount(
        type === 'ficha' || type === 'justificante' ? 1 : 0,
      );
      const text = li.locator('details.infographic-text');
      if (type === 'infografia') {
        await expect(text, `${label} · texto de la infografía`).toHaveCount(1);
        expect(await text.getAttribute('open'), `${label} · details plegado`).toBeNull();
        expect(await text.evaluate((el) => el.firstElementChild.tagName), `${label} · primer hijo summary`).toBe('SUMMARY');
        await expect(text.locator(':scope > summary'), `${label} · texto del summary`).toHaveText(INFOGRAPHIC_SUMMARY, { useInnerText: true });
        await expect(text.locator('h5'), `${label} · sin h5 dentro`).toHaveCount(0);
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

// Sin fijar qué materiales llevan aviso: los que lo llevan deben ser cartel o infografía.
async function checkRealAiNotices(page, url) {
  await page.goto(url);
  const notices = page.locator('li.material > p.ai-notice');
  const total = await notices.count();
  for (let i = 0; i < total; i += 1) {
    const notice = notices.nth(i);
    const label = `${url} · aviso de IA ${i + 1}`;
    const li = notice.locator('xpath=ancestor::li[contains(@class, "material")][1]');
    const classes = await li.evaluate((el) => [...el.classList]);
    expect(
      classes.some((name) => name === 'material--cartel' || name === 'material--infografia'),
      `${label} · solo en carteles e infografías (clases: ${classes.join(' ')})`,
    ).toBe(true);
    await expect(notice, `${label} · texto exacto`).toHaveText(AI_NOTICE);
    await expect(notice.locator('img'), `${label} · un icono`).toHaveCount(1);
    await expect(notice.locator('img'), `${label} · icono decorativo`).toHaveAttribute('alt', '');
  }
}

test('real: el aviso de IA, si lo hay, es de un cartel o una infografía, con el texto exacto y el icono decorativo', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  if ((await page.locator('.challenge').count()) > 0) await checkRealAiNotices(page, '/');
  for (const url of challengeUrls(testInfo.project.metadata.dir)) {
    await test.step(`${url} · aviso de IA`, () => checkRealAiNotices(page, url));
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
    link: `${m.titulo} (${format}, ${size(m)}, ${NEW_TAB})`,
    recipient,
    ...extra,
  });
  return {
    'Reto motriz': [make(cartel, 'cartel', 'Imagen PNG', 'Para: Todo el centro')],
    'Reto de tutoría': [
      make(documento, 'documento', 'PDF', 'Para: Tutor/a'),
      make(ficha, 'ficha', 'PDF', 'Para: Alumnado', { delivery: true }),
      make(infografia, 'infografia', 'Imagen JPG', 'Para: Todo el centro', {
        aviso: true,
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

const INFOGRAPHIC_URL = '/retos/2026-2027/noviembre/';

test('completo: solo la infografía lleva el aviso de IA, justo después de «Para: …», con icono decorativo del mismo origen', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await page.goto(INFOGRAPHIC_URL);
  await expect(page.locator('p.ai-notice'), 'un solo aviso en la página').toHaveCount(1);
  const infographic = page.locator('li.material--infografia');
  await expect(infographic.locator('p.ai-notice'), 'el aviso está en la infografía').toHaveCount(1);
  const notice = infographic.locator('p.ai-notice');
  await expect(notice, 'texto exacto').toHaveText(AI_NOTICE);
  await expect(
    infographic.locator(':scope > p', { hasText: /^Para: / }).locator('xpath=following-sibling::*[1]'),
    'el aviso va justo después de «Para: …»',
  ).toHaveClass('ai-notice');
  const img = notice.locator('img');
  await expect(img, 'exactamente un img').toHaveCount(1);
  await expect(img, 'alt vacío').toHaveAttribute('alt', '');
  const src = await img.getAttribute('src');
  const response = await page.request.get(src);
  expect(response.status(), 'el icono responde 200').toBe(200);
  expect(response.headers()['content-type'], 'tipo del icono').toContain('image/svg+xml');
  for (const type of ['cartel', 'documento', 'ficha', 'justificante']) {
    await expect(page.locator(`li.material--${type} p.ai-notice`), `${type} sin aviso de IA`).toHaveCount(0);
  }
});

test('completo: el texto de la infografía abierto con el teclado no tiene infracciones de axe', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await page.goto(INFOGRAPHIC_URL);
  const details = page.locator('details.infographic-text');
  await expect(details, 'debe haber un solo texto de infografía').toHaveCount(1);
  await details.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  expect(await details.getAttribute('open'), 'el details debe abrirse con el teclado').not.toBeNull();
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help}`), 'axe WCAG 2.1 AA con el texto abierto').toEqual([]);
});

test('completo: al imprimir el texto de la infografía plegado se ve', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await page.goto(INFOGRAPHIC_URL);
  await page.emulateMedia({ media: 'print' });
  const details = page.locator('details.infographic-text');
  await expect(details, 'debe haber un solo texto de infografía').toHaveCount(1);
  expect(await details.getAttribute('open'), 'el details sigue cerrado').toBeNull();
  const ps = details.locator(':scope > p');
  expect(await ps.count(), 'al menos un párrafo').toBeGreaterThan(0);
  for (const p of await ps.all()) await expect(p, 'párrafo visible al imprimir').toBeVisible();
});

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
