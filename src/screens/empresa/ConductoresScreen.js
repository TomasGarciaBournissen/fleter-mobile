import React, { useCallback, useState } from 'react';
import { View, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { listarConductores, listarInvitaciones, revocarInvitacion } from '../../services/empresa';
import { TIPOS_VEHICULO } from '../../services/vehiculos';
import { EN_CURSO } from '../../utils/estados';
import { diaCorto, hora } from '../../utils/fechas';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Grupo, FilaGrupo, AvatarIniciales, BotonBarra, ChipOpcion, Pastilla, Vacio, Nota } from '../../components/ui';
import HojaInvitarConductor from '../../components/empresa/HojaInvitarConductor';
import { nombreConductor } from '../../components/empresa/TarjetaViajeEmpresa';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const tipoDe = (veh) => TIPOS_VEHICULO.find((t) => t.id === veh.tipo_vehiculo)?.titulo ?? null;

// «2 vehículos · Utilitario, Camión chico»
export function resumenVehiculos(c) {
  const vs = c.vehiculos ?? [];
  if (!vs.length) return 'Sin vehículos cargados';
  const tipos = [...new Set(vs.map(tipoDe).filter(Boolean))];
  return `${plural(vs.length, 'vehículo', 'vehículos')}${tipos.length ? ` · ${tipos.join(', ')}` : ''}`;
}

// Conductores (diseño de celular dic-2026): chips por tipo de vehículo, lista
// agrupada con «En viaje» o «Libre», y «+ Invitar» arriba (hoja con el código).
export default function ConductoresScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { idOrg, viajes, puede } = useEmpresa();
  const [conductores, setConductores] = useState(null);
  const [invitaciones, setInvitaciones] = useState([]);
  const [filtro, setFiltro] = useState('todos');
  const [invitar, setInvitar] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const [c, inv] = await Promise.all([listarConductores(idOrg), listarInvitaciones(idOrg).catch(() => [])]);
      setConductores(c);
      setInvitaciones(inv.filter((i) => i.tipo === 'CHOFER'));
      setError('');
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos cargar los conductores.'));
    }
  }, [idOrg]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const revocar = async (inv) => {
    try {
      await revocarInvitacion(idOrg, inv.id_invitacion);
      await cargar();
    } catch (e) {
      setError(mensajeDeError(e));
    }
  };

  const enViaje = (c) => (viajes ?? []).some((v) => EN_CURSO.includes(v.estado) && v.conductor?.id_conductor === c.id_conductor);
  const tipos = [...new Set((conductores ?? []).flatMap((c) => (c.vehiculos ?? []).map(tipoDe)).filter(Boolean))];
  const filtrados = (conductores ?? []).filter((c) => filtro === 'todos' || (c.vehiculos ?? []).some((v) => tipoDe(v) === filtro));
  const puedeInvitar = puede('CHOFERES');

  return (
    <Pantalla titulo="Conductores" onVolver={() => navigation.goBack()}
      derecha={puedeInvitar ? <BotonBarra titulo="+ Invitar" onPress={() => setInvitar(true)} /> : null}>
      {error ? <Nota tipo="error">{error}</Nota> : null}
      {conductores === null && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}
      {conductores && !conductores.length ? (
        <Vacio icono="account-outline" titulo="Todavía no hay conductores" texto="Tocá «+ Invitar» y pasale el código: lo carga en su app y queda vinculado a la empresa." />
      ) : null}

      {conductores?.length && tipos.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipsScroll} contentContainerStyle={s.chips}>
          <ChipOpcion titulo={`Todos ${conductores.length}`} activo={filtro === 'todos'} onPress={() => setFiltro('todos')} />
          {tipos.map((t) => (
            <ChipOpcion key={t} titulo={`${t} ${conductores.filter((c) => (c.vehiculos ?? []).some((v) => tipoDe(v) === t)).length}`}
              activo={filtro === t} onPress={() => setFiltro(t)} />
          ))}
        </ScrollView>
      ) : null}

      {filtrados.length ? (
        <Grupo style={s.grupo}>
          {filtrados.map((c) => (
            <FilaGrupo key={c.id_conductor} izquierda={<AvatarIniciales nombre={nombreConductor(c)} />} titulo={nombreConductor(c)} sub={resumenVehiculos(c)}
              derecha={enViaje(c) ? <Pastilla tipo="acento" texto="En viaje" /> : <Pastilla tipo="ok" texto="Libre" />}
              onPress={() => navigation.navigate('Conductor', { conductor: c })} />
          ))}
        </Grupo>
      ) : null}

      {invitaciones.length ? (
        <Grupo titulo="Códigos sin usar" style={s.grupo}>
          {invitaciones.map((inv) => (
            <FilaGrupo key={inv.id_invitacion} icono="ticket-outline" titulo="Código de conductor" chevron={false}
              sub={`Vence ${diaCorto(inv.fecha_vencimiento)}, ${hora(inv.fecha_vencimiento)}`}
              derecha={puedeInvitar ? <View style={s.revocar}><Pastilla tipo="error" texto="Revocar" /></View> : null}
              onPress={puedeInvitar ? () => revocar(inv) : undefined} accessibilityLabel="Revocar el código" />
          ))}
        </Grupo>
      ) : null}

      <HojaInvitarConductor visible={invitar} idOrg={idOrg} onCerrar={(generado) => { setInvitar(false); if (generado) cargar(); }} />
    </Pantalla>
  );
}

const createStyles = () => StyleSheet.create({
  chipsScroll: { flexGrow: 0, marginHorizontal: -20, marginTop: 6 },
  chips:       { gap: 8, paddingHorizontal: 20 },
  grupo:       { marginTop: 16 },
  revocar:     { marginLeft: 4 },
});
