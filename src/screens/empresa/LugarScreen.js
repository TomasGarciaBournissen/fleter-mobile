import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { guardarLugar, borrarLugar } from '../../services/empresa';
import { mensajeDeError } from '../../utils/errores';
import { MOTIVO_SUSPENDIDA } from '../../utils/suscripcion';
import { Pantalla, Campo, Boton, Nota, HojaInferior, Grupo, FilaGrupo, FilaDato, ChipOpcion } from '../../components/ui';
import MapaRecorrido from '../../components/viaje/MapaRecorrido';
import HojaParada from '../../components/empresa/HojaParada';

const SUGERENCIAS = ['Depósito', 'Sucursal', 'Cliente', 'Taller', 'Oficina'];
const INFO_NOMBRE = 'El nombre es solo para tu empresa. El conductor ve únicamente la dirección.';

// «Av. Cabildo 2100, Belgrano, CABA» → ['Av. Cabildo 2100', 'Belgrano, CABA']
const partir = (direccion = '') => {
  const [calle, ...resto] = direccion.split(',');
  return [calle.trim(), resto.join(',').trim()];
};
const nombreRepetido = (msg) => (/ya existe un lugar/i.test(msg) ? 'Ya tenés un lugar con ese nombre. Usá otro.' : msg);

// Un lugar guardado (diseño de celular dic-2026).
// Sin `lugar`: alta en dos pasos, buscar la dirección y ponerle nombre.
// Con `lugar`: el detalle con el mapa; tocar el nombre o la dirección los
// cambia, y abajo «Borrar este lugar» (lógico: los viajes que lo usan no cambian).
export default function LugarScreen({ navigation, route }) {
  const lugar = route.params?.lugar ?? null;
  const s = useThemedStyles(createStyles);
  const { idOrg, suspendida, puede } = useEmpresa();
  const edita = puede('GESTIONAR_VIAJES');
  const [actual, setActual] = useState(lugar);
  const [ubicacion, setUbicacion] = useState(null); // alta: la dirección elegida
  const [nombre, setNombre] = useState('');
  const [hoja, setHoja] = useState(lugar ? null : 'direccion'); // 'direccion' | 'nombre' | 'borrar'
  const [accion, setAccion] = useState(null);
  const [error, setError] = useState('');

  const punto = actual ?? ubicacion;
  const paradas = punto ? [{ latitud: punto.lat, longitud: punto.lng, tipo: 'ORIGEN' }] : [];

  // Alta
  const crear = async () => {
    setError(''); setAccion('guardar');
    try {
      const l = await guardarLugar(idOrg, null, { nombre, ...ubicacion });
      navigation.navigate('Lugares', { guardado: { id_lugar: l?.id_lugar, nombre: nombre.trim() } });
    } catch (e) {
      setError(nombreRepetido(mensajeDeError(e, 'No pudimos guardar el lugar. Probá de nuevo.')));
    } finally {
      setAccion(null);
    }
  };

  // Detalle: cambiar el nombre o la dirección
  const cambiar = async (cambios) => {
    setError(''); setAccion('guardar');
    try {
      const datos = { nombre: actual.nombre, direccion: actual.direccion, lat: Number(actual.lat), lng: Number(actual.lng), ...cambios };
      const l = await guardarLugar(idOrg, actual.id_lugar, datos);
      setActual({ ...actual, ...datos, ...(l ?? {}) });
      setHoja(null);
    } catch (e) {
      setError(nombreRepetido(mensajeDeError(e, 'No pudimos guardar el cambio. Probá de nuevo.')));
    } finally {
      setAccion(null);
    }
  };

  const borrar = async () => {
    setAccion('borrar');
    try {
      await borrarLugar(idOrg, actual.id_lugar);
      setHoja(null);
      navigation.goBack();
    } catch (e) {
      setHoja(null);
      setError(mensajeDeError(e));
    } finally {
      setAccion(null);
    }
  };

  const hojaDireccion = (
    <HojaParada visible={hoja === 'direccion'} titulo={actual ? 'Cambiar la dirección' : 'Agregar un lugar'}
      onElegir={(u) => {
        if (actual) { cambiar({ direccion: u.direccion, lat: u.lat, lng: u.lng }); return; }
        setUbicacion(u); setHoja(null);
      }}
      onCerrar={() => { setHoja(null); if (!actual && !ubicacion) navigation.goBack(); }} />
  );

  // ── Alta: «Ponele un nombre» ──
  if (!actual) {
    const [calle, zona] = partir(ubicacion?.direccion);
    const motivo = suspendida ? MOTIVO_SUSPENDIDA : !nombre.trim() ? 'Ponele un nombre al lugar.' : null;
    return (
      <Pantalla titulo="Ponele un nombre" onVolver={() => navigation.goBack()}
        pie={ubicacion ? <Boton titulo="Guardar lugar" onPress={crear} cargando={accion === 'guardar'} deshabilitado={!!motivo} motivo={motivo} /> : null}>
        {ubicacion ? (
          <>
            <MapaRecorrido paradas={paradas} alto={170} style={s.mapa} />
            <Text style={s.calle}>{calle}</Text>
            {zona ? <Text style={s.zona}>{zona}</Text> : null}
            <Text style={s.etiqueta}>Nombre del lugar</Text>
            <Campo value={nombre} onChangeText={setNombre} maxLength={80} placeholder="Ej.: Depósito Norte" accessibilityLabel="Nombre del lugar" style={{ marginTop: 0 }} />
            <View style={s.chips}>
              {SUGERENCIAS.map((t) => <ChipOpcion key={t} titulo={t} activo={nombre === t} onPress={() => setNombre(t)} />)}
            </View>
            <Nota>{INFO_NOMBRE}</Nota>
            <Boton titulo="Cambiar la dirección" variante="fantasma" onPress={() => setHoja('direccion')} />
            {error ? <Nota tipo="error">{error}</Nota> : null}
          </>
        ) : null}
        {hojaDireccion}
      </Pantalla>
    );
  }

  // ── Detalle ──
  const [calle, zona] = partir(actual.direccion);
  return (
    <Pantalla titulo={actual.nombre} onVolver={() => navigation.goBack()}>
      <MapaRecorrido paradas={paradas} alto={180} style={s.mapa} />
      <Grupo style={s.grupo}>
        <FilaDato etiqueta="Nombre" valor={actual.nombre} info={INFO_NOMBRE}
          onPress={edita && !suspendida ? () => { setNombre(actual.nombre); setHoja('nombre'); } : undefined} />
        <FilaDato etiqueta="Dirección" valor={calle} onPress={edita && !suspendida ? () => setHoja('direccion') : undefined} />
        {zona ? <FilaDato etiqueta="Zona" valor={zona} /> : null}
      </Grupo>
      {edita && suspendida ? <Nota>{MOTIVO_SUSPENDIDA}</Nota> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}

      {edita ? (
        <Grupo style={s.grupo}>
          <FilaGrupo peligro chevron={false} titulo="Borrar este lugar" sub="Los viajes que ya lo usan no cambian" onPress={() => setHoja('borrar')} />
        </Grupo>
      ) : null}

      {hojaDireccion}
      <HojaInferior visible={hoja === 'nombre'} titulo="Cambiar el nombre" onCerrar={() => setHoja(null)}>
        <Campo value={nombre} onChangeText={setNombre} maxLength={80} autoFocus accessibilityLabel="Nombre del lugar" style={{ marginTop: 0 }} />
        <View style={s.botones}>
          <Boton titulo="Guardar" cargando={accion === 'guardar'} deshabilitado={!nombre.trim() || nombre.trim() === actual.nombre}
            motivo={!nombre.trim() ? 'Ponele un nombre al lugar.' : 'No cambiaste el nombre.'} onPress={() => cambiar({ nombre })} />
          <Boton titulo="Cancelar" variante="borde" onPress={() => setHoja(null)} />
        </View>
      </HojaInferior>
      <HojaInferior visible={hoja === 'borrar'} titulo={`¿Borrar ${actual.nombre}?`}
        bajada="Deja de aparecer al asignar viajes. Los viajes y las series que ya lo usan no cambian." onCerrar={() => setHoja(null)}>
        <View style={s.botones}>
          <Boton titulo="Borrar" variante="peligroLleno" cargando={accion === 'borrar'} onPress={borrar} />
          <Boton titulo="Cancelar" variante="borde" onPress={() => setHoja(null)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  mapa:     { marginTop: 8, borderRadius: 18 },
  grupo:    { marginTop: 18 },
  calle:    { fontFamily: fonts.uiExtraBold, fontSize: 17, color: c.ink, marginTop: 16 },
  zona:     { fontFamily: fonts.uiSemiBold, fontSize: 14, color: c.ink3, marginTop: 2 },
  etiqueta: { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginTop: 20, marginBottom: 8 },
  chips:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  botones:  { gap: 10, marginTop: 14 },
});
