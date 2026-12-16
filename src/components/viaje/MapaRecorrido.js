import React, { useMemo, useRef, useEffect, useState } from 'react';
import { View, Pressable, Modal, StatusBar, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { sombraTarjeta } from '../../theme';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from '../MapViewWrapper';
import { useMiUbicacion } from '../../services/ubicacion';

const MARGEN = { top: 60, right: 60, bottom: 60, left: 60 };

// Mapa del recorrido con los marcadores del DS: origen naranja, paradas gris,
// destino cuadrado tinta y la posición del conductor en azul. Usa la ruta
// planeada del backend si viene; si no, une las paradas en orden.
//
// Botones arriba a la derecha (`controles`, por defecto prendidos):
// - Maximizar: abre el mismo mapa en pantalla completa (y ahí, achicar).
// - Centrar en el conductor: con `posicion`, o con `seguible` (viaje en curso)
//   aunque la posición todavía no haya llegado (ahí se ve apagado). Sigue al
//   camioncito en cada actualización; tocarlo de nuevo vuelve a todo el recorrido.
// `quien` dice de quién es el punto azul para el lector de pantalla.
// Solo un mapa sin paradas (por ejemplo, al empezar a pedir un viaje) se centra
// donde está la persona que usa la app y muestra su punto azul
// (services/ubicacion: GPS o, sin permiso, aproximada por la IP).
export default function MapaRecorrido({ paradas = [], rutaPlaneada, posicion, alto = 200, style, controles = true, quien = 'el conductor', seguible = false }) {
  const { colors } = useTheme();
  const [grande, setGrande] = useState(false);
  const [siguiendo, setSiguiendo] = useState(false);

  const puntos = useMemo(
    () => paradas.filter((p) => p.latitud != null).map((p) => ({ latitude: Number(p.latitud), longitude: Number(p.longitud) })),
    [paradas],
  );
  const linea = useMemo(() => {
    const coords = rutaPlaneada?.coordinates ?? rutaPlaneada;
    if (Array.isArray(coords) && coords.length > 1) {
      return coords.map((c) => (Array.isArray(c) ? { latitude: c[1], longitude: c[0] } : { latitude: c.lat ?? c.latitude, longitude: c.lng ?? c.longitude }));
    }
    return puntos;
  }, [rutaPlaneada, puntos]);

  // Sin posición no hay a quién seguir
  useEffect(() => { if (!posicion) setSiguiendo(false); }, [posicion]);

  const props = { puntos, linea, posicion, siguiendo, controles, quien, setSiguiendo, seguible };

  return (
    <View style={[s.caja, { height: alto, borderColor: colors.line, backgroundColor: colors.surface2 }, style]}>
      <Mapa {...props} grande={false} onTamano={() => setGrande(true)} />
      {controles ? (
        <Modal visible={grande} animationType="slide" onRequestClose={() => setGrande(false)} statusBarTranslucent>
          <View style={{ flex: 1, backgroundColor: colors.surface2 }}>
            <StatusBar barStyle={colors.barStyle} />
            <Mapa {...props} grande onTamano={() => setGrande(false)} />
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

function Mapa({ puntos, linea, posicion, siguiendo, setSiguiendo, controles, quien, seguible, grande, onTamano }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const ref = useRef(null);
  const yo = useMiUbicacion();

  // Encuadre: todo el recorrido, o el conductor si se lo está siguiendo, o
  // (sin nada que mostrar) donde está la persona
  useEffect(() => {
    const mapa = ref.current;
    if (!mapa) return;
    if (siguiendo && posicion && mapa.animateCamera) {
      mapa.animateCamera({ center: posicion, zoom: 16 }, { duration: 400 });
      return;
    }
    const todos = posicion ? [...puntos, posicion] : puntos;
    if (todos.length && mapa.fitToCoordinates) mapa.fitToCoordinates(todos, { edgePadding: MARGEN, animated: true });
    else if (!todos.length && yo && mapa.animateCamera) mapa.animateCamera({ center: yo, zoom: yo.fuente === 'gps' ? 14 : 11 }, { duration: 400 });
  }, [puntos, posicion, siguiendo, yo]);

  return (
    <>
      <MapView ref={ref} style={StyleSheet.absoluteFill} provider={PROVIDER_GOOGLE}
        // El punto azul propio, solo si no hay otro (el del conductor) y hay GPS
        showsUserLocation={!posicion && !puntos.length && yo?.fuente === 'gps'} showsMyLocationButton={false} toolbarEnabled={false}
        // Si mueve el mapa con el dedo deja de seguir al conductor
        onPanDrag={() => { if (siguiendo) setSiguiendo(false); }}>
        {linea.length > 1 ? <Polyline coordinates={linea} strokeColor={colors.accent} strokeWidth={4} /> : null}
        {puntos.map((p, i) => (
          <Marker key={i} coordinate={p} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={false}>
            <View style={[
              s.marca,
              i === 0 ? { backgroundColor: colors.accent, borderRadius: 7 }
                : i === puntos.length - 1 ? { backgroundColor: colors.ink, borderRadius: 2 }
                : { backgroundColor: colors.ink3, borderRadius: 7 },
              { borderColor: colors.surface },
            ]} />
          </Marker>
        ))}
        {posicion ? (
          <MarcaConductor coordinate={posicion}>
            <Camioncito />
          </MarcaConductor>
        ) : null}
      </MapView>
      {controles ? (
        <View style={[s.botones, grande && { top: insets.top + 12, right: 16 }]}>
          <BotonMapa icono={grande ? 'arrow-collapse' : 'arrow-expand'} etiqueta={grande ? 'Achicar el mapa' : 'Agrandar el mapa'} onPress={onTamano} />
          {posicion || seguible ? (
            <BotonMapa
              icono={siguiendo ? 'map-marker-path' : 'crosshairs-gps'}
              etiqueta={!posicion ? `Todavía no llegó la ubicación de ${quien}` : siguiendo ? 'Ver todo el recorrido' : `Centrar en ${quien}`}
              activo={siguiendo}
              deshabilitado={!posicion}
              onPress={() => setSiguiendo(!siguiendo)}
            />
          ) : null}
        </View>
      ) : null}
    </>
  );
}

function BotonMapa({ icono, etiqueta, onPress, activo, deshabilitado }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={deshabilitado} accessibilityRole="button" accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: !!deshabilitado }} hitSlop={4}
      style={({ pressed }) => [sombraTarjeta(colors), s.boton, pressed && { transform: [{ scale: 0.94 }] }]}>
      <MaterialCommunityIcons name={icono} size={22} color={deshabilitado ? colors.ink4 : activo ? colors.info : colors.ink} />
    </Pressable>
  );
}

// El conductor en el mapa: un camioncito en un círculo azul. El ícono es una
// fuente, así que el marcador se redibuja un momento al aparecer (si no, en
// iOS y Android queda vacío) y después deja de seguir cambios.
function MarcaConductor({ coordinate, children }) {
  const [redibujar, setRedibujar] = useState(true);
  useEffect(() => { const t = setTimeout(() => setRedibujar(false), 800); return () => clearTimeout(t); }, []);
  return (
    <Marker coordinate={coordinate} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={redibujar}>
      {children}
    </Marker>
  );
}

function Camioncito() {
  const { colors } = useTheme();
  return (
    <View style={[s.camion, { backgroundColor: colors.info, borderColor: colors.surface }]}>
      <MaterialCommunityIcons name="truck" size={16} color={colors.surface} />
    </View>
  );
}

const s = StyleSheet.create({
  caja:    { borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
  marca:   { width: 14, height: 14, borderWidth: 2 },
  camion:  { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  botones: { position: 'absolute', top: 10, right: 10, gap: 8 },
  boton:   { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
