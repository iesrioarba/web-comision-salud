import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { texts } from '../../src/lib/texts.js';

// Textos fijos de la web (data-model.md y contracts/paginas-web.md). El objeto
// esperado se escribe aquí a mano a propósito: si alguien cambia un texto en
// src/lib/texts.js, esta prueba obliga a cambiarlo también aquí.

const EXPECTED = {
  semana: { motriz: '1.ª semana', tutoria: '2.ª y 3.ª semanas', familia: 'Última semana' },
  paraQuien: {
    motriz: 'Todo el centro',
    tutoria: 'Cada grupo con su tutor/a',
    familia: 'El alumnado con su familia, en casa',
  },
  nombrePorDefecto: { tutoria: 'Reto de tutoría', familia: 'Reto en familia' },
  recreo: 'En el recreo',
  autoria: 'Lo ha diseñado alumnado de 2.º de Bachillerato',
  avisoEtapas:
    'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a',
  entrega: 'Se entrega en papel o por la plataforma educativa, no a través de esta web',
  destinatario: {
    alumnado: 'Alumnado',
    familias: 'Familias',
    tutores: 'Tutor/a',
    'todo-el-centro': 'Todo el centro',
  },
  avisoIa: 'Imagen creada con ayuda de IA',
  porConfirmar: 'Por confirmar',
  porAnunciar: 'Por anunciar',
  disponibleProximamente: 'Disponible próximamente',
  situacion: { enCurso: 'Reto en curso', noEnCurso: 'No es el reto en curso.' },
  sitioExterno: '(sitio externo)',
  avisoContrasena: 'Necesitarás la contraseña que te dan en clase.',
  encabezados: {
    objetivo: 'Objetivo',
    enQueConsiste: 'En qué consiste',
    pasos: 'Las reglas del juego',
    fuentes: 'Fuentes',
    proximoReto: 'Próximo reto',
    materiales: 'Materiales',
  },
  pestanaNueva: 'se abre en una pestaña nueva',
  verTextoInfografia: 'Ver el texto de la infografía',
  tipoReto: { motriz: 'Reto motriz', tutoria: 'Reto de tutoría', familia: 'Reto en familia' },
  ronda: { motriz: 'Ronda 1', tutoria: 'Ronda 2', familia: 'Ronda 3' },
  etiquetas: {
    semana: 'Semana',
    paraQuien: 'Para quién',
    nombre: 'Nombre',
    fecha: 'Fecha',
    hora: 'Hora',
    lugar: 'Lugar',
    enQueConsiste: 'En qué consiste',
  },
  paginas: { inicio: 'Inicio', noEncontrada: 'Página no encontrada', errorServidor: 'Error del servidor' },
  enlaces: {
    volverAlInicio: 'Volver al inicio',
    errorServidorAviso: 'Algo ha fallado en el servidor. Inténtalo de nuevo en unos minutos.',
    verCalendario: 'Ver el tablero del curso',
    calendario: 'El tablero',
  },
  proximoRetoPorAnunciar: 'El próximo reto está por anunciar',
  // Grupo T006 de 002-paginas-legales (interfaz común C); los grupos T009, T013 y T015 añaden las suyas.
  legal: {
    pendienteDeConfirmar: 'Pendiente de confirmar',
    situacion: {
      'totalmente-conforme': 'totalmente conforme',
      'parcialmente-conforme': 'parcialmente conforme',
      'no-conforme': 'no conforme',
    },
    grupo: {
      'falta-de-conformidad': 'Falta de conformidad',
      'carga-desproporcionada': 'Carga desproporcionada',
      'fuera-de-ambito': 'Fuera del ámbito de la legislación',
    },
    // Grupo T009.
    navegacion: 'Información legal',
    paginas: { accesibilidad: 'Declaración de accesibilidad', avisoLegal: 'Aviso legal', privacidad: 'Privacidad' },
    encabezados: {
      compromiso: 'Compromiso y alcance',
      situacion: 'Situación de cumplimiento',
      contenidoNoAccesible: 'Contenido no accesible',
      preparacion: 'Preparación de la declaración',
      contacto: 'Observaciones y datos de contacto',
      procedimiento: 'Procedimiento de aplicación',
      // Grupo T013.
      siVisitas: 'Si visitas la web',
      siEditas: 'Si editas la web desde el panel',
      // Grupo T015.
      titular: 'Quién es el titular',
      finalidad: 'Para qué es esta web',
      enlacesExternos: 'Enlaces a otros sitios',
    },
    enRevision: 'Esta declaración está en revisión.',
    panelSinComprobar: 'La accesibilidad del panel de edición aún no se ha comprobado',
    panelNoEnUso: 'El panel de edición todavía no está en uso. Se comprobará su accesibilidad antes de empezar a usarlo.',
    // Grupo T013 (DECIDIR-8, cerrado el 2026-12-10).
    avisoEnlacesExternos:
      'Algunos enlaces de esta web llevan a otros sitios, como el Genially del proyecto. Esos sitios tienen su propia política de privacidad y de cookies. Esta web no carga nada de ellos: solo te lleva allí si pulsas el enlace.',
  },
};

