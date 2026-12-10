// Escenarios del calendario del curso y del «próximo reto» (US4). Cada prueba
// es de un solo proyecto: «real» sirve content/ y cada fixture sirve su carpeta
// de tests/fixtures/. Todo el contenido de las fixtures es inventado.
// Localiza por semántica y por las clases de la interfaz de T042 (ol.calendar,
// li.calendar-month, p.calendar-month-status, p.calendar-link, p.next-challenge,
// p.last-published). Sobre «real» solo se comprueban estructura y textos fijos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { parse } from 'yaml';

const TITLE_SUFFIX = ' · Comisión de Salud · IES Río Arba';
const MONTHS = ['octubre', 'noviembre', 'diciembre', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio'];
const MONTH_ALT = MONTHS.join('|');
const CURSO = '2026-2027';
const BASE = 'calendar-month';
const CURRENT = 'calendar-month--current';
const PUBLISHED = 'calendar-month--published';
const NO_THEME = 'calendar-month--no-theme';
const STATUS_CURRENT = 'Reto en curso';

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));

// Premisas de las que dependen las pruebas de una fixture (assert previo): curso,
// temas, en_curso, proximo_mes y los retos que existen con su estado (y nombre).
function expectFixture(name, { enCurso, proximoMes, noTheme = [], retos }) {
  const dir = path.join(FIXTURES, name);
  const read = (file) => parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const curso = read('curso.yml');
  expect(curso.curso, `la fixture ${name} debe ser del curso ${CURSO}`).toBe(CURSO);
  expect(
    curso.meses.map((m) => [m.mes, m.tema]),
    `la fixture ${name} debe tener los 9 meses con «${theme('<mes>')}» (vacío en: ${noTheme.join(', ') || 'ninguno'})`,
  ).toEqual(MONTHS.map((m) => [m, noTheme.includes(m) ? '' : theme(m)]));
  expect(curso.en_curso, `la fixture ${name} debe tener en_curso «${enCurso}»`).toBe(enCurso);
  expect(curso.proximo_mes, `la fixture ${name} debe tener proximo_mes «${proximoMes}»`).toBe(proximoMes);
  const retosDir = path.join(dir, 'retos');
  const found = fs.existsSync(retosDir) ? fs.readdirSync(retosDir).filter((f) => f.endsWith('.yml')).sort() : [];
  const actual = found.map((f) => {
    const r = read(path.join('retos', f));
    return { curso: r.curso, mes: r.mes, estado: r.estado, ...(retos[r.mes]?.nombre ? { nombre: r.nombre } : {}) };
  }).sort((a, b) => MONTHS.indexOf(a.mes) - MONTHS.indexOf(b.mes));
  const expected = Object.entries(retos)
    .sort(([a], [b]) => MONTHS.indexOf(a) - MONTHS.indexOf(b))
    .map(([mes, r]) => ({
    curso: CURSO,
    mes,
    estado: r.estado,
    ...(r.nombre ? { nombre: r.nombre } : {}),
  }));
  expect(actual, `la fixture ${name} debe tener exactamente los retos: ${expected.map((r) => `${r.mes} ${r.estado}`).join(', ') || 'ninguno'}`).toEqual(expected);
}

function onlyIn(testInfo, name) {
  test.skip(testInfo.project.name !== name, `Solo en el proyecto ${name}`);
}

const theme = (month) => `Tema de prueba de ${month}`;
const retoUrl = (month) => `/retos/${CURSO}/${month}/`;

// Un mes esperado de las fixtures: por defecto sin reto y con tema.
function month(name, extra = {}) {
  return { text: `${name} · ${theme(name)}`, classes: [BASE], link: null, status: [], ...extra };
}
function publishedMonth(name, { current = false } = {}) {
  return month(name, {
    classes: current ? [BASE, CURRENT, PUBLISHED] : [BASE, PUBLISHED],
    link: { href: retoUrl(name), text: `${name} · ${theme(name)}`, current: current ? 'true' : null },
    status: current ? [STATUS_CURRENT] : [],
  });
}
const expectedMonths = (overrides = {}) => MONTHS.map((name) => overrides[name] ?? month(name));

const norm = (text) => (text ?? '').replace(/\s+/g, ' ').trim();

