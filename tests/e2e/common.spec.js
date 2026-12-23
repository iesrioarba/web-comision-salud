// Comprobaciones comunes a CADA página HTML de cada proyecto (real y fixtures).
// Playwright no conoce el proyecto al cargar el fichero: cada prueba recorre las
// páginas de la carpeta del proyecto (testInfo.project.metadata.dir) y cada
// regla es un test.step «<url> · <regla>», así un fallo dice qué página y qué regla.
// No se comprueba el noindex (lo quita la tarea T050).
import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TITLE_SUFFIX = ' · Comisión de Salud · IES Río Arba';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
// Enlaces del pie, en el orden del contrato (002-paginas-legales); T013 y T015 la amplían.
const LEGAL_LINKS = [
  ['Declaración de accesibilidad', '/accesibilidad/'],
  ['Aviso legal', '/aviso-legal/'],
  ['Privacidad', '/privacidad/'],
];

function listHtml(dir, base = dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listHtml(full, base));
    else if (entry.name.endsWith('.html')) found.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return found.sort();
}

// index.html se pide por la URL de su carpeta, con «/» final.
function toUrl(file) {
  if (file === 'index.html') return '/';
  if (file.endsWith('/index.html')) return `/${file.slice(0, -'index.html'.length)}`;
  return `/${file}`;
}

function pagesOf(testInfo) {
  const { dir } = testInfo.project.metadata;
  const pages = fs.existsSync(dir) ? listHtml(dir).map(toUrl) : [];
  expect(pages.length, `${dir} no tiene páginas .html: ejecuta antes npm run build y npm run build:fixtures`).toBeGreaterThan(0);
  return pages;
}

async function eachPage(testInfo, page, rule, check) {
  for (const url of pagesOf(testInfo)) {
    await test.step(`${url} · ${rule}`, async () => {
      await page.goto(url);
      await check(url);
    });
  }
}

test('estructura: idioma, título, encabezados y regiones', async ({ page }, testInfo) => {
  const titles = new Map();
  await eachPage(testInfo, page, 'estructura', async (url) => {
    await expect(page.locator('html'), `${url} · lang="es"`).toHaveAttribute('lang', 'es');

    const title = await page.title();
    expect(title.endsWith(TITLE_SUFFIX), `${url} · el título «${title}» debe terminar en «${TITLE_SUFFIX}»`).toBe(true);
    expect(titles.has(title), `${url} · título repetido «${title}» (también en ${titles.get(title)})`).toBe(false);
    titles.set(title, url);

    expect(await page.locator('h1').count(), `${url} · debe haber un único h1`).toBe(1);
    const levels = await page.$$eval('h1, h2, h3, h4, h5, h6', (els) => els.map((el) => Number(el.tagName[1])));
    levels.forEach((level, i) => {
      const previous = i === 0 ? 0 : levels[i - 1];
      expect(level <= previous + 1, `${url} · salto de encabezados de h${previous} a h${level}`).toBe(true);
    });

    expect(await page.locator('header').count(), `${url} · falta header`).toBeGreaterThan(0);
    expect(await page.locator('main').count(), `${url} · debe haber un único main`).toBe(1);
    expect(await page.locator('footer').count(), `${url} · falta footer`).toBeGreaterThan(0);
    const navs = await page.$$eval('nav', (els) =>
      els.map((el) => (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || '').trim()),
    );
    expect(navs.length, `${url} · falta nav`).toBeGreaterThan(0);
    navs.forEach((name) => expect(name, `${url} · nav sin nombre accesible`).not.toBe(''));
  });
});

test('teclado: el primer Tab lleva a «Saltar al contenido» y funciona', async ({ page }, testInfo) => {
  await eachPage(testInfo, page, 'enlace de salto', async (url) => {
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused, `${url} · el primer Tab debe llegar a «Saltar al contenido»`).toHaveText('Saltar al contenido');
    await expect(focused).toBeVisible();
    const target = await focused.getAttribute('href');
    expect(target, `${url} · el enlace de salto debe apuntar a un ancla`).toMatch(/^#.+/);
    await page.keyboard.press('Enter');
    // Se espera al cambio: justo después de Enter la URL y el foco pueden no haber cambiado aún.
    await expect(page, `${url} · el salto debe cambiar el ancla`).toHaveURL(new RegExp(target + '$'));
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id), { message: `${url} · el foco debe pasar al contenido` })
      .toBe(target.slice(1));
  });
});

