import AsyncStorage from '@react-native-async-storage/async-storage';

// Última posición conocida del conductor en cada viaje, guardada en el celular
// (no es un dato sensible de sesión: es lo mismo que se ve en el mapa). Se
// guarda desde los dos lados: el GPS del conductor (useGpsViaje) y lo que le
// llega a la empresa por `mapa:actualizar` (ViajeScreen). Así, al abrir un viaje
// el camioncito aparece donde estuvo por última vez y no queda el mapa vacío.
// Cuando el backend mande `ultima_posicion` en el detalle, esa tiene prioridad
// si es más nueva.
const CLAVE = '@fleter/ultimas-posiciones';
const MAXIMO = 30; // viajes guardados; se descartan los más viejos

let cache = null;

async function leer() {
  if (cache) return cache;
  try { cache = JSON.parse((await AsyncStorage.getItem(CLAVE)) ?? '{}') ?? {}; } catch { cache = {}; }
  return cache;
}

export async function guardarPosicion(idViaje, latitude, longitude, timestamp = Date.now()) {
  if (idViaje == null || latitude == null || longitude == null) return;
  const todas = await leer();
  todas[idViaje] = { latitude: Number(latitude), longitude: Number(longitude), timestamp: Number(timestamp) || Date.now() };
  const ids = Object.keys(todas);
  if (ids.length > MAXIMO) {
    ids.sort((a, b) => todas[a].timestamp - todas[b].timestamp).slice(0, ids.length - MAXIMO).forEach((id) => { delete todas[id]; });
  }
  AsyncStorage.setItem(CLAVE, JSON.stringify(todas)).catch(() => {});
}

export async function ultimaPosicion(idViaje) {
  const todas = await leer();
  return todas[idViaje] ?? null;
}
