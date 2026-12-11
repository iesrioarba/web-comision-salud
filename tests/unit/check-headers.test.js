import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateHeaders, evaluateCsp, parseRawResponse, isSpanishPage, findLogProblems, noindexRequired, findStylesheetHref, missingLegalLinks } from '../../scripts/check-headers.js';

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
    assert.deepEqual(findLogProblems('2026/12/11 10:00:00 [notice] 1#1: start worker process 30\n'), []);
  });
  it('detecta una IPv4', () => {
    assert.equal(findLogProblems('[error] open() failed, client: 192.0.2.10, server: _').length, 1);
    assert.equal(findLogProblems('visita desde 192.0.2.10').length, 1);
  });
  it('detecta una IPv6, completa o abreviada', () => {
    assert.equal(findLogProblems('visita desde 2001:db8:0:0:0:0:0:1').length, 1);
    assert.equal(findLogProblems('visita desde 2001:db8::1').length, 1);
    assert.equal(findLogProblems('visita desde ::1').length, 1);
  });
  it('detecta cualquier línea con client:', () => {
    const problems = findLogProblems('[info] 5#5: *1 client: desconocido cerró la conexión');
    assert.equal(problems.length, 1);
    assert.equal(problems[0].kind, 'ip');
  });
});

describe('missingLegalLinks', () => {
  it('lista los enlaces que faltan', () => {
    assert.deepEqual(missingLegalLinks('<a href="/accesibilidad/">a</a><a href="/privacidad/">p</a>'), ['/aviso-legal/']);
  });
});

const GOOD_CSP = "default-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'";
const GOOD_HEADERS = {
  'content-security-policy': GOOD_CSP,
  'x-robots-tag': 'noindex',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
};

describe('evaluateCsp', () => {
  it('acepta la CSP completa (solo las cuatro directivas)', () => {
    assert.deepEqual(evaluateCsp('/', GOOD_CSP), []);
  });
  for (const extra of [
    '; script-src-elem https://cdn.ejemplo.invalid',
    "; style-src-attr 'unsafe-inline'",
    '; report-uri https://ejemplo.invalid/r',
    "; img-src 'self'",
  ]) {
    it(`rechaza una directiva de más (CSP exacta): ${extra.slice(2)}`, () => {
      const f = evaluateCsp('/', `${GOOD_CSP}${extra}`);
      assert.equal(f.length, 1);
      assert.match(f[0], /sobra/);
    });
  }
  it('rechaza default-src con más orígenes', () => {
    assert.notEqual(evaluateCsp('/', GOOD_CSP.replace("default-src 'self'", "default-src 'self' https://cdn.ejemplo.invalid")).length, 0);
    assert.notEqual(evaluateCsp('/', GOOD_CSP.replace("default-src 'self'", "default-src 'self' 'unsafe-inline'")).length, 0);
  });
  it("rechaza otra directiva -src con orígenes distintos de 'self'", () => {
    const f = evaluateCsp('/', `${GOOD_CSP}; script-src *`);
    assert.equal(f.length, 1);
    assert.match(f[0], /script-src/);
  });
  it('exige frame-ancestors, base-uri y form-action', () => {
    assert.match(evaluateCsp('/', "default-src 'self'").join('\n'), /frame-ancestors/);
    assert.match(evaluateCsp('/', "default-src 'self'").join('\n'), /base-uri/);
    assert.match(evaluateCsp('/', "default-src 'self'").join('\n'), /form-action/);
    assert.equal(evaluateCsp('/', "default-src 'self'").length, 3);
  });
  it('exige los valores exactos de las directivas nuevas', () => {
    assert.equal(evaluateCsp('/', GOOD_CSP.replace("frame-ancestors 'none'", "frame-ancestors 'self'")).length, 1);
    assert.equal(evaluateCsp('/', GOOD_CSP.replace("form-action 'none'", "form-action 'self'")).length, 1);
    assert.equal(evaluateCsp('/', GOOD_CSP.replace("base-uri 'self'", 'base-uri *')).length, 1);
  });
  it('rechaza una directiva repetida (aunque cambien las mayúsculas)', () => {
    const f = evaluateCsp('/', `${GOOD_CSP}; default-src *`);
    assert.notEqual(f.length, 0);
    assert.match(f.join('\n'), /repetida/);
    assert.match(evaluateCsp('/', `${GOOD_CSP}; DEFAULT-SRC *`).join('\n'), /repetida/);
  });
  it('rechaza más de una cabecera Content-Security-Policy', () => {
    const f = evaluateCsp('/', [GOOD_CSP, 'default-src *']);
    assert.notEqual(f.length, 0);
    assert.match(f.join('\n'), /más de una cabecera/);
    assert.match(evaluateCsp('/', `${GOOD_CSP}, default-src *`).join('\n'), /más de una cabecera/);
  });
  it('no toma nombres de Object.prototype como directivas presentes', () => {
    const f = evaluateCsp('/', "constructor 'self'; __proto__ 'self'");
    assert.match(f.join('\n'), /sobra: constructor/);
    assert.match(f.join('\n'), /no incluye default-src/);
  });
  it('exige default-src', () => {
    assert.notEqual(evaluateCsp('/', "script-src 'self'").length, 0);
  });
});