// Funciones de texts.compose: textos fijos con datos dentro. Se comprueban por
// su resultado (no se pueden comparar con deepStrictEqual).
const COMPOSE_CASES = [
  ['challengeOfTheMonthHeading', ['octubre', 'Gestión del conflicto'], 'Reto del mes: octubre · Gestión del conflicto'],
  ['challengeHeading', ['octubre', 2026, 'Gestión del conflicto'], 'Reto de octubre de 2026: Gestión del conflicto'],
  ['challengeHeading', ['mayo', 2026, null], 'Reto de mayo de 2026'],
  ['challengePageTitle', ['octubre', '2026-2027'], 'Reto de octubre 2026-2027'],
  ['challengeTheme', ['octubre', 'Gestión del conflicto'], 'octubre · Gestión del conflicto'],
  ['challengeTheme', ['mayo', null], 'mayo'],
  ['notCurrentStatus', ['octubre', 2026], 'Reto de octubre de 2026. No es el reto en curso.'],
  ['materialLinkText', ['Guía del tutor/a', 'PDF', '850 KB'], 'Guía del tutor/a (PDF, 850 KB, se abre en una pestaña nueva)'],
  ['materialLinkText', ['Cartel de prueba', 'Imagen PNG', '1,2 MB'], 'Cartel de prueba (Imagen PNG, 1,2 MB, se abre en una pestaña nueva)'],
  ['recipient', ['Tutor/a'], 'Para: Tutor/a'],
  ['calendarHeading', ['2026-2027'], 'El tablero del curso 2026-2027'],
  ['calendarMonth', ['octubre', 'Tema de prueba de octubre'], 'octubre · Tema de prueba de octubre'],
  ['calendarMonth', ['diciembre', null], 'diciembre · Por anunciar'],
  ['nextChallenge', ['enero', 'Tema de prueba de enero'], 'Próximo reto: enero · Tema de prueba de enero'],
  ['nextChallenge', ['enero', null], 'enero · Por anunciar'],
  ['lastPublishedLink', ['noviembre', 'Reto de prueba inventado'], 'Ver el último reto publicado: noviembre · Reto de prueba inventado'],
  // Grupo T009 de 002-paginas-legales.
  ['lastUpdated', ['19 de noviembre de 2026'], 'Última actualización: 19 de noviembre de 2026'],
  ['complianceStatement', ['parcialmente conforme'], 'Esta web es parcialmente conforme con el RD 1112/2018.'],
  ['inPanel', ['Contenido de prueba'], 'Contenido de prueba (panel de edición)'],
  ['alternative', ['Alternativa de prueba'], 'Alternativa: Alternativa de prueba'],
  [
    'panelAlternative',
    [5],
    'Si editas y no puedes usar el panel, envía el contenido por el canal de contacto de accesibilidad; quien mantiene la web lo publica en un máximo de 5 días lectivos',
  ],
  ['lastReview', ['15 de septiembre de 2026'], 'Última revisión: 15 de septiembre de 2026'],
  ['responseDeadline', [20], '20 días hábiles'],
];
const COMPOSE_NAMES = [...new Set(COMPOSE_CASES.map(([name]) => name))].sort();

// Sin las funciones, para comparar el resto con deepStrictEqual.
function withoutCompose(object) {
  const { compose, ...rest } = object;
  return rest;
}

const NESTED = Object.keys(EXPECTED).filter((key) => typeof EXPECTED[key] === 'object');

