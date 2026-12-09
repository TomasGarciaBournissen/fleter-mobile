import React from 'react';
import { Nota } from '../ui';
import { useEmpresa } from '../../context/EmpresaContext';
import { cartelSuscripcion } from '../../utils/suscripcion';

// Cartel de la suscripción: «Te quedan N días de prueba» (ámbar), «Tu prueba
// venció…» durante la gracia (ámbar) o «Tu cuenta está suspendida» (rojo).
// No muestra nada si no hay aviso.
export default function AvisoSuscripcion({ style }) {
  const { suscripcion } = useEmpresa();
  const c = cartelSuscripcion(suscripcion);
  if (!c) return null;
  return <Nota tipo={c.tipo} style={style}>{c.texto}</Nota>;
}
