// Escenarios de /accesibilidad/ (US1), /privacidad/ (US2) y /aviso-legal/ (US3) de 002-paginas-legales. Cada prueba es de un
// solo proyecto: «real» sirve content/ y src/legal/datos.yml, y las fixtures
// «completo» y «pendientes» sirven su tests/fixtures/<nombre>/legal.yml, todo
// inventado. Sobre «real» solo se comprueban estructura y textos fijos.
// Los apartados se localizan como «los hermanos que siguen a su h2 hasta el
// siguiente h2» (función following). Cada prueba empieza con openDeclaration,
// que comprueba que la página existe: así ninguna comprobación de «no hay…»
// pasa por casualidad sobre la página 404.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { parse } from 'yaml';

const FIXTURES = fileURLToPath(new URL('../fixtures/', import.meta.url));
const URL_DECLARATION = '/accesibilidad/';
const TITLE = 'Declaración de accesibilidad · Comisión de Salud · IES Río Arba';
const H1 = 'Declaración de accesibilidad';
const PENDING = 'Pendiente de confirmar';
const IN_REVIEW = 'Esta declaración está en revisión.';
const PANEL_UNCHECKED = 'La accesibilidad del panel de edición aún no se ha comprobado';
const PANEL_NOT_IN_USE =
  'El panel de edición todavía no está en uso. Se comprobará su accesibilidad antes de empezar a usarlo.';
const PANEL_ALTERNATIVE =
  'Si editas y no puedes usar el panel, envía el contenido por el canal de contacto de accesibilidad; quien mantiene la web lo publica en un máximo de 5 días lectivos';
const MONTHS = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre';
const LONG_DATE = `\\d{1,2} de (${MONTHS}) de \\d{4}`;

// Los seis h2 del contrato, en orden (SC-004).
const HEADINGS = {
  compromiso: 'Compromiso y alcance',
  situacion: 'Situación de cumplimiento',
  contenidoNoAccesible: 'Contenido no accesible',
  preparacion: 'Preparación de la declaración',
  contacto: 'Observaciones y datos de contacto',
  procedimiento: 'Procedimiento de aplicación',
};
const H2_ORDER = Object.keys(HEADINGS);
const GROUPS = ['Falta de conformidad', 'Carga desproporcionada', 'Fuera del ámbito de la legislación'];

function onlyIn(testInfo, name) {
  test.skip(testInfo.project.name !== name, `Solo en el proyecto ${name}`);
}

function readLegal(name) {
  return parse(fs.readFileSync(path.join(FIXTURES, name, 'legal.yml'), 'utf8'));
}

function exactly(text) {
  return new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
}

// Los hermanos (de la etiqueta `tag`) que siguen al h2 `key` hasta el siguiente h2.
function following(page, key, tag = '*') {
  const position = H2_ORDER.indexOf(key) + 1;
  return page.locator(
    `xpath=//div[contains(concat(" ", normalize-space(@class), " "), " legal ")]/${tag}[not(self::h2)][count(preceding-sibling::h2)=${position}]`,
  );
}

async function openDeclaration(page) {
  await page.goto(URL_DECLARATION);
  await expect(page.locator('h1'), 'la página /accesibilidad/ debe tener un h1').toHaveText(H1);
}

