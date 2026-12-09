import axios from 'axios';
import { auth } from './firebase';

// Backend: EXPO_PUBLIC_API_URL si está en el .env. Si no, en desarrollo (Metro)
// se usa staging y en un build de producción, el backend de producción.
const STAGING = 'https://nombre-proyecto-back-staging.up.railway.app';
const PRODUCCION = 'https://nombre-proyecto-back-production.up.railway.app';
const baseURL = (process.env.EXPO_PUBLIC_API_URL || (__DEV__ ? STAGING : PRODUCCION)).replace(/\/$/, '');

const api = axios.create({
  baseURL,
  timeout: 30000,
});

// Interceptor: adjunta el Firebase ID token en cada request.
// Firebase maneja el refresh automáticamente — siempre obtenemos un token válido.
api.interceptors.request.use(async (config) => {
  const currentUser = auth.currentUser;
  if (currentUser) {
    const idToken = await currentUser.getIdToken();
    config.headers.Authorization = `Bearer ${idToken}`;
  }
  return config;
});

// Empresa suspendida (API.md → «Suscripción de la PyME»): crear, editar o
// reasignar da 403 PYME_SUSPENDIDA. EmpresaContext se entera acá y muestra el
// cartel aunque la app todavía no supiera que estaba suspendida.
const alSuspender = new Set();
export function escucharSuspension(fn) { alSuspender.add(fn); return () => alSuspender.delete(fn); }
api.interceptors.response.use(undefined, (err) => {
  const d = err?.response?.data;
  if (err?.response?.status === 403 && d?.codigo === 'PYME_SUSPENDIDA') alSuspender.forEach((fn) => fn(d));
  return Promise.reject(err);
});

export { baseURL };
export default api;
