import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  isAllowedPath,
  isAppAuthor,
  isAppContentCommit,
} from '../../scripts/check-panel-commits.js';

// Autores y datos inventados y evidentes. Nada real (AGENTS.md).
//
// Decisiones que fijan estas pruebas (T031, T032, ADR 0005, controles sobre la GitHub App):
// - Ruta admitida: exactamente `.pages.yml` o `content/...` sin segmentos `..`, `.` ni vacíos.
// - El autor es la app solo si PANEL_APP_AUTOR (recortado) coincide EXACTAMENTE con el nombre
//   o el correo. Variable vacía, en blanco o ausente: nadie es la app.
// - Como orden lee PANEL_APP_AUTOR, BEFORE_SHA y AFTER_SHA. Sin PANEL_APP_AUTOR escribe el
//   aviso fijo y sale con 0 sin mirar git.
// - Se revisan todos los commits de BEFORE_SHA..AFTER_SHA (también fusiones y los que entran
//   por ellas). Con BEFORE_SHA de 40 ceros solo se revisa AFTER_SHA.
// - Las rutas de un commit se comparan con su primer padre (o el árbol vacío en el raíz).
//   Renombrados y copias: cuentan origen y destino; los borrados cuentan.
// - Un commit de la app con una ruta no admitida: código 1 y por stderr una línea por fichero
//   con el SHA completo y la ruta. Los commits de personas no se revisan.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SCRIPT = path.join(ROOT, 'scripts', 'check-panel-commits.js');

const APP_NAME = 'Bot Ficticio Panel';
const APP_EMAIL = 'bot-ficticio@example.invalid';
const PERSON_NAME = 'Persona Inventada';
const PERSON_EMAIL = 'persona.inventada@example.invalid';
const APP = { name: APP_NAME, email: APP_EMAIL };
const PERSON = { name: PERSON_NAME, email: PERSON_EMAIL };
const ZEROS = '0'.repeat(40);
const NO_APP_MESSAGE =
  'Sin PANEL_APP_AUTOR: todavía no hay panel; no se revisan los commits de la app';

let base;
let counter = 0;

before(async () => {
  base = await fs.mkdtemp(path.join(os.tmpdir(), 'panel-commits-'));
});

after(async () => {
  await fs.rm(base, { recursive: true, force: true });
});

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

function git(dir, args, author = PERSON) {
  return execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], {
    cwd: dir,
    env: gitEnv(author),
    encoding: 'utf8',
  }).trim();
}

async function newRepo() {
  counter += 1;
  const dir = path.join(base, `repo-${counter}`);
  await fs.mkdir(dir);
  git(dir, ['init', '-q', '-b', 'main']);
  return dir;
}

// files: { ruta: contenido | null }. null borra el fichero.
async function commit(dir, author, files, message = 'cambio') {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    if (content === null) {
      await fs.rm(full, { force: true });
    } else {
      await fs.mkdir(path.dirname(full), { recursive: true });
      await fs.writeFile(full, content);
    }
  }
  git(dir, ['add', '-A'], author);
  git(dir, ['commit', '-q', '-m', message], author);
  return git(dir, ['rev-parse', 'HEAD']);
}

function run({ cwd, appAuthor, before: beforeSha, after: afterSha }) {
  const env = {
    PATH: process.env.PATH,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
  };
  if (appAuthor !== undefined) env.PANEL_APP_AUTOR = appAuthor;
  if (beforeSha !== undefined) env.BEFORE_SHA = beforeSha;
  if (afterSha !== undefined) env.AFTER_SHA = afterSha;
  return spawnSync(process.execPath, [SCRIPT], { cwd, env, encoding: 'utf8' });
}

// Repositorio con un commit inicial de una persona; devuelve { dir, first }.
async function repoWithBase() {
  const dir = await newRepo();
  const first = await commit(dir, PERSON, { 'README.md': 'base\n', 'src/x.njk': 'x\n' }, 'base');
  return { dir, first };
}

function checkRange(dir, beforeSha, afterSha, appAuthor = APP_NAME) {
  return run({ cwd: dir, appAuthor, before: beforeSha, after: afterSha });
}

describe('isAllowedPath', () => {
  for (const p of ['content/retos/2026-2027-octubre.yml', '.pages.yml', 'content/a/b/c.md']) {
    it(`admite ${p}`, () => assert.equal(isAllowedPath(p), true));
  }
  for (const p of [
    'src/x.njk',
    '.github/workflows/despliegue.yml',
    'package.json',
    'contentx/a.yml',
    'content/../src/x',
    'content/./a.yml',
    'content//a.yml',
    '.pages.yml.bak',
    'content',
    './content/a.yml',
  ]) {
    it(`rechaza ${p}`, () => assert.equal(isAllowedPath(p), false));
  }
});