// Objetos anidados un nivel más abajo (texts.legal.situacion, texts.legal.grupo): [clave, clave interior].
const NESTED_DEEP = NESTED.flatMap((key) =>
  Object.keys(EXPECTED[key])
    .filter((inner) => typeof EXPECTED[key][inner] === 'object')
    .map((inner) => [key, inner]),
);

describe('texts (textos fijos)', () => {
  it('tiene exactamente las claves esperadas en el primer nivel', () => {
    assert.deepStrictEqual(Object.keys(texts).sort(), [...Object.keys(EXPECTED), 'compose'].sort());
  });

  it('«compose» tiene exactamente las funciones esperadas', () => {
    assert.equal(typeof texts.compose, 'object', 'texts.compose debe ser un objeto');
    assert.notEqual(texts.compose, null, 'texts.compose no debe ser null');
    assert.deepStrictEqual(Object.keys(texts.compose).sort(), COMPOSE_NAMES);
  });

  for (const [name, args, expected] of COMPOSE_CASES) {
    it(`compose.${name}(${args.map((a) => JSON.stringify(a)).join(', ')}) da «${expected}»`, () => {
      assert.equal(typeof texts.compose?.[name], 'function', `texts.compose.${name} debe ser una función`);
      assert.equal(texts.compose[name](...args), expected);
    });
  }

  for (const key of NESTED) {
    it(`«${key}» tiene exactamente las claves esperadas`, () => {
      assert.equal(typeof texts[key], 'object', `texts.${key} debe ser un objeto`);
      assert.notEqual(texts[key], null, `texts.${key} no debe ser null`);
      assert.deepStrictEqual(Object.keys(texts[key]).sort(), Object.keys(EXPECTED[key]).sort());
    });
  }

  for (const [key, inner] of NESTED_DEEP) {
    it(`«${key}.${inner}» tiene exactamente las claves esperadas, está congelado y no se puede asignar`, () => {
      const object = texts[key]?.[inner];
      assert.equal(typeof object, 'object', `texts.${key}.${inner} debe ser un objeto`);
      assert.notEqual(object, null, `texts.${key}.${inner} no debe ser null`);
      assert.deepStrictEqual(Object.keys(object).sort(), Object.keys(EXPECTED[key][inner]).sort());
      assert.equal(Object.isFrozen(object), true, `texts.${key}.${inner} debe estar congelado`);
      for (const name of Object.keys(EXPECTED[key][inner])) {
        assert.throws(
          () => {
            object[name] = 'otro texto';
          },
          TypeError,
          `asignar texts.${key}.${inner}["${name}"] debe lanzar TypeError`,
        );
      }
    });
  }

  it('tiene los valores esperados', () => {
    assert.deepStrictEqual(withoutCompose(texts), EXPECTED);
  });

  it('está congelado en profundidad', () => {
    assert.equal(Object.isFrozen(texts), true, 'texts debe estar congelado');
    assert.equal(typeof texts.compose, 'object', 'texts.compose debe existir y ser un objeto');
    assert.equal(Object.isFrozen(texts.compose), true, 'texts.compose debe estar congelado');
    for (const key of NESTED) {
      assert.equal(typeof texts[key], 'object', `texts.${key} debe existir y ser un objeto`);
      assert.equal(Object.isFrozen(texts[key]), true, `texts.${key} debe estar congelado`);
    }
  });

  it('asignar una propiedad lanza TypeError (módulos ESM en modo estricto)', () => {
    for (const key of Object.keys(EXPECTED)) {
      assert.ok(Object.hasOwn(texts, key), `texts.${key} debe existir`);
      assert.throws(
        () => {
          texts[key] = 'otro texto';
        },
        TypeError,
        `asignar texts.${key} debe lanzar TypeError`,
      );
    }
    for (const key of NESTED) {
      assert.equal(typeof texts[key], 'object', `texts.${key} debe existir y ser un objeto`);
      for (const inner of Object.keys(EXPECTED[key])) {
        assert.ok(Object.hasOwn(texts[key], inner), `texts.${key}.${inner} debe existir`);
        assert.throws(
          () => {
            texts[key][inner] = 'otro texto';
          },
          TypeError,
          `asignar texts.${key}.${inner} debe lanzar TypeError`,
        );
      }
    }
  });
});
