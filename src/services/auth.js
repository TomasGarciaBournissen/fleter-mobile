import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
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

// Si quedó abierta la sesión de un alta a medias (p. ej. DNI repetido y volvió
// al login), se cierra antes: si no, entrar con la misma cuenta no avisa el
// cambio de sesión y la pantalla queda esperando.
async function cerrarSesionColgada() {
  if (auth.currentUser) await signOut(auth);
}

// Login con email y contraseña
export async function loginEmail(email, password) {
  await cerrarSesionColgada();
  await signInWithEmailAndPassword(auth, email, password);
  // onAuthStateChanged en AuthContext se dispara solo → /api/auth/login + /me → setUser
}

// Login con Google: el idToken lo consigue useGoogleLogin (services/google.js)
export async function loginGoogle(idToken) {
  await cerrarSesionColgada();
  await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
}

// Manda el link para crear una contraseña nueva (vence en 1 h, default de Firebase)
export async function recuperarContrasena(email) {
  if (DEV_MODE) return;
  await sendPasswordResetEmail(auth, email);
}

// Alta con email y contraseña: mientras dura, AuthContext ignora el cambio de
// sesión de Firebase (si no, /api/auth/login daría 404 a mitad del alta).
export const altaConEmail = { enCurso: false };

// Abre la sesión de Firebase de la cuenta nueva. Si ya está abierta con ese
// mismo email (reintento después de un 409, p. ej. DNI repetido), la reusa.
async function sesionNueva(email, contrasena) {
  const actual = auth.currentUser;
  if (actual?.email && actual.email.toLowerCase() === email.trim().toLowerCase()) return;
  await createUserWithEmailAndPassword(auth, email.trim(), contrasena);
}

// Las dos altas van igual: con email, primero se crea el usuario de Firebase
// (queda la sesión abierta) y después se registra en Fleter con ese token
// (el interceptor lo manda en Authorization). Con `conToken` (entró con Google
// o dejó un alta a medias) la sesión ya está abierta. El body nunca lleva email
// ni contraseña. Después hay que pedir el perfil (refrescarUsuario).
async function registrar(ruta, datos, conToken) {
  if (DEV_MODE) return;
  const { email, contrasena, ...resto } = datos;
  if (conToken) {
    await api.post(ruta, resto);
    return;
  }
  altaConEmail.enCurso = true;
  try {
    await sesionNueva(email, contrasena);
    await api.post(ruta, resto);
  } finally {
    altaConEmail.enCurso = false;
  }
}

// Usuario de empresa (rol CLIENTE). La empresa se crea aparte con
// POST /api/organizaciones o se entra con un código de miembro.
// datos: { nombre, apellido, dni, email, contrasena, telefono? }
export function registroCliente(datos, { conToken = false } = {}) {
  return registrar('/api/auth/registro-cliente', datos, conToken);
}

// Conductor. datos: lo mismo + nro_licencia y licencia_vencimiento (obligatorias)
export function registroConductor(datos, { conToken = false } = {}) {
  return registrar('/api/auth/registro-conductor', datos, conToken);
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