// Assert previo de la fixture «completo».
function expectCompleto() {
  const legal = readLegal('completo');
  const entries = legal.declaracion?.contenido_no_accesible ?? [];
  expect(legal.declaracion?.situacion, 'completo debe tener situacion «no-conforme»').toBe('no-conforme');
  expect(legal.declaracion?.en_revision, 'completo debe tener en_revision false').toBe(false);
  expect(legal.declaracion?.panel_publicado, 'completo debe tener panel_publicado true').toBe(true);
  expect(legal.declaracion?.panel_comprobado, 'completo debe tener panel_comprobado relleno').toBeTruthy();
  expect(legal.declaracion?.fecha_ultima_revision, 'completo debe tener fecha_ultima_revision «2026-09-15»').toBe('2026-09-15');
  expect(legal.accesibilidad?.canal_contacto?.valor, 'completo debe tener el canal accesibilidad@example.org').toBe('accesibilidad@example.org');
  expect(legal.centro?.web, 'completo debe tener centro.web «https://example.org»').toBe('https://example.org');
  expect(legal.accesibilidad?.unidad_reclamaciones?.nombre, 'completo debe tener la unidad de reclamaciones de prueba').toBe(
    'Unidad de reclamaciones de prueba',
  );
  expect(legal.accesibilidad?.unidad_reclamaciones?.contacto, 'completo debe tener el contacto de la unidad de prueba').toBe(
    'Trámite de reclamaciones de prueba',
  );
  expect(legal.accesibilidad?.unidad_reclamaciones?.url, 'completo debe tener la url de la unidad de prueba').toBe(
    'https://example.org/reclamaciones',
  );
  expect(
    entries.map((e) => [e.contenido, e.grupo, e.ambito, e.alternativa ?? null]),
    'completo debe tener tres entradas de contenido no accesible',
  ).toEqual([
    ['Contenido de prueba uno', 'falta-de-conformidad', 'web', 'Alternativa de prueba uno'],
    ['Contenido de prueba dos', 'fuera-de-ambito', 'web', null],
    ['Contenido de prueba del panel', 'falta-de-conformidad', 'panel', 'Alternativa de prueba del panel'],
  ]);
}

// Assert previo de la fixture «pendientes».
function expectPendientes() {
  const legal = readLegal('pendientes');
  const entries = legal.declaracion?.contenido_no_accesible ?? [];
  expect(legal.declaracion?.situacion, 'pendientes debe tener situacion «parcialmente-conforme»').toBe('parcialmente-conforme');
  expect(legal.declaracion?.en_revision, 'pendientes debe tener en_revision true').toBe(true);
  expect(legal.declaracion?.panel_publicado, 'pendientes debe tener panel_publicado false').toBe(false);
  expect(legal.declaracion?.panel_comprobado, 'pendientes debe tener panel_comprobado null').toBeNull();
  expect(legal.centro?.web, 'pendientes debe tener centro.web null').toBeNull();
  expect(legal.accesibilidad?.unidad_reclamaciones, 'pendientes debe tener unidad_reclamaciones null').toBeNull();
  expect(
    entries.map((e) => [e.contenido, e.grupo, e.alternativa ?? null]),
    'pendientes debe tener tres entradas, la C del panel',
  ).toEqual([
    ['Contenido de prueba A', 'falta-de-conformidad', 'Alternativa de prueba A'],
    ['Contenido de prueba B', 'fuera-de-ambito', null],
    ['Contenido de prueba C', 'carga-desproporcionada', null],
  ]);
}

// ---------- real: solo estructura y textos fijos ----------

test('real · título, un único h1 y fecha de última actualización', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  await expect(page, 'el title debe ser el del contrato').toHaveTitle(TITLE);
  await expect(page.locator('h1'), 'debe haber un único h1').toHaveCount(1);
  await expect(page.locator('main > p.legal-updated'), 'main > p.legal-updated con la fecha larga').toHaveText(
    new RegExp(`^Última actualización: ${LONG_DATE}$`),
  );
});

test('real · los h2 de div.legal son los seis del contrato, en orden', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  await expect(page.locator('div.legal > h2'), 'los h2 de div.legal en orden').toHaveText(Object.values(HEADINGS));
});

test('real · situación de cumplimiento: una frase con una de las tres situaciones', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  await expect(
    following(page, 'situacion', 'p').filter({
      hasText: /^Esta web es (totalmente conforme|parcialmente conforme|no conforme) con el RD 1112\/2018\.$/,
    }),
    'un p con la frase de situación',
  ).toHaveCount(1);
});

