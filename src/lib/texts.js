// Único sitio de los textos fijos de la web (data-model.md y
// contracts/paginas-web.md). Congelado en profundidad: nada los cambia en
// ejecución. Las plantillas los reciben como dato global `texts`.
export const texts = Object.freeze({
  semana: Object.freeze({
    motriz: '1.ª semana',
    tutoria: '2.ª y 3.ª semanas',
    familia: 'Última semana',
  }),
  paraQuien: Object.freeze({
    motriz: 'Todo el centro',
    tutoria: 'Cada grupo con su tutor/a',
    familia: 'El alumnado con su familia, en casa',
  }),
  nombrePorDefecto: Object.freeze({
    tutoria: 'Reto de tutoría',
    familia: 'Reto en familia',
  }),
  recreo: 'En el recreo',
  autoria: 'Lo ha diseñado alumnado de 2.º de Bachillerato',
  avisoEtapas:
    'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a',
  entrega: 'Se entrega en papel o por la plataforma educativa, no a través de esta web',
  destinatario: Object.freeze({
    alumnado: 'Alumnado',
    familias: 'Familias',
    tutores: 'Tutor/a',
    'todo-el-centro': 'Todo el centro',
  }),
  porConfirmar: 'Por confirmar',
  porAnunciar: 'Por anunciar',
  disponibleProximamente: 'Disponible próximamente',
  situacion: Object.freeze({
    enCurso: 'Reto en curso',
    noEnCurso: 'No es el reto en curso.',
  }),
  sitioExterno: '(sitio externo)',
});
