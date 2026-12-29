import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Pruebas del control endurecido de los commits de la app (ADR 0022, D1 a D9; 001-T055).
// Se ejecutan contra `.github/workflows/check-panel-commits.mjs` (D1). Repositorios git
// temporales con autores inventados y evidentes; la API de GitHub se sustituye por un
// servidor local (sin red). Las pruebas no escriben ningún dato real.
//
// Decisiones que fijan estas pruebas:
// - Como orden lee PANEL_BASE_FILE (SHA de la base de confianza), BEFORE_SHA, AFTER_SHA,
//   FORCED (solo el valor exacto 'false' deja pasar), GITHUB_TOKEN, GITHUB_REPOSITORY y
//   GITHUB_API_URL. No lee ninguna variable de autor (D9).
// - Códigos: 0 correcto; 1 el contenido incumple el control; 2 no se ha podido comprobar
//   (entrada mal formada, base fuera de la cadena, API sin respuesta o sin `merged_by`).
// - Se recorre la cadena de primeros padres desde AFTER_SHA hasta la base, sin incluirla.
// - Un commit de un padre es «directo»: su diff (--raw) contra el padre solo puede tocar
//   `content/` con modo 100644 (los borrados valen con cualquier modo antiguo).
// - Un commit de dos padres es una fusión: tiene que ser la de una PR integrada por una
//   persona (`merged_by.type` igual a `User`). El segundo padre no se revisa.
// - Cero o tres o más padres: falla. Ninguna línea de la salida empieza por `::`.

const MODULE_URL = new URL('../../.github/workflows/check-panel-commits.mjs', import.meta.url);
const SCRIPT = fileURLToPath(MODULE_URL);

const PERSON = { name: 'Persona Inventada', email: 'persona.inventada@example.invalid' };
const APP = { name: 'Bot Ficticio Panel', email: 'bot-ficticio@example.invalid' };
const ZEROS = '0'.repeat(40);
const TOKEN = 'token-ficticio-de-prueba';
const REPO = 'organizacion-ficticia/repo-ficticio';
const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);

let tmp;
let counter = 0;
const servers = [];

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'panel-commits-'));
});

after(async () => {
  for (const server of servers) {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

async function loadModule() {
  assert.ok(fs.existsSync(SCRIPT), `no existe el módulo ${SCRIPT}`);
  return import(MODULE_URL.href);
}

// ---------------------------------------------------------------- git

function gitEnv(author = PERSON) {
  return {
    PATH: process.env.PATH,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: author.name,
    GIT_AUTHOR_EMAIL: author.email,
    GIT_COMMITTER_NAME: author.name,
    GIT_COMMITTER_EMAIL: author.email,
    GIT_AUTHOR_DATE: '2026-10-01T10:00:00Z',
    GIT_COMMITTER_DATE: '2026-10-01T10:00:00Z',
  };
}

function git(dir, args, { env = {}, input, author } = {}) {
  return execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], {
    cwd: dir,
    env: { ...gitEnv(author), ...env },
    encoding: 'utf8',
    input,
  }).trim();
}

function newRepo() {
  counter += 1;
  const dir = path.join(tmp, `repo-${counter}`);
  fs.mkdirSync(dir);
  git(dir, ['init', '-q', '-b', 'main']);
  return dir;
}

// Construye un commit con fontanería. `set`: { ruta: texto | { mode, content } | { mode, sha } }.
// `remove`: rutas a borrar. El árbol parte del de `from` (por defecto, el primer padre).
function makeCommit(
  dir,
  { parents = [], from, set = {}, remove = [], message = 'cambio', author = PERSON } = {},
) {
  counter += 1;
  const env = { GIT_INDEX_FILE: path.join(tmp, `index-${counter}`) };
  const source = from ?? parents[0];
  if (source) git(dir, ['read-tree', source], { env });
  else git(dir, ['read-tree', '--empty'], { env });
  for (const [file, value] of Object.entries(set)) {
    const spec = typeof value === 'string' ? { mode: '100644', content: value } : value;
    const sha = spec.sha ?? git(dir, ['hash-object', '-w', '--stdin'], { input: spec.content });
    git(dir, ['update-index', '--add', '--cacheinfo', `${spec.mode},${sha},${file}`], { env });
  }
  for (const file of remove) {
    git(dir, ['update-index', '--force-remove', '--', file], { env });
  }
  const tree = git(dir, ['write-tree'], { env });
  const args = ['commit-tree', tree];
  for (const parent of parents) args.push('-p', parent);
  args.push('-m', message);
  return git(dir, args, { env, author });
}

// Repositorio con una base de confianza: un commit raíz con código y contenido.
function repoWithBase(extra = {}) {
  const dir = newRepo();
  const root = makeCommit(dir, {
    set: {
      'README.md': 'base\n',
      'src/x.njk': 'x\n',
      'content/retos/2026-2027-octubre.yml': 'a: 1\n',
      ...extra,
    },
    message: 'base',
  });
  return { dir, root };
}

// ---------------------------------------------------------------- ejecución

function run({ cwd, env }) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [SCRIPT], { cwd, env });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

