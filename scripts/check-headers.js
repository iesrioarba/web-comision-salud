// Comprueba las cabeceras de la imagen Docker (FR-022, FR-024, SC-005; ADR 0007, 0016, 0018).
// Construye la imagen, arranca un contenedor en un puerto local libre, pide varias rutas
// y comprueba CSP, noindex, ausencia de cookies, página 404, compresión y logs sin IP.
// Necesita Docker. Recoge todos los fallos y los dice todos.
import { spawnSync } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import { hasNoindex } from './check-legal.js';

const IMAGE = 'web-comision-salud-cabeceras';
const LEGAL_LINKS = ['/accesibilidad/', '/aviso-legal/', '/privacidad/'];
const IPV4_PATTERN = /\b\d{1,3}(\.\d{1,3}){3}\b/;
const IPV6_FULL_PATTERN = /(?:^|[^0-9a-f:])(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}(?![0-9a-f:])/i;
const IPV6_SHORT_PATTERN = /(?:^|[^0-9a-f:])(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?::(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?(?![0-9a-f:])/i;
const CLIENT_PATTERN = /\bclient:/i;
const WORKER_START = /start worker process/;
const ACCESS_LINE = /\bGET \//;

/** Ruta del primer `<link rel="stylesheet">` de un HTML, o null. */
export function findStylesheetHref(html) {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (!/\brel\s*=\s*["']?stylesheet\b/i.test(tag)) continue;
    const href = tag.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (href) return href[1] ?? href[2] ?? href[3];
  }
  return null;
}

/** Si la portada servida lleva noindex (aún no hay estreno), se exige X-Robots-Tag: noindex. */
export function noindexRequired(homeHtml) {
  return hasNoindex(homeHtml);
}

/** Líneas de los logs que contienen una IP (v4 o v6), «client:» o una línea de acceso `GET /`. */
export function findLogProblems(logs) {
  const problems = [];
  for (const line of logs.split(/\r?\n/)) {
    if (IPV4_PATTERN.test(line) || IPV6_FULL_PATTERN.test(line) || IPV6_SHORT_PATTERN.test(line) || CLIENT_PATTERN.test(line)) problems.push({ kind: 'ip', line });
    else if (ACCESS_LINE.test(line)) problems.push({ kind: 'acceso', line });
  }
  return problems;
}

/** Enlaces legales que faltan en un HTML. */
export function missingLegalLinks(html) {
  return LEGAL_LINKS.filter((href) => !new RegExp(`href=["']${href}["']`).test(html));
}

const SELF = "'self'";
const REQUIRED_DIRECTIVES = { 'default-src': SELF, 'frame-ancestors': "'none'", 'base-uri': SELF, 'form-action': "'none'" };

/**
 * Analiza una CSP: directivas (Map nombre en minúsculas -> fuentes), nombres repetidos
 * y número de cabeceras (valor array o valores unidos por coma). La primera aparición manda.
 */
export function parseCsp(value) {
  const headers = [value].flat();
  const directives = new Map();
  const repeated = [];
  for (const part of headers.join(';').split(';')) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (!name) continue;
    const key = name.toLowerCase();
    if (directives.has(key)) {
      if (!repeated.includes(key)) repeated.push(key);
    } else directives.set(key, sources);
  }
  const headerCount = headers.reduce((n, h) => n + String(h).split(',').length, 0);
  return { directives, repeated, headerCount };
}

/** Fallos de una CSP en español (lista vacía si es válida). */
export function evaluateCsp(route, value) {
  if (!value || (Array.isArray(value) && value.length === 0)) return [`${route}: falta la cabecera Content-Security-Policy.`];
  const failures = [];
  const { directives, repeated, headerCount } = parseCsp(value);
  if (headerCount > 1) failures.push(`${route}: llega más de una cabecera Content-Security-Policy; debe haber solo una.`);
  for (const name of repeated) failures.push(`${route}: Content-Security-Policy tiene la directiva ${name} repetida; cada directiva debe aparecer una sola vez.`);
  for (const [name, expected] of Object.entries(REQUIRED_DIRECTIVES)) {
    const sources = directives.get(name);
    if (!sources) failures.push(`${route}: Content-Security-Policy no incluye ${name} ${expected}.`);
    else if (sources.length !== 1 || sources[0] !== expected) {
      failures.push(`${route}: Content-Security-Policy debe tener ${name} ${expected} exactamente (tiene: ${name} ${sources.join(' ')}).`);
    }
  }
  // CSP exacta: cualquier otra directiva (*-elem, *-attr, report-uri, img-src...) sobra.
  for (const [name, sources] of directives) {
    if (Object.hasOwn(REQUIRED_DIRECTIVES, name)) continue;
    failures.push(`${route}: Content-Security-Policy tiene una directiva que sobra: ${[name, ...sources].join(' ')}. Solo debe llevar ${Object.entries(REQUIRED_DIRECTIVES).map(([n, v]) => `${n} ${v}`).join('; ')}.`);
  }
  return failures;
}

/**
 * Evalúa una respuesta y devuelve los fallos en español.
 * @param {string} route
 * @param {{ status: number, headers: Record<string, string|string[]|undefined> }} res
 * @param {{ csp?: boolean, noindex?: boolean }} rules
 */
export function evaluateHeaders(route, res, { csp = true, noindex = true } = {}) {
  const failures = [];
  const header = (name) => res.headers[name.toLowerCase()];
  if (csp) failures.push(...evaluateCsp(route, header('content-security-policy')));
  if (noindex) {
    const value = header('x-robots-tag');
    if (!value || !/\bnoindex\b/i.test([value].flat().join(','))) {
      failures.push(`${route}: falta la cabecera X-Robots-Tag: noindex.`);
    }
  }
  const nosniff = header('x-content-type-options');
  if (!nosniff || [nosniff].flat().join(',').trim().toLowerCase() !== 'nosniff') {
    failures.push(`${route}: falta la cabecera X-Content-Type-Options: nosniff.`);
  }
  const referrer = header('referrer-policy');
  if (!referrer || [referrer].flat().join(',').trim().toLowerCase() !== 'no-referrer') {
    failures.push(`${route}: falta la cabecera Referrer-Policy: no-referrer.`);
  }
  const server = header('server');
  if (server !== undefined && [server].flat().join(',').trim() !== 'nginx') {
    failures.push(`${route}: la cabecera Server enseña la versión (vale: ${[server].flat().join(',')}); debe ser solo «nginx».`);
  }
  if (header('set-cookie')) failures.push(`${route}: la respuesta trae Set-Cookie y no debe traer ninguna cookie.`);
  return failures;
}

/** Interpreta el texto crudo de una respuesta HTTP; null si no empieza por `HTTP/`. */
export function parseRawResponse(text) {
  const [head] = text.split(/\r?\n\r?\n/);
  const [statusLine, ...lines] = head.split(/\r?\n/);
  const match = statusLine.match(/^HTTP\/\d(?:\.\d)?\s+(\d{3})/);
  if (!match) return null;
  const headers = {};
  for (const line of lines) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const name = line.slice(0, i).trim().toLowerCase();
    const value = line.slice(i + 1).trim();
    headers[name] = name in headers ? [headers[name], value].flat() : value;
  }
  return { status: Number(match[1]), headers, body: text.slice(head.length) };
}

/** True si el HTML declara lang="es". */
export function isSpanishPage(html) {
  return /<html[^>]*\blang=["']es["']/i.test(html);
}

function run(cmd, args) {
  return spawnSync(cmd, args, { encoding: 'utf8' });
}

function get(port, route, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: route, method: 'GET', headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.setTimeout(10000, () => req.destroy(new Error('tiempo agotado')));
    req.on('error', reject);
    req.end();
  });
}

