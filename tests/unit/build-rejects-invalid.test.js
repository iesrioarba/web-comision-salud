// US3-3: un build con contenido mal formado falla en español y no crea la carpeta
// de salida (si no existía). Cada caso copia la fixture «completo» a una carpeta
// temporal, la estropea de una sola forma y ejecuta `npm run build` de verdad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const FIXTURE = path.join(ROOT, 'tests', 'fixtures', 'completo');
const CHALLENGE = path.join('retos', '2026-2027-noviembre.yml');

const cases = [
  {
    name: 'fecha imposible',
    message: 'Escribe una fecha que exista, así: 2026-11-16.',
    break(challenge) {
      assert.equal(challenge.motriz.fecha, '2026-11-13', 'la fixture ha cambiado');
      challenge.motriz.fecha = '2026-02-30';
      return () => assert.equal(challenge.motriz.fecha, '2026-02-30');
    },
  },
  {
    name: 'infografía sin version_texto',
    message: 'Falta este dato, que es obligatorio.',
    field: 'version_texto',
    break(challenge) {
      const infographic = challenge.tutoria.materiales.find((m) => m.tipo === 'infografia');
      assert.ok(infographic?.version_texto, 'la fixture ha cambiado');
      delete infographic.version_texto;
      return () => assert.equal('version_texto' in infographic, false);
    },
  },
  {
    name: 'reto publicado sin fuentes',
    message: 'Falta este dato, que es obligatorio.',
    field: 'fuentes',
    break(challenge) {
      assert.equal(challenge.estado, 'publicado', 'la fixture ha cambiado');
      assert.ok(challenge.fuentes?.length > 0, 'la fixture ha cambiado');
      delete challenge.fuentes;
      return () => assert.equal('fuentes' in challenge, false);
    },
  },
];

for (const [index, c] of cases.entries()) {
  test(`build con contenido inválido: ${c.name}`, (t) => {
    const content = fs.mkdtempSync(path.join(os.tmpdir(), 'rechazo-'));
    const output = `_site-rechazo-${index}-${process.pid}`;
    t.after(() => {
      fs.rmSync(content, { recursive: true, force: true });
      fs.rmSync(path.join(ROOT, output), { recursive: true, force: true });
    });
    fs.cpSync(FIXTURE, content, { recursive: true });

    const file = path.join(content, CHALLENGE);
    const challenge = parse(fs.readFileSync(file, 'utf8'));
    const verify = c.break(challenge);
    fs.writeFileSync(file, stringify(challenge));
    verify();
    assert.ok(!fs.existsSync(path.join(ROOT, output)), 'la carpeta de salida no debe existir antes');

    const result = spawnSync('npm', ['run', 'build'], {
      cwd: ROOT,
      encoding: 'utf8',
      env: {
        ...process.env,
        CONTENT_DIR: content,
        LEGAL_DATA_FILE: path.join(content, 'legal.yml'),
        OUTPUT_DIR: output,
      },
    });
    const text = `${result.stdout}\n${result.stderr}`;
    assert.notEqual(result.status, 0, `el build debe fallar:\n${text}`);
    assert.ok(text.includes(c.message), `falta el mensaje «${c.message}» en:\n${text}`);
    if (c.field) assert.ok(text.includes(c.field), `falta el campo «${c.field}» en:\n${text}`);
    assert.ok(!fs.existsSync(path.join(ROOT, output)), 'el build no debe crear la carpeta de salida');
  });
}
