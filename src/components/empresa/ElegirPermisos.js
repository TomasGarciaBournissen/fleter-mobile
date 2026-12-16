import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { Grupo, Interruptor } from '../ui';
import { PERMISOS } from '../../utils/permisos';

// Permisos de un miembro (al invitarlo o desde su ficha), con un interruptor
// por permiso en una lista agrupada (diseño de celular dic-2026).
// GESTIONAR_VIAJES incluye ver: al prenderlo se prende «Ver viajes», y al
// apagar «Ver viajes» se apaga también «Gestionar viajes».
export function alternarPermiso(valor, id) {
  const nuevo = new Set(valor);
  if (nuevo.has(id)) {
    nuevo.delete(id);
    if (id === 'VER_VIAJES') nuevo.delete('GESTIONAR_VIAJES');
  } else {
    nuevo.add(id);
    if (id === 'GESTIONAR_VIAJES') nuevo.add('VER_VIAJES');
  }
  return PERMISOS.map((p) => p.id).filter((p) => nuevo.has(p));
}

export default function ElegirPermisos({ valor, onCambiar, titulo, deshabilitado, style }) {
  const s = useThemedStyles(createStyles);
  const set = new Set(valor);
  return (
    <Grupo titulo={titulo} style={style}>
      {PERMISOS.map((p) => (
        <View key={p.id} style={s.fila}>
          <View style={s.textos}>
            <Text style={s.titulo}>{p.titulo}</Text>
            <Text style={s.descripcion}>{p.descripcion}</Text>
          </View>
          <Interruptor valor={set.has(p.id)} deshabilitado={deshabilitado} accessibilityLabel={p.titulo}
            onCambiar={() => onCambiar(alternarPermiso(valor, p.id))} />
        </View>
      ))}
    </Grupo>
  );
}

const createStyles = (c) => StyleSheet.create({
  fila:        { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 16, backgroundColor: c.surface },
  textos:      { flex: 1, minWidth: 0 },
  titulo:      { fontFamily: fonts.uiBold, fontSize: 15.5, color: c.ink },
  descripcion: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 18, color: c.ink3, marginTop: 3 },
});
