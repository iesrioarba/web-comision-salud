// Escenarios del enlace al Genially (US5). Cada prueba es de un solo proyecto:
// «real» sirve content/ y cada fixture sirve su carpeta de tests/fixtures/.
// Todo el contenido de las fixtures es inventado. Sobre «real» no se fijan ni el
// nombre ni la URL del Genially: solo estructura y textos fijos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { parse } from 'yaml';

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));
const NAME = 'Genially de prueba inventado';
const URL_FIXTURE = 'https://example.org/genially-de-prueba';
const LINK_NAME = `${NAME} (sitio externo)`;
const NOTICE = 'Necesitarás la contraseña que te dan en clase.';

function onlyIn(testInfo, name) {
  test.skip(testInfo.project.name !== name, `Solo en el proyecto ${name}`);
}

// Assert previo: la fixture tiene el Genially inventado esperado.
function expectFixture(name) {
  const sitio = parse(fs.readFileSync(path.join(FIXTURES, name, 'sitio.yml'), 'utf8'));
  expect(sitio.genially?.nombre, `la fixture ${name} debe tener genially.nombre «${NAME}»`).toBe(NAME);
  expect(sitio.genially?.url, `la fixture ${name} debe tener genially.url «${URL_FIXTURE}»`).toBe(URL_FIXTURE);
}

async function expectFixtureBlock(page, previous) {
  await page.goto('/');
  const block = page.locator('div.genially');
  await expect(block, 'debe haber un único div.genially en la portada').toHaveCount(1);
  await expect(page.locator('main > div.genially:last-child'), 'div.genially debe ser el último hijo de main').toHaveCount(1);
  await expect(block.locator('p.genially-link a'), 'p.genially-link debe tener un solo enlace').toHaveCount(1);
  const link = block.locator('p.genially-link a');
  await expect(link, 'el nombre accesible del enlace debe llevar «(sitio externo)»').toHaveAccessibleName(LINK_NAME);
  await expect(link, 'el enlace debe apuntar a la URL de la fixture').toHaveAttribute('href', URL_FIXTURE);
  await expect(link, 'el enlace no debe tener target').not.toHaveAttribute('target', /.*/);
  await expect(block.locator('p.genially-link + p.genially-notice'), 'el aviso debe ir justo después del enlace').toHaveText(NOTICE);
  await expect(page.locator(`${previous} + div.genially`), `el hermano anterior de div.genially debe ser ${previous}`).toHaveCount(1);
  await expect(page.locator('iframe'), 'no debe haber iframe').toHaveCount(0);
}

test('completo · el enlace al Genially va al final, tras p.calendar-link', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectFixture('completo');
  await expectFixtureBlock(page, 'p.calendar-link');
});

test('sin-reto-en-curso · el enlace al Genially va al final, tras ol.calendar', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'sin-reto-en-curso');
  expectFixture('sin-reto-en-curso');
  await expectFixtureBlock(page, 'ol.calendar');
});

test('real · un enlace externo en div.genially con el aviso fijo', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await page.goto('/');
  const external = page.locator('main a:not(.challenge a)').filter({ hasText: /\(sitio externo\)$/ });
  await expect(external, 'debe haber exactamente un enlace externo fuera de .challenge').toHaveCount(1);
  const inBlock = page.locator('main div.genially a').filter({ hasText: /\(sitio externo\)$/ });
  await expect(inBlock, 'el enlace externo debe estar dentro de div.genially').toHaveCount(1);
  await expect(page.locator('main div.genially a'), 'el nombre accesible del enlace debe acabar en « (sitio externo)»').toHaveAccessibleName(/ \(sitio externo\)$/);
  await expect(page.locator('main div.genially a[href^="https://"]:not([target])'), 'el href debe empezar por https:// y no llevar target').toHaveCount(1);
  await expect(page.locator('div.genially p.genially-link + p.genially-notice'), 'el aviso fijo de contraseña debe ir justo después del enlace').toHaveText(NOTICE);
  await expect(page.locator('iframe'), 'no debe haber iframe').toHaveCount(0);
});
