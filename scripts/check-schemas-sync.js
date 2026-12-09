// Comprueba que schemas/ y los contratos de las funcionalidades
// (specs/NNN-nombre/contracts/) tienen los mismos esquemas (*.schema.json),
// idénticos byte a byte. ADR 0008.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SUFFIX = '.schema.json';

async function listSchemas(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries.filter((e) => e.isFile() && e.name.endsWith(SUFFIX)).map((e) => e.name);
}

async function readOrNull(file) {
  try {
    return await fs.readFile(file);
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw err;
  }
}

/**
 * Compara schemas/ con una o varias carpetas de contratos.
 * Con una sola carpeta (texto), cada esquema debe estar idéntico en las dos.
 * Con una lista, cada esquema de schemas/ debe estar, idéntico, en exactamente
 * una de las carpetas, y cada esquema de las carpetas debe estar en schemas/.
 * @param {string} schemasDir Carpeta schemas/.
 * @param {string | string[]} contractsDirs Carpeta o lista de carpetas de contratos.
 * @returns {Promise<{ mismatches: string[] }>} Nombres de los esquemas con diferencias.
 */
export async function checkSchemasSync(schemasDir, contractsDirs) {
  const dirs = Array.isArray(contractsDirs) ? contractsDirs : [contractsDirs];
  const inDirs = await Promise.all(dirs.map(listSchemas));
  const names = [...new Set([...(await listSchemas(schemasDir)), ...inDirs.flat()])].sort();
  const mismatches = [];
  for (const name of names) {
    const a = await readOrNull(path.join(schemasDir, name));
    const found = [];
    for (const dir of dirs) {
      const b = await readOrNull(path.join(dir, name));
      if (b !== null) found.push(b);
    }
    // Falta en schemas/, no está en ninguna carpeta, está en varias o no es idéntico.
    if (a === null || found.length !== 1 || !a.equals(found[0])) mismatches.push(name);
  }
  return { mismatches };
}

if (import.meta.main) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const { mismatches } = await checkSchemasSync(
    path.join(root, 'schemas'),
    [
      path.join(root, 'specs', '001-reto-octubre', 'contracts'),
      path.join(root, 'specs', '002-paginas-legales', 'contracts'),
    ],
  );
  if (mismatches.length > 0) {
    for (const name of mismatches) console.error(name);
    process.exitCode = 1;
  } else {
    console.log('Esquemas sincronizados');
  }
}
