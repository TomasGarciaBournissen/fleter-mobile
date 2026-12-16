import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';

// Campanita de Inicio: abre Alertas y muestra cuántas hay sin ver
export default function Campanita({ onPress }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { contadorAlertas: n } = useEmpresa();
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={n ? `Alertas, ${n} sin ver` : 'Alertas'}
      style={({ pressed }) => [s.boton, pressed && { backgroundColor: colors.surface2 }]}>
      <MaterialCommunityIcons name="bell-outline" size={23} color={colors.ink} />
      {n ? <View style={s.badge}><Text style={s.badgeTexto}>{n > 9 ? '9+' : n}</Text></View> : null}
    </Pressable>
  );
}

const createStyles = (c) => StyleSheet.create({
  boton:      { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  badge:      { position: 'absolute', top: 4, right: 3, minWidth: 18, minHeight: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: c.error, borderWidth: 2, borderColor: c.bg, alignItems: 'center', justifyContent: 'center' },
  badgeTexto: { fontFamily: fonts.uiExtraBold, fontSize: 10.5, lineHeight: 13, color: c.onAccentLarge },
});