test('real · contenido no accesible: h3 permitidos en orden, cada uno con su lista sin li vacíos', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  const titles = await following(page, 'contenidoNoAccesible', 'h3').allTextContents();
  const positions = titles.map((title) => GROUPS.indexOf(title.trim()));
  expect(positions.includes(-1), `los h3 (${titles.join(', ')}) solo pueden ser ${GROUPS.join(', ')}`).toBe(false);
  expect(positions, 'los h3 deben ir en el orden del contrato y sin repetirse').toEqual([...positions].sort((a, b) => a - b));
  expect(new Set(positions).size, 'ningún h3 repetido').toBe(positions.length);
  const headings = following(page, 'contenidoNoAccesible', 'h3');
  for (let i = 0; i < titles.length; i += 1) {
    const list = headings.nth(i).locator('xpath=following-sibling::*[1][self::ul]');
    await expect(list, `el h3 «${titles[i].trim()}» debe ir seguido de un ul`).toHaveCount(1);
    expect(await list.locator('li').count(), `el ul de «${titles[i].trim()}» debe tener algún li`).toBeGreaterThan(0);
    await expect(list.locator('li').filter({ hasNotText: /\S/ }), `ningún li vacío en «${titles[i].trim()}»`).toHaveCount(0);
  }
});

test('completo · contenido no accesible: la alternativa del panel con 5 días lectivos', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  await expect(following(page, 'contenidoNoAccesible', 'p').filter({ hasText: exactly(PANEL_ALTERNATIVE) })).toHaveCount(1);
});

test('real · preparación: una línea de última revisión con fecha', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  await expect(
    following(page, 'preparacion', 'p').filter({ hasText: new RegExp(`^Última revisión: ${LONG_DATE}$`) }),
    'un p «Última revisión: <fecha>»',
  ).toHaveCount(1);
});

test('real · contacto: un enlace mailto o https y el plazo de 20 días hábiles', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  const section = following(page, 'contacto');
  expect(
    await section.locator('a[href^="mailto:"], a[href^="https://"]').count(),
    'el canal de contacto debe ser un enlace mailto: o https://',
  ).toBeGreaterThan(0);
  await expect(section.filter({ hasText: '20 días hábiles' }), 'debe decir «20 días hábiles»').not.toHaveCount(0);
});

test('real · sin form, img, video, iframe ni audio en main', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openDeclaration(page);
  await expect(page.locator('main form, main img, main video, main iframe, main audio')).toHaveCount(0);
});

// ---------- completo: datos exactos de tests/fixtures/completo/legal.yml ----------

test('completo · situación no conforme y sin aviso de revisión', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  await expect(
    following(page, 'situacion', 'p').filter({ hasText: exactly('Esta web es no conforme con el RD 1112/2018.') }),
    'la frase de situación',
  ).toHaveCount(1);
  await expect(page.getByText(IN_REVIEW), 'no debe decir que está en revisión').toHaveCount(0);
});

test('completo · «Falta de conformidad»: dos li con contenido, motivo y alternativa', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  const heading = following(page, 'contenidoNoAccesible', 'h3').filter({ hasText: exactly('Falta de conformidad') });
  await expect(heading, 'un h3 «Falta de conformidad»').toHaveCount(1);
  const items = heading.locator('xpath=following-sibling::*[1][self::ul]').locator('li');
  await expect(items, 'dos li en «Falta de conformidad»').toHaveCount(2);
  await expect(items.nth(0)).toContainText('Contenido de prueba uno');
  await expect(items.nth(0)).toContainText('Motivo de prueba uno');
  await expect(items.nth(0)).toContainText('Alternativa: Alternativa de prueba uno');
  await expect(items.nth(1)).toContainText('Contenido de prueba del panel (panel de edición)');
  await expect(items.nth(1)).toContainText('Alternativa: Alternativa de prueba del panel');
});