// Parámetros por defecto: BEFORE_SHA igual a la base, FORCED 'false', API cerrada.
// Un valor `undefined` en `env` quita la variable.
async function check(dir, { base, before, after: afterSha, forced = 'false', api, env = {}, baseFile } = {}) {
  counter += 1;
  const file = baseFile ?? path.join(tmp, `base-${counter}.txt`);
  if (baseFile === undefined) fs.writeFileSync(file, `${base}\n`);
  const full = {
    PATH: process.env.PATH,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    PANEL_BASE_FILE: file,
    BEFORE_SHA: before ?? base,
    AFTER_SHA: afterSha,
    FORCED: forced,
    GITHUB_TOKEN: TOKEN,
    GITHUB_REPOSITORY: REPO,
    GITHUB_API_URL: api?.url ?? 'http://127.0.0.1:1',
    PANEL_API_RETRY_MS: '0',
    ...env,
  };
  for (const key of Object.keys(full)) if (full[key] === undefined) delete full[key];
  return run({ cwd: dir, env: full });
}

function allOutput(result) {
  return `${result.stdout}${result.stderr}`;
}

function assertNoWorkflowCommands(result) {
  for (const line of allOutput(result).split(/\r?\n/)) {
    assert.ok(!line.startsWith('::'), `línea de salida que empieza por «::»: ${JSON.stringify(line)}`);
  }
}

function assertNoToken(result) {
  assert.ok(!allOutput(result).includes(TOKEN), 'el token ha salido en la salida');
}

function assertNoAuthorData(result) {
  const out = allOutput(result);
  for (const text of [PERSON.name, PERSON.email, APP.name, APP.email]) {
    assert.ok(!out.includes(text), `dato de autor en la salida: ${text}`);
  }
}

// ---------------------------------------------------------------- doble de la API

// routes: { [shaDeFusion]: { list, pr } | { sequence: [lista | 404, ...], pr } | { status } | { raw } | { destroy: true } }
// `sequence`: respuesta de cada petición al listado, por orden; la última se repite. `listRequests` cuenta las peticiones al listado.
async function startApi(routes) {
  const requests = [];
  const listCounts = {};
  const server = http.createServer((req, res) => {
    requests.push({ method: req.method, url: req.url, authorization: req.headers.authorization, accept: req.headers.accept });
    const prefix = `/repos/${REPO}`;
    let match = req.url.match(new RegExp(`^${prefix}/commits/([0-9a-f]{40})/pulls(?:\\?.*)?$`));
    if (match) {
      const route = routes[match[1]];
      if (!route) return reply(res, 404, { message: 'Not Found' });
      if (route.destroy) return req.socket.destroy();
      if (route.raw !== undefined) return reply(res, 200, route.raw, true);
      if (route.status) return reply(res, route.status, { message: 'error ficticio' });
      if (route.sequence) {
        const index = Math.min(listCounts[match[1]] ?? 0, route.sequence.length - 1);
        listCounts[match[1]] = (listCounts[match[1]] ?? 0) + 1;
        const item = route.sequence[index];
        if (item === 404) return reply(res, 404, { message: 'Not Found' });
        return reply(res, 200, item);
      }
      return reply(res, 200, route.list);
    }
    match = req.url.match(new RegExp(`^${prefix}/pulls/(\\d+)$`));
    if (match) {
      const route = Object.values(routes).find((r) => r.pr && String(r.pr.number) === match[1]);
      if (!route) return reply(res, 404, { message: 'Not Found' });
      return reply(res, 200, route.pr);
    }
    return reply(res, 404, { message: 'Not Found' });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  const listRequests = (sha) => requests.filter((r) => r.url.startsWith(`/repos/${REPO}/commits/${sha}/pulls`)).length;
  return { url: `http://127.0.0.1:${server.address().port}`, requests, listRequests };
}


function reply(res, status, body, raw = false) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(raw ? body : JSON.stringify(body));
}

async function closedPortUrl() {
  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return `http://127.0.0.1:${port}`;
}

// Datos de la API para una fusión. Con `mergedBy` presente (aunque sea undefined) se respeta.
function prData(sha, { number = 7, mergedAt = '2026-12-27T10:00:00Z', mergeSha = sha, ...rest } = {}) {
  const pr = { number, merged_at: mergedAt, merge_commit_sha: mergeSha };
  if (Object.hasOwn(rest, 'mergedBy')) {
    if (rest.mergedBy !== undefined) pr.merged_by = rest.mergedBy;
  } else {
    pr.merged_by = { login: 'persona-inventada', type: 'User' };
  }
  if (Object.hasOwn(rest, 'base')) {
    if (rest.base !== undefined) pr.base = rest.base;
  } else {
    pr.base = { ref: 'main', repo: { full_name: REPO } };
  }
  return { list: [{ number, merge_commit_sha: mergeSha }], pr };
}

// Una rama con un cambio de código desde `root` y su fusión en `root`.
function mergeScenario() {
  const { dir, root } = repoWithBase();
  const feature = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'cambiado\n' }, message: 'rama' });
  const merge = makeCommit(dir, { parents: [root, feature], from: feature, message: 'fusión' });
  return { dir, root, feature, merge };
}

// ---------------------------------------------------------------- pruebas unitarias

