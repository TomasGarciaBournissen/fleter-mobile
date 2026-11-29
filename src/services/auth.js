import {
  signInWithEmailAndPassword,
  signInWithCredential,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { auth } from './firebase';
import api from './api';
import { DEV_MODE } from '../config';

// Login con email y contraseña
export async function loginEmail(email, password) {
  await signInWithEmailAndPassword(auth, email, password);
  // onAuthStateChanged en AuthContext se dispara solo → /api/auth/login + /me → setUser
}

// Login con Google: el idToken lo consigue useGoogleLogin (services/google.js)
export async function loginGoogle(idToken) {
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
}

// Manda el link para crear una contraseña nueva (vence en 1 h, default de Firebase)
export async function recuperarContrasena(email) {
  if (DEV_MODE) return;
  await sendPasswordResetEmail(auth, email);
}

// Registro de usuario de empresa (rol CLIENTE). La empresa se crea aparte
// con POST /api/organizaciones o se entra con un código de miembro.
// Con `conToken` (entró con Google y no tenía cuenta) no van email ni
// contraseña: la sesión de Firebase ya está abierta y el interceptor manda su
// token en Authorization. Después hay que pedir el perfil (refrescarUsuario).
export async function registroCliente(datos, { conToken = false } = {}) {
  // datos: { nombre, apellido, dni, email, contrasena, telefono? }
  if (DEV_MODE) return;
  if (conToken) {
    const { email, contrasena, ...resto } = datos;
    await api.post('/api/auth/registro-cliente', resto);
    return;
  }
  await api.post('/api/auth/registro-cliente', datos);
  // Activar sesión Firebase en el dispositivo para obtener token
  await signInWithEmailAndPassword(auth, datos.email, datos.contrasena);
}

// Registro de conductor
export async function registroConductor(datos, { conToken = false } = {}) {
  // datos: { nombre, apellido, dni, email, contrasena, telefono?, nro_licencia, licencia_vencimiento }
  if (DEV_MODE) return;
  if (conToken) {
    const { email, contrasena, ...resto } = datos;
    await api.post('/api/auth/registro-conductor', resto);
    return;
  }
  await api.post('/api/auth/registro-conductor', datos);
  await signInWithEmailAndPassword(auth, datos.email, datos.contrasena);
}

// Registro de gerente (marketplace, guardado en legacy/marketplace)
export async function registroGerente(datos) {
  await api.post('/api/auth/registro-gerente', datos);
  await signInWithEmailAndPassword(auth, datos.email, datos.contrasena);
}

// Perfil completo con la empresa (CLIENTE) o las empresas (CONDUCTOR)
export async function obtenerPerfil() {
  const { data } = await api.get('/api/auth/me');
  return data;
}

// Cierra sesión
export async function logout() {
  await signOut(auth);
}

// Borra la cuenta: inmediato e irreversible (DELETE /api/auth/cuenta, lo piden
// las tiendas). El backend exige haber iniciado sesión hace 5 minutos o menos:
// si no, responde 401 con codigo REAUTENTICAR y hay que volver a confirmar.
export async function borrarCuenta() {
  if (DEV_MODE) return { mensaje: 'Cuenta eliminada' };
  const { data } = await api.delete('/api/auth/cuenta');
  return data;
}

// ¿La cuenta entra con contraseña? (si entró con Google, se reconfirma con Google)
export function entraConContrasena() {
  return !!auth.currentUser?.providerData?.some((p) => p.providerId === 'password');
}

// Vuelve a confirmar la contraseña: renueva el momento de inicio de sesión del
// token (auth_time) para poder borrar la cuenta.
export async function reautenticarConContrasena(contrasena) {
  const u = auth.currentUser;
  await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, contrasena));
  await u.getIdToken(true);
}

// Lo mismo con el idToken de Google (lo consigue useGoogleLogin)
export async function reautenticarConGoogle(idToken) {
  const u = auth.currentUser;
  await reauthenticateWithCredential(u, GoogleAuthProvider.credential(idToken));
  await u.getIdToken(true);
}
