import React, { useCallback, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { listarLugares } from '../../services/empresa';
import { mensajeDeError } from '../../utils/errores';
import { MOTIVO_SUSPENDIDA } from '../../utils/suscripcion';
import { Pantalla, Grupo, FilaGrupo, Vacio, Nota } from '../../components/ui';

// Ícono de pin en un cuadrado naranja suave
export function IconoLugar() {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  return <View style={s.pin}><MaterialCommunityIcons name="map-marker-outline" size={18} color={colors.accentInk} /></View>;
}

// Lugares guardados (diseño de celular dic-2026): «Agregar un lugar» arriba y
// la lista agrupada; cada fila abre su detalle. Después de guardar uno nuevo,
// el cartel verde y la marca «Nuevo».
export default function LugaresScreen({ navigation, route }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { idOrg, puede, suspendida } = useEmpresa();
  const [lugares, setLugares] = useState(null);
  const [error, setError] = useState('');
  const guardado = route.params?.guardado ?? null; // { id_lugar, nombre }
  const edita = puede('GESTIONAR_VIAJES');

  useFocusEffect(useCallback(() => {
    listarLugares(idOrg).then((l) => { setLugares(l); setError(''); }).catch((e) => setError(mensajeDeError(e, 'No pudimos cargar los lugares.')));
  }, [idOrg]));

  // El recién guardado va primero
  const orden = (lugares ?? []).slice().sort((a, b) => (b.id_lugar === guardado?.id_lugar) - (a.id_lugar === guardado?.id_lugar));

  return (
    <Pantalla titulo="Lugares guardados" onVolver={() => navigation.goBack()}>
      {guardado ? <View style={s.cartel}><Text style={s.cartelTexto}>Guardaste «{guardado.nombre}»</Text></View> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}

      {edita ? (
        <Grupo style={s.grupo}>
          <FilaGrupo acento titulo="Agregar un lugar" onPress={() => navigation.navigate('Lugar', {})}
            izquierda={<View style={s.mas}><MaterialCommunityIcons name="plus" size={20} color={colors.onAccent} /></View>} />
        </Grupo>
      ) : null}
      {edita && suspendida ? <Nota>{MOTIVO_SUSPENDIDA}</Nota> : null}

      {lugares === null && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}
      {lugares && !lugares.length ? (
        <Vacio icono="map-marker-outline" titulo="Todavía no guardaste lugares" texto="Guardá el depósito o un cliente frecuente para no cargar la dirección cada vez." />
      ) : null}

      {orden.length ? (
        <Grupo titulo={`Tus lugares (${orden.length})`} style={s.grupo}>
          {orden.map((l) => (
            <FilaGrupo key={l.id_lugar} izquierda={<IconoLugar />} titulo={l.nombre} sub={l.direccion}
              valor={l.id_lugar === guardado?.id_lugar ? 'Nuevo' : null}
              onPress={() => navigation.navigate('Lugar', { lugar: l })} />
          ))}
        </Grupo>
      ) : null}
      {lugares?.length ? <Text style={s.pie}>Al asignar un viaje, el origen, el destino y las paradas se eligen de esta lista.</Text> : null}
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  grupo:       { marginTop: 16 },
  pin:         { width: 34, height: 34, borderRadius: 10, backgroundColor: c.accentSofter, alignItems: 'center', justifyContent: 'center' },
  mas:         { width: 34, height: 34, borderRadius: 10, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  cartel:      { marginTop: 8, borderRadius: 14, backgroundColor: c.successSoft, paddingVertical: 12, paddingHorizontal: 14 },
  cartelTexto: { fontFamily: fonts.uiBold, fontSize: 14, color: c.successInk },
  pie:         { fontFamily: fonts.ui, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 12, marginHorizontal: 4 },
});
