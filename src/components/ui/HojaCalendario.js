import React, { useState } from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import Boton from './Boton';
import CalendarioMes from './CalendarioMes';

// Hoja inferior con calendario propio (UXUI.md: nada de pickers nativos).
// La grilla es CalendarioMes, con cambio de mes y de año.
export default function HojaCalendario({ visible, valor, minimo, titulo, onElegir, onCerrar }) {
  const s = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const [elegido, setElegido] = useState(valor ?? null);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={s.fondo} onPress={onCerrar} accessibilityLabel="Cerrar calendario" />
      <View style={[s.hoja, { paddingBottom: 16 + insets.bottom }]}>
        <View style={s.agarre} />
        {titulo ? <Text style={s.titulo}>{titulo}</Text> : null}
        <CalendarioMes valor={elegido} minimo={minimo} onElegir={setElegido} conAnios style={{ marginBottom: 14 }} />
        <Boton titulo="Listo" deshabilitado={!elegido} onPress={() => onElegir(elegido)} />
      </View>
    </Modal>
  );
}

const createStyles = (c) => StyleSheet.create({
  fondo:     { flex: 1, backgroundColor: c.scrim },
  hoja:      { backgroundColor: c.surface, borderTopLeftRadius: 14, borderTopRightRadius: 14, paddingHorizontal: 16, paddingTop: 8 },
  agarre:    { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: c.lineStrong, marginBottom: 12 },
  titulo:    { fontFamily: fonts.display, fontSize: 17, color: c.ink, marginBottom: 8, paddingHorizontal: 4 },
});
