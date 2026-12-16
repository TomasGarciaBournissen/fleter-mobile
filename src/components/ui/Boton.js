import React, { useEffect, useState } from 'react';
import { Pressable, Text, ActivityIndicator, View, StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { useSacudon } from './sacudon';

// Botones del DS v2. Un solo `primario` por vista.
// primario: naranja con texto en tinta · borde: superficie con borde ·
// fantasma: sin fondo · peligro: borde y texto de error · peligroLleno: rojo lleno
// (confirmar en una hoja algo que no se deshace, diseño de celular dic-2026).
// `motivo`: con `deshabilitado`, el botón se puede tocar igual y explica por
// qué está gris (se sacude un poco y muestra el motivo debajo).
export default function Boton({ titulo, onPress, variante = 'primario', cargando = false, deshabilitado = false, motivo, icono, accessibilityLabel }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { estilo, sacudir } = useSacudon();
  const [explicar, setExplicar] = useState(false);
  const conMotivo = deshabilitado && !!motivo && !cargando;
  // El motivo se muestra recién al tocar; si cambia o el botón se habilita, se esconde
  useEffect(() => { setExplicar(false); }, [motivo, deshabilitado]);
  const inactivo = (deshabilitado || cargando) && !conMotivo;
  const v = styles[variante];

  const boton = (
    <Pressable
      onPress={conMotivo ? () => { setExplicar(true); sacudir('aviso'); } : onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      accessibilityHint={conMotivo ? motivo : undefined}
      accessibilityState={{ disabled: deshabilitado || cargando, busy: cargando }}
      style={({ pressed }) => [
        styles.base, v.caja,
        pressed && v.presionado,
        deshabilitado && (variante === 'fantasma' ? null : styles.deshabilitado),
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={variante === 'primario' ? colors.onAccent : variante === 'peligroLleno' ? colors.onError : colors.ink} />
      ) : (
        <View style={styles.fila}>
          {icono}
          <Text style={[styles.texto, v.texto, deshabilitado && (variante === 'fantasma' ? styles.textoFantasmaInactivo : styles.textoDeshabilitado)]}>{titulo}</Text>
        </View>
      )}
    </Pressable>
  );
  if (!conMotivo) return boton;
  return (
    <View>
      <Animated.View style={estilo}>{boton}</Animated.View>
      {explicar ? (
        <View style={styles.motivo} accessibilityLiveRegion="polite">
          <MaterialCommunityIcons name="information-outline" size={16} color={colors.ink3} style={{ marginTop: 1 }} />
          <Text style={styles.motivoTexto}>{motivo}</Text>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  base:  { minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  fila:  { flexDirection: 'row', alignItems: 'center', gap: 10 },
  texto: { fontFamily: fonts.uiSemiBold, fontSize: 15 },
  deshabilitado:      { backgroundColor: c.surface3, borderColor: c.surface3 },
  textoDeshabilitado: { color: c.ink4 },
  textoFantasmaInactivo: { color: c.ink3 },
  motivo:      { flexDirection: 'row', gap: 6, marginTop: 8, paddingHorizontal: 2 },
  motivoTexto: { flex: 1, fontFamily: fonts.ui, fontSize: 13, lineHeight: 18, color: c.ink3 },
  primario: {
    caja: { backgroundColor: c.accent },
    presionado: { backgroundColor: c.accentPress },
    texto: { color: c.onAccent },
  },
  borde: {
    caja: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.lineStrong },
    presionado: { backgroundColor: c.surface3 },
    texto: { color: c.ink },
  },
  fantasma: {
    caja: { backgroundColor: 'transparent' },
    presionado: { backgroundColor: c.surface3 },
    texto: { color: c.ink },
  },
  peligro: {
    caja: { backgroundColor: 'transparent', borderWidth: 1, borderColor: c.error },
    presionado: { backgroundColor: c.errorSoft },
    texto: { color: c.errorInk },
  },
  peligroLleno: {
    caja: { backgroundColor: c.error },
    presionado: { backgroundColor: c.errorInk },
    texto: { color: c.onError },
  },
});