describe('isAllowedPath', () => {
  it('admite rutas de content/', async () => {
    const { isAllowedPath } = await loadModule();
    assert.equal(isAllowedPath('content/retos/2026-2027-octubre.yml'), true);
    assert.equal(isAllowedPath('content/a/b/c.md'), true);
  });

  it('rechaza lo que no es content/', async () => {
    const { isAllowedPath } = await loadModule();
    for (const file of [
      '.pages.yml',
      'src/x.njk',
      '.github/workflows/despliegue.yml',
      'package.json',
      'contentx/a.yml',
      'content',
      './content/a.yml',
    ]) {
      assert.equal(isAllowedPath(file), false, file);
    }
  });

  it('rechaza segmentos vacíos, «.» y «..»', async () => {
    const { isAllowedPath } = await loadModule();
    for (const file of ['content/../src/x', 'content/./a.yml', 'content//a.yml', 'content/', 'content/a/..']) {
      assert.equal(isAllowedPath(file), false, file);
    }
  });

  it('rechaza los caracteres de control U+0000 a U+001F y U+007F', async () => {
    const { isAllowedPath } = await loadModule();
    const codes = [...Array(0x20).keys(), 0x7f];
    for (const code of codes) {
      const file = `content/a${String.fromCharCode(code)}b.yml`;
      assert.equal(isAllowedPath(file), false, `U+${code.toString(16).padStart(4, '0')}`);
    }
    assert.equal(isAllowedPath('content/a\u0000b'), false);
  });

  it('rechaza lo que no es una cadena', async () => {
    const { isAllowedPath } = await loadModule();
    for (const value of [undefined, null, 5, {}, ['content/a.yml']]) {
      assert.equal(isAllowedPath(value), false);
    }
  });
});

describe('parseRawDiff', () => {
  const sha1 = '1'.repeat(40);
  const sha2 = '2'.repeat(40);

  it('devuelve una lista vacía con la salida vacía', async () => {
    const { parseRawDiff } = await loadModule();
    assert.deepEqual(parseRawDiff(''), []);
  });

  it('analiza altas, modificaciones, borrados y cambios de tipo', async () => {
    const { parseRawDiff } = await loadModule();
    const output =
      `:000000 100644 ${ZEROS} ${sha2} A\0content/a.yml\0` +
      `:100644 100644 ${sha1} ${sha2} M\0content/b.yml\0` +
      `:120000 000000 ${sha1} ${ZEROS} D\0content/c.yml\0` +
      `:100644 120000 ${sha1} ${sha2} T\0src/d.njk\0`;
    assert.deepEqual(parseRawDiff(output), [
      { oldMode: '000000', newMode: '100644', status: 'A', path: 'content/a.yml' },
      { oldMode: '100644', newMode: '100644', status: 'M', path: 'content/b.yml' },
      { oldMode: '120000', newMode: '000000', status: 'D', path: 'content/c.yml' },
      { oldMode: '100644', newMode: '120000', status: 'T', path: 'src/d.njk' },
    ]);
  });

  it('conserva rutas con salto de línea', async () => {
    const { parseRawDiff } = await loadModule();
    const output = `:000000 100644 ${ZEROS} ${sha2} A\0content/a\nb.yml\0`;
    assert.deepEqual(parseRawDiff(output).map((e) => e.path), ['content/a\nb.yml']);
  });

  it('lanza si la salida está truncada', async () => {
    const { parseRawDiff } = await loadModule();
    assert.throws(() => parseRawDiff(`:100644 100644 ${sha1} ${sha2} M\0content/a`));
    assert.throws(() => parseRawDiff(`:100644 100644 ${sha1} ${sha2} M\0`));
    assert.throws(() => parseRawDiff(`:100644 100644 ${sha1}`));
  });
});

describe('isAllowedEntry', () => {
  const entry = (overrides) => ({
    oldMode: '100644',
    newMode: '100644',
    status: 'M',
    path: 'content/a.yml',
    ...overrides,
  });

  it('admite un fichero normal de content/', async () => {
    const { isAllowedEntry } = await loadModule();
    assert.equal(isAllowedEntry(entry()), true);
    assert.equal(isAllowedEntry(entry({ oldMode: '000000', status: 'A' })), true);
  });

  it('rechaza enlaces simbólicos, submódulos y ejecutables', async () => {
    const { isAllowedEntry } = await loadModule();
    for (const mode of ['120000', '160000', '100755']) {
      assert.equal(isAllowedEntry(entry({ newMode: mode, status: 'A' })), false, mode);
    }
  });

  it('admite borrar un enlace simbólico de content/', async () => {
    const { isAllowedEntry } = await loadModule();
    assert.equal(isAllowedEntry(entry({ oldMode: '120000', newMode: '000000', status: 'D' })), true);
  });

  it('rechaza borrar fuera de content/', async () => {
    const { isAllowedEntry } = await loadModule();
    assert.equal(isAllowedEntry(entry({ newMode: '000000', status: 'D', path: 'src/x.njk' })), false);
  });

  it('rechaza una ruta no admitida aunque el modo sea correcto', async () => {
    const { isAllowedEntry } = await loadModule();
    assert.equal(isAllowedEntry(entry({ path: '.pages.yml' })), false);
  });
});

