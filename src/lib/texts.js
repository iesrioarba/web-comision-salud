// Único sitio de los textos fijos de la web (data-model.md y
// contracts/paginas-web.md). Congelado en profundidad: nada los cambia en
// ejecución. Las plantillas los reciben como dato global `texts`.
const NOT_CURRENT = 'No es el reto en curso.';
const NEW_TAB = 'se abre en una pestaña nueva';
const TO_ANNOUNCE = 'Por anunciar';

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
  ronda: Object.freeze({
    motriz: 'Ronda 1',
    tutoria: 'Ronda 2',
    familia: 'Ronda 3',
  }),
  recreo: 'En el recreo',
  autoria: 'Lo ha diseñado alumnado de 2.º de Bachillerato',
  avisoEtapas:
    'Se adapta por etapas (1.º y 2.º ESO, 3.º y 4.º ESO, Bachillerato y FP): consulta la guía del tutor/a',
  avisoIa: 'Imagen creada con ayuda de IA',
  entrega: 'Se entrega en papel o por la plataforma educativa, no a través de esta web',
  destinatario: Object.freeze({
    alumnado: 'Alumnado',
    familias: 'Familias',
    tutores: 'Tutor/a',
    'todo-el-centro': 'Todo el centro',
  }),
  porConfirmar: 'Por confirmar',
  porAnunciar: TO_ANNOUNCE,
  proximoRetoPorAnunciar: 'El próximo reto está por anunciar',
  disponibleProximamente: 'Disponible próximamente',
  situacion: Object.freeze({
    enCurso: 'Reto en curso',
    noEnCurso: NOT_CURRENT,
  }),
  sitioExterno: '(sitio externo)',
  avisoContrasena: 'Necesitarás la contraseña que te dan en clase.',
  encabezados: Object.freeze({
    objetivo: 'Objetivo',
    enQueConsiste: 'En qué consiste',
    pasos: 'Las reglas del juego',
    fuentes: 'Fuentes',
    proximoReto: 'Próximo reto',
    materiales: 'Materiales',
  }),
  pestanaNueva: NEW_TAB,
  verTextoInfografia: 'Ver el texto de la infografía',
  tipoReto: Object.freeze({
    motriz: 'Reto motriz',
    tutoria: 'Reto de tutoría',
    familia: 'Reto en familia',
  }),
  etiquetas: Object.freeze({
    semana: 'Semana',
    paraQuien: 'Para quién',
    nombre: 'Nombre',
    fecha: 'Fecha',
    hora: 'Hora',
    lugar: 'Lugar',
    enQueConsiste: 'En qué consiste',
  }),
  paginas: Object.freeze({
    inicio: 'Inicio',
    noEncontrada: 'Página no encontrada',
    errorServidor: 'Error del servidor',
  }),
  enlaces: Object.freeze({
    volverAlInicio: 'Volver al inicio',
    errorServidorAviso: 'Algo ha fallado en el servidor. Inténtalo de nuevo en unos minutos.',
    verCalendario: 'Ver el tablero del curso',
    calendario: 'El tablero',
  }),
  // Páginas legales (002-paginas-legales); los demás grupos añaden sus claves.
  legal: Object.freeze({
    pendienteDeConfirmar: 'Pendiente de confirmar',
    situacion: Object.freeze({
      'totalmente-conforme': 'totalmente conforme',
      'parcialmente-conforme': 'parcialmente conforme',
      'no-conforme': 'no conforme',
    }),
    grupo: Object.freeze({
      'falta-de-conformidad': 'Falta de conformidad',
      'carga-desproporcionada': 'Carga desproporcionada',
      'fuera-de-ambito': 'Fuera del ámbito de la legislación',
    }),
    navegacion: 'Información legal',
    paginas: Object.freeze({
      accesibilidad: 'Declaración de accesibilidad',
      avisoLegal: 'Aviso legal',
      privacidad: 'Privacidad',
    }),
    encabezados: Object.freeze({
      compromiso: 'Compromiso y alcance',
      situacion: 'Situación de cumplimiento',
      contenidoNoAccesible: 'Contenido no accesible',
      preparacion: 'Preparación de la declaración',
      contacto: 'Observaciones y datos de contacto',
      procedimiento: 'Procedimiento de aplicación',
      siVisitas: 'Si visitas la web',
      siEditas: 'Si editas la web desde el panel',
      titular: 'Quién es el titular',
      finalidad: 'Para qué es esta web',
      enlacesExternos: 'Enlaces a otros sitios',
    }),
    enRevision: 'Esta declaración está en revisión.',
    panelSinComprobar: 'La accesibilidad del panel de edición aún no se ha comprobado',
    panelNoEnUso: 'El panel de edición todavía no está en uso. Se comprobará su accesibilidad antes de empezar a usarlo.',
    avisoEnlacesExternos:
      'Algunos enlaces de esta web llevan a otros sitios, como el Genially del proyecto. Esos sitios tienen su propia política de privacidad y de cookies. Esta web no carga nada de ellos: solo te lleva allí si pulsas el enlace.',
  }),
  // Textos fijos con datos dentro: las plantillas llaman a estas funciones.
  compose: Object.freeze({
    challengeOfTheMonthHeading: (mes, tema) => `Reto del mes: ${mes} · ${tema}`,
    challengeHeading: (mes, anio, tema) => (tema ? `Reto de ${mes} de ${anio}: ${tema}` : `Reto de ${mes} de ${anio}`),
    challengePageTitle: (mes, curso) => `Reto de ${mes} ${curso}`,
    challengeTheme: (mes, tema) => (tema ? `${mes} · ${tema}` : mes),
    notCurrentStatus: (mes, anio) => `Reto de ${mes} de ${anio}. ${NOT_CURRENT}`,
    materialLinkText: (titulo, formato, tamano) => `${titulo} (${formato}, ${tamano}, ${NEW_TAB})`,
    calendarHeading: (curso) => `El tablero del curso ${curso}`,
    calendarMonth: (mes, tema) => `${mes} · ${tema ?? TO_ANNOUNCE}`,
    nextChallenge: (mes, tema) => (tema ? `Próximo reto: ${mes} · ${tema}` : `${mes} · ${TO_ANNOUNCE}`),
    lastPublishedLink: (mes, nombre) => `Ver el último reto publicado: ${mes} · ${nombre}`,
    recipient: (destinatarioTexto) => `Para: ${destinatarioTexto}`,
    lastUpdated: (fechaTexto) => `Última actualización: ${fechaTexto}`,
    complianceStatement: (situacionTexto) => `Esta web es ${situacionTexto} con el RD 1112/2018.`,
    inPanel: (contenido) => `${contenido} (panel de edición)`,
    alternative: (texto) => `Alternativa: ${texto}`,
    panelAlternative: (dias) =>
      `Si editas y no puedes usar el panel, envía el contenido por el canal de contacto de accesibilidad; quien mantiene la web lo publica en un máximo de ${dias} días lectivos`,
    lastReview: (fechaTexto) => `Última revisión: ${fechaTexto}`,
    responseDeadline: (dias) => `${dias} días hábiles`,
  }),
});
