import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';

const ICONOS = {
  Inicio:  ['home-outline', 'home'],
  Viajes:  ['format-list-bulleted', 'format-list-bulleted'],
  EnCurso: ['navigation-variant-outline', 'navigation-variant'],
  Mas:     ['dots-horizontal-circle-outline', 'dots-horizontal-circle'],
};
const LABELS = { Inicio: 'Inicio', Viajes: 'Viajes', Asignar: 'Asignar', EnCurso: 'En curso', Mas: 'Más' };

// Barra de abajo de la empresa (diseño de celular dic-2026):
// Inicio · Viajes (cuántos hay activos) · Asignar (botón naranja redondo que
// sobresale) · En curso (punto si hay alguno andando) · Más.
// `marcas` = { Viajes: número, EnCurso: true/false }.
export default function BarraPestanas({ state, navigation, marcas = {} }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.barra, { paddingBottom: Math.max(insets.bottom, 10), height: 66 + Math.max(insets.bottom, 10) - 10 }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const activa = state.index === i;
        const tocar = () => {
          const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!activa && !e.defaultPrevented) navigation.navigate(route.name);
        };

        if (route.name === 'Asignar') {
          return (
            <Pressable key={route.key} onPress={tocar} style={s.pestana} accessibilityRole="button" accessibilityLabel="Asignar un viaje">
              {({ pressed }) => (
                <>
                  <View style={[s.asignar, pressed && { backgroundColor: colors.accentPress, transform: [{ scale: 0.95 }] }]}>
                    <MaterialCommunityIcons name="plus" size={26} color={colors.onAccent} />
                  </View>
                  <Text style={[s.label, { color: colors.ink, fontFamily: fonts.uiExtraBold }]}>{LABELS.Asignar}</Text>
                </>
              )}
            </Pressable>
          );
        }

        const n = route.name === 'Viajes' ? marcas.Viajes : 0;
        const punto = route.name === 'EnCurso' && marcas.EnCurso;
        return (
          <Pressable key={route.key} onPress={tocar} style={s.pestana} accessibilityRole="tab" accessibilityState={{ selected: activa }}
            accessibilityLabel={`${LABELS[route.name]}${n ? `, ${n} activos` : ''}${punto ? ', hay viajes andando' : ''}`}>
            <View>
              <MaterialCommunityIcons name={ICONOS[route.name][activa ? 1 : 0]} size={24} color={activa ? colors.accent : colors.ink5} />
              {n ? (
                <View style={s.badge}><Text style={s.badgeTexto}>{n > 99 ? '99+' : n}</Text></View>
              ) : null}
              {punto ? <View style={s.punto} /> : null}
            </View>
            <Text style={[s.label, activa && { color: colors.ink, fontFamily: fonts.uiExtraBold }]}>{LABELS[route.name]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  barra:      { flexDirection: 'row', alignItems: 'center', paddingTop: 6, paddingHorizontal: 8, backgroundColor: c.surface, borderTopWidth: 1, borderTopColor: c.lineSoft },
  pestana:    { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label:      { fontFamily: fonts.uiBold, fontSize: 11.5, color: c.ink5 },
  // 50 px de botón + 4 px de aro del color de la barra
  asignar:    { width: 58, height: 58, marginTop: -26, borderRadius: 29, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center',
                borderWidth: 4, borderColor: c.surface,
                shadowColor: c.accent, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  badge:      { position: 'absolute', top: -4, left: 16, minWidth: 18, minHeight: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: c.accent, borderWidth: 2, borderColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  badgeTexto: { fontFamily: fonts.uiExtraBold, fontSize: 10.5, lineHeight: 13, color: c.onAccent },
  punto:      { position: 'absolute', top: 0, left: 18, width: 11, height: 11, borderRadius: 6, backgroundColor: c.accent, borderWidth: 2, borderColor: c.surface },
});