// Los datos de cada mes de ol.calendar, leídos de una vez (sin esperas).
async function readCalendar(page, where) {
  await expect(page.locator('ol.calendar'), `${where} · debe haber un único ol.calendar`).toHaveCount(1);
  await expect(page.locator('ol.calendar > li.calendar-month'), `${where} · el calendario debe tener 9 meses`).toHaveCount(9);
  return page.locator('ol.calendar > li.calendar-month').evaluateAll((items) => {
    const clean = (text) => (text ?? '').replace(/\s+/g, ' ').trim();
    return items.map((li) => {
      const first = li.querySelector(':scope > p:first-child');
      const anchors = [...li.querySelectorAll('a')];
      return {
        text: clean(first?.textContent),
        classes: [...li.classList].sort(),
        firstHasLink: Boolean(first?.querySelector(':scope > a')),
        links: anchors.map((a) => ({
          href: a.getAttribute('href'),
          text: clean(a.textContent),
          current: a.getAttribute('aria-current'),
        })),
        liCurrent: li.getAttribute('aria-current'),
        status: [...li.querySelectorAll('p.calendar-month-status')].map((p) => clean(p.textContent)),
      };
    });
  });
}

// Calendario exacto de una fixture.
async function expectCalendar(page, url, expected) {
  await page.goto(url);
  const where = `${url} · calendario`;
  const months = await readCalendar(page, where);
  expect(
    months.map(({ text }) => text),
    `${where} · primer p de cada mes, en orden`,
  ).toEqual(expected.map(({ text }) => text));
  months.forEach((got, i) => {
    const want = expected[i];
    const label = `${where} · ${MONTHS[i]}`;
    expect(got.classes, `${label} · clases del li`).toEqual([...want.classes].sort());
    expect(got.links, `${label} · enlaces del mes`).toEqual(want.link ? [want.link] : []);
    expect(got.firstHasLink, `${label} · el enlace va dentro del primer p`).toBe(Boolean(want.link));
    expect(got.liCurrent, `${label} · el li no lleva aria-current (va en el a)`).toBeNull();
    expect(got.status, `${label} · p.calendar-month-status`).toEqual(want.status);
  });
  const currents = expected.filter((m) => m.link?.current).length;
  await expect(page.locator('ol.calendar [aria-current], ol.calendar[aria-current]'), `${where} · elementos con aria-current`).toHaveCount(currents);
  await expect(page.locator('ol.calendar p.calendar-month-status'), `${where} · p.calendar-month-status`).toHaveCount(currents);
}

// Enlaces del nav: «Inicio» y «El tablero», en orden.
async function expectNav(page, url) {
  await page.goto(url);
  const links = page.getByRole('navigation', { name: 'Principal' }).locator('a');
  await expect(links, `${url} · enlaces del nav`).toHaveText(['Inicio', 'El tablero']);
  const hrefs = await links.evaluateAll((els) => els.map((a) => a.getAttribute('href')));
  expect(hrefs, `${url} · destinos del nav`).toEqual(['/', '/calendario/']);
  for (const href of hrefs) {
    const link = links.and(page.locator(`[href="${href}"]`));
    if (href === url) await expect(link, `${url} · enlace de la página actual`).toHaveAttribute('aria-current', 'page');
    else await expect(link, `${url} · «${href}» no lleva aria-current`).not.toHaveAttribute('aria-current', /.*/);
  }
}

// Los primeros hijos de main: «etiqueta.primeraClase».
async function mainChildren(page, where, count) {
  await expect(page.locator('main'), `${where} · debe haber un único main`).toHaveCount(1);
  const all = await page.locator('main').evaluate((main) =>
    [...main.children].map((c) => (c.classList.length ? `${c.tagName.toLowerCase()}.${c.classList[0]}` : c.tagName.toLowerCase())),
  );
  return all.slice(0, count);
}

async function expectCalendarPageHeading(page, url, heading) {
  await page.goto(url);
  await expect(page, `${url} · título`).toHaveTitle(`${heading}${TITLE_SUFFIX}`);
  await expect(page.getByRole('heading', { level: 1 }), `${url} · h1`).toHaveText(heading);
}

async function expectCalendarLinkBelowChallenge(page, url) {
  await page.goto(url);
  const link = page.locator('.challenge + p.calendar-link');
  await expect(link, `${url} · debe haber un p.calendar-link justo después de .challenge`).toHaveCount(1);
  await expect(link.locator('a'), `${url} · único enlace al calendario`).toHaveCount(1);
  await expect(link.locator('a'), `${url} · texto del enlace`).toHaveText('Ver el tablero del curso');
  await expect(link.locator('a'), `${url} · destino del enlace`).toHaveAttribute('href', '/calendario/');
  await expect(page.locator('ol.calendar'), `${url} · sin calendario con reto en curso`).toHaveCount(0);
  await expect(page.locator('p.next-challenge, p.last-published'), `${url} · sin próximo reto`).toHaveCount(0);
}

