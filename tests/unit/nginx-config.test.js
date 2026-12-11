import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

// ADR 0018: en `http` solo puede haber `error_log stderr emerg;`; con crit o alert
// nginx escribiría la IP de quien visita en los errores de petición.

/** Quita los comentarios `# …` de una configuración de nginx. */
export function stripComments(conf) {
  return conf.replace(/#[^\n]*/g, '');
}

/** Contenido del bloque `http { … }` (por llaves), o null si no existe. */
export function httpBlock(conf) {
  const text = stripComments(conf);
  const start = text.match(/\bhttp\s*\{/);
  if (!start) return null;
  let depth = 1;
  for (let i = start.index + start[0].length; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') depth -= 1;
    if (depth === 0) return text.slice(start.index + start[0].length, i);
  }
  return null;
}

/** Directivas `error_log` de `http` como [destino, nivel]; nivel null si no lo lleva. */
export function httpErrorLogs(conf) {
  const block = httpBlock(conf);
  if (block === null) return null;
  return [...block.matchAll(/\berror_log\s+([^;\s]+)(?:\s+([^;\s]+))?\s*;/g)].map((m) => [m[1], m[2] ?? null]);
}

describe('error_log del bloque http', () => {
  it('nginx.conf tiene solo `error_log stderr emerg;` en http', () => {
    const logs = httpErrorLogs(readFileSync('nginx/nginx.conf', 'utf8'));
    assert.deepEqual(logs, [['stderr', 'emerg']]);
  });
  it('detecta error_log con crit (guardaría la IP)', () => {
    const conf = 'events {}\nhttp {\n  error_log stderr crit;\n}\n';
    assert.notDeepEqual(httpErrorLogs(conf), [['stderr', 'emerg']]);
  });
  it('detecta un segundo error_log en http', () => {
    const conf = 'http {\n  error_log stderr emerg;\n  error_log /var/log/x.log alert;\n}\n';
    assert.equal(httpErrorLogs(conf).length, 2);
  });
  it('ignora comentarios y el error_log de fuera de http', () => {
    const conf = 'error_log stderr notice;\nhttp {\n  # error_log stderr crit;\n  error_log stderr emerg;\n  server { listen 80; }\n}\n';
    assert.deepEqual(httpErrorLogs(conf), [['stderr', 'emerg']]);
  });
  it('devuelve null si no hay bloque http', () => {
    assert.equal(httpErrorLogs('events {}\n'), null);
  });
});

/** Ficheros .conf de la imagen: los que copia el Dockerfile y todos los de nginx/, sin duplicados. */
export function confFiles(dockerfile, dirListing) {
  const fromDockerfile = [...dockerfile.matchAll(/^\s*COPY\s+(?!--from)(\S+\.conf)\s/gim)].map((m) => m[1]);
  const fromDir = dirListing.filter((f) => f.endsWith('.conf')).map((f) => `nginx/${f}`);
  return [...new Set([...fromDockerfile, ...fromDir])];
}

/** Problemas de registros en una .conf que no es nginx.conf: ningún error_log, access_log solo off. */
export function logProblems(conf) {
  const text = stripComments(conf);
  const problems = [];
  for (const m of text.matchAll(/\berror_log\b[^;]*;/g)) problems.push(`error_log fuera de nginx.conf: ${m[0]}`);
  for (const m of text.matchAll(/\baccess_log\s+([^;]*);/g)) {
    if (m[1].trim() !== 'off') problems.push(`access_log distinto de off: ${m[0]}`);
  }
  return problems;
}

describe('registros fuera de nginx.conf', () => {
  it('un error_log crit en un server falla', () => {
    assert.equal(logProblems('server {\n  error_log stderr crit;\n}').length, 1);
  });
  it('access_log off pasa', () => {
    assert.deepEqual(logProblems('server {\n  access_log off;\n}'), []);
  });
  it('access_log /dev/stdout falla', () => {
    assert.equal(logProblems('server {\n  access_log /dev/stdout;\n}').length, 1);
  });
  it('los comentarios no cuentan', () => {
    assert.deepEqual(logProblems('# error_log stderr crit;\nserver { }'), []);
  });
  it('confFiles une los COPY del Dockerfile y nginx/*.conf sin duplicados', () => {
    const docker = 'COPY nginx/nginx.conf /etc/nginx/nginx.conf\nCOPY otro/extra.conf /etc/x.conf\nCOPY --from=build /app/y.conf /z.conf\n';
    assert.deepEqual(confFiles(docker, ['nginx.conf', 'default.conf', 'notas.txt']), ['nginx/nginx.conf', 'otro/extra.conf', 'nginx/default.conf']);
  });
  it('las .conf reales de la imagen no tienen error_log ni access_log activo', () => {
    const files = confFiles(readFileSync('Dockerfile', 'utf8'), readdirSync('nginx'))
      .filter((f) => f !== 'nginx/nginx.conf');
    assert.ok(files.includes('nginx/default.conf'));
    for (const f of files) assert.deepEqual(logProblems(readFileSync(f, 'utf8')), [], f);
  });
  it('nginx.conf no tiene access_log activo en http', () => {
    const block = httpBlock(readFileSync('nginx/nginx.conf', 'utf8'));
    assert.deepEqual([...block.matchAll(/\baccess_log\s+([^;]*);/g)].filter((m) => m[1].trim() !== 'off'), []);
  });
});
