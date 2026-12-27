// Control de los commits de la app del panel (ADR 0005, 001-T032).
// «comprobar» DEBE fallar si un commit hecho por la GitHub App del panel cambia algo fuera de
// `content/` y `.pages.yml`. Se ejecuta en Actions solo en `push` a `main`.
//
// Entorno:
// - PANEL_APP_AUTOR: nombre o correo exacto con el que la app firma sus commits (variable del
//   repositorio). Sin valor o en blanco: todavía no hay panel, no se revisa nada y sale con 0.
// - BEFORE_SHA y AFTER_SHA: extremos del push (`github.event.before` y `.after`). Se revisan
//   los commits de BEFORE..AFTER. Con BEFORE de 40 ceros (primer push de una rama) solo AFTER.
//
// Códigos de salida: 0 bien, 1 un commit de la app toca rutas no admitidas, 2 error de uso
// o de git (falla cerrado). En el registro solo salen SHA y rutas, nunca autores.
//
// Uso: node scripts/check-panel-commits.js
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Rutas que la app puede cambiar: el fichero de configuración del panel y todo `content/`.
const ALLOWED_FILE = '.pages.yml';
const ALLOWED_PREFIX = 'content/';

const NO_APP_MESSAGE =
  'Sin PANEL_APP_AUTOR: todavía no hay panel; no se revisan los commits de la app';
const ZERO_SHA = '0'.repeat(40);
const SHA_PATTERN = /^[0-9a-f]{40}$/;

/**
 * Dice si una ruta (relativa a la raíz del repositorio, con `/`) la puede cambiar la app.
 * @param {string} file
 * @returns {boolean}
 */
export function isAllowedPath(file) {
  if (typeof file !== 'string') {
    return false;
  }
  if (file === ALLOWED_FILE) {
    return true;
  }
  if (!file.startsWith(ALLOWED_PREFIX)) {
    return false;
  }
  const segments = file.slice(ALLOWED_PREFIX.length).split('/');
  return segments.every((segment) => segment !== '' && segment !== '.' && segment !== '..');
}

/**
 * Dice si el autor es la app: igualdad exacta del nombre o del correo con `appAuthor`
 * (recortado). Un valor vacío, en blanco o ausente no reconoce a nadie.
 * @param {{ name?: string, email?: string }} author
 * @param {string | undefined} appAuthor
 * @returns {boolean}
 */
export function isAppAuthor(author, appAuthor) {
  const wanted = typeof appAuthor === 'string' ? appAuthor.trim() : '';
  if (wanted === '') {
    return false;
  }
  return author?.name === wanted || author?.email === wanted;
}

/**
 * Dice si un commit es «de contenido hecho por la app»: lo firma la app y todas sus rutas
 * son admitidas. La usará 001-T034.
 * @param {{ author: { name?: string, email?: string }, files: string[] }} commit
 * @param {string | undefined} appAuthor
 * @returns {boolean}
 */
export function isAppContentCommit(commit, appAuthor) {
  return isAppAuthor(commit.author, appAuthor) && commit.files.every(isAllowedPath);
}

// Ejecuta git con argumentos en lista (sin shell) en el directorio actual.
function git(args) {
  return execFileSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function readAuthor(sha) {
  const out = git(['show', '-s', '--format=%an%x00%ae', '--end-of-options', sha]);
  const [name = '', email = ''] = out.replace(/\n$/, '').split('\0');
  return { name, email };
}

// Primer padre del commit, o null si es un commit raíz.
function firstParent(sha) {
  const [, parent] = git(['rev-list', '--parents', '-n', '1', '--end-of-options', sha])
    .trim()
    .split(' ');
  return parent ?? null;
}

function emptyTree() {
  return execFileSync('git', ['hash-object', '-t', 'tree', '--stdin'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    input: '',
  }).trim();
}

/**
 * Analiza la salida de `git diff --name-status -z`: entradas `estado NUL ruta NUL`, y para
 * renombrados (R) y copias (C) `estado NUL origen NUL destino NUL`. Devuelve todas las rutas
 * implicadas: en R y C cuentan origen y destino; los borrados cuentan.
 * @param {string} output
 * @returns {string[]}
 */
export function parseNameStatus(output) {
  const tokens = output.split('\0');
  if (tokens[tokens.length - 1] === '') {
    tokens.pop();
  }
  const files = [];
  let i = 0;
  while (i < tokens.length) {
    const status = tokens[i];
    i += 1;
    const pathCount = status.startsWith('R') || status.startsWith('C') ? 2 : 1;
    for (let k = 0; k < pathCount; k += 1) {
      if (i >= tokens.length) {
        throw new Error('salida de git diff incompleta');
      }
      files.push(tokens[i]);
      i += 1;
    }
  }
  return files;
}

// Rutas que cambia un commit respecto a su primer padre (o al árbol vacío si es raíz).
function changedFiles(sha) {
  const parent = firstParent(sha) ?? emptyTree();
  const out = git([
    'diff',
    '--name-status',
    '-z',
    '-M',
    '-C',
    '--end-of-options',
    parent,
    sha,
  ]);
  return parseNameStatus(out);
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exitCode = 2;
}

function main() {
  const appAuthor = (process.env.PANEL_APP_AUTOR ?? '').trim();
  if (appAuthor === '') {
    process.stdout.write(`${NO_APP_MESSAGE}\n`);
    return;
  }

  const before = process.env.BEFORE_SHA ?? '';
  const after = process.env.AFTER_SHA ?? '';
  if (!SHA_PATTERN.test(after)) {
    fail('AFTER_SHA no es un SHA de 40 caracteres hexadecimales en minúsculas.');
    return;
  }
  if (!SHA_PATTERN.test(before)) {
    fail('BEFORE_SHA no es un SHA de 40 caracteres hexadecimales en minúsculas.');
    return;
  }

  let commits;
  try {
    if (before === ZERO_SHA) {
      process.stdout.write('BEFORE_SHA son 40 ceros (primer push de la rama): se revisa solo AFTER_SHA.\n');
      commits = [after];
    } else {
      commits = git(['rev-list', '--end-of-options', `${before}..${after}`])
        .split('\n')
        .filter(Boolean);
    }
  } catch {
    fail(
      `No se ha podido recorrer el rango ${before}..${after}: ` +
        'puede que BEFORE_SHA no esté en el historial descargado. Se falla por precaución.',
    );
    return;
  }

  let appCommits = 0;
  let violations = 0;
  for (const sha of commits) {
    let author;
    let files;
    try {
      author = readAuthor(sha);
      if (!isAppAuthor(author, appAuthor)) {
        continue;
      }
      files = changedFiles(sha);
    } catch {
      fail(`No se ha podido leer el commit ${sha}. Se falla por precaución.`);
      return;
    }
    appCommits += 1;
    for (const file of files) {
      if (!isAllowedPath(file)) {
        violations += 1;
        process.stderr.write(
          `El commit ${sha} de la app del panel cambia ${file}, fuera de content/ y ${ALLOWED_FILE}.\n`,
        );
      }
    }
  }

  process.stdout.write(
    `Commits revisados: ${commits.length}; de la app del panel: ${appCommits}.\n`,
  );
  if (violations > 0) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
