import React, { useCallback, useState } from 'react';
import { View, Text, Linking, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { desvincularConductor, previaDesvinculacion } from '../../services/empresa';
import { listarSeries } from '../../services/viajesEmpresa';
import { TIPOS_VEHICULO } from '../../services/vehiculos';
import { EN_CURSO, FINALES } from '../../utils/estados';
import { fechaMedia } from '../../utils/fechas';
import { formatearPatente, formatearTelefono } from '../../utils/formularios';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Grupo, FilaGrupo, FilaDato, AvatarIniciales, Pastilla, Nota, Boton, HojaInferior } from '../../components/ui';
import { textoCondiciones } from '../../components/viaje/DatosViaje';
import { nombreConductor } from '../../components/empresa/TarjetaViajeEmpresa';

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// Un conductor de la empresa: cómo contactarlo, sus vehículos y sus viajes
// por hacer. Antes de desvincular se pide la vista previa al backend
// (GET /choferes/:id/desvinculacion): qué viajes se cancelan y qué series se
// borran. Con un viaje en curso no se puede (409): la hoja lo dice y lleva al
// viaje. Un backend sin vista previa (producción hasta que se pase) cancela
// también el viaje en curso: ahí se avisa con lo que la app ya sabe.
export default function ConductorScreen({ navigation, route }) {
  const { conductor: c } = route.params;
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { idOrg, viajes, recargar, puede } = useEmpresa();
  const [series, setSeries] = useState([]);
  const [hoja, setHoja] = useState(false);
  const [previa, setPrevia] = useState(undefined); // undefined = cargando, null = sin vista previa
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    listarSeries(idOrg, { estado: 'ACTIVA' }).then((l) => setSeries(l.filter((x) => x.conductor?.id_conductor === c.id_conductor))).catch(() => {});
  }, [idOrg, c.id_conductor]));

  const suyos = (viajes ?? []).filter((v) => v.conductor?.id_conductor === c.id_conductor && !FINALES.includes(v.estado))
    .sort((a, b) => new Date(a.fecha_programada) - new Date(b.fecha_programada));
  const enCurso = suyos.find((v) => EN_CURSO.includes(v.estado));

  const abrirHoja = () => {
    setHoja(true);
    setPrevia(undefined);
    previaDesvinculacion(idOrg, c.id_conductor).then(setPrevia).catch(() => setPrevia(null));
  };

  const desvincular = async () => {
    setCargando(true);
    try {
      await desvincularConductor(idOrg, c.id_conductor);
      await recargar();
      setHoja(false);
      navigation.goBack();
    } catch (e) {
      setHoja(false);
      setError(mensajeDeError(e, 'No pudimos desvincularlo. Probá de nuevo.'));
    } finally {
      setCargando(false);
    }
  };

  const bloqueo = previa?.en_curso ?? null; // id del viaje en curso: no se puede desvincular
  const aCancelar = previa ? previa.viajes_a_cancelar?.length ?? 0 : suyos.length;
  const aBorrar = previa ? previa.series_a_borrar?.length ?? 0 : series.length;
  const efectos = [
    aCancelar ? `se cancelan sus ${plural(aCancelar, 'viaje', 'viajes')} por hacer${!previa && enCurso ? ', incluido el que está haciendo ahora' : ''}` : null,
    aBorrar ? `se borran sus ${plural(aBorrar, 'viaje repetido', 'viajes repetidos')}` : null,
  ].filter(Boolean);

  const nombre = nombreConductor(c);
  return (
    <Pantalla titulo={nombre} onVolver={() => navigation.goBack()}>
      <View style={s.cabeza}>
        <AvatarIniciales nombre={nombre} tamano={84} />
        <Text style={s.nombre}>{nombre}</Text>
        <View style={s.fila}>{enCurso ? <Pastilla tipo="acento" texto="En viaje" /> : <Pastilla tipo="ok" texto="Libre" />}</View>
      </View>

      <Grupo titulo="Datos" style={s.grupo}>
        <FilaDato etiqueta="Teléfono" valor={c.telefono ? formatearTelefono(c.telefono) : 'Sin teléfono'}
          onPress={c.telefono ? () => Linking.openURL(`tel:${c.telefono}`) : undefined}
          derecha={c.telefono ? <MaterialCommunityIcons name="phone-outline" size={20} color={colors.accentInk} /> : null} chevron={false} />
        {c.fecha_alta ? <FilaDato etiqueta="Vinculado desde" valor={fechaMedia(c.fecha_alta)} /> : null}
        <FilaDato etiqueta="Viajes por hacer con tu empresa" valor={String(suyos.length)} />
      </Grupo>

      <Grupo titulo={`Vehículos (${c.vehiculos?.length ?? 0})`} style={s.grupo}>
        {(c.vehiculos ?? []).map((veh) => {
          const tipo = TIPOS_VEHICULO.find((t) => t.id === veh.tipo_vehiculo)?.titulo ?? veh.tipo_vehiculo ?? 'Vehículo';
          const conds = veh.condiciones?.length ? textoCondiciones(veh.condiciones) : null;
          return (
            <FilaGrupo key={veh.id_vehiculo} chevron={false} izquierda={<Patente valor={veh.patente} />}
              titulo={[veh.marca, veh.modelo, veh.anio].filter(Boolean).join(' ')} sub={[tipo, conds].filter(Boolean).join(' · ')} />
          );
        })}
        {!c.vehiculos?.length ? <FilaGrupo chevron={false} titulo="Sin vehículos cargados" sub="No se le pueden asignar viajes hasta que cargue uno en su app." /> : null}
      </Grupo>


      {puede('CHOFERES') ? (
        <Grupo style={s.grupo}>
          <FilaGrupo peligro chevron={false} titulo={`Desvincular a ${c.nombre}`} onPress={abrirHoja}
            sub="Se cancelan sus viajes pendientes con tu empresa y se borran sus series." />
        </Grupo>
      ) : null}

      {error ? <Nota tipo="error">{error}</Nota> : null}

      <HojaInferior
        visible={hoja}
        titulo={previa === undefined ? `Desvincular a ${c.nombre}` : bloqueo ? `${c.nombre} está haciendo un viaje` : `¿Desvincular a ${c.nombre}?`}
        bajada={previa === undefined ? 'Revisando qué viajes se cancelan…'
          : bloqueo ? `Está haciendo VJ-${bloqueo} ahora. Lo podés desvincular cuando lo termine o si cancelás ese viaje.`
            : efectos.length
              ? `Deja de trabajar con tu empresa: ${efectos.join(' y ')}. Le llega el aviso al instante. Puede volver más adelante con un código nuevo.`
              : 'Deja de trabajar con tu empresa. No tiene viajes por hacer. Puede volver más adelante con un código nuevo.'}
        onCerrar={() => setHoja(false)}
      >
        {previa === null && enCurso ? <Nota tipo="aviso" style={{ marginTop: 0 }}>{c.nombre} está haciendo VJ-{enCurso.id_viaje} ahora: se corta donde está.</Nota> : null}
        <View style={{ gap: 10 }}>
          {bloqueo ? (
            <Boton titulo={`Ver VJ-${bloqueo}`} onPress={() => { setHoja(false); navigation.navigate('Viaje', { id: bloqueo }); }} />
          ) : (
            <Boton titulo="Desvincular" variante="peligroLleno" cargando={cargando || previa === undefined} onPress={desvincular} />
          )}
          <Boton titulo="Cancelar" variante="borde" onPress={() => setHoja(false)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

// Patente con la franja de arriba, como la chapa del Mercosur
function Patente({ valor }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={s.patente}>
      <View style={s.patenteFranja} />
      <Text style={s.patenteTexto}>{formatearPatente(valor)}</Text>
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  cabeza:        { alignItems: 'center', gap: 8, marginTop: 8 },
  nombre:        { fontFamily: fonts.display, fontSize: 24, letterSpacing: -0.4, color: c.ink, textAlign: 'center' },
  grupo:         { marginTop: 22 },
  fila:          { flexDirection: 'row' },
  patente:       { minWidth: 92, borderWidth: 1.5, borderColor: c.ink, borderRadius: 6, overflow: 'hidden', backgroundColor: c.surface, alignItems: 'center' },
  patenteFranja: { alignSelf: 'stretch', height: 5, backgroundColor: c.info },
  patenteTexto:  { fontFamily: fonts.monoMedium, fontSize: 14, letterSpacing: 1.4, color: c.ink, paddingHorizontal: 8, paddingVertical: 3 },
});