test('completo · «Fuera del ámbito de la legislación»: un li sin alternativa', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  const heading = following(page, 'contenidoNoAccesible', 'h3').filter({ hasText: exactly('Fuera del ámbito de la legislación') });
  await expect(heading, 'un h3 «Fuera del ámbito de la legislación»').toHaveCount(1);
  const items = heading.locator('xpath=following-sibling::*[1][self::ul]').locator('li');
  await expect(items, 'un li en «Fuera del ámbito de la legislación»').toHaveCount(1);
  await expect(items.first()).toContainText('Contenido de prueba dos');
  await expect(items.first()).not.toContainText('Alternativa:');
});

test('completo · sin h3 «Carga desproporcionada» ni avisos de panel sin comprobar o fuera de uso', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  await expect(page.locator('div.legal > h2').nth(2), 'el apartado «Contenido no accesible» existe').toHaveText(HEADINGS.contenidoNoAccesible);
  await expect(following(page, 'contenidoNoAccesible', 'h3').filter({ hasText: 'Carga desproporcionada' })).toHaveCount(0);
  await expect(page.getByText(PANEL_UNCHECKED), 'el panel está comprobado: no debe avisar').toHaveCount(0);
  await expect(page.getByText(PANEL_NOT_IN_USE), 'el panel está en uso: no debe decir lo contrario').toHaveCount(0);
});

test('completo · el canal de contacto es un mailto con su dirección', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  const link = following(page, 'contacto').locator('a[href="mailto:accesibilidad@example.org"]');
  await expect(link, 'un enlace mailto al canal de la fixture').toHaveCount(1);
  await expect(link).toHaveText('accesibilidad@example.org');
});

test('completo · última revisión, dirección de la web y unidad de reclamaciones', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  await expect(
    following(page, 'preparacion', 'p').filter({ hasText: exactly('Última revisión: 15 de septiembre de 2026') }),
    'la última revisión de la fixture',
  ).toHaveCount(1);
  await expect(following(page, 'compromiso').filter({ hasText: 'https://example.org' }), 'la dirección de la web').not.toHaveCount(0);
  await expect(
    following(page, 'procedimiento').filter({ hasText: 'Unidad de reclamaciones de prueba' }),
    'la unidad de reclamaciones',
  ).not.toHaveCount(0);
});

test('completo · la unidad de reclamaciones es un enlace externo con su marca de sitio externo', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  const link = following(page, 'procedimiento').locator('a[href="https://example.org/reclamaciones"]');
  await expect(link, 'un enlace a la url de la unidad de la fixture').toHaveCount(1);
  expect((await link.first().textContent())?.replace(/\s+/g, ' ').trim(), 'nombre accesible: contacto y marca de sitio externo').toBe(
    'Trámite de reclamaciones de prueba (sitio externo)',
  );
});

test('completo · ningún «Pendiente de confirmar» en la página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompleto();
  await openDeclaration(page);
  await expect(page.locator('div.legal > h2'), 'los seis apartados existen').toHaveCount(6);
  await expect(page.getByText(PENDING), 'no debe quedar nada pendiente').toHaveCount(0);
});

// ---------- pendientes: datos exactos de tests/fixtures/pendientes/legal.yml ----------

test('pendientes · situación parcialmente conforme y declaración en revisión', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientes();
  await openDeclaration(page);
  const section = following(page, 'situacion', 'p');
  await expect(
    section.filter({ hasText: exactly('Esta web es parcialmente conforme con el RD 1112/2018.') }),
    'la frase de situación',
  ).toHaveCount(1);
  await expect(section.filter({ hasText: IN_REVIEW }), 'debe decir que está en revisión').toHaveCount(1);
});

