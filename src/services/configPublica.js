import api from './api';
import { DEV_MODE } from '../config';

// Parámetros de negocio que publica el backend en GET /api/config (sin token).
// Salen de las mismas funciones con las que decide el backend; la app los usa
// solo para mostrar y validar antes de mandar. Mientras no llegan (o sin red)
// rigen los defaults del backend.
const DEFAULTS = {
  anticipacion_minima_minutos: 60,
  ventana_inicio: { antes_minutos: 60, despues_minutos: 90 },
  radio_confirmacion_metros: 50,
  max_paradas_por_viaje: 10,
  licencia_opcional: false,
};

let actual = DEFAULTS;
let pedido = null;

export function configPublica() {
  return actual;
}

// Se llama al abrir la app y al volver a primer plano. El backend la cachea 60 s.
export function cargarConfigPublica() {
  if (DEV_MODE) return Promise.resolve(actual);
  if (!pedido) {
    pedido = api.get('/api/config')
      .then(({ data }) => {
        actual = {
          ...DEFAULTS,
          ...data,
          ventana_inicio: { ...DEFAULTS.ventana_inicio, ...(data?.ventana_inicio || {}) },
        };
        return actual;
      })
      .catch(() => actual)
      .finally(() => { pedido = null; });
  }
  return pedido;
}
