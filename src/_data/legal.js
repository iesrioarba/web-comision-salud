// Datos legales para las plantillas: quedan en `legal` (nombre del fichero).
import { loadLegal } from '../lib/legal.js';

export default function () {
  return loadLegal(process.env.LEGAL_DATA_FILE || 'src/legal/datos.yml');
}