// ---------------------------------------------------------------- completo
test('completo · /calendario/: título, h1 y calendario con noviembre en curso', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectFixture('completo', { enCurso: 'content/retos/2026-2027-noviembre.yml', proximoMes: '', retos: { noviembre: { estado: 'publicado' }, diciembre: { estado: 'borrador' } } });
  await expectCalendarPageHeading(page, '/calendario/', `El tablero del curso ${CURSO}`);
  await expectCalendar(page, '/calendario/', expectedMonths({ noviembre: publishedMonth('noviembre', { current: true }) }));
});

test('completo · / tiene el enlace al calendario y no el calendario', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectFixture('completo', { enCurso: 'content/retos/2026-2027-noviembre.yml', proximoMes: '', retos: { noviembre: { estado: 'publicado' }, diciembre: { estado: 'borrador' } } });
  await expectCalendarLinkBelowChallenge(page, '/');
});

test('completo · el nav tiene «Inicio» y «El tablero»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectFixture('completo', { enCurso: 'content/retos/2026-2027-noviembre.yml', proximoMes: '', retos: { noviembre: { estado: 'publicado' }, diciembre: { estado: 'borrador' } } });
  await expectNav(page, '/');
  await expectNav(page, '/calendario/');
});

// ---------------------------------------------------------------- pendientes
test('pendientes · /calendario/: octubre en curso y diciembre «Por anunciar»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectFixture('pendientes', { enCurso: 'content/retos/2026-2027-octubre.yml', proximoMes: '', noTheme: ['diciembre'], retos: { octubre: { estado: 'publicado' } } });
  await expectCalendar(
    page,
    '/calendario/',
    expectedMonths({
      octubre: publishedMonth('octubre', { current: true }),
      diciembre: month('diciembre', { text: 'diciembre · Por anunciar', classes: [BASE, NO_THEME] }),
    }),
  );
});

test('pendientes · / tiene el enlace al calendario', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectFixture('pendientes', { enCurso: 'content/retos/2026-2027-octubre.yml', proximoMes: '', noTheme: ['diciembre'], retos: { octubre: { estado: 'publicado' } } });
  await expectCalendarLinkBelowChallenge(page, '/');
});

// ---------------------------------------------------------------- sin-reto-en-curso
const FULL_CALENDAR_NO_CURRENT = () =>
  expectedMonths({ octubre: publishedMonth('octubre'), noviembre: publishedMonth('noviembre') });

test('sin-reto-en-curso · / muestra el próximo reto, el último publicado y el calendario', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  expectFixture('sin-reto-en-curso', { enCurso: '', proximoMes: 'enero', retos: { octubre: { estado: 'publicado' }, noviembre: { estado: 'publicado', nombre: 'Reto de prueba de noviembre inventado' }, diciembre: { estado: 'borrador' } } });
  await page.goto('/');
  expect(await mainChildren(page, '/', 5), '/ · primeros hijos de main, en orden').toEqual([
    'h1',
    'p.next-challenge',
    'p.last-published',
    'h2',
    'ol.calendar',
  ]);
  await expect(page.locator('main > h1'), '/ · h1').toHaveText('Próximo reto');
  await expect(page.locator('main > p.next-challenge'), '/ · próximo reto').toHaveText(`Próximo reto: enero · ${theme('enero')}`);
  const last = page.locator('main > p.last-published');
  await expect(last.locator('a'), '/ · único enlace al último reto').toHaveCount(1);
  await expect(last.locator('a'), '/ · texto del último reto').toHaveText(
    'Ver el último reto publicado: noviembre · Reto de prueba de noviembre inventado',
  );
  await expect(last.locator('a'), '/ · destino del último reto').toHaveAttribute('href', retoUrl('noviembre'));
  await expect(page.locator('main > h2'), '/ · h2 del calendario').toHaveText(`El tablero del curso ${CURSO}`);
  await expect(page.locator('.challenge, p.calendar-link'), '/ · sin bloque de reto ni enlace al calendario').toHaveCount(0);
});

