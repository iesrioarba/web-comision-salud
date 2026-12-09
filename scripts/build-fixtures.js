// Compila cada carpeta de tests/fixtures/ a _site-fixtures/<nombre>/ para que
// las comprobaciones (validar, enlaces, navegador) también cubran sus páginas.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanOutput } from './clean-output.js';

export async function listFixtures(root) {
  const entries = await fs.readdir(path.join(root, 'tests', 'fixtures'), { withFileTypes: true });
  return entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  await cleanOutput('_site-fixtures', root);
  for (const name of await listFixtures(root)) {
    console.log(`Compilando la fixture ${name}`);
    // LEGAL_DATA_FILE solo si la fixture trae legal.yml; si no, se quita para
    // que la fixture use src/legal/datos.yml aunque lo defina quien lanza la orden.
    const env = {
      ...process.env,
      CONTENT_DIR: `tests/fixtures/${name}`,
      OUTPUT_DIR: `_site-fixtures/${name}`,
    };
    const legalFile = `tests/fixtures/${name}/legal.yml`;
    if (await fs.access(path.join(root, legalFile)).then(() => true, () => false)) {
      env.LEGAL_DATA_FILE = legalFile;
    } else {
      delete env.LEGAL_DATA_FILE;
    }
    const result = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', env });
    if (result.status !== 0) {
      process.exit(result.status ?? 1);
    }
  }
}
