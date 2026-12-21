import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { listarConductores, listarLugares, listarMiembros } from '../../services/empresa';
import { listarSeries } from '../../services/viajesEmpresa';
import { EN_CURSO } from '../../utils/estados';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pantalla, Tarjeta, Grupo, FilaGrupo, iniciales } from '../../components/ui';
import HojaExportar from '../../components/empresa/HojaExportar';
import Isotipo from '../../components/Isotipo';
import SelectorApariencia from '../../components/SelectorApariencia';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Más (diseño de celular dic-2026): tarjeta de perfil y listas agrupadas con
// lo que no es el día a día. Facturación todavía no existe en la app.
export default function MasScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { user, logout } = useAuth();
  const { idOrg, organizacion, esDueno, puede, sistemaNuevo, viajes } = useEmpresa();
  const ve = puede('VER_VIAJES');
  const conductoresOk = puede('CHOFERES');
  const [cuentas, setCuentas] = useState({});
  const [exportar, setExportar] = useState(false);

  useFocusEffect(useCallback(() => {
    // Solo se pide lo que el permiso deja ver (el resto daría 403)
    const nada = Promise.resolve(undefined);
    Promise.allSettled([conductoresOk ? listarConductores(idOrg) : nada, ve ? listarLugares(idOrg) : nada, ve ? listarSeries(idOrg, { estado: 'ACTIVA' }) : nada, listarMiembros(idOrg)])
      .then(([c, l, se, m]) => setCuentas({
        conductores: c.value, lugares: l.value, series: se.value, miembros: m.value,
      }));
  }, [idOrg, ve, conductoresOk]));

  const enRuta = new Set((viajes ?? []).filter((v) => EN_CURSO.includes(v.estado)).map((v) => v.conductor?.id_conductor));
  const { conductores, lugares, series, miembros } = cuentas;
  const enRutaN = (conductores ?? []).filter((c) => enRuta.has(c.id_conductor)).length;

  const nombreUsuario = [user?.nombre, user?.apellido].filter(Boolean).join(' ');
  const rol = esDueno ? 'Dueño' : 'Equipo';

  return (
    <Pantalla edges={['top']} conPestanas>
      <View style={s.cabecera}>
        <Isotipo size={26} />
        <Text style={s.titulo} accessibilityRole="header">Más</Text>
      </View>

      <Tarjeta onPress={() => navigation.navigate('Perfil')} accessibilityLabel="Ver tu perfil" style={s.perfil}>
        <View style={s.avatar}><Text style={s.avatarTexto}>{iniciales(nombreUsuario)}</Text></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={s.nombre}>{nombreUsuario}</Text>
          <Text style={s.meta}>{organizacion?.nombre}{organizacion?.nombre ? ' · ' : ''}{rol}</Text>
          <Text style={s.verPerfil}>Ver tu perfil</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.chevron} />
      </Tarjeta>

      <Grupo titulo="Viajes" style={s.grupo}>
        {ve ? <FilaGrupo icono="repeat" titulo="Series" valor={series ? (series.length ? plural(series.length, 'activa', 'activas') : 'Ninguna') : ''} onPress={() => navigation.navigate('Series')} /> : null}
        {ve ? <FilaGrupo icono="map-marker-outline" titulo="Lugares guardados" valor={lugares ? String(lugares.length) : ''} onPress={() => navigation.navigate('Lugares')} /> : null}
        {puede('FINANZAS') ? <FilaGrupo icono="package-variant-closed" titulo="Tus productos" onPress={() => navigation.navigate('Productos')} /> : null}
        {ve ? <FilaGrupo icono="microsoft-excel" titulo="Exportar a Excel" onPress={() => setExportar(true)} /> : null}
      </Grupo>

      <Grupo titulo="Tu empresa" style={s.grupo}>
        {conductoresOk ? <FilaGrupo icono="account-outline" titulo="Conductores" onPress={() => navigation.navigate('Conductores')}
          valor={conductores ? `${conductores.length}${enRutaN ? ` · ${enRutaN} en ruta` : ''}` : ''} /> : null}
        <FilaGrupo icono="account-multiple-outline" titulo="Equipo" valor={miembros ? plural(miembros.length, 'miembro', 'miembros') : ''} onPress={() => navigation.navigate('Equipo')} />
        {/* El backend solo le muestra CUIT, razón social y dirección al dueño */}
        {esDueno || !sistemaNuevo ? <FilaGrupo icono="office-building-outline" titulo="Datos de la empresa" onPress={() => navigation.navigate('DatosEmpresa')} /> : null}
      </Grupo>

      <View style={s.grupo}>
        <Text style={s.grupoTitulo}>Apariencia</Text>
        <SelectorApariencia />
      </View>

      <Grupo style={s.grupo}>
        <FilaGrupo titulo="Cerrar sesión" chevron={false} onPress={logout} />
      </Grupo>

      <Text style={s.pie}>Fleter · Tu logística, de punta a punta</Text>
      <HojaExportar visible={exportar} onCerrar={() => setExportar(false)} />
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  cabecera:    { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, marginBottom: 18 },
  titulo:      { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.4, color: c.ink },
  perfil:      { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16 },
  avatar:      { width: 52, height: 52, borderRadius: 26, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontFamily: fonts.uiExtraBold, fontSize: 17, color: c.onAccent },
  nombre:      { fontFamily: fonts.uiExtraBold, fontSize: 17, color: c.ink },
  meta:        { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: c.ink3, marginTop: 2 },
  verPerfil:   { fontFamily: fonts.uiExtraBold, fontSize: 13.5, color: c.accentInk, marginTop: 2 },
  grupo:       { marginTop: 22 },
  grupoTitulo: { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginHorizontal: 4, marginBottom: 8 },
  pie:         { marginTop: 18, textAlign: 'center', fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: c.ink5 },
});
