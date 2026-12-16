import React from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';

// Esqueleto de toda pantalla: zona segura, barra de estado del tema,
// contenido con scroll y un pie fijo para las acciones (zona del pulgar).
// `onVolver` muestra el botón de volver arriba a la izquierda.
// `conPestanas`: deja lugar abajo para el botón «Asignar», que sobresale de la barra.
export default function Pantalla({ children, pie, pieConLinea = false, onVolver, derecha, titulo, subtitulo, scroll = true, contenidoStyle, edges = ['top', 'bottom'], refreshControl, conPestanas }) {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const Cuerpo = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <StatusBar barStyle={colors.barStyle} backgroundColor={colors.bg} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {titulo ? (
          <View style={styles.barra}>
            {onVolver ? (
              <Pressable onPress={onVolver} accessibilityRole="button" accessibilityLabel="Volver" hitSlop={8}
                style={({ pressed }) => [styles.volver, pressed && { backgroundColor: colors.surface3 }]}>
                <MaterialCommunityIcons name="chevron-left" size={30} color={colors.ink} />
              </Pressable>
            ) : null}
            <View style={styles.barraTextos}>
              <Text style={styles.barraTitulo} numberOfLines={1} accessibilityRole="header">{titulo}</Text>
              {subtitulo ? <Text style={styles.barraSub} numberOfLines={1}>{subtitulo}</Text> : null}
            </View>
            {derecha}
          </View>
        ) : null}
        <Cuerpo
          style={styles.flex}
          contentContainerStyle={scroll ? [styles.cuerpo, conPestanas && { paddingBottom: 48 }, contenidoStyle] : undefined}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={scroll ? refreshControl : undefined}
        >
          {!titulo && (onVolver || derecha) ? (
            <View style={styles.arriba}>
              {onVolver ? (
              <Pressable
                onPress={onVolver}
                accessibilityRole="button"
                accessibilityLabel="Volver"
                hitSlop={8}
                style={({ pressed }) => [styles.volver, pressed && { backgroundColor: colors.surface3 }]}
              >
                <MaterialCommunityIcons name="chevron-left" size={28} color={colors.ink} />
              </Pressable>
              ) : <View />}
              {derecha}
            </View>
          ) : null}
          {scroll ? children : <View style={[styles.cuerpo, styles.flex, contenidoStyle]}>{children}</View>}
        </Cuerpo>
        {pie ? <View style={[styles.pie, pieConLinea && styles.pieLinea]}>{pie}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (c) => StyleSheet.create({
  safe:     { flex: 1, backgroundColor: c.bg },
  flex:     { flex: 1 },
  cuerpo:   { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, flexGrow: 1 },
  arriba:   { minHeight: 44, marginLeft: -10, marginBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  volver:   { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  barra:    { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 16, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: c.lineSoft, backgroundColor: c.bg },
  barraTextos: { flex: 1, minWidth: 0 },
  barraTitulo: { fontFamily: fonts.display, fontSize: 24, letterSpacing: -0.4, color: c.ink },
  barraSub: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: c.ink3, marginTop: -1 },
  pie:      { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, gap: 10, backgroundColor: c.bg },
  pieLinea: { borderTopWidth: 1, borderTopColor: c.line },
});