describe('isDirectContentCommit', () => {
  const entries = [{ oldMode: '100644', newMode: '100644', status: 'M', path: 'content/a.yml' }];

  it('es true con un padre y solo entradas admitidas', async () => {
    const { isDirectContentCommit } = await loadModule();
    assert.equal(isDirectContentCommit({ parents: [SHA_A], entries }), true);
  });

  it('es false con cero o dos padres', async () => {
    const { isDirectContentCommit } = await loadModule();
    assert.equal(isDirectContentCommit({ parents: [], entries }), false);
    assert.equal(isDirectContentCommit({ parents: [SHA_A, SHA_B], entries }), false);
  });

  it('es false sin entradas', async () => {
    const { isDirectContentCommit } = await loadModule();
    assert.equal(isDirectContentCommit({ parents: [SHA_A], entries: [] }), false);
  });

  it('es false si alguna entrada no se admite', async () => {
    const { isDirectContentCommit } = await loadModule();
    const bad = { oldMode: '100644', newMode: '100644', status: 'M', path: 'src/x.njk' };
    assert.equal(isDirectContentCommit({ parents: [SHA_A], entries: [...entries, bad] }), false);
  });
});

describe('isHumanMergedPr', () => {
  const sha = SHA_A;
  const pr = (overrides) => ({
    merged_at: '2026-12-27T10:00:00Z',
    merge_commit_sha: sha,
    merged_by: { type: 'User' },
    base: { ref: 'main', repo: { full_name: REPO } },
    ...overrides,
  });

  it('es true si la fusionó un usuario en main de este repositorio', async () => {
    const { isHumanMergedPr } = await loadModule();
    assert.equal(isHumanMergedPr(pr(), sha, REPO), true);
  });

  it('es false si la base es otra rama, otro repositorio o falta, o falta el repositorio', async () => {
    const { isHumanMergedPr } = await loadModule();
    assert.equal(isHumanMergedPr(pr({ base: { ref: 'ensayo/x', repo: { full_name: REPO } } }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ base: { ref: 'main', repo: { full_name: 'otra/cosa' } } }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ base: undefined }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ base: { ref: 'main' } }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr(), sha), false);
    assert.equal(isHumanMergedPr(pr(), sha, undefined), false);
  });

  it('es false si la fusionó un bot', async () => {
    const { isHumanMergedPr } = await loadModule();
    assert.equal(isHumanMergedPr(pr({ merged_by: { type: 'Bot' } }), sha, REPO), false);
  });

  it('es false con merged_by null, ausente o sin type', async () => {
    const { isHumanMergedPr } = await loadModule();
    assert.equal(isHumanMergedPr(pr({ merged_by: null }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ merged_by: undefined }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ merged_by: {} }), sha, REPO), false);
  });

  it('es false si no está fusionada o es otro commit', async () => {
    const { isHumanMergedPr } = await loadModule();
    assert.equal(isHumanMergedPr(pr({ merged_at: null }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ merged_at: '' }), sha, REPO), false);
    assert.equal(isHumanMergedPr(pr({ merge_commit_sha: SHA_B }), sha, REPO), false);
  });
});

// ---------------------------------------------------------------- la orden

describe('orden: cadena buena', () => {
  it('pasa con un commit directo que solo cambia content/ (D4)', async () => {
    const { dir, root } = repoWithBase();
    const direct = makeCommit(dir, {
      parents: [root],
      set: { 'content/retos/2026-2027-noviembre.yml': 'b: 2\n' },
    });
    const result = await check(dir, { base: root, after: direct });
    assert.equal(result.status, 0, allOutput(result));
  });

  it('pasa si la base es igual a AFTER_SHA', async () => {
    const { dir, root } = repoWithBase();
    const result = await check(dir, { base: root, after: root });
    assert.equal(result.status, 0, allOutput(result));
  });

  it('pasa con varios commits directos buenos seguidos', async () => {
    const { dir, root } = repoWithBase();
    const one = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const two = makeCommit(dir, { parents: [one], set: { 'content/b.yml': '2\n' } });
    const result = await check(dir, { base: root, after: two });
    assert.equal(result.status, 0, allOutput(result));
  });
});

describe('orden: D2 base de confianza y cadena completa (P1)', () => {
  it('un commit directo malo de un push anterior hace fallar el push siguiente', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, message: 'malo' });
    const feature = makeCommit(dir, { parents: [bad], set: { 'content/a.yml': 'x\n' }, message: 'rama' });
    const merge = makeCommit(dir, { parents: [bad, feature], from: feature, message: 'fusión' });
    const api = await startApi({ [merge]: prData(merge) });
    const result = await check(dir, { base: root, before: bad, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(bad), 'la salida debe nombrar el SHA del commit malo');
  });

  it('con la base movida al commit malo, pasa', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, message: 'malo' });
    const feature = makeCommit(dir, { parents: [bad], set: { 'content/a.yml': 'x\n' }, message: 'rama' });
    const merge = makeCommit(dir, { parents: [bad, feature], from: feature, message: 'fusión' });
    const api = await startApi({ [merge]: prData(merge) });
    const result = await check(dir, { base: bad, before: bad, after: merge, api });
    assert.equal(result.status, 0, allOutput(result));
  });

  it('una base que es el segundo padre de una fusión no está en la cadena: código 2', async () => {
    const { dir, root, feature, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge) });
    const result = await check(dir, { base: feature, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.equal(root.length, 40);
  });

  it('una base que no existe en el repositorio: código 2', async () => {
    const { dir, root } = repoWithBase();
    const direct = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const result = await check(dir, { base: SHA_A, after: direct });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('un commit raíz huérfano como AFTER_SHA: código 2', async () => {
    const { dir, root } = repoWithBase();
    const orphan = makeCommit(dir, { set: { 'content/a.yml': '1\n' }, message: 'huérfano' });
    const result = await check(dir, { base: root, after: orphan });
    assert.equal(result.status, 2, allOutput(result));
  });
});

