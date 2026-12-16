import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';

// Calendario de un mes, en línea (UXUI.md: nada de pickers nativos). Lo usan
// HojaCalendario (en una hoja inferior) y el paso «¿Cuándo sale?» de Asignar.
// Semana desde el lunes, días de 44px. `minimo` y `maximo` apagan los días de
// afuera y frenan las flechas; `deshabilitado(d)` apaga días sueltos.
// `conAnios` agrega las flechas dobles para saltar de a un año.
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DIAS_LARGOS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export const mismoDia = (a, b) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const inicioDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const inicioMes = (d) => new Date(d.getFullYear(), d.getMonth(), 1);

export default function CalendarioMes({ valor, minimo, maximo, deshabilitado, onElegir, conAnios = false, style }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { fontScale } = useWindowDimensions();
  const altoCelda = Math.round(44 * Math.max(1, Math.min(fontScale, 1.4)));
  const [mes, setMes] = useState(() => inicioMes(valor ?? minimo ?? new Date()));

  const piso = minimo ? inicioDia(minimo) : null;
  const techo = maximo ? inicioDia(maximo) : null;
  const puedeIr = (meses) => {
    const destino = new Date(mes.getFullYear(), mes.getMonth() + meses, 1);
    if (piso && destino < inicioMes(piso)) return false;
    if (techo && destino > techo) return false;
    return true;
  };
  const mover = (meses) => {
    let destino = new Date(mes.getFullYear(), mes.getMonth() + meses, 1);
    // Con el salto de año, quedarse en el borde en vez de no moverse
    if (piso && destino < inicioMes(piso)) destino = inicioMes(piso);
    if (techo && destino > techo) destino = inicioMes(techo);
    setMes(destino);
  };

  const offset = (mes.getDay() + 6) % 7; // lunes = 0
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celdas = [...Array(offset).fill(null), ...Array.from({ length: diasMes }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1))];
  while (celdas.length % 7) celdas.push(null);
  const hoy = new Date();

  const Flecha = ({ icono, meses, label }) => {
    const ok = meses < 0 ? puedeIr(-1) : puedeIr(1);
    return (
      <Pressable onPress={() => mover(meses)} disabled={!ok} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !ok }} hitSlop={4}
        style={({ pressed }) => [s.flecha, pressed && { backgroundColor: colors.surface3 }]}>
        <MaterialCommunityIcons name={icono} size={22} color={ok ? colors.ink : colors.ink4} />
      </Pressable>
    );
  };

  return (
    <View style={style}>
      <View style={s.nav}>
        {conAnios ? <Flecha icono="chevron-double-left" meses={-12} label="Año anterior" /> : null}
        <Flecha icono="chevron-left" meses={-1} label="Mes anterior" />
        <Text style={s.mes} accessibilityLiveRegion="polite">{MESES[mes.getMonth()]} {mes.getFullYear()}</Text>
        <Flecha icono="chevron-right" meses={1} label="Mes siguiente" />
        {conAnios ? <Flecha icono="chevron-double-right" meses={12} label="Año siguiente" /> : null}
      </View>
      <View style={s.fila}>
        {DIAS.map((d, i) => <Text key={`h${i}`} style={s.diaSemana} accessibilityLabel={DIAS_LARGOS[i]}>{d}</Text>)}
      </View>
      <View style={s.grilla}>
        {celdas.map((d, i) => {
          if (!d) return <View key={`v${i}`} style={[s.celda, { height: altoCelda }]} />;
          const apagado = (piso && d < piso) || (techo && d > techo) || !!deshabilitado?.(d);
          const sel = mismoDia(d, valor);
          const esHoy = mismoDia(d, hoy);
          return (
            <View key={d.toISOString()} style={[s.celda, { height: altoCelda }]}>
              <Pressable
                disabled={apagado}
                onPress={() => onElegir(d)}
                accessibilityRole="button"
                accessibilityState={{ selected: sel, disabled: apagado }}
                accessibilityLabel={`${esHoy ? 'Hoy, ' : ''}${DIAS_LARGOS[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]}`}
                style={({ pressed }) => [s.boton, { width: altoCelda - 4, height: altoCelda - 4, borderRadius: (altoCelda - 4) / 2 }, sel && s.botonSel, pressed && !sel && { backgroundColor: colors.surface3 }]}
              >
                <Text style={[s.dia, esHoy && s.hoy, apagado && s.apagado, sel && s.diaSel]}>{d.getDate()}</Text>
                {esHoy && !sel ? <View style={[s.puntoHoy, apagado && { backgroundColor: colors.ink4 }]} /> : null}
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  nav:       { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  flecha:    { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mes:       { flex: 1, textAlign: 'center', fontFamily: fonts.uiExtraBold, fontSize: 16, color: c.ink, textTransform: 'capitalize' },
  fila:      { flexDirection: 'row' },
  diaSemana: { width: `${100 / 7}%`, textAlign: 'center', fontFamily: fonts.uiBold, fontSize: 11.5, color: c.ink3, paddingVertical: 6 },
  grilla:    { flexDirection: 'row', flexWrap: 'wrap' },
  celda:     { width: `${100 / 7}%`, alignItems: 'center', justifyContent: 'center' },
  boton:     { alignItems: 'center', justifyContent: 'center' },
  botonSel:  { backgroundColor: c.accent },
  dia:       { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink },
  hoy:       { color: c.accentInk },
  apagado:   { color: c.ink4, fontFamily: fonts.uiMedium },
  diaSel:    { color: c.onAccent },
  puntoHoy:  { position: 'absolute', bottom: 5, width: 4, height: 4, borderRadius: 2, backgroundColor: c.accent },
});
