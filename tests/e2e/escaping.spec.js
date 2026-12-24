// US3-4 / FR-013: el texto de la comisión se escapa. En el proyecto «completo» la
// descripción de la tutoría lleva etiquetas HTML escritas como texto (dato
// inventado de tests/fixtures/completo/retos/2026-2027-noviembre.yml); deben verse
// literales y no generar ningún elemento. Solo se prueba en «completo».
import { test, expect } from '@playwright/test';

const SCRIPT_TEXT = '<script>alert(1)</script>';
const BOLD_TEXT = '<b>negrita</b>';
const PAGES = ['/', '/retos/2026-2027/noviembre/'];

for (const url of PAGES) {
  test(`completo: ${url} · las etiquetas escritas en la descripción se ven como texto`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'completo', 'Solo en el proyecto completo');
    await page.goto(url);

    const paragraph = page.locator('.challenge-part--tutoria dd p', { hasText: 'Prueba de escape:' });
    await expect(paragraph, `${url} · párrafo con el texto de escape`).toHaveCount(1);
    const text = await paragraph.textContent();
    expect(text, `${url} · se ve el script como texto`).toContain(SCRIPT_TEXT);
    expect(text, `${url} · se ve la negrita como texto`).toContain(BOLD_TEXT);

    await expect(paragraph.locator('script'), `${url} · sin script dentro del párrafo`).toHaveCount(0);
    await expect(paragraph.locator('b'), `${url} · sin b dentro del párrafo`).toHaveCount(0);
    await expect(page.locator('script'), `${url} · sin ningún script en la página`).toHaveCount(0);
    await expect(page.locator('b'), `${url} · sin ningún b en la página`).toHaveCount(0);
  });
}