describe('orden: D3 fusiones y número de padres (P2)', () => {
  it('una fusión que el doble de la API no devuelve falla aunque su diff con el primer padre esté vacío', async () => {
    const { dir, root } = repoWithBase();
    const feature = makeCommit(dir, { parents: [root], set: { 'content/a.yml': 'x\n' }, message: 'rama' });
    const merge = makeCommit(dir, { parents: [root, feature], from: root, message: 'fusión sin cambios' });
    assert.equal(git(dir, ['rev-parse', `${merge}^{tree}`]), git(dir, ['rev-parse', `${root}^{tree}`]));
    const api = await startApi({ [merge]: { list: [], pr: {} } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(allOutput(result).includes(merge));
    assertNoToken(result);
  });

  it('una lista con otra merge_commit_sha falla', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergeSha: SHA_B }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assertNoToken(result);
  });

  it('una fusión de PR integrada por una persona con cambios en src/ pasa y pide lo esperado a la API', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 0, allOutput(result));
    assertNoToken(result);
    const urls = api.requests.map((r) => r.url);
    assert.ok(urls.includes(`/repos/${REPO}/commits/${merge}/pulls`), urls.join(' '));
    assert.ok(urls.includes(`/repos/${REPO}/pulls/7`), urls.join(' '));
    for (const request of api.requests) {
      assert.equal(request.method, 'GET');
      assert.equal(request.authorization, `Bearer ${TOKEN}`);
      assert.equal(request.accept, 'application/vnd.github+json');
    }
  });

  it('la misma fusión integrada por un bot falla', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedBy: { login: 'bot-ficticio', type: 'Bot' } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
    assertNoToken(result);
  });

  it('merged_by null: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedBy: null }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('sin merged_by: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedBy: undefined }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('merged_by sin type: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedBy: { login: 'persona-inventada' } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('una PR integrada por una persona en otra rama (ensayo/x) falla aunque su segundo padre toque src/', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { base: { ref: 'ensayo/x', repo: { full_name: REPO } } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(merge));
    assertNoToken(result);
  });

  it('una PR integrada en main de otro repositorio falla', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { base: { ref: 'main', repo: { full_name: 'otra/cosa' } } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('una PR fusionada sin base: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { base: undefined }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('una PR fusionada con base sin repo: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { base: { ref: 'main' } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('una PR sin merged_at falla', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedAt: null }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('una PR de la lista cuyo detalle trae otra merge_commit_sha falla', async () => {
    const { dir, root, merge } = mergeScenario();
    const data = prData(merge);
    data.pr.merge_commit_sha = SHA_B;
    const api = await startApi({ [merge]: data });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('una fusión de tres padres falla', async () => {
    const { dir, root } = repoWithBase();
    const one = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' }, message: 'uno' });
    const two = makeCommit(dir, { parents: [root], set: { 'content/b.yml': '2\n' }, message: 'dos' });
    const octopus = makeCommit(dir, { parents: [root, one, two], from: root, message: 'pulpo' });
    const api = await startApi({ [octopus]: prData(octopus) });
    const result = await check(dir, { base: root, after: octopus, api });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('el ataque de P2 (fusión que devuelve src/ a una versión antigua) falla', async () => {
    const { dir, root: old } = repoWithBase();
    const current = makeCommit(dir, { parents: [old], set: { 'src/x.njk': 'actual\n' }, message: 'main actual' });
    const attacker = makeCommit(dir, { parents: [old], set: { 'content/a.yml': 'x\n' }, message: 'sobre main antiguo' });
    const merge = makeCommit(dir, { parents: [current, attacker], from: attacker, message: 'fusión' });
    const api = await startApi({});
    const result = await check(dir, { base: current, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(allOutput(result).includes(merge));
  });

  it('el segundo padre de una fusión buena no se revisa', async () => {
    const { dir, root } = repoWithBase();
    const feature = makeCommit(dir, {
      parents: [root],
      set: { 'src/x.njk': 'a\n', '.github/workflows/despliegue.yml': 'x\n' },
      message: 'rama con de todo',
    });
    const merge = makeCommit(dir, { parents: [root, feature], from: feature, message: 'fusión' });
    const api = await startApi({ [merge]: prData(merge) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 0, allOutput(result));
  });
});

describe('orden: la API falla', () => {
  it('500: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { status: 500 } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assertNoToken(result);
    assert.equal(api.requests[0].authorization, `Bearer ${TOKEN}`);
  });

  for (const status of [403, 429]) {
    it(`${status}: código 2 y dice que se puede volver a ejecutar el trabajo`, async () => {
      const { dir, root, merge } = mergeScenario();
      const api = await startApi({ [merge]: { status } });
      const result = await check(dir, { base: root, after: merge, api });
      assert.equal(result.status, 2, allOutput(result));
      assert.match(result.stderr, /volver a ejecutar/i);
      assertNoToken(result);
      assert.equal(api.requests[0].authorization, `Bearer ${TOKEN}`);
    });
  }

  it('puerto cerrado: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = { url: await closedPortUrl() };
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assertNoToken(result);
  });

  it('conexión cortada: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { destroy: true } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assertNoToken(result);
  });

  it('JSON inválido: código 2', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { raw: '{no es json' } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assertNoToken(result);
  });
});

describe('orden: D3/P3a ya no importa el autor (D9)', () => {
  it('un commit directo que toca src/ de una persona falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, author: PERSON });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(bad));
    assertNoAuthorData(result);
  });

  it('con PANEL_APP_AUTOR puesto al autor de la persona, sigue fallando', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, author: PERSON });
    const result = await check(dir, {
      base: root,
      after: bad,
      env: { PANEL_APP_AUTOR: PERSON.name },
    });
    assert.equal(result.status, 1, allOutput(result));
    assertNoAuthorData(result);
  });

  it('un commit directo de la app que toca src/ falla igual', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, author: APP });
    const result = await check(dir, { base: root, after: bad, env: { PANEL_APP_AUTOR: APP.name } });
    assert.equal(result.status, 1, allOutput(result));
    assertNoAuthorData(result);
  });
});