test('sin-reto-en-curso · el calendario completo, en / y en /calendario/', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  expectFixture('sin-reto-en-curso', { enCurso: '', proximoMes: 'enero', retos: { octubre: { estado: 'publicado' }, noviembre: { estado: 'publicado', nombre: 'Reto de prueba de noviembre inventado' }, diciembre: { estado: 'borrador' } } });
  await expectCalendar(page, '/', FULL_CALENDAR_NO_CURRENT());
  await expectCalendar(page, '/calendario/', FULL_CALENDAR_NO_CURRENT());
  await expectCalendarPageHeading(page, '/calendario/', `El tablero del curso ${CURSO}`);
});

test('sin-reto-en-curso · el nav tiene «Inicio» y «El tablero»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  expectFixture('sin-reto-en-curso', { enCurso: '', proximoMes: 'enero', retos: { octubre: { estado: 'publicado' }, noviembre: { estado: 'publicado', nombre: 'Reto de prueba de noviembre inventado' }, diciembre: { estado: 'borrador' } } });
  await expectNav(page, '/');
  await expectNav(page, '/calendario/');
});

test('sin-reto-en-curso · pulsar octubre lleva a un reto que no es el en curso (US4-4, FR-028)', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  expectFixture('sin-reto-en-curso', { enCurso: '', proximoMes: 'enero', retos: { octubre: { estado: 'publicado' }, noviembre: { estado: 'publicado', nombre: 'Reto de prueba de noviembre inventado' }, diciembre: { estado: 'borrador' } } });
  await page.goto('/calendario/');
  const link = page.locator('ol.calendar').getByRole('link', { name: `octubre · ${theme('octubre')}`, exact: true });
  await expect(link, '/calendario/ · debe haber un enlace de octubre').toHaveCount(1);
  await link.click();
  await expect(page, 'el enlace de octubre debe llevar a su reto').toHaveURL(new RegExp(`${retoUrl('octubre')}$`));
  await expect(page.locator('.challenge > p.challenge-status'), 'situación del reto de octubre').toHaveText(
    'Reto de octubre de 2026. No es el reto en curso.',
  );
});

// ---------------------------------------------------------------- sin-reto-ni-anuncio
test('sin-reto-ni-anuncio · / dice que el próximo reto está por anunciar y muestra el calendario', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-ni-anuncio');
  expectFixture('sin-reto-ni-anuncio', { enCurso: '', proximoMes: '', retos: {} });
  await page.goto('/');
  expect(await mainChildren(page, '/', 4), '/ · primeros hijos de main, en orden').toEqual(['h1', 'p.next-challenge', 'h2', 'ol.calendar']);
  await expect(page.locator('main > h1'), '/ · h1').toHaveText('Próximo reto');
  await expect(page.locator('main > p.next-challenge'), '/ · próximo reto').toHaveText('El próximo reto está por anunciar');
  await expect(page.locator('main > h2'), '/ · h2 del calendario').toHaveText(`El tablero del curso ${CURSO}`);
  await expect(page.locator('p.last-published, .challenge, p.calendar-link'), '/ · sin último reto ni bloque ni enlace').toHaveCount(0);
});

test('sin-reto-ni-anuncio · calendario sin enlaces ni mes en curso, en / y en /calendario/', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-ni-anuncio');
  expectFixture('sin-reto-ni-anuncio', { enCurso: '', proximoMes: '', retos: {} });
  await expectCalendar(page, '/', expectedMonths());
  await expectCalendar(page, '/calendario/', expectedMonths());
  await expect(page.locator('ol.calendar a'), '/calendario/ · ningún enlace en el calendario').toHaveCount(0);
});

test('sin-reto-ni-anuncio · el nav tiene «Inicio» y «El tablero»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-ni-anuncio');
  expectFixture('sin-reto-ni-anuncio', { enCurso: '', proximoMes: '', retos: {} });
  await expectNav(page, '/');
  await expectNav(page, '/calendario/');
});

// ---------------------------------------------------------------- real
// AGENTS.md («Comprobaciones»): ni temas, ni nombres, ni curso, ni qué mes está
// en curso. Solo estructura y textos fijos.
const ALLOWED_CLASSES = [BASE, CURRENT, PUBLISHED, NO_THEME];
const HREF = new RegExp(`^/retos/\\d{4}-\\d{4}/(${MONTH_ALT})/$`);