describe('isAppAuthor', () => {
  it('reconoce el nombre exacto', () => {
    assert.equal(isAppAuthor(APP, APP_NAME), true);
  });
  it('reconoce el correo exacto', () => {
    assert.equal(isAppAuthor(APP, APP_EMAIL), true);
  });
  it('recorta espacios de appAuthor', () => {
    assert.equal(isAppAuthor(APP, `  ${APP_NAME}  `), true);
  });
  it('no admite parecidos', () => {
    assert.equal(isAppAuthor({ name: 'pages-cms-bot', email: 'x@example.invalid' }, 'pages-cms'), false);
    assert.equal(isAppAuthor({ name: 'Pages-CMS', email: 'x@example.invalid' }, 'pages-cms'), false);
    assert.equal(isAppAuthor({ name: 'pages-cms', email: 'x@example.invalid' }, 'pages-cms'), true);
  });
  it('una persona no es la app', () => {
    assert.equal(isAppAuthor(PERSON, APP_NAME), false);
  });
  for (const [label, value] of [['vacío', ''], ['solo espacios', '   '], ['undefined', undefined]]) {
    it(`appAuthor ${label}: nadie es la app`, () => {
      assert.equal(isAppAuthor(APP, value), false);
      assert.equal(isAppAuthor(PERSON, value), false);
      assert.equal(isAppAuthor({ name: '', email: '' }, value), false);
    });
  }
});

describe('isAppContentCommit', () => {
  it('app con solo rutas admitidas: true', () => {
    assert.equal(
      isAppContentCommit({ author: APP, files: ['content/a.yml', '.pages.yml'] }, APP_NAME),
      true,
    );
  });
  it('persona: false', () => {
    assert.equal(isAppContentCommit({ author: PERSON, files: ['content/a.yml'] }, APP_NAME), false);
  });
  it('app con alguna ruta no admitida: false', () => {
    assert.equal(
      isAppContentCommit({ author: APP, files: ['content/a.yml', 'src/x.njk'] }, APP_NAME),
      false,
    );
  });
});

