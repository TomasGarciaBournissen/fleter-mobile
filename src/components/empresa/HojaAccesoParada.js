import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { HojaInferior, SelectorSegmentado, Contador, Nota, Boton, Enlace } from '../ui';

// Qué se hace en una parada, cómo se llega y el piso (precio v3: la escalera suma
// tiempo y precio, y pide al menos un ayudante). Diseño de celular dic-2026,
// «Asignar un viaje» → tocar una parada ya elegida.
export const OPERACIONES = [
  { id: 'CARGA', titulo: 'Carga' },
  { id: 'DESCARGA', titulo: 'Descarga' },
  { id: 'CARGA_Y_DESCARGA', titulo: 'Las dos' },
];
export const ACCESOS = [
  { id: 'PLANTA_BAJA', titulo: 'Planta baja' },
  { id: 'ESCALERA', titulo: 'Escalera' },
  { id: 'ASCENSOR', titulo: 'Ascensor' },
];
const NOTAS = {
  PLANTA_BAJA: 'Se carga y descarga en la vereda o en planta baja.',
  ESCALERA: 'Por escalera suma tiempo y precio, y hace falta al menos un ayudante.',
  ASCENSOR: 'Con ascensor suma un poco de tiempo por piso.',
};

// «Carga · Planta baja», «Descarga · Escalera, piso 2»
export function textoAcceso(p) {
  const op = OPERACIONES.find((o) => o.id === p.operacion)?.titulo;
  const acc = ACCESOS.find((a) => a.id === (p.acceso ?? 'PLANTA_BAJA'))?.titulo;
  const piso = p.acceso && p.acceso !== 'PLANTA_BAJA' ? `, piso ${p.pisos ?? 1}` : '';
  return [op, `${acc}${piso}`].filter(Boolean).join(' · ');
}

export default function HojaAccesoParada({ parada, onListo, onCambiarLugar, onSacar, onCerrar }) {
  const s = useThemedStyles(createStyles);
  const [p, setP] = useState(parada);
  useEffect(() => { setP(parada); }, [parada]);
  if (!parada || !p) return null;
  const acceso = p.acceso ?? 'PLANTA_BAJA';
  const conPiso = acceso !== 'PLANTA_BAJA';
  return (
    <HojaInferior visible titulo={p.nombre ?? p.direccion} bajada={p.nombre ? p.direccion : undefined} onCerrar={onCerrar}>
      <Text style={s.etiqueta}>¿Qué se hace acá?</Text>
      <SelectorSegmentado opciones={OPERACIONES} valor={p.operacion} onCambiar={(operacion) => setP({ ...p, operacion })} style={s.selector} />
      <Text style={[s.etiqueta, { marginTop: 6 }]}>¿Cómo se llega?</Text>
      <SelectorSegmentado opciones={ACCESOS} valor={acceso}
        onCambiar={(a) => setP({ ...p, acceso: a, pisos: a === 'PLANTA_BAJA' ? 0 : Math.max(1, p.pisos ?? 1) })} style={s.selector} />
      {conPiso ? (
        <View style={s.piso}>
          <Text style={s.pisoTexto}>Piso</Text>
          <Contador valor={p.pisos ?? 1} minimo={1} maximo={60} onCambiar={(pisos) => setP({ ...p, pisos })} accessibilityLabel={`Piso ${p.pisos ?? 1}`} />
        </View>
      ) : null}
      <Nota style={{ marginTop: 4 }}>{NOTAS[acceso]}</Nota>
      <View style={s.enlaces}>
        <Enlace onPress={onCambiarLugar}>Cambiar el lugar</Enlace>
        {onSacar ? <Enlace onPress={onSacar}>Sacar esta parada</Enlace> : null}
      </View>
      <Boton titulo="Listo" onPress={() => onListo(p)} />
    </HojaInferior>
  );
}

const createStyles = (c) => StyleSheet.create({
  etiqueta:  { fontFamily: fonts.uiBold, fontSize: 13, color: c.ink3 },
  selector:  { minHeight: 44 },
  piso:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  pisoTexto: { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink },
  enlaces:   { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 },
});
