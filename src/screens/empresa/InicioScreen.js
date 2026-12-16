import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { useAuth } from '../../context/AuthContext';
import { fonts } from '../../theme';
import { Pantalla, iniciales } from '../../components/ui';
import Isotipo from '../../components/Isotipo';
import Campanita from '../../components/empresa/Campanita';
import AvisoSuscripcion from '../../components/empresa/AvisoSuscripcion';
import PanelAnalytics from '../../components/empresa/PanelAnalytics';
import ResumenDelDia from '../../components/empresa/ResumenDelDia';

// Saludo que rota, sin género: «Buen día, Joaquín», «Qué bueno verte, …»
function saludo(nombre, ahora = new Date()) {
  const h = ahora.getHours();
  const delMomento = h < 6 || h >= 20 ? 'Buenas noches' : h < 13 ? 'Buen día' : 'Buenas tardes';
  const opciones = [delMomento, 'Hola', 'Qué bueno verte'];
  if (ahora.getDay() === 1) opciones.push('¿Cómo viene la semana');
  const f = opciones[Math.floor(Math.random() * opciones.length)];
  return f.startsWith('¿') ? `${f}, ${nombre}?` : `${f}, ${nombre}`;
}

// Inicio de la empresa (diseño de celular dic-2026). Arriba: saludo, la
// campanita de alertas y el avatar al perfil. Con el permiso ANALYTICS, las
// estadísticas del período; sin él, el resumen del día.
export default function InicioScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { organizacion, recargar, puede } = useEmpresa();
  const { user } = useAuth();
  const [refrescando, setRefrescando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const hola = useMemo(() => saludo(user?.nombre ?? ''), [user?.nombre]);
  const conNumeros = puede('ANALYTICS');

  useFocusEffect(useCallback(() => { recargar(); }, [recargar]));

  const refrescar = async () => {
    setRefrescando(true);
    setRecarga((n) => n + 1);
    await recargar();
    setRefrescando(false);
  };

  return (
    <Pantalla edges={['top']} conPestanas refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.accent} />}>
      <View style={s.cabecera}>
        <Isotipo size={26} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.hola} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">{hola}</Text>
          <Text style={s.empresa} numberOfLines={1}>{organizacion?.nombre}</Text>
        </View>
        {puede('VER_VIAJES') ? <Campanita onPress={() => navigation.navigate('Alertas')} /> : null}
        <Pressable onPress={() => navigation.navigate('MisDatos')} accessibilityRole="button" accessibilityLabel="Tu perfil" style={s.avatar}>
          <Text style={s.avatarTexto}>{iniciales([user?.nombre, user?.apellido].filter(Boolean).join(' '))}</Text>
        </Pressable>
      </View>
      <AvisoSuscripcion style={{ marginTop: 14 }} />

      {conNumeros ? <PanelAnalytics recarga={recarga} /> : <ResumenDelDia />}
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  cabecera:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  hola:        { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.4, color: c.ink },
  empresa:     { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: c.ink3, marginTop: 1 },
  avatar:      { width: 40, height: 40, borderRadius: 20, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontFamily: fonts.uiExtraBold, fontSize: 14, color: c.onAccent },
});
