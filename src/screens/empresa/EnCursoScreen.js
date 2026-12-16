import React, { useCallback, useState } from 'react';
import { View, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { useSocket } from '../../context/SocketContext';
import { EN_CURSO } from '../../utils/estados';
import { vivoDeEjemplo } from '../../services/viajesEmpresa';
import { Pantalla, Titulo, Meta, Vacio } from '../../components/ui';
import TarjetaViajeEmpresa from '../../components/empresa/TarjetaViajeEmpresa';

// En curso: los viajes que están andando ahora, con su tabla de paradas
// (estimado y real) y la llegada estimada a la próxima, que manda el backend.
export default function EnCursoScreen({ navigation }) {
  const { colors } = useTheme();
  const { viajes, recargar, puede } = useEmpresa();
  const { socket } = useSocket() ?? {};
  const [refrescando, setRefrescando] = useState(false);
  const [etas, setEtas] = useState({});

  useFocusEffect(useCallback(() => { recargar(); }, [recargar]));

  useFocusEffect(useCallback(() => {
    if (!socket) return undefined;
    const h = (d) => setEtas((prev) => ({ ...prev, [d.id_viaje]: d.minutos_restantes }));
    socket.on('eta:actualizar', h);
    return () => socket.off('eta:actualizar', h);
  }, [socket]));

  const refrescar = async () => { setRefrescando(true); await recargar(); setRefrescando(false); };
  const enCurso = (viajes ?? []).filter((v) => EN_CURSO.includes(v.estado))
    .sort((a, b) => new Date(a.fecha_programada) - new Date(b.fecha_programada));

  return (
    <Pantalla edges={['top']} conPestanas refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colors.accent} />}>
      <Titulo style={{ marginTop: 12 }}>En curso</Titulo>
      {enCurso.length ? <Meta style={{ marginTop: 2 }}>{enCurso.length === 1 ? '1 viaje andando ahora' : `${enCurso.length} viajes andando ahora`}</Meta> : null}

      {!puede('VER_VIAJES') ? (
        <Vacio icono="lock-outline" titulo="Todavía no ves los viajes" texto="El dueño de la empresa elige qué puede hacer cada persona del equipo. Pedile el permiso «Ver viajes»." />
      ) : viajes === null ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : enCurso.length ? (
        <View style={s.grupo}>
          {enCurso.map((v) => (
            <TarjetaViajeEmpresa key={v.id_viaje} viaje={v} conTabla eta={etas[v.id_viaje] ?? vivoDeEjemplo(v)?.minutos}
              onPress={() => navigation.navigate('Viaje', { id: v.id_viaje })} />
          ))}
        </View>
      ) : (
        <Vacio icono="navigation-variant-outline" centrado titulo="Ningún viaje andando"
          texto="Cuando un conductor inicie un viaje, lo vas a ver acá con su recorrido y la hora estimada de llegada." />
      )}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  grupo: { gap: 12, marginTop: 16 },
});
