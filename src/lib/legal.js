// Capa de datos legal: lee src/legal/datos.yml (o el fichero que se indique) y
// devuelve los datos derivados que consumen las plantillas, en camelCase y con
// los textos ya preparados (`…Texto`). No valida (lo hace scripts/check-legal.js).
// Solo usa `yaml` y módulos de Node.
import fs from 'node:fs/promises';
import { parse } from 'yaml';
import { formatDateWithoutWeekday } from './format.js';
import { texts } from './texts.js';

// Orden en que se muestran los grupos de contenido no accesible.
const GROUP_ORDER = ['falta-de-conformidad', 'carga-desproporcionada', 'fuera-de-ambito'];

// Dato ausente (null o sin definir) -> null; si no, el valor tal cual.
const orNull = (value) => (value === undefined || value === null ? null : value);

// Texto de un dato que puede ser null: el valor o el texto fijo de dato pendiente (texts.legal); nunca vacío.
const textOrPending = (value) => orNull(value) ?? texts.legal.pendienteDeConfirmar;

const formatDateOrNull = (value) => (value === null ? null : formatDateWithoutWeekday(value));

function buildCentro(data) {
  const cif = orNull(data.cif);
  const direccionPostal = orNull(data.direccion_postal);
  const correo = orNull(data.correo);
  const web = orNull(data.web);
  return {
    nombre: data.nombre,
    dependencia: data.dependencia,
    cif,
    cifTexto: textOrPending(cif),
    direccionPostal,
    direccionPostalTexto: textOrPending(direccionPostal),
    correo,
    correoTexto: textOrPending(correo),
    correoHref: correo === null ? null : `mailto:${correo}`,
    web,
    webTexto: textOrPending(web),
  };
}

function buildAccesibilidad(data) {
  const canal = data.canal_contacto;
  const unidad = orNull(data.unidad_reclamaciones);
  return {
    canalContacto: {
      tipo: canal.tipo,
      valor: canal.valor,
      href: canal.tipo === 'correo' ? `mailto:${canal.valor}` : canal.valor,
    },
    unidadReclamaciones: unidad === null ? null : { nombre: unidad.nombre, contacto: unidad.contacto, url: unidad.url ?? null },
    unidadReclamacionesTexto: {
      nombre: textOrPending(unidad?.nombre),
      contacto: textOrPending(unidad?.contacto),
      enlace: unidad?.url ? { url: unidad.url, text: textOrPending(unidad.contacto) } : null,
    },
    plazoRespuestaDiasHabiles: data.plazo_respuesta_dias_habiles,
    plazoContenidoPanelDiasLectivos: data.plazo_contenido_panel_dias_lectivos,
  };
}

function buildDeclaracion(data) {
  const panelComprobado = orNull(data.panel_comprobado);
  // Con el panel sin usar (panel_publicado false) no se muestran las entradas del panel.
  const entries = (data.contenido_no_accesible ?? []).filter((item) => data.panel_publicado !== false || item.ambito !== 'panel');
  const contenidoNoAccesible = entries.map((item) => ({
    contenido: item.contenido,
    grupo: item.grupo,
    ambito: item.ambito,
    motivo: item.motivo,
    alternativa: orNull(item.alternativa),
  }));
  const grupos = GROUP_ORDER.map((grupo) => ({
    grupo,
    titulo: texts.legal.grupo[grupo],
    elementos: contenidoNoAccesible.filter((item) => item.grupo === grupo),
  })).filter((group) => group.elementos.length > 0);
  return {
    situacion: data.situacion,
    situacionTexto: texts.legal.situacion[data.situacion],
    enRevision: data.en_revision,
    fechaSituacion: data.fecha_situacion,
    fechaSituacionTexto: formatDateWithoutWeekday(data.fecha_situacion),
    fechaPreparacion: data.fecha_preparacion,
    fechaPreparacionTexto: formatDateWithoutWeekday(data.fecha_preparacion),
    fechaUltimaRevision: data.fecha_ultima_revision,
    fechaUltimaRevisionTexto: formatDateWithoutWeekday(data.fecha_ultima_revision),
    panelPublicado: data.panel_publicado,
    panelComprobado,
    // null = «aún sin comprobar» (texto propio de la plantilla), no el texto de dato pendiente.
    panelComprobadoTexto: formatDateOrNull(panelComprobado),
    contenidoNoAccesible,
    grupos,
  };
}

function buildTratamientoEditores(data) {
  const responsable = orNull(data.responsable);
  const baseLegal = orNull(data.base_legal);
  return {
    responsable,
    responsableTexto: textOrPending(responsable),
    baseLegal,
    baseLegalTexto: textOrPending(baseLegal),
    dpdCorreo: data.dpd_correo,
    dpdHref: `mailto:${data.dpd_correo}`,
    encargados: orNull(data.encargados),
    lugar: data.lugar,
  };
}

/**
 * Lee el YAML de datos legales y devuelve los datos listos para las plantillas.
 * No valida y no lanza por datos null. Las fechas del YAML quedan como texto.
 * @param {string} file Ruta del fichero YAML.
 * @returns {Promise<object>}
 */
export async function loadLegal(file) {
  const data = parse(await fs.readFile(file, 'utf8'));
  return {
    centro: buildCentro(data.centro),
    accesibilidad: buildAccesibilidad(data.accesibilidad),
    declaracion: buildDeclaracion(data.declaracion),
    tratamientoEditores: buildTratamientoEditores(data.tratamiento_editores),
  };
}