describe('evaluateHeaders', () => {
  const ok = { status: 200, headers: GOOD_HEADERS };
  it('acepta una respuesta correcta', () => {
    assert.deepEqual(evaluateHeaders('/', ok), []);
    assert.deepEqual(evaluateHeaders('/', { ...ok, headers: { ...GOOD_HEADERS, server: 'nginx' } }), []);
  });
  it('dice qué cabeceras faltan', () => {
    const f = evaluateHeaders('/x', { status: 200, headers: {} });
    assert.match(f.join('\n'), /Content-Security-Policy/);
    assert.match(f.join('\n'), /noindex/);
    assert.match(f.join('\n'), /nosniff/);
    assert.match(f.join('\n'), /no-referrer/);
  });
  it('rechaza una CSP sin default-src self y Set-Cookie', () => {
    const f = evaluateHeaders('/', { status: 200, headers: { ...ok.headers, 'content-security-policy': "script-src 'self'", 'set-cookie': ['a=1'] } });
    assert.match(f.join('\n'), /default-src/);
    assert.match(f.join('\n'), /Set-Cookie/);
  });
  it('rechaza Server con versión', () => {
    const f = evaluateHeaders('/', { status: 200, headers: { ...GOOD_HEADERS, server: 'nginx/1.30.9' } });
    assert.equal(f.length, 1);
    assert.match(f[0], /Server/);
  });
  it('rechaza nosniff o no-referrer con otro valor', () => {
    assert.equal(evaluateHeaders('/', { status: 200, headers: { ...GOOD_HEADERS, 'x-content-type-options': 'otro' } }).length, 1);
    assert.equal(evaluateHeaders('/', { status: 200, headers: { ...GOOD_HEADERS, 'referrer-policy': 'origin' } }).length, 1);
  });
  it('no exige noindex tras el estreno', () => {
    const { 'x-robots-tag': _omit, ...rest } = GOOD_HEADERS;
    assert.deepEqual(evaluateHeaders('/', { status: 200, headers: rest }, { noindex: false }), []);
  });
});

describe('parseRawResponse', () => {
  it('lee estado y cabeceras de una respuesta HTTP', () => {
    const r = parseRawResponse('HTTP/1.1 400 Bad Request\r\nServer: nginx\r\nX-Robots-Tag: noindex\r\n\r\n<html lang="es">');
    assert.equal(r.status, 400);
    assert.equal(r.headers.server, 'nginx');
    assert.equal(r.headers['x-robots-tag'], 'noindex');
  });
  it('devuelve null si no es HTTP', () => {
    assert.equal(parseRawResponse(''), null);
    assert.equal(parseRawResponse('basura'), null);
  });
});

describe('isSpanishPage', () => {
  it('reconoce lang="es"', () => {
    assert.equal(isSpanishPage('<!doctype html><html lang="es"><head>'), true);
    assert.equal(isSpanishPage('<html lang="en">'), false);
    assert.equal(isSpanishPage('<html>'), false);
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