describe('check-panel-commits como orden', () => {
  describe('sin PANEL_APP_AUTOR', () => {
    for (const [label, value] of [['ausente', undefined], ['vacía', ''], ['solo espacios', '   ']]) {
      it(`${label}: aviso y código 0 sin mirar git`, async () => {
        const notRepo = await fs.mkdtemp(path.join(base, 'norepo-'));
        const r = run({ cwd: notRepo, appAuthor: value });
        assert.equal(r.status, 0, r.stderr);
        assert.ok(r.stdout.split('\n').includes(NO_APP_MESSAGE), r.stdout);
      });
    }
  });

  describe('commits de la app', () => {
    it('solo content/: 0', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(dir, APP, { 'content/retos/a.yml': 'a: 1\n' });
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 0, r.stderr);
    });

    it('solo .pages.yml: 0', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(dir, APP, { '.pages.yml': 'media: x\n' });
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 0, r.stderr);
    });

    for (const file of [
      'src/nuevo.njk',
      '.github/workflows/despliegue.yml',
      'package.json',
      'contentx/a.yml',
      '.pages.yml.bak',
    ]) {
      it(`toca ${file}: 1 y nombra fichero y SHA`, async () => {
        const { dir, first } = await repoWithBase();
        const sha = await commit(dir, APP, { [file]: 'x\n' });
        const r = checkRange(dir, first, sha);
        assert.equal(r.status, 1, r.stdout);
        assert.match(r.stderr, new RegExp(`${sha}.*${file.replace(/[.]/g, '\\.')}|${file.replace(/[.]/g, '\\.')}.*${sha}`));
      });
    }

    it('borra src/x.njk: 1', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(dir, APP, { 'src/x.njk': null });
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(sha) && r.stderr.includes('src/x.njk'), r.stderr);
    });

    it('renombra src/viejo.njk a content/nuevo.yml: 1 y nombra el origen', async () => {
      const dir = await newRepo();
      const text = 'contenido idéntico para que git detecte el renombrado\n'.repeat(5);
      const first = await commit(dir, PERSON, { 'src/viejo.njk': text }, 'base');
      await fs.mkdir(path.join(dir, 'content'));
      await fs.rename(path.join(dir, 'src/viejo.njk'), path.join(dir, 'content/nuevo.yml'));
      git(dir, ['add', '-A'], APP);
      git(dir, ['commit', '-q', '-m', 'renombra'], APP);
      const sha = git(dir, ['rev-parse', 'HEAD']);
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(sha) && r.stderr.includes('src/viejo.njk'), r.stderr);
    });

    it('renombra content/a.yml a src/a.yml: 1 y nombra el destino', async () => {
      const dir = await newRepo();
      const text = 'contenido idéntico para que git detecte el renombrado\n'.repeat(5);
      const first = await commit(dir, PERSON, { 'content/a.yml': text }, 'base');
      await fs.mkdir(path.join(dir, 'src'));
      await fs.rename(path.join(dir, 'content/a.yml'), path.join(dir, 'src/a.yml'));
      git(dir, ['add', '-A'], APP);
      git(dir, ['commit', '-q', '-m', 'renombra'], APP);
      const sha = git(dir, ['rev-parse', 'HEAD']);
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(sha) && r.stderr.includes('src/a.yml'), r.stderr);
    });
  });

  describe('commits de personas', () => {
    it('una persona que toca src/: 0', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(dir, PERSON, { 'src/otro.njk': 'y\n' });
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 0, r.stderr);
    });
  });

  describe('rangos con varios commits', () => {
    it('primero de la app mal y último bien: 1', async () => {
      const { dir, first } = await repoWithBase();
      const bad = await commit(dir, APP, { 'src/malo.njk': 'x\n' });
      const sha = await commit(dir, APP, { 'content/a.yml': 'a: 1\n' });
      const r = checkRange(dir, first, sha);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(bad) && r.stderr.includes('src/malo.njk'), r.stderr);
    });

    it('primero bien y último de la app mal: 1', async () => {
      const { dir, first } = await repoWithBase();
      await commit(dir, APP, { 'content/a.yml': 'a: 1\n' });
      const bad = await commit(dir, APP, { 'package.json': '{}\n' });
      const r = checkRange(dir, first, bad);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(bad) && r.stderr.includes('package.json'), r.stderr);
    });
  });

  describe('reconocimiento del autor', () => {
    it('por nombre exacto', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(dir, APP, { 'src/x2.njk': 'x\n' });
      assert.equal(checkRange(dir, first, sha, APP_NAME).status, 1);
    });

    it('por correo exacto con nombre distinto', async () => {
      const { dir, first } = await repoWithBase();
      const other = { name: 'Otro Nombre Inventado', email: APP_EMAIL };
      const sha = await commit(dir, other, { 'src/x2.njk': 'x\n' });
      assert.equal(checkRange(dir, first, sha, APP_EMAIL).status, 1);
    });

    it('pages-cms-bot con PANEL_APP_AUTOR pages-cms no es la app: 0', async () => {
      const { dir, first } = await repoWithBase();
      const sha = await commit(
        dir,
        { name: 'pages-cms-bot', email: 'pages-cms-bot@example.invalid' },
        { 'src/x2.njk': 'x\n' },
      );
      const r = checkRange(dir, first, sha, 'pages-cms');
      assert.equal(r.status, 0, r.stderr);
    });
  });

  describe('BEFORE_SHA de 40 ceros (primer push de una rama)', () => {
    it('revisa solo AFTER_SHA: antiguo malo y nuevo bien: 0', async () => {
      const dir = await newRepo();
      await commit(dir, APP, { 'src/antiguo.njk': 'x\n' }, 'antiguo');
      const sha = await commit(dir, APP, { 'content/a.yml': 'a: 1\n' }, 'nuevo');
      const r = checkRange(dir, ZEROS, sha);
      assert.equal(r.status, 0, r.stderr);
    });

    it('revisa solo AFTER_SHA: nuevo malo: 1', async () => {
      const dir = await newRepo();
      await commit(dir, APP, { 'content/a.yml': 'a: 1\n' }, 'antiguo');
      const sha = await commit(dir, APP, { 'src/nuevo.njk': 'x\n' }, 'nuevo');
      const r = checkRange(dir, ZEROS, sha);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(sha) && r.stderr.includes('src/nuevo.njk'), r.stderr);
    });
  });

  describe('commits de fusión', () => {
    it('fusión firmada por la app que trae src/ respecto al primer padre: 1', async () => {
      const { dir } = await repoWithBase();
      git(dir, ['checkout', '-q', '-b', 'rama']);
      await commit(dir, PERSON, { 'src/nuevo.njk': 'n\n' }, 'cambio en src');
      git(dir, ['checkout', '-q', 'main']);
      const mainTip = await commit(dir, PERSON, { 'content/a.yml': 'a: 1\n' }, 'cambio en content');
      git(dir, ['merge', '-q', '--no-ff', '-m', 'fusiona', 'rama'], APP);
      const merge = git(dir, ['rev-parse', 'HEAD']);
      assert.equal(git(dir, ['rev-list', '--parents', '-n', '1', merge]).split(' ').length, 3);
      const r = checkRange(dir, mainTip, merge);
      assert.equal(r.status, 1, r.stdout);
      assert.ok(r.stderr.includes(merge) && r.stderr.includes('src/nuevo.njk'), r.stderr);
    });

    it('fusión de una persona con commits de la app solo en content/: 0', async () => {
      const { dir } = await repoWithBase();
      git(dir, ['checkout', '-q', '-b', 'rama']);
      await commit(dir, APP, { 'content/b.yml': 'b: 1\n' }, 'app en content');
      git(dir, ['checkout', '-q', 'main']);
      const mainTip = await commit(dir, PERSON, { 'content/a.yml': 'a: 1\n' }, 'main en content');
      git(dir, ['merge', '-q', '--no-ff', '-m', 'fusiona', 'rama'], PERSON);
      const merge = git(dir, ['rev-parse', 'HEAD']);
      const r = checkRange(dir, mainTip, merge);
      assert.equal(r.status, 0, r.stderr);
    });
  });
});