describe('orden: D4 rutas admitidas (P3b)', () => {
  it('un commit directo que solo cambia .pages.yml falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { '.pages.yml': 'media: x\n' } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(JSON.stringify('.pages.yml')));
    assert.ok(allOutput(result).includes(bad));
  });

  it('un commit directo que solo cambia content/retos/ pasa', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], set: { 'content/retos/2026-2027-octubre.yml': 'a: 2\n' } });
    const result = await check(dir, { base: root, after: good });
    assert.equal(result.status, 0, allOutput(result));
  });

  it('un commit directo sin cambios de ruta (árbol igual) no se admite', async () => {
    const { dir, root } = repoWithBase();
    const empty = makeCommit(dir, { parents: [root], message: 'vacío' });
    const result = await check(dir, { base: root, after: empty });
    assert.equal(result.status, 1, allOutput(result));
  });
});

describe('orden: D5 registro sin inyección (P4)', () => {
  const names = {
    'un salto de línea': '\n',
    'un tabulador': '\t',
    U_0001: '\x01',
    U_001B: '\x1b',
    U_007F: '\x7f',
  };
  for (const [label, char] of Object.entries(names)) {
    it(`una ruta con ${label} en content/ falla y se escribe como JSON`, async () => {
      const { dir, root } = repoWithBase();
      const file = `content/a${char}::error::inyectado.yml`;
      const bad = makeCommit(dir, { parents: [root], set: { [file]: 'x\n' } });
      const result = await check(dir, { base: root, after: bad });
      assert.equal(result.status, 1, allOutput(result));
      assert.ok(result.stderr.includes(JSON.stringify(file)), result.stderr);
      assert.ok(allOutput(result).includes(bad));
      assertNoWorkflowCommands(result);
    });
  }

  it('una ruta de src/ que empieza por «::» tampoco produce líneas con «::»', async () => {
    const { dir, root } = repoWithBase();
    const file = 'src/\n::warning::falso';
    const bad = makeCommit(dir, { parents: [root], set: { [file]: 'x\n' } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assertNoWorkflowCommands(result);
  });
});

describe('orden: D6 modos (P5)', () => {
  it('un enlace simbólico en content/ falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, {
      parents: [root],
      set: { 'content/enlace': { mode: '120000', content: '../src/x.njk' } },
    });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(JSON.stringify('content/enlace')));
  });

  it('un submódulo en content/ falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'content/sub': { mode: '160000', sha: root } } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('un fichero ejecutable en content/ falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'content/a.yml': { mode: '100755', content: 'x\n' } } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('cambiar un fichero existente a ejecutable falla', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, {
      parents: [root],
      set: { 'content/retos/2026-2027-octubre.yml': { mode: '100755', content: 'a: 1\n' } },
    });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('borrar un fichero de content/ pasa', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], remove: ['content/retos/2026-2027-octubre.yml'] });
    const result = await check(dir, { base: root, after: good });
    assert.equal(result.status, 0, allOutput(result));
  });

  it('borrar un enlace simbólico de content/ pasa', async () => {
    const { dir, root } = repoWithBase({ 'content/enlace': { mode: '120000', content: 'a.yml' } });
    const good = makeCommit(dir, { parents: [root], remove: ['content/enlace'] });
    const result = await check(dir, { base: root, after: good });
    assert.equal(result.status, 0, allOutput(result));
  });
});

