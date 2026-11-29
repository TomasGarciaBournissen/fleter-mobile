import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import api from './api';
import { DEV_MODE } from '../config';

// Notificaciones push (desde el 27-11-2026, API.md → «Notificaciones push y
// alertas de la PyME»). La app registra el token de Expo del celular cada vez
// que abre sesión (POST /api/auth/push-token) y lo borra al cerrarla
// (DELETE), así ese celular deja de recibir los avisos de esa cuenta.
// Los textos los arma el backend, en voseo y sin precios.

// Con la app abierta también se muestra el aviso arriba
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

let tokenActual = null;

const projectId = () => Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId ?? null;

// Pide permiso (la primera vez) y registra el token. No falla nunca: sin
// permiso, en un simulador o sin projectId de EAS la app sigue sin push.
export async function registrarPush() {
  if (DEV_MODE || Platform.OS === 'web' || !Device.isDevice) return null;
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Viajes', importance: Notifications.AndroidImportance.HIGH,
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== 'granted') return null;
    const id = projectId();
    if (!id) { console.warn('[Push] falta el projectId de EAS (eas init): sin push'); return null; }
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: id });
    await api.post('/api/auth/push-token', { token, plataforma: Platform.OS });
    tokenActual = token;
    return token;
  } catch (e) {
    console.warn('[Push] no se pudo registrar:', e?.response?.data?.error ?? e?.message);
    return null;
  }
}

// Antes de cerrar sesión (todavía con el token de Firebase)
export async function quitarPush() {
  if (!tokenActual) return;
  const token = tokenActual;
  tokenActual = null;
  try {
    await api.delete('/api/auth/push-token', { data: { token } });
  } catch { /* si falla, el backend lo pasa a otra cuenta cuando alguien entre en este celular */ }
}

// Al tocar una notificación: abre el viaje (o la pestaña Alertas si no trae viaje).
// Devuelve la función para dejar de escuchar.
export function escucharToques(abrir) {
  if (Platform.OS === 'web') return () => {};
  const manejar = (resp) => {
    const data = resp?.notification?.request?.content?.data ?? {};
    abrir(data);
  };
  // La app estaba cerrada y se abrió por la notificación
  Notifications.getLastNotificationResponseAsync().then((r) => { if (r) manejar(r); }).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(manejar);
  return () => sub.remove();
}