test('pendientes · solo las dos entradas web, la B sin alternativa, sin la del panel', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientes();
  await openDeclaration(page);
  const items = following(page, 'contenidoNoAccesible', 'ul').locator('li');
  const entryA = items.filter({ hasText: 'Contenido de prueba A' });
  const entryB = items.filter({ hasText: 'Contenido de prueba B' });
  await expect(items, 'dos entradas en total').toHaveCount(2);
  await expect(entryA).toHaveCount(1);
  await expect(entryA).toContainText('Motivo de prueba A');
  await expect(entryA).toContainText('Alternativa: Alternativa de prueba A');
  await expect(entryB).toHaveCount(1);
  await expect(entryB).toContainText('Motivo de prueba B');
  await expect(entryB).not.toContainText('Alternativa:');
  await expect(page.getByText('Contenido de prueba C'), 'la entrada del panel no se muestra').toHaveCount(0);
  await expect(page.getByText('(panel de edición)'), 'ninguna entrada marcada como del panel').toHaveCount(0);
  await expect(
    following(page, 'contenidoNoAccesible', 'h3').filter({ hasText: 'Carga desproporcionada' }),
    'el grupo sin entradas no sale',
  ).toHaveCount(0);
});

test('pendientes · aviso de panel fuera de uso en «Contenido no accesible», sin el de panel sin comprobar ni la alternativa', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientes();
  await openDeclaration(page);
  await expect(
    following(page, 'contenidoNoAccesible').filter({ hasText: PANEL_NOT_IN_USE }),
    'el aviso de que el panel no está en uso, dentro del apartado',
  ).not.toHaveCount(0);
  await expect(page.getByText(PANEL_UNCHECKED), 'no debe avisar de panel sin comprobar').toHaveCount(0);
  await expect(page.getByText(PANEL_ALTERNATIVE), 'sin panel en uso no hay alternativa del panel').toHaveCount(0);
});

test('pendientes · «Pendiente de confirmar» en la dirección de la web y en la unidad de reclamaciones', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientes();
  await openDeclaration(page);
  await expect(following(page, 'compromiso').filter({ hasText: PENDING }), 'dirección de la web pendiente').not.toHaveCount(0);
  await expect(following(page, 'procedimiento').filter({ hasText: PENDING }), 'unidad de reclamaciones pendiente').not.toHaveCount(0);
  await expect(following(page, 'procedimiento').locator('a[href^="https://"]'), 'sin unidad no hay enlace externo').toHaveCount(0);
});

test('pendientes · ningún p, li ni dd vacío en main', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientes();
  await openDeclaration(page);
  await expect(page.locator('main p, main li, main dd').first(), 'main tiene contenido').toBeVisible();
  await expect(page.locator('main p, main li, main dd').filter({ hasNotText: /\S/ }), 'ningún elemento vacío').toHaveCount(0);
});

// ---------- /privacidad/ (US2) ----------

const URL_PRIVACY = '/privacidad/';
const TITLE_PRIVACY = 'Privacidad · Comisión de Salud · IES Río Arba';
const H1_PRIVACY = 'Privacidad';
const PRIVACY_HEADINGS = { siVisitas: 'Si visitas la web', siEditas: 'Si editas la web desde el panel' };
const PRIVACY_ORDER = Object.keys(PRIVACY_HEADINGS);
const EXTERNAL_LINKS_NOTICE =
  'Algunos enlaces de esta web llevan a otros sitios, como el Genially del proyecto. Esos sitios tienen su propia política de privacidad y de cookies. Esta web no carga nada de ellos: solo te lleva allí si pulsas el enlace.';
// Constante del esquema (contracts/legal.schema.json): correo de la delegación de protección de datos.
const DPD_MAIL = 'protecciondatossecd@aragon.es';

// Como following, pero con los dos h2 de /privacidad/.
function followingPrivacy(page, key, tag = '*') {
  const position = PRIVACY_ORDER.indexOf(key) + 1;
  return page.locator(
    `xpath=//div[contains(concat(" ", normalize-space(@class), " "), " legal ")]/${tag}[not(self::h2)][count(preceding-sibling::h2)=${position}]`,
  );
}

