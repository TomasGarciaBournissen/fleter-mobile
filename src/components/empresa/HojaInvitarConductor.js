import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { crearInvitacion } from '../../services/empresa';
import { mensajeDeError } from '../../utils/errores';
import { HojaInferior, Boton, Nota } from '../ui';

// Horas que faltan para que venza el código, redondeadas («vence en 72 h»)
export function venceEn(fecha) {
  const h = Math.max(1, Math.round((new Date(fecha) - Date.now()) / 3600000));
  return `${h} h`;
}

// Tarjeta del código de invitación: grande, en mono, sobre naranja suave
export function TarjetaCodigo({ codigo, pie }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={s.codigo} accessible accessibilityLabel={`Código ${codigo.split('').join(' ')}`}>
      <Text style={s.codigoTexto} selectable adjustsFontSizeToFit numberOfLines={1}>{codigo}</Text>
      {pie ? <Text style={s.codigoPie}>{pie}</Text> : null}
    </View>
  );
}

// «+ Invitar» de Conductores (diseño de celular dic-2026): hoja que sube desde
// abajo con el código para el conductor. El backend guarda solo un hash, así
// que el código se ve una única vez: al cerrar la hoja, para verlo hay que
// generar otro.
export default function HojaInvitarConductor({ visible, idOrg, onCerrar }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const [inv, setInv] = useState(null);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setInv(null); setError(''); setCopiado(false);
    crearInvitacion(idOrg, 'CHOFER').then(setInv).catch((e) => setError(mensajeDeError(e, 'No pudimos generar el código. Probá de nuevo en unos minutos.')));
  }, [visible, idOrg]);

  const copiar = async () => {
    await Clipboard.setStringAsync(inv.codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <HojaInferior visible={visible} titulo="Invitá a un conductor" onCerrar={() => onCerrar(!!inv)}
      bajada="Pasale este código. Lo carga en la app de Fleter, al crear su cuenta o en «Mis empresas».">
      {error ? <Nota tipo="error" style={{ marginTop: 0 }}>{error}</Nota> : null}
      {!inv && !error ? <ActivityIndicator color={colors.accent} style={{ marginVertical: 30 }} /> : null}
      {inv ? <TarjetaCodigo codigo={inv.codigo} pie={`Sirve una vez y vence en ${venceEn(inv.fecha_vencimiento)}`} /> : null}
      <View style={s.botones}>
        <Boton titulo={copiado ? 'Copiado' : 'Copiar código'} deshabilitado={!inv} onPress={copiar} />
        <Boton titulo="Listo" variante="borde" onPress={() => onCerrar(!!inv)} />
      </View>
    </HojaInferior>
  );
}

const createStyles = (c) => StyleSheet.create({
  codigo:      { borderRadius: 16, backgroundColor: c.accentSofter, paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center' },
  codigoTexto: { fontFamily: fonts.monoMedium, fontSize: 32, letterSpacing: 5, color: c.ink },
  codigoPie:   { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: c.accentInk, marginTop: 6, textAlign: 'center' },
  botones:     { gap: 10, marginTop: 16 },
});
