import { configPublica } from '../services/configPublica';

// Ventana para iniciar un viaje. El backend la manda calculada en cada viaje
// (ventana_inicio_desde / ventana_inicio_hasta). Solo si un viaje viejo no la
// trae se arma con los minutos de GET /api/config. El que decide igual es el
// backend al tocar «Iniciar».
const desdeConfig = (v, signo, clave) =>
  new Date(new Date(v.fecha_programada).getTime() + signo * configPublica().ventana_inicio[clave] * 60000);

export const inicioVentana = (v) =>
  (v?.ventana_inicio_desde ? new Date(v.ventana_inicio_desde) : desdeConfig(v, -1, 'antes_minutos'));
export const finVentanaInicio = (v) =>
  (v?.ventana_inicio_hasta ? new Date(v.ventana_inicio_hasta) : desdeConfig(v, 1, 'despues_minutos'));