async function openPrivacy(page) {
  await page.goto(URL_PRIVACY);
  await expect(page.locator('h1'), 'la página /privacidad/ debe tener un h1').toHaveText(H1_PRIVACY);
}

// Assert previo de los datos de tratamiento_editores de «completo».
function expectCompletoEditors() {
  const editors = readLegal('completo').tratamiento_editores;
  expect(readLegal('completo').declaracion?.panel_publicado, 'completo debe tener panel_publicado true').toBe(true);
  expect(editors?.responsable, 'completo debe tener el responsable de prueba').toBe('Responsable de prueba inventado');
  expect(editors?.base_legal, 'completo debe tener la base legal de prueba').toBe('Base legal de prueba inventada');
  expect(editors?.encargados, 'completo debe tener dos encargados de prueba').toEqual(['Encargado de prueba uno', 'Encargado de prueba dos']);
}

// Assert previo de los datos de tratamiento_editores de «pendientes».
function expectPendientesEditors() {
  const editors = readLegal('pendientes').tratamiento_editores;
  expect(readLegal('pendientes').declaracion?.panel_publicado, 'pendientes debe tener panel_publicado false').toBe(false);
  expect(editors?.responsable, 'pendientes debe tener responsable null').toBeNull();
  expect(editors?.base_legal, 'pendientes debe tener base_legal null').toBeNull();
  expect(editors?.encargados, 'pendientes debe tener encargados null').toBeNull();
}

test('real · privacidad: título, un único h1 y fecha de última actualización', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openPrivacy(page);
  await expect(page, 'el title debe ser el del contrato').toHaveTitle(TITLE_PRIVACY);
  await expect(page.locator('h1'), 'debe haber un único h1').toHaveCount(1);
  await expect(page.locator('main > p.legal-updated'), 'main > p.legal-updated con la fecha larga').toHaveText(
    new RegExp(`^Última actualización: ${LONG_DATE}$`),
  );
});

test('real · privacidad: los h2 de div.legal son los dos del contrato, en orden', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openPrivacy(page);
  await expect(page.locator('div.legal > h2'), 'los h2 de div.legal en orden').toHaveText(Object.values(PRIVACY_HEADINGS));
});

test('real · privacidad: «Si visitas la web» lleva el aviso de enlaces externos', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openPrivacy(page);
  await expect(
    followingPrivacy(page, 'siVisitas', 'p').filter({ hasText: exactly(EXTERNAL_LINKS_NOTICE) }),
    'un p con el aviso de enlaces externos',
  ).toHaveCount(1);
});

test('real · privacidad: «Si editas la web desde el panel» enlaza al DPD por correo', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openPrivacy(page);
  await expect(
    followingPrivacy(page, 'siEditas').locator(`a[href="mailto:${DPD_MAIL}"]`),
    'un enlace mailto: al DPD',
  ).toHaveCount(1);
});

test('completo · privacidad: el enlace a la AEPD acaba en «(sitio externo)» y no abre otra pestaña', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompletoEditors();
  await openPrivacy(page);
  const links = followingPrivacy(page, 'siEditas').locator('a[href^="https://"]');
  await expect(links, 'un único enlace https en «Si editas la web desde el panel»').toHaveCount(1);
  expect(await links.first().textContent(), 'el nombre del enlace debe acabar en « (sitio externo)»').toMatch(/ \(sitio externo\)$/);
  await expect(links.first(), 'sin target').not.toHaveAttribute('target', /.*/);
});

test('real · privacidad: sin form, img, video, iframe ni audio en main', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openPrivacy(page);
  await expect(page.locator('main form, main img, main video, main iframe, main audio')).toHaveCount(0);
});

