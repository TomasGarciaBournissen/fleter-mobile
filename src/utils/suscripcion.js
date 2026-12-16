import { diaCorto } from './fechas';

// Suscripción de la empresa (API.md → «Suscripción de la PyME»). El backend
// decide todo (aviso, gracia, puede_operar); acá solo se arma el texto.

export const suspendida = (s) => s?.puede_operar === false;

// Lo que se dice debajo de un botón que no se puede usar por la suspensión
export const MOTIVO_SUSPENDIDA = 'Tu cuenta está suspendida: podés ver los viajes, pero no cargar ni cambiar nada.';

const POR_QUE = {
  VENCIMIENTO: 'Terminó el período de prueba.',
  ADMIN: 'La suspendió el equipo de Fleter.',
  CUENTA_ELIMINADA: 'Se borró la cuenta del dueño.',
};

// { tipo: 'aviso' | 'error', texto } o null si no hay nada que mostrar
export function cartelSuscripcion(s) {
  if (!s) return null;
  if (suspendida(s)) {
    const porQue = POR_QUE[s.motivo_suspension] ? `${POR_QUE[s.motivo_suspension]} ` : '';
    return {
      tipo: 'error',
      texto: `Tu cuenta está suspendida. ${porQue}Podés ver tus viajes, pero no cargar, editar ni reasignar. Los viajes en curso terminan normal.`,
    };
  }
  if (!s.aviso) return null;
  const prueba = s.estado === 'TRIAL';
  if (s.en_gracia) {
    const hasta = s.gracia_hasta ? ` hasta el ${diaCorto(s.gracia_hasta)}` : '';
    return {
      tipo: 'aviso',
      texto: `${prueba ? 'Tu prueba venció' : 'Tu suscripción venció'}. Podés seguir usando Fleter${hasta}; después la cuenta se suspende.`,
    };
  }
  const n = s.dias_restantes;
  if (n == null) return null;
  const dias = n === 1 ? 'Te queda 1 día' : `Te quedan ${n} días`;
  const vence = s.vence_en ? ` (hasta el ${diaCorto(s.vence_en)})` : '';
  return {
    tipo: 'aviso',
    texto: n <= 0
      ? `${prueba ? 'Tu prueba' : 'Tu suscripción'} vence hoy.`
      : `${dias} de ${prueba ? 'prueba' : 'suscripción'}${vence}.`,
  };
}

// «Prueba · te quedan 12 días» · «Activa» · «Suspendida» (fila «Plan» de Perfil)
export function textoPlan(s) {
  if (!s) return null;
  if (suspendida(s)) return 'Suspendida';
  if (s.estado === 'TRIAL') {
    if (s.en_gracia) return 'Prueba vencida';
    return s.dias_restantes != null ? `Prueba · ${s.dias_restantes === 1 ? 'te queda 1 día' : `te quedan ${s.dias_restantes} días`}` : 'Prueba';
  }
  if (s.estado === 'ACTIVA') return s.vence_en ? `Activa hasta el ${diaCorto(s.vence_en)}` : 'Activa · al día';
  return null;
}
