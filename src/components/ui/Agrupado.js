import React, { Children, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts, sombraTarjeta } from '../../theme';

// Piezas del diseño de celular de la empresa (dic-2026): tarjetas blancas con
// sombra suave, listas agrupadas tipo «Ajustes» y el selector segmentado.

// Tarjeta: con onPress se achica un poco al tocarla
export function Tarjeta({ children, onPress, style, accessibilityLabel }) {
  const s = useThemedStyles(createStyles);
  if (!onPress) return <View style={[s.tarjeta, style]}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [s.tarjeta, style, pressed && s.apretado]}>
      {children}
    </Pressable>
  );
}

// Lista agrupada: título chico arriba y las filas en una tarjeta, separadas
// por una línea fina
export function Grupo({ titulo, children, style }) {
  const s = useThemedStyles(createStyles);
  const filas = Children.toArray(children).filter(Boolean);
  if (!filas.length) return null;
  return (
    <View style={style}>
      {titulo ? <Text style={s.grupoTitulo} accessibilityRole="header">{titulo}</Text> : null}
      <View style={s.tarjeta}>
        <View style={s.recorte}>
          {filas.map((f, i) => <View key={f.key ?? i} style={i > 0 && s.separador}>{f}</View>)}
        </View>
      </View>
    </View>
  );
}

// Fila de una lista agrupada: ícono en un cuadrado naranja suave, título,
// un valor a la derecha (gris) y el chevron
export function FilaGrupo({ icono, izquierda, titulo, sub, valor, derecha, onPress, peligro, acento, apagada, chevron = true, accessibilityLabel }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [s.fila, pressed && { backgroundColor: colors.surface2 }]}>
      {icono ? <View style={s.icono}><MaterialCommunityIcons name={icono} size={18} color={colors.accentInk} /></View> : null}
      {izquierda}
      <View style={s.textos}>
        <Text style={[s.titulo, peligro && { color: colors.errorInk }, acento && { color: colors.accentInk }, apagada && { color: colors.ink4 }]}>{titulo}</Text>
        {sub ? <Text style={[s.sub, apagada && { color: colors.ink4 }]}>{sub}</Text> : null}
      </View>
      {valor != null && valor !== '' ? <Text style={s.valor}>{valor}</Text> : null}
      {derecha}
      {chevron && onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={colors.chevron} /> : null}
    </Pressable>
  );
}

