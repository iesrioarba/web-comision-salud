// Control de cómo llegan los commits a `main` (ADR 0022, D1 a D9; 001-T056).
// «comprobar» DEBE fallar si en la cadena de primeros padres de `main` hay un commit directo que
// toca algo fuera de `content/` (o un fichero que no sea normal), o una fusión que no sea la de
// una pull request integrada por una persona. Se ejecuta en Actions en todo `push` a `main`.
//
// Qué hace:
// - D1: vive en `.github/workflows/`, que la app del panel no puede escribir. Solo importa
//   módulos `node:` y no lee ningún fichero de la copia de trabajo (la base viene de
//   PANEL_BASE_FILE, que es un fichero de confianza que solo cambia por PR).
// - D2: recorre `git rev-list --first-parent AFTER_SHA` hasta la base de confianza (sin
//   incluirla). Si la base no está en esa cadena, falla.
// - D3: un commit de un padre es «directo» y solo puede tocar `content/`; uno de dos padres
//   tiene que ser la fusión de una PR integrada por una persona en `main` de este repositorio
//   (API de GitHub: `merged_by.type` `User`, `base.ref` `main` y `base.repo.full_name` igual a
//   GITHUB_REPOSITORY); cualquier otro número de padres falla. No importa quién firma el commit (D9).
// - D4 a D6: rutas admitidas solo en `content/`, sin caracteres de control, y solo ficheros
//   normales (modo 100644); borrar vale. El registro escribe cada ruta con JSON.stringify.
// - D7: FORCED=true (push forzado), AFTER_SHA de 40 ceros (borrado de `main`) o BEFORE_SHA de
//   40 ceros (rama creada o recreada) fallan.
// - D8: toda orden git desactiva el .mailmap y no usa objetos de reemplazo (`--no-replace-objects`
//   y GIT_NO_REPLACE_OBJECTS=1: un `refs/replace/` local no puede cambiar el commit revisado).
// - Si la API aún no asocia la fusión a su PR (listado vacío, 404 o sin la PR de ese commit), se
//   reintenta 2 veces con espera; si sigue sin aparecer, código 2 («se puede volver a ejecutar»).
//
// Entorno:
// - PANEL_BASE_FILE: fichero con el SHA de la base de confianza (40 caracteres hexadecimales).
// - BEFORE_SHA y AFTER_SHA: extremos del push (`github.event.before` y `.after`).
// - FORCED: `github.event.forced`; solo valen los textos exactos `true` y `false`.
// - GITHUB_TOKEN, GITHUB_REPOSITORY y GITHUB_API_URL (por defecto https://api.github.com):
//   solo se usan si la cadena trae fusiones, para preguntar a la API por la PR.
// - PANEL_API_RETRY_MS: espera en ms entre los intentos de asociar la fusión a su PR (entero >= 0;
//   por defecto 10000). Cualquier otro valor: código 2.
//
// Códigos de salida: 0 bien; 1 el contenido incumple el control; 2 no se ha podido comprobar
// (entrada mal formada, base fuera de la cadena, fallo de git o de la API). En el registro solo
// salen SHA y rutas (como JSON), nunca autores ni el token.
//
// La base de confianza solo cambia por PR. Procedimiento de incidente: revertir el commit malo
// por PR y mover la base por delante de él en otra PR revisada por una persona.
//
// Uso: node .github/workflows/check-panel-commits.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PROTECTED_BRANCH = 'main';
const ALLOWED_PREFIX = 'content/';
const ZERO_SHA = '0'.repeat(40);
const SHA_PATTERN = /^[0-9a-f]{40}$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const NORMAL_MODE = '100644';
const NO_FILE_MODE = '000000';
const PULL_LOOKUP_ATTEMPTS = 3;
const DEFAULT_RETRY_MS = 10000;
const GIT_SAFE = ['--no-replace-objects', '-c', 'log.mailmap=false', '-c', 'mailmap.file=', '-c', 'mailmap.blob='];

