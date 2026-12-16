import React, { useCallback, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { useSocket } from '../../context/SocketContext';
import { fonts } from '../../theme';
import { EN_CURSO } from '../../utils/estados';
import { pesos } from '../../utils/dinero';
import { vivoDeEjemplo } from '../../services/viajesEmpresa';
import { Seccion, Vacio, Boton } from '../ui';
import TarjetaViajeEmpresa from './TarjetaViajeEmpresa';
import { MOTIVO_SUSPENDIDA } from '../../utils/suscripcion';

const esHoy = (iso) => new Date(iso).toDateString() === new Date().toDateString();
const NO_SUMAN = ['RECHAZADO', 'VENCIDO', 'CANCELADO'];

// El día de un vistazo, para quien no tiene el permiso ANALYTICS: números de
// hoy, los viajes en curso con su tabla de paradas, los próximos y los
// terminados de hoy.
export default function ResumenDelDia() {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const { viajes, puede, suspendida } = useEmpresa();
  const { socket } = useSocket() ?? {};
  const [etas, setEtas] = useState({});

  // Llegada estimada a la próxima parada: la manda el backend cada 30 s
  useFocusEffect(useCallback(() => {
    if (!socket) return undefined;
    const h = (d) => setEtas((prev) => ({ ...prev, [d.id_viaje]: d.minutos_restantes }));
    socket.on('eta:actualizar', h);
    return () => socket.off('eta:actualizar', h);
  }, [socket]));

  const abrir = (v) => navigation.navigate('Viaje', { id: v.id_viaje });
  if (!puede('VER_VIAJES')) {
    return <Vacio icono="lock-outline" titulo="Todavía no ves los viajes" texto="El dueño de la empresa elige qué puede hacer cada persona del equipo. Pedile el permiso «Ver viajes» o «Estadísticas»." />;
  }
  if (viajes === null) return <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />;

  const deHoy = viajes.filter((v) => esHoy(v.fecha_programada));
  const ordenar = (lista) => [...lista].sort((a, b) => new Date(a.fecha_programada) - new Date(b.fecha_programada));
  const enCurso = ordenar(viajes.filter((v) => EN_CURSO.includes(v.estado)));
  const proximos = ordenar(deHoy.filter((v) => ['ASIGNADO', 'CONFIRMADO'].includes(v.estado)));
  const terminados = deHoy.filter((v) => v.estado === 'FINALIZADO');
  // Suma de los precios que ya devolvió el backend para cada viaje del día
  const estimadoDia = deHoy.filter((v) => !NO_SUMAN.includes(v.estado)).reduce((t, v) => t + Number(v.precio_estimado ?? 0), 0);

  return (
    <>
      <View style={s.kpis}>
        <Kpi valor={String(deHoy.filter((v) => !NO_SUMAN.includes(v.estado)).length)} label="viajes hoy" />
        <Kpi valor={String(enCurso.length)} label="en curso" />
        <Kpi valor={pesos(estimadoDia)} label="estimado del día" ancho />
      </View>

      {enCurso.length ? (
        <Seccion titulo="En curso">
          <View style={s.grupo}>
            {enCurso.map((v) => <TarjetaViajeEmpresa key={v.id_viaje} viaje={v} conTabla eta={etas[v.id_viaje] ?? vivoDeEjemplo(v)?.minutos} onPress={() => abrir(v)} />)}
          </View>
        </Seccion>
      ) : null}

      {proximos.length ? (
        <Seccion titulo="Próximos de hoy" nota={`${proximos.length} ${proximos.length === 1 ? 'viaje' : 'viajes'}`}>
          <View style={s.grupo}>{proximos.map((v) => <TarjetaViajeEmpresa key={v.id_viaje} viaje={v} onPress={() => abrir(v)} />)}</View>
        </Seccion>
      ) : null}

      {terminados.length ? (
        <Seccion titulo="Terminados hoy">
          <View style={s.grupo}>{terminados.map((v) => <TarjetaViajeEmpresa key={v.id_viaje} viaje={v} onPress={() => abrir(v)} />)}</View>
        </Seccion>
      ) : null}

      {!enCurso.length && !proximos.length && !terminados.length ? (
        <Vacio icono="calendar-blank-outline" titulo="Hoy no hay viajes" texto={puede('GESTIONAR_VIAJES') ? 'Cargá uno y asignáselo a un conductor: lo vas a poder seguir acá en vivo.' : 'Cuando el equipo cargue uno, lo vas a poder seguir acá en vivo.'}>
          {puede('GESTIONAR_VIAJES') ? <View style={{ marginTop: 18, alignSelf: 'stretch' }}><Boton titulo="Cargar un viaje" deshabilitado={suspendida} motivo={MOTIVO_SUSPENDIDA} onPress={() => navigation.navigate('AsignarViaje')} /></View> : null}
        </Vacio>
      ) : null}
    </>
  );
}

function Kpi({ valor, label, ancho }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={[s.kpi, ancho && { flex: 1.9 }]}>
      <Text style={s.kpiValor} numberOfLines={1} adjustsFontSizeToFit>{valor}</Text>
      <Text style={s.kpiLabel}>{label}</Text>
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  kpis:     { flexDirection: 'row', gap: 8, marginTop: 14 },
  kpi:      { flex: 1, borderWidth: 1, borderColor: c.line, borderRadius: 10, backgroundColor: c.surface, paddingVertical: 10, paddingHorizontal: 12 },
  kpiValor: { fontFamily: fonts.display, fontSize: 20, letterSpacing: -0.4, color: c.ink },
  kpiLabel: { fontFamily: fonts.ui, fontSize: 12, color: c.ink3 },
  grupo:    { gap: 10 },
});
