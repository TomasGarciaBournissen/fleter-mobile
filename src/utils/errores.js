// Traduce errores de Firebase y del backend a mensajes en voseo que dicen
// qué pasó y qué hacer. Nunca muestra códigos técnicos.

const FIREBASE = {
  'auth/invalid-credential': 'El email o la contraseña no coinciden. Revisalos, o recuperá la contraseña si no te acordás.',
  'auth/wrong-password': 'El email o la contraseña no coinciden. Revisalos, o recuperá la contraseña si no te acordás.',
  'auth/user-not-found': 'El email o la contraseña no coinciden. Revisalos, o recuperá la contraseña si no te acordás.',
  'auth/invalid-email': 'Ese email no tiene un formato válido.',
  'auth/too-many-requests': 'Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.',
  'auth/network-request-failed': 'No hay conexión. Revisá internet y probá de nuevo.',
  'auth/email-already-in-use': 'Ya tenés una cuenta con este mail: iniciá sesión.',
  'auth/weak-password': 'La contraseña es muy débil: usá al menos 6 caracteres.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada. Escribinos para revisarla.',
};

// Mensajes del backend (API.md) → texto para la persona
const BACKEND = {
  'El email ya esta registrado': 'Ya hay una cuenta con ese email. Entrá con ella o usá otro.',
  'El DNI ya esta registrado': 'Ya hay una cuenta con ese DNI.',
  'La patente ya esta registrada': 'Esa patente ya está cargada en otra cuenta.',
  'Codigo invalido': 'El código no es válido. Puede haber vencido o ya se usó: pedí uno nuevo.',
  'Ya perteneces a una PyME': 'Tu cuenta ya está en una empresa.',
  'Ya estas vinculado a esta PyME': 'Ya trabajás con esta empresa.',
  'Demasiados intentos. Proba de nuevo en unos minutos': 'Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.',
  'Usuario no registrado': 'No hay una cuenta de Fleter con ese usuario. Creá una cuenta primero.',
  'El viaje ya fue cerrado por la empresa': 'La empresa ya cerró este viaje.',
  'El viaje ya fue cerrado automaticamente': 'El viaje ya se cerró solo a fin del día.',
  'El viaje ya fue cerrado por el chofer': 'El conductor ya cerró el viaje.',
  'El chofer todavia no llego a la ultima parada: no se puede finalizar el viaje': 'El conductor todavía no llegó a la última parada: no lo podés finalizar.',
  'El cuerpo de la solicitud es demasiado grande': 'Es demasiado texto. Acortalo y probá de nuevo.',
  'Acceso denegado': 'No tenés permiso para hacer esto.',
  'No tenés permiso para ver las finanzas de esta PyME': 'No tenés permiso para ver las finanzas de esta empresa. Pedíselo al dueño.',
  'Ya existe un producto con ese nombre': 'Ya tenés un producto con ese nombre. Usá otro.',
  'Acotá las fechas': 'Son demasiados viajes para un solo Excel. Elegí un período más corto.',
  'Solo se puede cargar el precio pagado de un viaje finalizado': 'Lo que le pagaste se carga cuando el viaje termina.',
  'El plazo para cargar el precio pagado vencio: se puede cargar hasta 30 dias despues del fin del viaje': 'Ya pasaron 30 días desde que terminó el viaje: no se puede cargar más.',
};

// Status cuyo mensaje el backend ya manda en castellano y sirve tal cual
// (validaciones, conflictos de estado, empresa suspendida, rate limit con su espera)
const TAL_CUAL = [400, 403, 409, 429];

// 409 COMPLETAR_REGISTRO: el email ya existe en Firebase pero no en Fleter
// (entró con Google y no terminó, o un registro que se cortó). Hay que mandarlo
// a iniciar sesión con ese método: el login lo lleva a completar el registro.
export function pideCompletarRegistro(err) {
  return err?.response?.status === 409 && err.response.data?.codigo === 'COMPLETAR_REGISTRO';
}

// El alta no puede seguir y hay que iniciar sesión: email ya usado en Firebase
// (auth/email-already-in-use) o 409 COMPLETAR_REGISTRO del backend.
export function pideIniciarSesion(err) {
  return err?.code === 'auth/email-already-in-use' || pideCompletarRegistro(err);
}

export const MENSAJE_COMPLETAR_REGISTRO = 'Ya tenés una cuenta con este email, seguramente de cuando entraste con Google. Iniciá sesión con ese método y terminá el registro desde ahí.';

export function mensajeDeError(err, porDefecto = 'Algo salió mal. Probá de nuevo en unos segundos.') {
  if (!err) return porDefecto;
  if (err.code && FIREBASE[err.code]) return FIREBASE[err.code];
  if (pideCompletarRegistro(err)) return MENSAJE_COMPLETAR_REGISTRO;
  const api = err?.response?.data?.error;
  if (api) {
    if (BACKEND[api]) return BACKEND[api];
    if (/cuit/i.test(api) && /registrad|existe|uso/i.test(api)) return 'Ya hay una empresa registrada con ese CUIT. Pedile a alguien de tu empresa un código para sumarte.';
    if (/cuit/i.test(api)) return 'Revisá el CUIT: tiene que tener 11 números.';
    if (TAL_CUAL.includes(err.response.status)) return api;
  }
  if (err?.response?.status === 503) return 'Fleter no está disponible en este momento. Probá de nuevo en unos minutos.';
  if (err.message === 'Network Error') return 'No hay conexión con Fleter. Revisá internet y probá de nuevo.';
  return porDefecto;
}