/** Envía bytes tal cual por un socket y devuelve lo que responda el servidor ('' si calla). */
function rawRequest(port, payload) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const socket = net.connect({ host: '127.0.0.1', port }, () => socket.write(payload));
    socket.setTimeout(5000, () => socket.destroy());
    socket.on('data', (c) => chunks.push(c));
    socket.on('error', reject);
    socket.on('close', () => resolve(Buffer.concat(chunks).toString('utf8')));
  });
}

/**
 * Lee `docker logs` hasta que dos lecturas seguidas son iguales (máximo 10 × 100 ms).
 * Con `error_log emerg` no aparece ninguna línea de petición que sirva de señal, así que
 * se usa la estabilidad de la salida; después main() sigue exigiendo «start worker process».
 */
async function readLogsWhenStable(container) {
  let previous = null;
  let logs = run('docker', ['logs', container]);
  for (let i = 0; i < 10; i += 1) {
    const text = `${logs.stdout}\n${logs.stderr}`;
    if (text === previous) break;
    previous = text;
    await new Promise((r) => setTimeout(r, 100));
    logs = run('docker', ['logs', container]);
  }
  return logs;
}

async function waitForServer(port) {
  for (let i = 0; i < 50; i += 1) {
    try {
      await get(port, '/');
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  return false;
}

async function main() {
  const failures = [];
  if (run('docker', ['info']).status !== 0) {
    console.error('Docker no está disponible: arráncalo (o instálalo) para ejecutar comprobar:cabeceras. Esta comprobación no se salta.');
    return 1;
  }

  console.log('Construyendo la imagen...');
  const build = run('docker', ['build', '-q', '-t', IMAGE, '.']);
  if (build.status !== 0) {
    console.error(`No se pudo construir la imagen:\n${build.stderr || build.stdout}`);
    return 1;
  }

  let container = null;
  try {
    // Puerto local libre elegido por Docker.
    const started = run('docker', ['run', '-d', '-p', '127.0.0.1::80', IMAGE]);
    if (started.status !== 0) {
      console.error(`No se pudo arrancar el contenedor:\n${started.stderr}`);
      return 1;
    }
    container = started.stdout.trim();
    const mapped = run('docker', ['port', container, '80/tcp']).stdout.trim().split('\n')[0];
    const port = Number(mapped.split(':').pop());
    if (!port) {
      console.error(`No se pudo averiguar el puerto del contenedor (docker port: «${mapped}»).`);
      return 1;
    }
    if (!(await waitForServer(port))) {
      console.error('El contenedor no responde en el puerto local.');
      return 1;
    }

    const home = await get(port, '/');
    const homeHtml = home.body.toString('utf8');
    // Mientras la portada que sirve el contenedor lleve noindex, no hay estreno (ADR 0016).
    const noindex = noindexRequired(homeHtml);
    const routes = ['/', '/calendario/', '/privacidad/', '/404.html', '/50x.html'];
    const css = findStylesheetHref(homeHtml);
    // Directorio sin índice (el de la hoja de estilos): nginx daría 403; debe acabar en 404.
    let noIndexDir = null;
    if (css) {
      routes.push(css);
      noIndexDir = css.slice(0, css.lastIndexOf('/') + 1);
    } else failures.push('/: la portada no tiene ningún <link rel="stylesheet">.');
    const missing = '/esta-ruta-no-existe/';
    const expected = { '/404.html': 200, '/50x.html': 200, [missing]: 404 };
    if (noIndexDir) expected[noIndexDir] = 404;
    const spanish = ['/404.html', '/50x.html', missing, noIndexDir].filter(Boolean);

    for (const route of [...routes, missing, ...(noIndexDir ? [noIndexDir] : [])]) {
      const res = await get(port, route);
      const wanted = expected[route] ?? 200;
      if (res.status !== wanted) failures.push(`${route}: debería responder ${wanted} y responde ${res.status}.`);
      failures.push(...evaluateHeaders(route, res, { csp: true, noindex }));
      const html = res.body.toString('utf8');
      if (spanish.includes(route) && !isSpanishPage(html)) failures.push(`${route}: la página no está en español (falta lang="es").`);
      if (route === missing) {
        for (const href of missingLegalLinks(html)) failures.push(`${route}: la página 404 no tiene el enlace legal ${href} en el pie.`);
      }
    }

    // Petición mal formada: nginx responde 400; si responde HTTP, con las cabeceras de seguridad.
    const raw = await rawRequest(port, 'GARBAGE\r\n\r\n');
    const parsed = parseRawResponse(raw);
    if (!parsed) {
      failures.push(`petición mal formada: nginx no respondió con HTTP (respuesta: «${raw.slice(0, 60).trim()}»).`);
    } else {
      if (parsed.status !== 400) failures.push(`petición mal formada: debería responder 400 y responde ${parsed.status}.`);
      failures.push(...evaluateHeaders('petición mal formada', parsed, { csp: true, noindex }));
    }

    const gz = await get(port, '/', { 'Accept-Encoding': 'gzip' });
    if (!/\bgzip\b/.test(String(gz.headers['content-encoding'] ?? ''))) {
      failures.push('/: no viene comprimida con Accept-Encoding: gzip (falta Content-Encoding: gzip).');
    }

    const logs = await readLogsWhenStable(container);
    const logText = `${logs.stdout}\n${logs.stderr}`;
    if (logs.status !== 0) {
      failures.push(`docker logs: el comando falló (código ${logs.status}): ${logs.stderr.trim()}`);
    } else if (logText.trim() === '') {
      failures.push('docker logs vacío: no se puede comprobar que los logs no guardan IP.');
    } else if (!WORKER_START.test(logText)) {
      failures.push('docker logs no contiene el arranque de nginx («start worker process»): no se puede fiar de la comprobación.');
    }
    for (const p of findLogProblems(logText)) {
      failures.push(`docker logs: ${p.kind === 'ip' ? 'aparece una IP o «client:»' : 'hay una línea de acceso GET /'} (${p.line.trim()}).`);
    }
  } catch (err) {
    failures.push(`Error al comprobar: ${err.message}`);
  } finally {
    if (container) run('docker', ['rm', '-f', container]);
  }

  if (failures.length > 0) {
    console.error(`comprobar:cabeceras: ${failures.length} fallo(s):`);
    for (const f of failures) console.error(`  - ${f}`);
    return 1;
  }
  console.log('comprobar:cabeceras: todo correcto.');
  return 0;
}

if (import.meta.main) {
  process.exitCode = await main();
}