test('accesibilidad: axe sin infracciones (WCAG 2.1 AA)', async ({ page }, testInfo) => {
  await eachPage(testInfo, page, 'axe', async (url) => {
    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`);
    expect(summary, `${url} · infracciones de axe`).toEqual([]);
  });
});

test('privacidad: sin cookies, sin peticiones externas, sin iframe, form ni script', async ({ page, context, baseURL }, testInfo) => {
  const origin = new URL(baseURL).origin;
  const external = [];
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith('data:')) return;
    if (new URL(url).origin !== origin) external.push(url);
  });
  await eachPage(testInfo, page, 'privacidad', async (url) => {
    external.length = 0;
    await page.reload({ waitUntil: 'networkidle' });
    expect(external, `${url} · peticiones fuera de ${origin}`).toEqual([]);
    expect(await context.cookies(), `${url} · cookies`).toEqual([]);
    for (const tag of ['iframe', 'form', 'script']) {
      expect(await page.locator(tag).count(), `${url} · no debe haber <${tag}>`).toBe(0);
    }
  });
});

// 320 px CSS equivale a 1280 px al 400 % y cubre el 200 % (WCAG 1.4.10, reflujo).
test('reflujo: a 320 px no hay desplazamiento horizontal', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await eachPage(testInfo, page, 'reflujo', async (url) => {
    const [scroll, client] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(scroll, `${url} · scrollWidth ${scroll} > clientWidth ${client} a 320 px`).toBeLessThanOrEqual(client);
  });
});

// Un título largo del reto no debe forzar el desplazamiento horizontal. La fuente
// se fija a monospace para no depender de las fuentes del sistema de cada máquina.
test('reflujo: a 320 px el título largo del reto no desborda', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'completo', 'Solo en el proyecto completo');
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.locator('.challenge > h2').evaluate((h2) => {
    h2.textContent = 'La balanza de la corresponsabilidad';
    h2.style.fontFamily = 'monospace';
  });
  const [scroll, client] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    document.documentElement.clientWidth,
  ]);
  expect(
    scroll,
    `Reflujo a 320 px (WCAG 1.4.10) con el título largo del reto: scrollWidth ${scroll} > clientWidth ${client}`,
  ).toBeLessThanOrEqual(client);
});

test('nav: aria-current="page" solo en el enlace de la página actual', async ({ page }, testInfo) => {
  await eachPage(testInfo, page, 'nav aria-current', async (url) => {
    const entries = await page.locator('nav a').evaluateAll((els) =>
      els.map((a) => ({ href: a.getAttribute('href'), current: a.getAttribute('aria-current') })),
    );
    expect(entries.length, `${url} · el nav tiene enlaces`).toBeGreaterThan(0);
    for (const { href, current } of entries) {
      if (href === url) expect(current, `${url} · el enlace «${href}» a la página actual`).toBe('page');
      else expect(current, `${url} · el enlace «${href}» no debe llevar aria-current`).toBeNull();
    }
    expect(entries.filter((e) => e.current !== null).length, `${url} · como mucho un enlace con aria-current`).toBeLessThanOrEqual(1);
  });
});

test('pie: enlaces legales', async ({ page }, testInfo) => {
  await eachPage(testInfo, page, 'pie legal', async (url) => {
    const nav = page.locator('footer nav');
    await expect(nav, `${url} · el footer debe tener exactamente un nav`).toHaveCount(1);
    await expect(nav, `${url} · el nav del pie debe llamarse «Información legal»`).toHaveAttribute('aria-label', 'Información legal');
    const links = nav.locator('ul > li > a');
    await expect(links, `${url} · número de enlaces legales`).toHaveCount(LEGAL_LINKS.length);
    const entries = await links.evaluateAll((els) => els.map((a) => [a.textContent.trim(), a.getAttribute('href')]));
    expect(entries, `${url} · enlaces legales, texto y href en orden`).toEqual(LEGAL_LINKS);
  });
});

// Un enlace externo (texto acabado en «(sitio externo)») no puede ir seguido de
// espacio en blanco y un signo de puntuación: el espacio queda antes del punto.
test('enlaces externos: sin espacio antes de la puntuación que los sigue', async ({ page }, testInfo) => {
  await eachPage(testInfo, page, 'espacio tras enlace externo', async (url) => {
    const offenders = await page.$$eval('a', (els) =>
      els
        .filter((a) => a.textContent.trim().endsWith('(sitio externo)'))
        .filter((a) => a.nextSibling?.nodeType === Node.TEXT_NODE && /^\s+[.,;:)]/.test(a.nextSibling.textContent))
        .map((a) => a.textContent.trim()),
    );
    expect(offenders, `${url} · enlaces externos seguidos de espacio y puntuación: ${offenders.map((t) => `«${t}»`).join(', ')}`).toEqual([]);
  });
});

// Ningún fichero ni carpeta oculto (nombre que empieza por punto) en la salida, a cualquier profundidad.
function listHidden(dir, base = dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith('.')) found.push(path.relative(base, full).split(path.sep).join('/'));
    if (entry.isDirectory()) found.push(...listHidden(full, base));
  }
  return found.sort();
}

test('la salida no contiene ficheros ni carpetas ocultos', async ({ page: _page }, testInfo) => {
  const { dir } = testInfo.project.metadata;
  expect(fs.existsSync(dir), `${dir} no existe: ejecuta antes npm run build y npm run build:fixtures`).toBe(true);
  const hidden = listHidden(dir);
  expect(hidden, `Rutas ocultas en ${dir}: ${hidden.join(', ')}`).toEqual([]);
});
