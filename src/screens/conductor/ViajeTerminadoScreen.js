import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Linking, StyleSheet, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { obtenerViaje } from '../../services/viajesConductor';
import { duracionHoras, km } from '../../utils/fechas';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Boton, Nota, Titulo, Bajada, IsotipoAnimado } from '../../components/ui';
import ChipEstado from '../../components/viaje/ChipEstado';

// Cierre del viaje: las cajas del isotipo se estiban en verde (entregado) y
// el estimado contra lo real en tiempos y distancia. Sin precio (el conductor no lo ve).
export default function ViajeTerminadoScreen({ navigation, route }) {
  const { id } = route.params;
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  // Ancho de columna que crece con el tamaño de letra del teléfono
  const { fontScale } = useWindowDimensions();
  const col = { width: Math.ceil(96 * Math.max(1, fontScale)) };
  const [v, setV] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    obtenerViaje(id).then(setV).catch((err) => setError(mensajeDeError(err, 'No pudimos cargar el resumen.')));
  }, [id]);

  const volver = () => navigation.navigate('Pestanas', { screen: 'Viajes' });

  if (!v) {
    return (
      <Pantalla onVolver={volver}>
        {error ? <Nota tipo="error">{error}</Nota> : <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />}
      </Pantalla>
    );
  }

  // Quién lo cerró (Tarea 5): el conductor con «Salir», la empresa o el cierre automático
  const cierre = v.cierre?.cerrado_por ?? v.cerrado_por;
  const e = v.estimado ?? {};
  const r = v.real ?? {};
  const filas = [
    ['Manejo', duracionHoras(e.manejo_horas), duracionHoras(r.manejo_horas)],
    ['Carga y descarga', duracionHoras(e.peon_horas), duracionHoras(r.peon_horas)],
    ['Distancia', km(e.distancia_km), km(r.distancia_km)],
    ['Total', duracionHoras(e.total_horas), duracionHoras(r.total_horas)],
  ];

  return (
    <Pantalla
      onVolver={volver}
      pie={
        <>
          <Boton titulo="Ver mis viajes" onPress={volver} />
          {v.remito_url ? (
            <Boton titulo="Ver remito" variante="borde" onPress={() => Linking.openURL(v.remito_url).catch(() => {})}
              icono={<MaterialCommunityIcons name="file-document-outline" size={18} color={colors.ink} />} />
          ) : null}
        </>
      }
    >
      <View style={{ marginTop: 28, marginBottom: 20 }}>
        <IsotipoAnimado size={64} color={colors.success} />
      </View>
      <ChipEstado estado={v.estado} />
      <Titulo style={{ marginTop: 10 }}>Viaje terminado</Titulo>
      <Bajada>VJ-{v.id_viaje} para {v.organizacion?.nombre}.{v.remito_url ? ' Ya tienen el remito.' : ''}</Bajada>
      {cierre === 'ORGANIZACION' ? <Nota>Lo cerró {v.organizacion?.nombre ?? 'la empresa'} porque no tocaste «Salir» en la última parada.</Nota> : null}
      {cierre === 'AUTOMATICO' ? (
        <Nota tipo={v.cierre?.incompleto ? 'aviso' : undefined}>
          Se cerró solo a fin del día{v.cierre?.incompleto ? ', antes de que llegaras a todas las paradas' : ''}.
        </Nota>
      ) : null}
      <View style={s.tabla}>
        <View style={[s.fila, s.cabecera]}>
          <Text style={[s.celda, s.label]} />
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.num, col, s.label]}>Estimado</Text>
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.num, col, s.label]}>Real</Text>
        </View>
        {filas.map(([nombre, est, real], i) => (
          <View key={nombre} style={[s.fila, s.borde]}>
            <Text style={[s.celda, i === filas.length - 1 && s.fuerte]}>{nombre}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.num, col]}>{est}</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[s.num, col, i === filas.length - 1 && s.fuerte]}>{real}</Text>
          </View>
        ))}
      </View>
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  tabla:    { marginTop: 18, borderWidth: 1, borderColor: c.line, borderRadius: 10, backgroundColor: c.surface },
  fila:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  cabecera: { paddingVertical: 8 },
  borde:    { borderTopWidth: 1, borderTopColor: c.line },
  celda:    { flex: 1, fontFamily: fonts.ui, fontSize: 13, color: c.ink },
  num:      { flexShrink: 0, textAlign: 'right', fontFamily: fonts.mono, fontSize: 12.5, color: c.ink },
  label:    { fontFamily: fonts.uiSemiBold, fontSize: 11.5, letterSpacing: 0.7, textTransform: 'uppercase', color: c.ink3 },
  fuerte:   { fontFamily: fonts.uiBold },
});