/**
 * Dice si una ruta (relativa a la raíz del repositorio, con `/`) es admitida: solo `content/`,
 * sin segmentos vacíos, «.» ni «..» y sin caracteres de control.
 * @param {unknown} file
 * @returns {boolean}
 */
export function isAllowedPath(file) {
  if (typeof file !== 'string' || !file.startsWith(ALLOWED_PREFIX)) {
    return false;
  }
  if (CONTROL_CHARS.test(file)) {
    return false;
  }
  const segments = file.slice(ALLOWED_PREFIX.length).split('/');
  return segments.every((segment) => segment !== '' && segment !== '.' && segment !== '..');
}

/**
 * Analiza la salida de `git diff-tree -r --raw -z --no-renames`: por entrada,
 * `:modoAntiguo modoNuevo shaAntiguo shaNuevo estado NUL ruta NUL`.
 * @param {string} output
 * @returns {{ oldMode: string, newMode: string, status: string, path: string }[]}
 */
export function parseRawDiff(output) {
  if (output === '') {
    return [];
  }
  if (!output.endsWith('\0')) {
    throw new Error('salida de git diff-tree incompleta');
  }
  const tokens = output.split('\0');
  tokens.pop();
  const entries = [];
  for (let i = 0; i < tokens.length; i += 2) {
    const match = /^:(\d{6}) (\d{6}) [0-9a-f]+ [0-9a-f]+ ([ADMT])$/.exec(tokens[i]);
    const file = tokens[i + 1];
    if (!match || file === undefined || file === '') {
      throw new Error('salida de git diff-tree mal formada');
    }
    entries.push({ oldMode: match[1], newMode: match[2], status: match[3], path: file });
  }
  return entries;
}

/**
 * Dice si una entrada del diff es admitida: ruta admitida y, salvo en un borrado, fichero
 * normal (100644; nada de enlaces simbólicos, submódulos ni ejecutables).
 * @param {{ newMode: string, path: string }} entry
 * @returns {boolean}
 */
export function isAllowedEntry(entry) {
  if (!isAllowedPath(entry.path)) {
    return false;
  }
  return entry.newMode === NO_FILE_MODE || entry.newMode === NORMAL_MODE;
}

/**
 * Dice si un commit es un «commit directo de contenido» (la usará 001-T034): un solo padre,
 * al menos un cambio y todos los cambios admitidos.
 * @param {{ parents: string[], entries: { newMode: string, path: string }[] }} commit
 * @returns {boolean}
 */
export function isDirectContentCommit(commit) {
  return (
    commit.parents.length === 1 && commit.entries.length > 0 && commit.entries.every(isAllowedEntry)
  );
}

/**
 * Dice si `pr` (respuesta de «Get a pull request») es una PR fusionada con `sha` como
 * `merge_commit_sha` por una persona (`merged_by.type` igual a `User`) en la rama protegida
 * (`base.ref` igual a `main`) de `repository` (`base.repo.full_name`, formato `propietario/repo`).
 * @param {any} pr
 * @param {string} sha
 * @param {string | undefined} repository
 * @returns {boolean}
 */
export function isHumanMergedPr(pr, sha, repository) {
  return (
    typeof repository === 'string' &&
    repository !== '' &&
    pr?.base?.ref === PROTECTED_BRANCH &&
    pr.base.repo?.full_name === repository &&
    typeof pr?.merged_at === 'string' &&
    pr.merged_at !== '' &&
    pr.merge_commit_sha === sha &&
    pr.merged_by?.type === 'User'
  );
}

// Error con el código de salida que le corresponde y un mensaje ya seguro (sin token).
class CheckError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CheckError';
  }
}