describe('orden: D7 force push y borrado (P7)', () => {
  it('FORCED=true falla aunque la cadena sea buena', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const result = await check(dir, { base: root, after: good, forced: 'true' });
    assert.equal(result.status, 1, allOutput(result));
  });

  it('FORCED ausente: código 2', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const result = await check(dir, { base: root, after: good, env: { FORCED: undefined } });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('FORCED con un valor raro: código 2', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    for (const value of ['False', '', '0', 'no']) {
      const result = await check(dir, { base: root, after: good, forced: value });
      assert.equal(result.status, 2, `${JSON.stringify(value)}: ${allOutput(result)}`);
    }
  });

  it('AFTER_SHA de 40 ceros (borrado de main) falla', async () => {
    const { dir, root } = repoWithBase();
    const result = await check(dir, { base: root, after: ZEROS });
    assert.equal(result.status, 1, allOutput(result));
  });
});

describe('orden: D8 sin .mailmap (P3c)', () => {
  function repoWithHostileMailmap() {
    const dir = newRepo();
    const mailmap = `Persona Ajena <ajena@example.invalid> ${PERSON.name} <${PERSON.email}>\n` +
      `Persona Ajena <ajena@example.invalid> <${PERSON.email}>\n`;
    fs.writeFileSync(path.join(dir, '.mailmap'), mailmap);
    const first = makeCommit(dir, { set: { '.mailmap': mailmap, 'src/x.njk': 'x\n', 'content/a.yml': '0\n' } });
    const root = makeCommit(dir, { parents: [first], set: { 'README.md': 'base\n' }, message: 'base' });
    return { dir, root };
  }

  it('un commit malo sigue fallando con un .mailmap hostil', async () => {
    const { dir, root } = repoWithHostileMailmap();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assertNoAuthorData(result);
    assert.ok(!allOutput(result).includes('Persona Ajena'));
    assert.ok(!allOutput(result).includes('ajena@example.invalid'));
  });

  it('un commit bueno sigue pasando con un .mailmap hostil', async () => {
    const { dir, root } = repoWithHostileMailmap();
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const result = await check(dir, { base: root, after: good });
    assert.equal(result.status, 0, allOutput(result));
  });
});

describe('orden: N2 la API aún no asocia la fusión a su PR', () => {
  const message = (sha) => `La API aún no asocia la fusión ${sha} a su PR; se puede volver a ejecutar el trabajo`;

  it('vacía en los intentos 1 y 2 y la PR buena en el 3: pasa tras 3 peticiones al listado', async () => {
    const { dir, root, merge } = mergeScenario();
    const good = prData(merge);
    const api = await startApi({ [merge]: { sequence: [[], [], good.list], pr: good.pr } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 0, allOutput(result));
    assert.equal(api.listRequests(merge), 3);
  });

  it('siempre vacía: código 2, mensaje exacto y 3 peticiones', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { sequence: [[]], pr: {} } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(result.stderr.includes(message(merge)), result.stderr);
    assert.equal(api.listRequests(merge), 3);
    assertNoToken(result);
  });

  it('404 en los tres intentos: código 2 y el mismo mensaje', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { sequence: [404], pr: {} } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(result.stderr.includes(message(merge)), result.stderr);
    assert.equal(api.listRequests(merge), 3);
  });

  it('404 la primera vez y la PR buena después: pasa', async () => {
    const { dir, root, merge } = mergeScenario();
    const good = prData(merge);
    const api = await startApi({ [merge]: { sequence: [404, good.list], pr: good.pr } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 0, allOutput(result));
    assert.equal(api.listRequests(merge), 2);
  });

  it('lista con otra merge_commit_sha las tres veces: código 2 con el mensaje', async () => {
    const { dir, root, merge } = mergeScenario();
    const other = prData(merge, { mergeSha: SHA_B });
    const api = await startApi({ [merge]: { sequence: [other.list], pr: other.pr } });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(result.stderr.includes(message(merge)), result.stderr);
    assert.equal(api.listRequests(merge), 3);
  });

  it('con candidatos pero detalle que no cumple no se reintenta (código 1)', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: prData(merge, { mergedBy: { login: 'bot-ficticio', type: 'Bot' } }) });
    const result = await check(dir, { base: root, after: merge, api });
    assert.equal(result.status, 1, allOutput(result));
    assert.equal(api.listRequests(merge), 1);
  });

  it('500 y 403 no se reintentan', async () => {
    for (const status of [500, 403]) {
      const { dir, root, merge } = mergeScenario();
      const api = await startApi({ [merge]: { status } });
      const result = await check(dir, { base: root, after: merge, api });
      assert.equal(result.status, 2, allOutput(result));
      assert.equal(api.listRequests(merge), 1, `HTTP ${status}`);
    }
  });

  it('PANEL_API_RETRY_MS inválido: código 2', async () => {
    for (const value of ['-1', 'abc', '1.5', '']) {
      const { dir, root, merge } = mergeScenario();
      const good = prData(merge);
      const api = await startApi({ [merge]: good });
      const result = await check(dir, { base: root, after: merge, api, env: { PANEL_API_RETRY_MS: value } });
      assert.equal(result.status, 2, `${JSON.stringify(value)}: ${allOutput(result)}`);
    }
  });

  it('respeta la espera: con 300 ms y siempre vacía tarda al menos 600 ms', async () => {
    const { dir, root, merge } = mergeScenario();
    const api = await startApi({ [merge]: { sequence: [[]], pr: {} } });
    const started = Date.now();
    const result = await check(dir, { base: root, after: merge, api, env: { PANEL_API_RETRY_MS: '300' } });
    const elapsed = Date.now() - started;
    assert.equal(result.status, 2, allOutput(result));
    assert.ok(elapsed >= 600, `tardó ${elapsed} ms`);
  });
});

