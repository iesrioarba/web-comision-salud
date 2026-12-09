// Datos comunes de las páginas legales de esta carpeta. El título sale de
// los textos fijos y la fecha de última actualización se formatea aquí.
import { formatDateWithoutWeekday } from '../lib/format.js';
import { texts } from '../lib/texts.js';

export default {
  layout: 'layouts/legal.njk',
  templateEngineOverride: 'njk,md',
  eleventyComputed: {
    title: (data) => texts.legal.paginas[data.pagina],
    actualizadoTexto: (data) => formatDateWithoutWeekday(data.actualizado),
  },
};
