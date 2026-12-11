import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