describe('orden: N1 BEFORE_SHA de 40 ceros', () => {
  it('falla con código 1 aunque la cadena sea buena', async () => {
    const { dir, root } = repoWithBase();
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    const result = await check(dir, { base: root, before: ZEROS, after: good });
    assert.equal(result.status, 1, allOutput(result));
    assert.match(result.stderr, /BEFORE_SHA/);
  });
});

describe('orden: N3 sin objetos de reemplazo', () => {
  it('un refs/replace/ local no cambia el commit revisado', async () => {
    const { dir, root } = repoWithBase();
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' }, message: 'malo' });
    const good = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' }, message: 'bueno' });
    git(dir, ['update-ref', `refs/replace/${bad}`, good]);
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(bad), 'la salida debe nombrar el SHA del malo');
  });

  it('el módulo usa --no-replace-objects y GIT_NO_REPLACE_OBJECTS', () => {
    const text = fs
      .readFileSync(SCRIPT, 'utf8')
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');
    assert.ok(text.includes('--no-replace-objects'));
    assert.ok(text.includes('GIT_NO_REPLACE_OBJECTS'));
  });
});

describe('módulo: D1 sin dependencias ni lectura de la copia de trabajo (P6)', () => {
  it('solo importa módulos node:', () => {
    assert.ok(fs.existsSync(SCRIPT), `no existe el módulo ${SCRIPT}`);
    const text = fs.readFileSync(SCRIPT, 'utf8');
    const specifiers = [];
    for (const match of text.matchAll(/\bimport\s*(?:[^'"()]*?\bfrom\s*)?['"]([^'"]+)['"]/g)) specifiers.push(match[1]);
    for (const match of text.matchAll(/\bexport\s[^'"();]*?\bfrom\s*['"]([^'"]+)['"]/g)) specifiers.push(match[1]);
    for (const match of text.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]/g)) specifiers.push(match[1]);
    const dynamicCalls = (text.match(/\bimport\s*\(/g) ?? []).length;
    const literalCalls = (text.match(/\bimport\s*\(\s*['"]/g) ?? []).length;
    assert.equal(dynamicCalls, literalCalls, 'import() con un argumento que no es literal');
    assert.ok(!/\brequire\s*\(/.test(text), 'el módulo usa require()');
    for (const specifier of specifiers) {
      assert.ok(specifier.startsWith('node:'), `import que no es de node: ${specifier}`);
    }
  });

  it('un package.json y un scripts/check-panel-commits.js hostiles en el directorio de trabajo no cambian el resultado', async () => {
    const { dir, root } = repoWithBase();
    fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"commonjs"}\n');
    fs.mkdirSync(path.join(dir, 'scripts'));
    fs.writeFileSync(path.join(dir, 'scripts', 'check-panel-commits.js'), 'process.exit(0);\n');
    const bad = makeCommit(dir, { parents: [root], set: { 'src/x.njk': 'malo\n' } });
    const result = await check(dir, { base: root, after: bad });
    assert.equal(result.status, 1, allOutput(result));
    assert.ok(allOutput(result).includes(bad));
  });
});

describe('orden: formato de la entrada', () => {
  async function good() {
    const { dir, root } = repoWithBase();
    const direct = makeCommit(dir, { parents: [root], set: { 'content/a.yml': '1\n' } });
    return { dir, root, direct };
  }

  it('AFTER_SHA que no es un SHA: código 2', async () => {
    const { dir, root } = await good();
    for (const value of ['zzz', SHA_A.toUpperCase(), 'a'.repeat(39), '']) {
      const result = await check(dir, { base: root, after: value });
      assert.equal(result.status, 2, `${JSON.stringify(value)}: ${allOutput(result)}`);
    }
  });

  it('AFTER_SHA ausente: código 2', async () => {
    const { dir, root } = await good();
    const result = await check(dir, { base: root, after: undefined, env: { AFTER_SHA: undefined } });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('BEFORE_SHA que no es un SHA: código 2', async () => {
    const { dir, root, direct } = await good();
    const result = await check(dir, { base: root, before: 'zzz', after: direct });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('PANEL_BASE_FILE ausente: código 2', async () => {
    const { dir, root, direct } = await good();
    const result = await check(dir, { base: root, after: direct, env: { PANEL_BASE_FILE: undefined } });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('PANEL_BASE_FILE que apunta a un fichero inexistente: código 2', async () => {
    const { dir, direct } = await good();
    const result = await check(dir, { after: direct, baseFile: path.join(tmp, 'no-existe.txt') });
    assert.equal(result.status, 2, allOutput(result));
  });

  it('PANEL_BASE_FILE con un contenido que no es un SHA: código 2', async () => {
    const { dir, direct } = await good();
    counter += 1;
    const file = path.join(tmp, `base-malo-${counter}.txt`);
    fs.writeFileSync(file, 'esto no es un sha\n');
    const result = await check(dir, { after: direct, baseFile: file });
    assert.equal(result.status, 2, allOutput(result));
  });
});