// Selector segmentado: la opción elegida en blanco sobre gris claro
export function SelectorSegmentado({ opciones, valor, onCambiar, style }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={[s.segmentos, style]} accessibilityRole="tablist">
      {opciones.map((o) => {
        const on = o.id === valor;
        return (
          <Pressable key={o.id} onPress={() => onCambiar(o.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
            style={[s.segmento, on && s.segmentoOn]}>
            <Text numberOfLines={1} style={[s.segmentoTexto, on && s.segmentoTextoOn]}>{o.titulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Chip de una opción (diseño dic-2026): elegido con borde naranja y fondo
// naranja suave; deshabilitado en gris
export function ChipOpcion({ titulo, activo, deshabilitado, onPress, style }) {
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} disabled={deshabilitado} accessibilityRole="radio" accessibilityState={{ selected: !!activo, disabled: !!deshabilitado }}
      style={({ pressed }) => [s.chip, activo && s.chipOn, deshabilitado && s.chipOff, pressed && s.apretado, style]}>
      <Text style={[s.chipTexto, activo && s.chipTextoOn, deshabilitado && s.chipTextoOff]}>{titulo}</Text>
    </Pressable>
  );
}

// Interruptor grande para prender y apagar (factura A, permisos, avisos)
export function Interruptor({ valor, onCambiar, deshabilitado, accessibilityLabel }) {
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={() => onCambiar(!valor)} disabled={deshabilitado} hitSlop={8}
      accessibilityRole="switch" accessibilityState={{ checked: !!valor, disabled: !!deshabilitado }} accessibilityLabel={accessibilityLabel}
      style={[s.interruptor, valor && s.interruptorOn, deshabilitado && { opacity: 0.5 }]}>
      <View style={[s.perilla, valor && s.perillaOn]} />
    </Pressable>
  );
}

// Contador con − y + (pisos, bultos)
export function Contador({ valor, onCambiar, minimo = 0, maximo = 99, accessibilityLabel }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const boton = (icono, nuevo, off, etiqueta) => (
    <Pressable onPress={() => onCambiar(nuevo)} disabled={off} accessibilityRole="button" accessibilityLabel={etiqueta}
      style={({ pressed }) => [s.contadorBoton, off && { opacity: 0.4 }, pressed && { backgroundColor: colors.surface2 }]}>
      <MaterialCommunityIcons name={icono} size={18} color={colors.ink} />
    </Pressable>
  );
  return (
    <View style={s.contador} accessibilityLabel={accessibilityLabel}>
      {boton('minus', valor - 1, valor <= minimo, 'Uno menos')}
      <Text style={s.contadorValor}>{valor}</Text>
      {boton('plus', valor + 1, valor >= maximo, 'Uno más')}
    </View>
  );
}

// Fila de dato: etiqueta chica gris arriba y el valor abajo. Con `info`, una ⓘ
// que al tocarla muestra el texto ahí mismo (en el celular no hay hover)
export function FilaDato({ etiqueta, valor, info, derecha, onPress, chevron = true }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const [abierto, setAbierto] = useState(false);
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [s.dato, pressed && { backgroundColor: colors.surface2 }]}>
      <View style={s.textos}>
        <Text style={s.datoEtiqueta}>{etiqueta}</Text>
        <Text style={s.datoValor}>{valor || 'A confirmar'}</Text>
        {abierto ? <Text style={s.datoInfo}>{info}</Text> : null}
      </View>
      {info ? (
        <Pressable onPress={() => setAbierto((a) => !a)} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Más información: ${etiqueta}`}>
          <MaterialCommunityIcons name="information-outline" size={20} color={colors.ink3} />
        </Pressable>
      ) : null}
      {derecha}
      {chevron && onPress ? <MaterialCommunityIcons name="chevron-right" size={22} color={colors.chevron} /> : null}
    </Pressable>
  );
}

// Avatar redondo con iniciales (naranja suave; `lleno` = naranja de marca)
export function AvatarIniciales({ nombre = '', tamano = 40, lleno }) {
  const s = useThemedStyles(createStyles);
  const ini = nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
  return (
    <View style={[s.avatar, { width: tamano, height: tamano, borderRadius: tamano / 2 }, lleno && s.avatarLleno]}>
      <Text style={[s.avatarTexto, { fontSize: Math.round(tamano * 0.36) }, lleno && s.avatarTextoLleno]}>{ini}</Text>
    </View>
  );
}

// Botón chico naranja de la barra de arriba («+ Invitar»)
export function BotonBarra({ titulo, onPress, deshabilitado }) {
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} disabled={deshabilitado} accessibilityRole="button"
      style={({ pressed }) => [s.botonBarra, pressed && s.apretado, deshabilitado && { opacity: 0.45 }]}>
      <Text style={s.botonBarraTexto}>{titulo}</Text>
    </Pressable>
  );
}

const createStyles = (c) => StyleSheet.create({
  dato:           { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, paddingHorizontal: 16, backgroundColor: c.surface },
  datoEtiqueta:   { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: c.ink3 },
  datoValor:      { fontFamily: fonts.uiBold, fontSize: 15.5, color: c.ink, marginTop: 3 },
  datoInfo:       { fontFamily: fonts.ui, fontSize: 13, lineHeight: 18, color: c.ink2, marginTop: 6 },
  avatar:         { backgroundColor: c.accentSofter, alignItems: 'center', justifyContent: 'center' },
  avatarLleno:    { backgroundColor: c.accent },
  avatarTexto:    { fontFamily: fonts.uiExtraBold, color: c.accentInk },
  avatarTextoLleno:{ color: c.onAccent },
  botonBarra:     { minHeight: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  botonBarraTexto:{ fontFamily: fonts.uiExtraBold, fontSize: 14, color: c.onAccent },
  interruptor:    { width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: c.lineStrong, justifyContent: 'center' },
  interruptorOn:  { backgroundColor: c.accent },
  perilla:        { width: 26, height: 26, borderRadius: 13, backgroundColor: c.surface, shadowColor: c.sombra, shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  perillaOn:      { alignSelf: 'flex-end' },
  contador:       { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contadorBoton:  { width: 42, height: 38, borderRadius: 10, borderWidth: 1.5, borderColor: c.lineStrong, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  contadorValor:  { minWidth: 36, textAlign: 'center', fontFamily: fonts.display, fontSize: 18, color: c.ink },
  chip:           { minHeight: 38, paddingHorizontal: 15, borderRadius: 19, borderWidth: 1.5, borderColor: c.lineStrong, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  chipOn:         { borderColor: c.accent, backgroundColor: c.accentSofter },
  chipOff:        { borderColor: c.lineSoft, backgroundColor: c.surface2 },
  chipTexto:      { fontFamily: fonts.uiBold, fontSize: 14, color: c.ink },
  chipTextoOn:    { color: c.accentInk },
  chipTextoOff:   { color: c.ink4 },
  tarjeta:        sombraTarjeta(c),
  apretado:       { transform: [{ scale: 0.98 }] },
  recorte:        { borderRadius: 17, overflow: 'hidden' },
  grupoTitulo:    { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginHorizontal: 4, marginBottom: 8 },
  separador:      { borderTopWidth: 1, borderTopColor: c.lineSoft },
  fila:           { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 16, backgroundColor: c.surface },
  icono:          { width: 34, height: 34, borderRadius: 10, backgroundColor: c.accentSofter, alignItems: 'center', justifyContent: 'center' },
  textos:         { flex: 1, minWidth: 0 },
  titulo:         { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink },
  sub:            { fontFamily: fonts.uiSemiBold, fontSize: 13, color: c.ink3, marginTop: 2 },
  valor:          { fontFamily: fonts.uiSemiBold, fontSize: 14.5, color: c.ink3 },
  segmentos:      { flexDirection: 'row', minHeight: 38, padding: 3, borderRadius: 12, backgroundColor: c.surface2 },
  segmento:       { flex: 1, minWidth: 0, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentoOn:     { backgroundColor: c.surface, shadowColor: c.sombra, shadowOpacity: c.sombraOpacidad ? 0.14 : 0, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: c.sombraOpacidad ? 1 : 0, borderWidth: c.sombraOpacidad ? 0 : 1, borderColor: c.line },
  segmentoTexto:  { fontFamily: fonts.uiBold, fontSize: 14, color: c.ink3 },
  segmentoTextoOn:{ fontFamily: fonts.uiExtraBold, color: c.ink },
});
