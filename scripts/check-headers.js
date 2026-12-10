// Comprueba las cabeceras de la imagen Docker (FR-022, FR-024, SC-005; ADR 0007, 0016, 0018).
// Construye la imagen, arranca un contenedor en un puerto local libre, pide varias rutas
// y comprueba CSP, noindex, ausencia de cookies, página 404, compresión y logs sin IP.
// Necesita Docker. Recoge todos los fallos y los dice todos.
import { spawnSync } from 'node:child_process';
import http from 'node:http';
import { hasNoindex } from './check-legal.js';

const IMAGE = 'web-comision-salud-cabeceras';
const LEGAL_LINKS = ['/accesibilidad/', '/aviso-legal/', '/privacidad/'];
const IP_PATTERN = /\b\d{1,3}(\.\d{1,3}){3}\b/;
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

/** Líneas de los logs que contienen una IP o una línea de acceso `GET /`. */
export function findLogProblems(logs) {
  const problems = [];
  for (const line of logs.split(/\r?\n/)) {
    if (IP_PATTERN.test(line)) problems.push({ kind: 'ip', line });
    else if (ACCESS_LINE.test(line)) problems.push({ kind: 'acceso', line });
  }
  return problems;
}

/** Enlaces legales que faltan en un HTML. */
export function missingLegalLinks(html) {
  return LEGAL_LINKS.filter((href) => !new RegExp(`href=["']${href}["']`).test(html));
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
  if (csp) {
    const value = header('content-security-policy');
    if (!value) failures.push(`${route}: falta la cabecera Content-Security-Policy.`);
    else if (!/(^|;)\s*default-src\s+'self'(\s|;|$)/.test([value].flat().join(';'))) {
      failures.push(`${route}: Content-Security-Policy no incluye default-src 'self' (vale: ${value}).`);
    }
  }
  if (noindex) {
    const value = header('x-robots-tag');
    if (!value || !/\bnoindex\b/i.test([value].flat().join(','))) {
      failures.push(`${route}: falta la cabecera X-Robots-Tag: noindex.`);
    }
  }
  if (header('set-cookie')) failures.push(`${route}: la respuesta trae Set-Cookie y no debe traer ninguna cookie.`);
  return failures;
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
    const routes = ['/', '/calendario/', '/privacidad/', '/404.html'];
    const css = findStylesheetHref(homeHtml);
    if (css) routes.push(css);
    else failures.push('/: la portada no tiene ningún <link rel="stylesheet">.');
    const missing = '/esta-ruta-no-existe/';

    for (const route of [...routes, missing]) {
      const res = await get(port, route);
      if (route === missing) {
        if (res.status !== 404) failures.push(`${route}: debería responder 404 y responde ${res.status}.`);
      } else if (route !== '/404.html' && res.status !== 200) {
        failures.push(`${route}: debería responder 200 y responde ${res.status}.`);
      }
      failures.push(...evaluateHeaders(route, res, { csp: true, noindex }));
      if (route === missing) {
        const html = res.body.toString('utf8');
        if (!/<html[^>]*\blang=["']es["']/i.test(html)) failures.push(`${route}: la página 404 no está en español (falta lang="es").`);
        for (const href of missingLegalLinks(html)) failures.push(`${route}: la página 404 no tiene el enlace legal ${href} en el pie.`);
      }
    }

    const gz = await get(port, '/', { 'Accept-Encoding': 'gzip' });
    if (!/\bgzip\b/.test(String(gz.headers['content-encoding'] ?? ''))) {
      failures.push('/: no viene comprimida con Accept-Encoding: gzip (falta Content-Encoding: gzip).');
    }

    const logs = run('docker', ['logs', container]);
    for (const p of findLogProblems(`${logs.stdout}\n${logs.stderr}`)) {
      failures.push(`docker logs: ${p.kind === 'ip' ? 'aparece una IP' : 'hay una línea de acceso GET /'} (${p.line.trim()}).`);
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
