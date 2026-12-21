import React, { useCallback, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { obtenerPrecioPagado, obtenerFinanzas, sinPermiso } from '../../services/finanzas';
import { pesos, pesosCentavos, porcentaje } from '../../utils/dinero';
import { fechaMedia } from '../../utils/fechas';
import { Grupo, FilaGrupo, FilaDato, Nota } from '../ui';

const METODOS = { EFECTIVO: 'Efectivo', TRANSFERENCIA: 'Transferencia', OTRO: 'Otro medio' };

// «$70.000 sin IVA · Transferencia · peajes $1.800»
export function textoPrecioPagado(p) {
  if (!p) return null;
  return [
    `${pesos(p.monto)} ${p.incluye_iva ? 'con IVA' : 'sin IVA'}`,
    METODOS[p.metodo_pago],
    p.monto_peajes ? `peajes ${pesos(p.monto_peajes)}` : null,
  ].filter(Boolean).join(' · ');
}

// La plata del viaje en su detalle (solo empresa; el conductor nunca la ve):
// · lo que se le pagó al conductor (viaje finalizado) — leer: VER_VIAJES, cargar: GESTIONAR_VIAJES
// · la mercadería que lleva y qué parte es flete — permiso FINANZAS; con 403 no se muestra
export default function PlataViaje({ v, navigation }) {
  const s = useThemedStyles(createStyles);
  const { idOrg, puede } = useEmpresa();
  const finalizado = v.estado === 'FINALIZADO';
  const veFinanzas = puede('FINANZAS');
  const [pagado, setPagado] = useState(null);
  const [fin, setFin] = useState(undefined); // undefined: cargando · null: sin permiso o error

  useFocusEffect(useCallback(() => {
    let vivo = true;
    if (finalizado) obtenerPrecioPagado(idOrg, v.id_viaje).then((r) => vivo && setPagado(r)).catch(() => {});
    if (veFinanzas) {
      obtenerFinanzas(idOrg, v.id_viaje)
        .then((r) => vivo && setFin(r))
        .catch((e) => vivo && setFin(sinPermiso(e) ? null : { error: true }));
    }
    return () => { vivo = false; };
  }, [idOrg, v.id_viaje, finalizado, veFinanzas]));

  const p = pagado?.precio_pagado ?? v.precio_pagado ?? null;
  const editable = puede('GESTIONAR_VIAJES') && (pagado ? pagado.editable : !!v.precio_pagado_pendiente);
  const irPagado = editable ? () => navigation.navigate('PrecioPagado', { id: v.id_viaje, actual: p }) : undefined;
  const f = fin?.finanzas;
  const irMercaderia = () => navigation.navigate('FinanzasViaje', { id: v.id_viaje, finanzas: f ?? null });

  return (
    <>
      {finalizado ? (
        <Grupo titulo="Lo que le pagaste" style={s.grupo}>
          {p ? (
            <FilaDato etiqueta="Precio pagado" valor={textoPrecioPagado(p)} onPress={irPagado}
              info="Solo lo ve tu empresa. Sirve para ver cuánto pesa el flete y para que los precios estimados se parezcan a lo que pagás." />
          ) : editable ? (
            <FilaGrupo icono="cash" acento titulo="Cargá cuánto le pagaste" sub="Así ves cuánto pesa el flete en lo que vendés" onPress={irPagado} />
          ) : (
            <FilaDato etiqueta="Precio pagado" valor="Sin cargar" />
          )}
        </Grupo>
      ) : null}
      {finalizado && editable && pagado?.editable_hasta ? (
        <Text style={s.chico}>Lo podés {p ? 'cambiar' : 'cargar'} hasta el {fechaMedia(pagado.editable_hasta)}.</Text>
      ) : null}

      {veFinanzas && fin !== null ? (
        fin?.error ? (
          <Nota style={s.grupo}>No pudimos traer la mercadería de este viaje. Volvé a entrar para reintentar.</Nota>
        ) : fin === undefined ? null : !f ? (
          <Grupo titulo="Mercadería" style={s.grupo}>
            <FilaGrupo icono="package-variant-closed" acento titulo="Cargar la mercadería" sub="Cuánto vale lo que lleva: así ves qué parte es flete" onPress={irMercaderia} />
          </Grupo>
        ) : (
          <>
            <Grupo titulo="Mercadería" style={s.grupo}>
              <FilaDato etiqueta="Valor de venta" valor={pesos(f.mercaderia_venta)} />
              {f.mercaderia_costo != null ? <FilaDato etiqueta="Lo que te costó" valor={pesos(f.mercaderia_costo)} /> : null}
              {f.ganancia != null ? <FilaDato etiqueta="Ganancia" valor={pesos(f.ganancia)} /> : null}
              {!fin.flete_pendiente ? <FilaDato etiqueta="Flete sobre la venta" valor={porcentaje(f.porcentaje_flete_sobre_venta)} info={`El flete (${pesos(fin.flete)}) dividido el valor de venta de la carga.`} /> : null}
              {!fin.flete_pendiente && f.porcentaje_flete_sobre_ganancia != null ? <FilaDato etiqueta="Flete sobre la ganancia" valor={porcentaje(f.porcentaje_flete_sobre_ganancia)} /> : null}
              {!fin.flete_pendiente && f.ganancia_despues_del_flete != null ? <FilaDato etiqueta="Ganancia después del flete" valor={pesos(f.ganancia_despues_del_flete)} /> : null}
            </Grupo>
            {f.modo === 'PRODUCTOS' && f.productos?.length ? (
              <Grupo titulo="Por producto" style={s.grupo}>
                {f.productos.map((r, i) => (
                  <FilaGrupo key={`${r.id_producto ?? 'n'}-${i}`} titulo={r.nombre} chevron={false}
                    sub={[
                      `${String(r.cantidad).replace('.', ',')} ${r.unidad ?? (r.cantidad === 1 ? 'unidad' : 'unidades')} · venta ${pesos(r.subtotal_venta)}`,
                      r.flete_por_unidad != null ? `Flete: ${pesosCentavos(r.flete_por_unidad)} por ${r.unidad ?? 'unidad'} (${porcentaje(r.porcentaje_flete_sobre_venta)})` : null,
                    ].filter(Boolean).join('\n')} />
                ))}
              </Grupo>
            ) : null}
            {fin.flete_pendiente ? (
              <Nota>{finalizado
                ? 'Para ver cuánto pesa el flete, cargá lo que le pagaste al conductor.'
                : 'Cuando el viaje termine y cargues lo que le pagaste al conductor, vas a ver cuánto pesa el flete.'}</Nota>
            ) : null}
            <Grupo style={s.grupoCorto}>
              <FilaGrupo icono="pencil-outline" titulo="Editar la mercadería" onPress={irMercaderia} />
            </Grupo>
          </>
        )
      ) : null}
    </>
  );
}

const createStyles = (c) => StyleSheet.create({
  grupo:      { marginTop: 22 },
  grupoCorto: { marginTop: 12 },
  chico:      { fontFamily: fonts.ui, fontSize: 12.5, color: c.ink3, marginTop: 8, marginHorizontal: 4 },
});
