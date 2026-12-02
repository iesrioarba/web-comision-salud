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
  porConfirmar: 'Por confirmar',
  porAnunciar: 'Por anunciar',
  disponibleProximamente: 'Disponible próximamente',
  situacion: { enCurso: 'Reto en curso', noEnCurso: 'No es el reto en curso.' },
  sitioExterno: '(sitio externo)',
};

const NESTED = Object.keys(EXPECTED).filter((key) => typeof EXPECTED[key] === 'object');

describe('texts (textos fijos)', () => {
  it('tiene exactamente las claves esperadas en el primer nivel', () => {
    assert.deepStrictEqual(Object.keys(texts).sort(), Object.keys(EXPECTED).sort());
  });

  for (const key of NESTED) {
    it(`«${key}» tiene exactamente las claves esperadas`, () => {
      assert.equal(typeof texts[key], 'object', `texts.${key} debe ser un objeto`);
      assert.notEqual(texts[key], null, `texts.${key} no debe ser null`);
      assert.deepStrictEqual(Object.keys(texts[key]).sort(), Object.keys(EXPECTED[key]).sort());
    });
  }

  it('tiene los valores esperados', () => {
    assert.deepStrictEqual(texts, EXPECTED);
  });

  it('está congelado en profundidad', () => {
    assert.equal(Object.isFrozen(texts), true, 'texts debe estar congelado');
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