test('completo · privacidad: responsable y base legal de la fixture en «Si editas la web desde el panel»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompletoEditors();
  await openPrivacy(page);
  const section = followingPrivacy(page, 'siEditas');
  const text = (await section.allTextContents()).join('\n');
  expect(text, 'primer párrafo con panel en uso').toContain('Esta parte habla de las personas de la comisión que editan la web con el panel de edición.');
  expect(text, 'ya no dice que el panel no existe').not.toContain('todavía no existe');
  await expect(section.filter({ hasText: 'Responsable de prueba inventado' }), 'el responsable de la fixture').not.toHaveCount(0);
  await expect(section.filter({ hasText: 'Base legal de prueba inventada' }), 'la base legal de la fixture').not.toHaveCount(0);
});

test('completo · privacidad: un ul con los dos encargados en «Si editas la web desde el panel»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompletoEditors();
  await openPrivacy(page);
  const items = followingPrivacy(page, 'siEditas', 'ul').locator('li').filter({ hasText: /Encargado de prueba/ });
  await expect(items, 'dos li de encargados').toHaveCount(2);
  await expect(items.nth(0)).toHaveText(exactly('Encargado de prueba uno'));
  await expect(items.nth(1)).toHaveText(exactly('Encargado de prueba dos'));
});

test('completo · privacidad: ningún «Pendiente de confirmar» en la página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  expectCompletoEditors();
  await openPrivacy(page);
  await expect(page.locator('div.legal > h2'), 'los dos apartados existen').toHaveCount(2);
  await expect(page.getByText(PENDING), 'no debe quedar nada pendiente').toHaveCount(0);
});

test('pendientes · privacidad: el panel no está en uso, sin pendientes, sin lista y sin enlace a la AEPD', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  expectPendientesEditors();
  await openPrivacy(page);
  await expect(page.locator('div.legal > h2'), 'los dos apartados existen').toHaveCount(2);
  const section = followingPrivacy(page, 'siEditas');
  const text = (await section.allTextContents()).join('\n');
  expect(text, 'no debe haber «Pendiente de confirmar»').not.toContain(PENDING);
  expect(text, 'debe decir que el panel todavía no está en uso').toContain('El panel de edición todavía no está en uso');
  await expect(section.locator(`a[href="mailto:${DPD_MAIL}"]`), 'un enlace mailto: al DPD').toHaveCount(1);
  await expect(followingPrivacy(page, 'siEditas', 'ul'), 'ningún ul en «Si editas la web desde el panel»').toHaveCount(0);
  await expect(page.locator('main li').filter({ hasText: /Encargado de prueba/ }), 'ningún encargado').toHaveCount(0);
  await expect(section.locator('a[href*="sedeagpd.gob.es"]'), 'ningún enlace a la AEPD').toHaveCount(0);
});

// ---------- /aviso-legal/ (US3) ----------

const URL_NOTICE = '/aviso-legal/';
const TITLE_NOTICE = 'Aviso legal · Comisión de Salud · IES Río Arba';
const H1_NOTICE = 'Aviso legal';
const NOTICE_HEADINGS = {
  titular: 'Quién es el titular',
  finalidad: 'Para qué es esta web',
  enlacesExternos: 'Enlaces a otros sitios',
};
const NOTICE_ORDER = Object.keys(NOTICE_HEADINGS);
// Constantes del esquema (contracts/legal.schema.json), no datos del archivo real.
const CENTER_NAME = 'IES Río Arba';
const CENTER_DEPENDENCY = 'Departamento de Educación, Cultura y Deporte del Gobierno de Aragón';

// Como following, pero con los tres h2 de /aviso-legal/.
function followingNotice(page, key, tag = '*') {
  const position = NOTICE_ORDER.indexOf(key) + 1;
  return page.locator(
    `xpath=//div[contains(concat(" ", normalize-space(@class), " "), " legal ")]/${tag}[not(self::h2)][count(preceding-sibling::h2)=${position}]`,
  );
}

async function openNotice(page) {
  await page.goto(URL_NOTICE);
  await expect(page.locator('h1'), 'la página /aviso-legal/ debe tener un h1').toHaveText(H1_NOTICE);
}

