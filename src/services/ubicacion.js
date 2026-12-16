import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { DEV_MODE } from '../config';

// Ubicación de la persona que usa la app (empresa o conductor), para centrar
// los mapas donde está y sugerir primero las direcciones cercanas. No se manda
// al backend: lo que ve la empresa del conductor sigue saliendo de useGpsViaje.
//
// Se pide una vez por sesión al entrar (RootNavigator). Con permiso, la del GPS;
// sin permiso, una aproximada por la IP con la Geolocation API de Google (misma
// key que Places; si esa API no está habilitada, no hay ubicación y listo).
const PLACES_KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY ?? '';

let actual = null; // { latitude, longitude, fuente: 'gps' | 'ip' }
let pedida = false;
const oyentes = new Set();

function fijar(latitude, longitude, fuente) {
  if (latitude == null || longitude == null) return;
  // La de la IP nunca pisa a la del GPS
  if (fuente === 'ip' && actual?.fuente === 'gps') return;
  actual = { latitude, longitude, fuente };
  oyentes.forEach((f) => f(actual));
}

async function porIp() {
  if (!PLACES_KEY) return;
  try {
    const res = await fetch(`https://www.googleapis.com/geolocation/v1/geolocate?key=${PLACES_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ considerIp: true }),
    });
    const json = await res.json();
    if (res.ok && json.location) fijar(json.location.lat, json.location.lng, 'ip');
  } catch {}
}

export async function pedirUbicacion() {
  if (pedida || DEV_MODE) return;
  pedida = true;
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      const ultima = await Location.getLastKnownPositionAsync().catch(() => null);
      if (ultima) fijar(ultima.coords.latitude, ultima.coords.longitude, 'gps');
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      fijar(loc.coords.latitude, loc.coords.longitude, 'gps');
      return;
    }
  } catch {}
  await porIp();
}

export const ubicacionActual = () => actual;

export function useMiUbicacion() {
  const [u, setU] = useState(actual);
  useEffect(() => {
    oyentes.add(setU);
    setU(actual);
    return () => { oyentes.delete(setU); };
  }, []);
  return u;
}
