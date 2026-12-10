import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateHeaders, findLogProblems, noindexRequired, findStylesheetHref, missingLegalLinks } from '../../scripts/check-headers.js';

// Datos inventados.
describe('findStylesheetHref', () => {
  it('lee la ruta del link de hoja de estilos', () => {
    const html = '<head><link rel="icon" href="/i.ico"><link rel="stylesheet" href="/assets/css/x.css"></head>';
    assert.equal(findStylesheetHref(html), '/assets/css/x.css');
  });
  it('devuelve null si no hay hoja de estilos', () => {
    assert.equal(findStylesheetHref('<head><link rel="icon" href="/i.ico"></head>'), null);
  });
});

describe('findLogProblems', () => {
  it('detecta IP y líneas de acceso', () => {
    const logs = '10.0.0.1 - - "GET / HTTP/1.1" 200\nnginx: arrancado\n"GET /x HTTP/1.1"';
    const kinds = findLogProblems(logs).map((p) => p.kind);
    assert.deepEqual(kinds, ['ip', 'acceso']);
  });
  it('no marca logs limpios', () => {
    assert.deepEqual(findLogProblems('/docker-entrypoint.sh: Configuration complete\n'), []);
  });
});

describe('missingLegalLinks', () => {
  it('lista los enlaces que faltan', () => {
    assert.deepEqual(missingLegalLinks('<a href="/accesibilidad/">a</a><a href="/privacidad/">p</a>'), ['/aviso-legal/']);
  });
});

describe('evaluateHeaders', () => {
  const ok = { status: 200, headers: { 'content-security-policy': "default-src 'self'; img-src 'self'", 'x-robots-tag': 'noindex' } };
  it('acepta una respuesta correcta', () => {
    assert.deepEqual(evaluateHeaders('/', ok), []);
  });
  it('dice qué cabeceras faltan', () => {
    const f = evaluateHeaders('/x', { status: 200, headers: {} });
    assert.equal(f.length, 2);
    assert.match(f[0], /Content-Security-Policy/);
    assert.match(f[1], /noindex/);
  });
  it('rechaza una CSP sin default-src self y Set-Cookie', () => {
    const f = evaluateHeaders('/', { status: 200, headers: { ...ok.headers, 'content-security-policy': "script-src 'self'", 'set-cookie': ['a=1'] } });
    assert.equal(f.length, 2);
  });
  it('no exige noindex tras el estreno', () => {
    assert.deepEqual(evaluateHeaders('/', { status: 200, headers: { 'content-security-policy': "default-src 'self'" } }, { noindex: false }), []);
  });
});

describe('noindexRequired', () => {
  it('exige X-Robots-Tag si la portada lleva noindex', () => {
    assert.equal(noindexRequired('<head><meta name="robots" content="noindex"></head>'), true);
  });
  it('no lo exige si la portada ya no lleva noindex (estreno hecho)', () => {
    assert.equal(noindexRequired('<head><title>Inicio</title></head>'), false);
  });
});