test('real · aviso legal: título, un único h1 y fecha de última actualización', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openNotice(page);
  await expect(page, 'el title debe ser el del contrato').toHaveTitle(TITLE_NOTICE);
  await expect(page.locator('h1'), 'debe haber un único h1').toHaveCount(1);
  await expect(page.locator('main > p.legal-updated'), 'main > p.legal-updated con la fecha larga').toHaveText(
    new RegExp(`^Última actualización: ${LONG_DATE}$`),
  );
});

test('real · aviso legal: los h2 de div.legal son los tres del contrato, en orden', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openNotice(page);
  await expect(page.locator('div.legal > h2'), 'los h2 de div.legal en orden').toHaveText(Object.values(NOTICE_HEADINGS));
});

test('real · aviso legal: «Quién es el titular» nombra al centro y a su dependencia', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openNotice(page);
  const section = followingNotice(page, 'titular');
  await expect(section.filter({ hasText: CENTER_NAME }), 'el nombre del centro').not.toHaveCount(0);
  await expect(section.filter({ hasText: CENTER_DEPENDENCY }), 'la dependencia del centro').not.toHaveCount(0);
});

test('real · aviso legal: sin form, img, video, iframe ni audio en main', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'real');
  await openNotice(page);
  await expect(page.locator('main form, main img, main video, main iframe, main audio')).toHaveCount(0);
});

test('completo · aviso legal: CIF, dirección y correo de la fixture en «Quién es el titular»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  const center = readLegal('completo').centro;
  expect(center?.cif, 'completo debe tener cif «X00000000»').toBe('X00000000');
  expect(center?.direccion_postal, 'completo debe tener la dirección de prueba').toBe('Calle Inventada 1, 00000 Ejemplo');
  expect(center?.correo, 'completo debe tener el correo centro@example.org').toBe('centro@example.org');
  await openNotice(page);
  const section = followingNotice(page, 'titular');
  await expect(section.filter({ hasText: 'X00000000' }), 'el CIF de la fixture').not.toHaveCount(0);
  await expect(section.filter({ hasText: 'Calle Inventada 1, 00000 Ejemplo' }), 'la dirección de la fixture').not.toHaveCount(0);
  await expect(section.filter({ hasText: 'centro@example.org' }), 'el correo de la fixture').not.toHaveCount(0);
  const mail = section.locator('a[href="mailto:centro@example.org"]');
  await expect(mail, 'el correo del centro es un enlace mailto:').toHaveCount(1);
  await expect(mail).toHaveText('centro@example.org');
});

test('completo · aviso legal: ningún «Pendiente de confirmar» en la página', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'completo');
  await openNotice(page);
  await expect(page.locator('div.legal > h2'), 'los tres apartados existen').toHaveCount(3);
  await expect(page.getByText(PENDING), 'no debe quedar nada pendiente').toHaveCount(0);
});

test('pendientes · aviso legal: «Pendiente de confirmar» tres veces en «Quién es el titular»', async ({ page }, testInfo) => {
  onlyIn(testInfo, 'pendientes');
  const center = readLegal('pendientes').centro;
  expect(center?.cif, 'pendientes debe tener cif null').toBeNull();
  expect(center?.direccion_postal, 'pendientes debe tener direccion_postal null').toBeNull();
  expect(center?.correo, 'pendientes debe tener correo null').toBeNull();
  await openNotice(page);
  await expect(page.locator('div.legal > h2'), 'los tres apartados existen').toHaveCount(3);
  const text = (await followingNotice(page, 'titular').allTextContents()).join('\n');
  expect(text.split(PENDING).length - 1, 'CIF, dirección y correo pendientes: tres veces').toBe(3);
  await expect(followingNotice(page, 'titular').locator('a[href^="mailto:"]'), 'sin correo no hay enlace mailto:').toHaveCount(0);
});