async function expectRealCalendar(page, url, hasChallenge) {
  const months = await readCalendar(page, url);
  let currents = 0;
  for (let i = 0; i < months.length; i += 1) {
    const got = months[i];
    const label = `${url} · ${MONTHS[i]}`;
    const prefix = `${MONTHS[i]} · `;
    expect(got.text.startsWith(prefix) && got.text.length > prefix.length, `${label} · primer p «${got.text}» debe ser «${prefix}…» con algo detrás`).toBe(true);
    expect(got.classes, `${label} · clases del li: ${got.classes.join(' ')}`).toContain(BASE);
    expect(got.classes.filter((c) => !ALLOWED_CLASSES.includes(c)), `${label} · clases no previstas`).toEqual([]);
    const published = got.classes.includes(PUBLISHED);
    const noTheme = got.classes.includes(NO_THEME);
    const current = got.classes.includes(CURRENT);
    expect(published, `${label} · «published» si y solo si el primer p tiene un enlace`).toBe(got.firstHasLink);
    expect(got.links.length, `${label} · enlaces del mes`).toBe(published ? 1 : 0);
    expect(noTheme, `${label} · «no-theme» si y solo si el primer p acaba en « · Por anunciar»`).toBe(got.text.endsWith(' · Por anunciar'));
    expect(noTheme && published, `${label} · «no-theme» nunca junto a «published»`).toBe(false);
    expect(current, `${label} · «current» si y solo si el enlace tiene aria-current="true"`).toBe(got.links[0]?.current === 'true');
    expect(current, `${label} · «current» si y solo si lleva «Reto en curso»`).toBe(got.status.length === 1 && got.status[0] === STATUS_CURRENT);
    expect(got.status.length, `${label} · a lo sumo un p.calendar-month-status`).toBe(current ? 1 : 0);
    if (current) {
      expect(published, `${label} · el mes en curso está publicado`).toBe(true);
      currents += 1;
    }
    for (const link of got.links) {
      expect(HREF.test(link.href ?? ''), `${label} · href «${link.href}» con la forma /retos/<curso>/<mes>/`).toBe(true);
      const response = await page.request.get(link.href);
      expect(response.status(), `${label} · ${link.href} debe responder 200`).toBe(200);
    }
  }
  expect(currents, `${url} · meses en curso (uno si y solo si / tiene .challenge)`).toBe(hasChallenge ? 1 : 0);
}

test('real · /calendario/: estructura del calendario y textos fijos', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  const hasChallenge = (await page.locator('.challenge').count()) > 0;
  await page.goto('/calendario/');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1, '/calendario/ · h1 «El tablero del curso <curso>»').toHaveText(/^El tablero del curso \d{4}-\d{4}$/);
  const heading = norm(await h1.textContent());
  await expect(page, '/calendario/ · título').toHaveTitle(`${heading}${TITLE_SUFFIX}`);
  await expectRealCalendar(page, '/calendario/', hasChallenge);
});

test('real · /: enlace al calendario o próximo reto con calendario, según haya reto en curso', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  const hasChallenge = (await page.locator('.challenge').count()) > 0;
  if (hasChallenge) {
    await expectCalendarLinkBelowChallenge(page, '/');
    return;
  }
  const kids = await mainChildren(page, '/', 5);
  const hasLast = kids[2] === 'p.last-published';
  expect(kids.slice(0, hasLast ? 5 : 4), '/ · primeros hijos de main, en orden').toEqual(
    hasLast ? ['h1', 'p.next-challenge', 'p.last-published', 'h2', 'ol.calendar'] : ['h1', 'p.next-challenge', 'h2', 'ol.calendar'],
  );
  await expect(page.locator('main > h1'), '/ · h1').toHaveText('Próximo reto');
  await expect(page.locator('main > p.next-challenge'), '/ · próximo reto').toHaveText(
    new RegExp(`^(El próximo reto está por anunciar|Próximo reto: (${MONTH_ALT}) · .+|(${MONTH_ALT}) · Por anunciar)$`),
  );
  if (hasLast) {
    const link = page.locator('main > p.last-published a');
    await expect(link, '/ · único enlace al último reto').toHaveCount(1);
    await expect(link, '/ · texto del último reto').toHaveText(new RegExp(`^Ver el último reto publicado: (${MONTH_ALT}) · .+$`));
    const response = await page.request.get((await link.getAttribute('href')) ?? '/no-existe/');
    expect(response.status(), '/ · el último reto debe responder 200').toBe(200);
  }
  await expect(page.locator('main > h2'), '/ · h2 del calendario').toHaveText(/^El tablero del curso \d{4}-\d{4}$/);
  await expect(page.locator('p.calendar-link'), '/ · sin enlace al calendario').toHaveCount(0);
  await expectRealCalendar(page, '/', false);
});

test('real · el nav tiene «Inicio» y «El tablero»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await expectNav(page, '/');
  await expectNav(page, '/calendario/');
});