function git(args) {
  return execFileSync('git', [...GIT_SAFE, ...args], {
    cwd: process.cwd(),
    env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1' },
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function readParents(sha) {
  const [, ...parents] = git(['rev-list', '--parents', '-n', '1', '--end-of-options', sha])
    .trim()
    .split(' ');
  return parents;
}

function readEntries(parent, sha) {
  const out = git([
    'diff-tree',
    '-r',
    '--raw',
    '-z',
    '--no-renames',
    '--no-ext-diff',
    '--end-of-options',
    parent,
    sha,
  ]);
  return parseRawDiff(out);
}

// GET a la API de GitHub. Devuelve { status, body }. Nunca deja salir el token ni el error crudo.
async function apiGet(env, pathname, sha) {
  const base = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/+$/, '');
  let response;
  try {
    response = await fetch(`${base}${pathname}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new CheckError(`No se ha podido consultar la API de GitHub para el commit ${sha}.`);
  }
  if (response.status === 403 || response.status === 429) {
    throw new CheckError(
      `La API de GitHub ha rechazado o limitado la petición (HTTP ${response.status}) para el commit ${sha}. ` +
        'Se puede volver a ejecutar el trabajo más tarde.',
    );
  }
  if (response.status === 404) {
    return { status: 404, body: null };
  }
  if (!response.ok) {
    throw new CheckError(
      `La API de GitHub ha respondido HTTP ${response.status} para el commit ${sha}.`,
    );
  }
  try {
    return { status: response.status, body: await response.json() };
  } catch {
    throw new CheckError(`La respuesta de la API de GitHub para el commit ${sha} no es JSON válido.`);
  }
}

// Comprueba una fusión. Devuelve true si es la de una PR integrada por una persona; false si no;
// lanza CheckError si no se puede saber.
async function isMergeFromHumanPr(env, sha, retryMs) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPOSITORY) {
    throw new CheckError(
      `El commit ${sha} es una fusión y faltan GITHUB_TOKEN o GITHUB_REPOSITORY para comprobarla.`,
    );
  }
  const repo = env.GITHUB_REPOSITORY;
  let candidates = [];
  for (let attempt = 1; attempt <= PULL_LOOKUP_ATTEMPTS; attempt += 1) {
    const list = await apiGet(env, `/repos/${repo}/commits/${sha}/pulls`, sha);
    candidates = Array.isArray(list.body)
      ? list.body.filter((pr) => pr && pr.merge_commit_sha === sha && Number.isInteger(pr.number))
      : [];
    if (candidates.length > 0) {
      break;
    }
    if (attempt < PULL_LOOKUP_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, retryMs));
    }
  }
  if (candidates.length === 0) {
    throw new CheckError(
      `La API aún no asocia la fusión ${sha} a su PR; se puede volver a ejecutar el trabajo.`,
    );
  }
  let unknown = false;
  for (const candidate of candidates) {
    const detail = await apiGet(env, `/repos/${repo}/pulls/${candidate.number}`, sha);
    const pr = detail.body;
    if (isHumanMergedPr(pr, sha, repo)) {
      return true;
    }
    const merged = typeof pr?.merged_at === 'string' && pr.merged_at !== '';
    if (
      merged &&
      pr.merge_commit_sha === sha &&
      (typeof pr.merged_by?.type !== 'string' ||
        typeof pr.base?.ref !== 'string' ||
        typeof pr.base.repo?.full_name !== 'string')
    ) {
      unknown = true;
    }
  }
  if (unknown) {
    throw new CheckError(
      `La API no dice quién integró la PR de la fusión ${sha} ni dónde. Se falla por precaución.`,
    );
  }
  return false;
}

function parseEnv(env) {
  if (!SHA_PATTERN.test(env.AFTER_SHA ?? '')) {
    throw new CheckError('AFTER_SHA no es un SHA de 40 caracteres hexadecimales en minúsculas.');
  }
  if (!SHA_PATTERN.test(env.BEFORE_SHA ?? '')) {
    throw new CheckError('BEFORE_SHA no es un SHA de 40 caracteres hexadecimales en minúsculas.');
  }
  if (env.FORCED !== 'true' && env.FORCED !== 'false') {
    throw new CheckError('FORCED debe ser exactamente «true» o «false».');
  }
  if (!env.PANEL_BASE_FILE) {
    throw new CheckError('Falta PANEL_BASE_FILE (fichero con la base de confianza).');
  }
  let base;
  try {
    base = fs.readFileSync(env.PANEL_BASE_FILE, 'utf8').trim();
  } catch {
    throw new CheckError('No se ha podido leer el fichero de PANEL_BASE_FILE.');
  }
  if (!SHA_PATTERN.test(base)) {
    throw new CheckError('El fichero de PANEL_BASE_FILE no contiene un SHA de 40 caracteres.');
  }
  let retryMs = DEFAULT_RETRY_MS;
  if (env.PANEL_API_RETRY_MS !== undefined) {
    if (!/^\d{1,9}$/.test(env.PANEL_API_RETRY_MS)) {
      throw new CheckError('PANEL_API_RETRY_MS debe ser un entero de milisegundos mayor o igual que 0.');
    }
    retryMs = Number(env.PANEL_API_RETRY_MS);
  }
  return { base, after: env.AFTER_SHA, before: env.BEFORE_SHA, forced: env.FORCED === 'true', retryMs };
}

async function run(env) {
  const { base, after, before, forced, retryMs } = parseEnv(env);
  if (forced) {
    process.stderr.write('El push a main ha sido forzado (FORCED=true): se falla.\n');
    return 1;
  }
  if (after === ZERO_SHA) {
    process.stderr.write('AFTER_SHA son 40 ceros (borrado de main): se falla.\n');
    return 1;
  }

  if (before === ZERO_SHA) {
    process.stderr.write('BEFORE_SHA son 40 ceros (rama creada o recreada): se falla.\n');
    return 1;
  }

  let chain;
  try {
    chain = git(['rev-list', '--first-parent', '--end-of-options', after]).split('\n').filter(Boolean);
  } catch {
    throw new CheckError(`No se ha podido recorrer la cadena de primeros padres desde ${after}.`);
  }
  const index = chain.indexOf(base);
  if (index === -1) {
    throw new CheckError(
      `La base de confianza ${base} no está en la cadena de primeros padres de ${after}.`,
    );
  }
  const commits = chain.slice(0, index);

  let violations = 0;
  const report = (message) => {
    violations += 1;
    process.stderr.write(`${message}\n`);
  };
  for (const sha of commits) {
    let parents;
    try {
      parents = readParents(sha);
    } catch {
      throw new CheckError(`No se ha podido leer el commit ${sha}. Se falla por precaución.`);
    }
    if (parents.length === 2) {
      if (!(await isMergeFromHumanPr(env, sha, retryMs))) {
        report(
          `La fusión ${sha} no es la de una PR integrada por una persona: ` +
            'la PR de la fusión no se integró en main de este repositorio o no la integró una persona.',
        );
      }
      continue;
    }
    if (parents.length !== 1) {
      report(`El commit ${sha} tiene ${parents.length} padres: no se admite.`);
      continue;
    }
    let entries;
    try {
      entries = readEntries(parents[0], sha);
    } catch {
      throw new CheckError(`No se ha podido leer el diff del commit ${sha}. Se falla por precaución.`);
    }
    if (entries.length === 0) {
      report(`El commit directo ${sha} no cambia ninguna ruta: no se admite.`);
      continue;
    }
    for (const entry of entries) {
      if (!isAllowedEntry(entry)) {
        report(
          `El commit directo ${sha} cambia ${JSON.stringify(entry.path)} ` +
            `(modo ${entry.newMode}), que no se admite: solo ficheros normales de content/.`,
        );
      }
    }
  }

  process.stdout.write(`Commits revisados: ${commits.length}; incumplimientos: ${violations}.\n`);
  return violations > 0 ? 1 : 0;
}

async function main() {
  try {
    process.exitCode = await run(process.env);
  } catch (error) {
    // Solo mensajes propios: nunca el objeto de error crudo (podría llevar cabeceras o el token).
    const message = error instanceof CheckError ? error.message : 'Error inesperado al revisar los commits.';
    process.stderr.write(`${message}\n`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
