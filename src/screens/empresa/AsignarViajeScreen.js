import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts, sombraTarjeta } from '../../theme';
import { listarConductores, listarLugares } from '../../services/empresa';
import { estimarViaje, crearViaje } from '../../services/viajesEmpresa';
import { configPublica } from '../../services/configPublica';
import { hora, km, duracionHoras } from '../../utils/fechas';
import { pesos } from '../../utils/dinero';
import { mensajeDeError } from '../../utils/errores';
import { formatearPatente } from '../../utils/formularios';
import { EN_CURSO } from '../../utils/estados';
import { Boton, Campo, Nota, Enlace, Avatar, Vacio, SelectorSegmentado, ChipOpcion, Interruptor, Contador } from '../../components/ui';
import MapaRecorrido from '../../components/viaje/MapaRecorrido';
import { partirDireccion } from '../../components/viaje/Recorrido';
import HojaParada from '../../components/empresa/HojaParada';
import HojaAccesoParada, { textoAcceso } from '../../components/empresa/HojaAccesoParada';
import { aptitud } from '../../components/empresa/HojaConductor';
import { nombreConductor } from '../../components/empresa/TarjetaViajeEmpresa';
import AvisoSuscripcion from '../../components/empresa/AvisoSuscripcion';

// Asignar un viaje en el celular (diseño dic-2026, carpeta «03 Asignar un viaje/
// celular»): el mapa arriba y una hoja abajo, paso por paso, como las apps de
// viajes. Recorrido → Vehículo (con el precio de cada uno) → Conductor → Cuándo
// → Detalles → Revisar. El precio y los tiempos los da el backend
// (`estimar-precio`, uno por tipo de servicio): el teléfono no calcula nada.
// Editar un viaje y programar una serie siguen en NuevoViajeScreen.

const PREGUNTAS = ['¿Por dónde pasa?', '¿Qué vehículo?', '¿Quién lo lleva?', '¿Cuándo sale?', 'Detalles para el conductor', 'Revisá y confirmá'];
const RESUMEN = 5;
// Parte de la pantalla que ocupa el mapa en cada paso (como en las capturas)
const ALTO_MAPA = [0.45, 0.4, 0.46, 0.36, 0.28, 0.26];
const MAX_MOTIVO = 120;
const MAX_INDICACIONES = 440; // 500 del backend, menos lo que suma «Lleva: …»

// Liviano / Mediano / Pesado del diseño ↔ tipo_servicio del precio v3.
// El servicio EQUIPO lleva siempre 2 ayudantes (lo exige el backend).
const VEHICULOS = [
  { id: 'LIVIANO', titulo: 'Liviano', sub: 'Utilitario o furgón', icono: 'van-utility' },
  { id: 'EQUIPO', titulo: 'Mediano', sub: 'Furgón grande con 2 ayudantes', icono: 'truck-outline' },
  { id: 'CAMION', titulo: 'Pesado', sub: 'Camión', icono: 'truck' },
];
const CARGAS = ['Cajas', 'Pallets', 'Bolsas', 'Muebles', 'Electro', 'Otro'];
const CUIDADOS = [
  { id: 'GENERAL', titulo: 'Nada especial' },
  { id: 'FRAGIL', titulo: 'Frágil' },
  { id: 'REFRIGERADA', titulo: 'Refrigerado' },
  { id: 'PELIGROSA', titulo: 'Peligroso' },
];
const DOW = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

const anticipacionMin = () => configPublica().anticipacion_minima_minutos;
const maxParadas = () => configPublica().max_paradas_por_viaje;
// Primer cuarto de hora que el backend acepta, con 15 min de margen
function franjaMinima() {
  const d = new Date(Date.now() + (anticipacionMin() + 15) * 60000);
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0);
  return d;
}
const inicioDia = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const mismoDia = (a, b) => a.toDateString() === b.toDateString();
const ayudantesTexto = (n) => (n === 0 ? 'sin ayudantes' : n === 1 ? '1 ayudante' : `${n} ayudantes`);

// Lugar guardado → parada del formulario, con su acceso por defecto
const desdeLugar = (l) => ({
  id_lugar: l.id_lugar, nombre: l.nombre, direccion: l.direccion, lat: Number(l.lat), lng: Number(l.lng),
  acceso: l.acceso_por_defecto ?? 'PLANTA_BAJA', pisos: l.pisos_por_defecto ?? 0,
});
const operacionPorDefecto = (i, total) => (i === 0 ? 'CARGA' : i === total - 1 ? 'DESCARGA' : 'DESCARGA');

export default function AsignarViajeScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { height: altoPantalla } = useWindowDimensions();
  const { idOrg, organizacion, recargar, puede, suspendida, viajes } = useEmpresa();

  const [paso, setPaso] = useState(0);
  const [desdeResumen, setDesdeResumen] = useState(false);
  // Recorrido: [origen, …paradas en el medio, destino]; null = falta elegir
  const [ps, setPs] = useState([null, null]);
  const [campo, setCampo] = useState(0);           // índice que se está eligiendo (o null)
  const [buscar, setBuscar] = useState(null);      // índice para HojaParada (buscar dirección)
  const [detalle, setDetalle] = useState(null);    // índice para HojaAccesoParada
  const [servicio, setServicio] = useState(null);
  const [ayu, setAyu] = useState(0);
  const [conductor, setConductor] = useState(null);
  const [minimo] = useState(franjaMinima);
  const [dia, setDia] = useState(() => inicioDia(minimo));
  const [tarde, setTarde] = useState(minimo.getHours() >= 12);
  const [horaSel, setHoraSel] = useState(null);    // hora 0–23 (abre los cuartos)
  const [fecha, setFecha] = useState(null);        // Date elegida (hora y cuarto)
  const [motivo, setMotivo] = useState('');
  const [indicaciones, setIndicaciones] = useState('');
  const [carga, setCarga] = useState([]);
  const [bultos, setBultos] = useState(0);
  const [cuidado, setCuidado] = useState('GENERAL');
  const [facturaA, setFacturaA] = useState(!!organizacion?.factura_a_por_defecto);
  const [info, setInfo] = useState(null);          // ⓘ abierto: 'ayudantes' | 'precio'

  const [lugares, setLugares] = useState([]);
  const [conductores, setConductores] = useState(null);
  const [estimaciones, setEstimaciones] = useState({}); // clave → estimación | 'error'
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    listarLugares(idOrg).then(setLugares).catch(() => {});
    listarConductores(idOrg).then(setConductores).catch((e) => setError(mensajeDeError(e)));
  }, [idOrg]);

  const paradas = ps.filter(Boolean);
  const recorridoListo = ps.every(Boolean);
  const hayEscalera = paradas.some((p) => p.acceso === 'ESCALERA');
  // Ayudantes que se mandan por servicio: EQUIPO siempre 2; los otros 0 o 1,
  // y al menos 1 si alguna parada es por escalera
  const ayudantesDe = (serv) => (serv === 'EQUIPO' ? 2 : Math.min(1, Math.max(ayu, hayEscalera ? 1 : 0)));

  // ── Estimaciones: una por servicio, guardadas por clave para no repetir
  // pedidos (el backend limita las consultas de rutas)
  const cuerpo = (serv) => ({
    paradas, fecha_programada: (fecha ?? minimo).toISOString(), tipo_servicio: serv,
    ayudantes: ayudantesDe(serv), factura_a: facturaA,
  });
  const claveDe = (serv) => JSON.stringify(cuerpo(serv));
  const pedidos = useRef(new Set());
  const servicios = paso === 1 || !servicio ? VEHICULOS.map((v) => v.id) : [servicio];
  const claves = recorridoListo ? servicios.map((sv) => [sv, claveDe(sv)]) : [];
  const firma = claves.map(([, k]) => k).join('|');
  useEffect(() => {
    if (!firma) return undefined;
    const t = setTimeout(() => {
      claves.forEach(([sv, k]) => {
        if (estimaciones[k] || pedidos.current.has(k)) return;
        pedidos.current.add(k);
        estimarViaje(idOrg, cuerpo(sv))
          .then((r) => setEstimaciones((e) => ({ ...e, [k]: r })))
          .catch((e) => { setEstimaciones((x) => ({ ...x, [k]: 'error' })); setError(mensajeDeError(e, 'No pudimos calcular el precio. Probá de nuevo en unos segundos.')); })
          .finally(() => pedidos.current.delete(k));
      });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma]);
  const est = (serv) => { const e = recorridoListo && serv ? estimaciones[claveDe(serv)] : null; return e && e !== 'error' ? e : null; };
  const estActual = est(servicio) ?? est('LIVIANO');

  // ── Navegación
  const ir = (n) => { setError(''); setPaso(n); };
  const avanzar = (n) => { if (desdeResumen) { setDesdeResumen(false); ir(RESUMEN); } else ir(n); };
  const anterior = () => { setError(''); setDesdeResumen(false); setPaso((p) => Math.max(0, p - 1)); };
  const abrirPaso = (n) => { setDesdeResumen(true); ir(n); };

  // ── Recorrido
  const siguienteVacio = (lista) => { const i = lista.findIndex((x) => !x); return i === -1 ? null : i; };
  const cambiarRecorrido = (n) => { setPs(n); setCampo(siguienteVacio(n)); };
  const poner = (i, p) => cambiarRecorrido(ps.map((x, j) => (j === i ? { ...p, operacion: x?.operacion ?? operacionPorDefecto(i, ps.length) } : x)));
  const agregarParada = () => { setPs([...ps.slice(0, -1), null, ps[ps.length - 1]]); setCampo(ps.length - 1); };
  const sacarParada = (i) => { cambiarRecorrido(ps.filter((_, j) => j !== i)); setDetalle(null); };
  const etiquetaCampo = (i) => (i === 0 ? 'Origen' : i === ps.length - 1 ? 'Destino' : `Parada ${i}`);
  const preguntaCampo = (i) => (i === 0 ? '¿De dónde sale?' : i === ps.length - 1 ? '¿A dónde va?' : '¿Dónde para?');
  const tituloLista = (i) => (i === 0 ? 'Elegí de dónde sale' : i === ps.length - 1 ? 'Elegí a dónde va' : 'Elegí dónde para');

  // ── Cuándo
  const dias = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = inicioDia(minimo); d.setDate(d.getDate() + i); return d; }), [minimo]);
  const hoy = inicioDia(new Date());
  const enHora = (h, m) => { const d = new Date(dia); d.setHours(h, m, 0, 0); return d; };
  const horaLibre = (h) => enHora(h, 45) >= minimo;
  const elegirCuarto = (m) => { setFecha(enHora(horaSel, m)); avanzar(4); };

  // ── Detalles y confirmación
  const descripcion = () => [indicaciones.trim(), carga.length ? `Lleva: ${carga.map((c) => c.toLowerCase()).join(', ')}.` : ''].filter(Boolean).join('\n');
  const final = est(servicio);
  const confirmar = async () => {
    setError('');
    if (fecha < new Date(Date.now() + anticipacionMin() * 60000)) { setError('Ese horario ya quedó muy cerca. Elegí otro más tarde.'); return; }
    setCreando(true);
    try {
      const v = await crearViaje(idOrg, {
        id_conductor: conductor.id_conductor, fecha_programada: fecha.toISOString(), paradas,
        motivo, descripcion: descripcion(),
        tipo_servicio: servicio, ayudantes: ayudantesDe(servicio), factura_a: facturaA,
        tipo_carga: cuidado, bultos: bultos > 0 ? bultos : undefined,
      });
      await recargar();
      navigation.replace('Viaje', { id: v.id_viaje });
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos asignar el viaje. Probá de nuevo.'));
    } finally {
      setCreando(false);
    }
  };

  // Empresa suspendida: puede mirar, no cargar (el backend daría 403)
  if (suspendida) {
    return (
      <View style={[s.pantalla, { paddingTop: insets.top + 16, paddingHorizontal: 16 }]}>
        <Vacio icono="lock-outline" titulo="No se pueden cargar viajes" texto="Mientras la cuenta esté suspendida, podés ver los viajes pero no cargar ni cambiar nada." />
        <AvisoSuscripcion style={{ marginTop: 18 }} />
        <Boton titulo="Volver" variante="borde" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  // ── Etiqueta negra sobre el mapa
  const vehiculo = VEHICULOS.find((v) => v.id === servicio);
  const dur = est(servicio)?.estimado?.total_horas;
  const etiquetaMapa = !estActual ? null
    : fecha && est(servicio)
      ? `Sale ${hora(fecha)} · llega ${hora(est(servicio).estimado?.fin_estimado)} · ${duracionHoras(dur)}`
      : `${km(estActual.estimado?.distancia_km)} por calle${servicio && dur != null ? ` · ${duracionHoras(dur)}` : ''}`;

  // ── Botón de abajo según el paso
  const faltanDetalles = !motivo.trim() ? 'Completá para qué es.' : !indicaciones.trim() ? 'Completá las indicaciones para el conductor.' : null;
  const pie = paso === 0 ? (recorridoListo && campo == null ? <Boton titulo={desdeResumen ? 'Volver al resumen' : 'Elegir el vehículo'} onPress={() => avanzar(1)} /> : null)
    : paso === 1 ? (servicio ? <Boton titulo={`Elegir ${vehiculo.titulo}`} onPress={() => avanzar(conductor ? (fecha ? RESUMEN : 3) : 2)} /> : null)
    : paso === 4 ? <Boton titulo="Revisar el viaje" deshabilitado={!!faltanDetalles} motivo={faltanDetalles} onPress={() => avanzar(RESUMEN)} />
    : paso === RESUMEN ? <Boton titulo={final ? `Asignar a ${conductor?.nombre} · ${pesos(final.total)}` : `Asignar a ${conductor?.nombre}`} deshabilitado={!final} cargando={creando} onPress={confirmar} />
    : null;

  return (
    <View style={s.pantalla}>
      <StatusBar barStyle={colors.barStyle} />
      {/* Mapa con el recorrido */}
      <View style={[s.mapa, { height: Math.max(170, altoPantalla * (paso === 0 ? (campo != null ? 0.3 : 0.45) : ALTO_MAPA[paso])) }]}>
        <MapaRecorrido
          paradas={paradas.map((p) => ({ latitud: p.lat, longitud: p.lng }))}
          rutaPlaneada={null}
          alto={undefined}
          style={s.mapaRelleno}
        />
        <View style={[s.arriba, { top: insets.top + 10 }]}>
          <Pressable onPress={() => navigation.goBack()} accessibilityRole="button" accessibilityLabel="Salir sin asignar" hitSlop={6}
            style={({ pressed }) => [s.cerrar, pressed && { transform: [{ scale: 0.95 }] }]}>
            <MaterialCommunityIcons name="close" size={22} color={colors.ink} />
          </Pressable>
          <View style={s.tituloMapa}><Text style={s.tituloMapaTexto}>Asignar un viaje</Text></View>
        </View>
        {etiquetaMapa ? <View style={s.eta}><Text style={s.etaTexto}>{etiquetaMapa}</Text></View> : null}
      </View>

      {/* Hoja con el paso */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.hoja}>
        <View style={s.agarre} />
        <View style={s.cabeza}>
          <Text style={s.eyebrow}>{paso === RESUMEN ? 'ÚLTIMO PASO' : `PASO ${paso + 1} DE 5`}</Text>
          {paso > 0 ? <Text onPress={anterior} accessibilityRole="button" style={s.anterior}>← Anterior</Text> : null}
        </View>
        <View style={s.progreso}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[s.segmento, (i < paso || paso === RESUMEN) && s.segmentoHecho, i === paso && s.segmentoActual]} />
          ))}
        </View>
        <ScrollView style={s.cuerpo} contentContainerStyle={{ paddingBottom: 16 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={s.pregunta} accessibilityRole="header">{PREGUNTAS[paso]}</Text>

          {paso === 0 ? (
            <>
              <View style={{ gap: 10 }}>
                {ps.map((p, i) => {
                  const activo = campo === i;
                  const tipo = i === 0 ? 'origen' : i === ps.length - 1 ? 'destino' : 'parada';
                  const titulo = p ? (p.nombre ?? partirDireccion(p.direccion)[0]) : null;
                  return (
                    <Pressable key={i} onPress={() => (p ? setDetalle(i) : setCampo(i))}
                      accessibilityRole="button" accessibilityLabel={`${etiquetaCampo(i)}: ${titulo ?? 'sin elegir'}`}
                      style={[s.campoParada, activo && s.campoActivo]}>
                      <View style={[s.marca, tipo === 'origen' ? s.marcaOrigen : tipo === 'destino' ? s.marcaDestino : null]} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={s.campoEtiqueta}>{etiquetaCampo(i)}</Text>
                        <Text style={[s.campoValor, !p && s.campoVacio]}>{titulo ?? preguntaCampo(i)}</Text>
                      </View>
                      {p ? <Text style={s.campoAcceso}>{textoAcceso(p)}</Text> : null}
                    </Pressable>
                  );
                })}
              </View>
              {campo == null && ps.length < maxParadas() ? (
                <Text onPress={agregarParada} accessibilityRole="button" style={s.agregar}>+ Agregar una parada en el medio</Text>
              ) : null}
              {campo != null ? (
                <>
                  <Text style={s.grupoTitulo}>{tituloLista(campo)}</Text>
                  <View style={s.tarjeta}>
                    {lugares.filter((l) => l.activo !== false).map((l, j) => (
                      <Pressable key={l.id_lugar} onPress={() => poner(campo, desdeLugar(l))} accessibilityRole="button"
                        style={({ pressed }) => [s.lugar, j > 0 && s.separador, pressed && { backgroundColor: colors.surface2 }]}>
                        <View style={s.lugarIcono}><MaterialCommunityIcons name="map-marker-outline" size={18} color={colors.ink3} /></View>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={s.lugarNombre}>{l.nombre}</Text>
                          <Text style={s.lugarDir}>{l.direccion}</Text>
                        </View>
                      </Pressable>
                    ))}
                    <Pressable onPress={() => setBuscar(campo)} accessibilityRole="button"
                      style={({ pressed }) => [s.lugar, lugares.length > 0 && s.separador, pressed && { backgroundColor: colors.surface2 }]}>
                      <View style={s.lugarIcono}><MaterialCommunityIcons name="magnify" size={18} color={colors.accentInk} /></View>
                      <Text style={[s.lugarNombre, { color: colors.accentInk, flex: 1 }]}>Buscar otra dirección</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <Nota>Tocá una parada para indicar si se carga o se descarga y si hay pisos por escalera o ascensor.</Nota>
              )}
            </>
          ) : null}

          {paso === 1 ? (
            <>
              <View style={{ gap: 10 }}>
                {VEHICULOS.map((v) => {
                  const e = est(v.id);
                  const fallo = estimaciones[claveDe(v.id)] === 'error';
                  const on = servicio === v.id;
                  return (
                    <Pressable key={v.id} onPress={() => setServicio(v.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                      style={({ pressed }) => [s.vehiculo, on && s.vehiculoOn, pressed && { transform: [{ scale: 0.99 }] }]}>
                      <View style={[s.vehiculoIcono, on && { backgroundColor: colors.surface }]}>
                        <MaterialCommunityIcons name={v.icono} size={24} color={colors.ink} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={s.vehiculoTitulo}>{v.titulo}</Text>
                        <Text style={s.vehiculoSub}>{v.sub}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        {e ? (
                          <>
                            <Text style={s.vehiculoPrecio}>{pesos(e.total)}</Text>
                            <Text style={s.vehiculoDur}>{duracionHoras(e.estimado?.total_horas)}</Text>
                          </>
                        ) : fallo ? <Text style={s.vehiculoDur}>A confirmar</Text> : <ActivityIndicator color={colors.accent} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View style={s.infoFila}>
                <Text style={s.etiqueta}>Ayudantes para cargar y descargar</Text>
                <BotonInfo abierto={info === 'ayudantes'} onPress={() => setInfo(info === 'ayudantes' ? null : 'ayudantes')} />
              </View>
              {info === 'ayudantes' ? <Nota style={{ marginTop: 0, marginBottom: 10 }}>Ayudan a cargar y descargar, y suman al precio por hora. Si alguna parada tiene pisos por escalera, hace falta al menos un ayudante.</Nota> : null}
              {servicio === 'EQUIPO' ? (
                <Text style={s.fijo}>Con el Mediano van siempre 2 ayudantes, incluidos en el precio.</Text>
              ) : (
                <SelectorSegmentado
                  opciones={[{ id: 0, titulo: 'Sin ayudantes' }, { id: 1, titulo: '1 ayudante' }]}
                  valor={ayudantesDe(servicio ?? 'LIVIANO')}
                  onCambiar={(n) => setAyu(n)}
                  style={{ height: 44 }}
                />
              )}
              {hayEscalera && servicio !== 'EQUIPO' ? <Nota>Hay pisos por escalera: va al menos un ayudante.</Nota> : null}
            </>
          ) : null}

          {paso === 2 ? (
            <>
              {conductores === null ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}
              {conductores && !conductores.length ? (
                <Nota tipo="aviso">Todavía no tenés conductores. Invitá a uno con un código: cuando lo cargue en su app, aparece acá.</Nota>
              ) : null}
              {conductores?.length ? (
                <View style={s.tarjeta}>
                  {conductores.map((c, j) => (
                    <FilaConductor key={c.id_conductor} conductor={c} primero={j === 0}
                      elegido={conductor?.id_conductor === c.id_conductor}
                      enViaje={(viajes ?? []).some((v) => EN_CURSO.includes(v.estado) && v.conductor?.id_conductor === c.id_conductor)}
                      onPress={() => { setConductor(c); avanzar(fecha ? RESUMEN : 3); }} />
                  ))}
                </View>
              ) : null}
              {puede('CHOFERES') ? <Enlace onPress={() => navigation.navigate('Invitar', { tipo: 'CHOFER' })} style={{ marginTop: 14 }}>Invitar a un conductor</Enlace> : null}
            </>
          ) : null}

          {paso === 3 ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dias}>
                {dias.map((d) => {
                  const on = mismoDia(d, dia);
                  const n = Math.round((d - hoy) / 86400000);
                  const libre = Array.from({ length: 24 }, (_, h) => h).some((h) => { const x = new Date(d); x.setHours(h, 45, 0, 0); return x >= minimo; });
                  return (
                    <Pressable key={d.toISOString()} disabled={!libre} onPress={() => { setDia(d); setHoraSel(null); }}
                      accessibilityRole="radio" accessibilityState={{ checked: on, disabled: !libre }}
                      style={[s.dia, on && s.diaOn, !libre && s.diaOff]}>
                      <Text style={[s.diaNombre, on && { color: colors.accentInk }, !libre && { color: colors.ink4 }]}>{n === 0 ? 'HOY' : n === 1 ? 'MAÑANA' : DOW[d.getDay()]}</Text>
                      <Text style={[s.diaNumero, on && { color: colors.accentInk }, !libre && { color: colors.ink4 }]}>{d.getDate()}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <Text style={[s.etiqueta, { marginTop: 14, marginBottom: 8 }]}>¿A qué hora?</Text>
              <SelectorSegmentado opciones={[{ id: false, titulo: 'Mañana · 0 a 11 h' }, { id: true, titulo: 'Tarde y noche · 12 a 23 h' }]}
                valor={tarde} onCambiar={(t) => { setTarde(t); setHoraSel(null); }} style={{ height: 44 }} />
              <View style={s.horas}>
                {Array.from({ length: 12 }, (_, i) => i + (tarde ? 12 : 0)).map((h) => (
                  <ChipOpcion key={h} titulo={`${h} h`} activo={horaSel === h} deshabilitado={!horaLibre(h)} onPress={() => setHoraSel(h)} style={s.hora} />
                ))}
              </View>
              {horaSel != null ? (
                <>
                  <Text style={[s.etiqueta, { marginTop: 14, marginBottom: 8 }]}>¿A qué minuto?</Text>
                  <View style={s.horas}>
                    {[0, 15, 30, 45].map((m) => {
                      const d = enHora(horaSel, m);
                      const on = fecha && fecha.getTime() === d.getTime();
                      return <ChipOpcion key={m} titulo={hora(d)} activo={on} deshabilitado={d < minimo} onPress={() => elegirCuarto(m)} style={s.cuarto} />;
                    })}
                  </View>
                </>
              ) : null}
            </>
          ) : null}

          {paso === 4 ? (
            <>
              <Campo label="Para qué es" value={motivo} onChangeText={setMotivo} maxLength={MAX_MOTIVO} placeholder="Ej.: reposición de stock" />
              <Campo label="Indicaciones para el conductor" value={indicaciones} onChangeText={setIndicaciones} maxLength={MAX_INDICACIONES} placeholder="Ej.: portón azul, tocar timbre" multiline />
              <Text style={[s.etiqueta, { marginBottom: 8 }]}>Qué lleva (opcional)</Text>
              <View style={s.chips}>
                {CARGAS.map((c) => (
                  <ChipOpcion key={c} titulo={c} activo={carga.includes(c)} onPress={() => setCarga((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]))} />
                ))}
              </View>
              <View style={s.filaContador}>
                <Text style={s.contadorTexto}>Bultos</Text>
                <Contador valor={bultos} minimo={0} maximo={10000} onCambiar={setBultos} accessibilityLabel={`${bultos} bultos`} />
              </View>
              <Text style={[s.etiqueta, { marginTop: 16, marginBottom: 8 }]}>Cuidados</Text>
              <View style={s.chips}>
                {CUIDADOS.map((c) => <ChipOpcion key={c.id} titulo={c.titulo} activo={cuidado === c.id} onPress={() => setCuidado(c.id)} />)}
              </View>
            </>
          ) : null}

          {paso === RESUMEN ? (
            <>
              <View style={s.tarjeta}>
                {[
                  ['Recorrido', `${paradas.map((p) => p.nombre ?? partirDireccion(p.direccion)[0]).join(' → ')}${final ? ` · ${km(final.estimado?.distancia_km)}` : ''}`, 0],
                  ['Vehículo', `${vehiculo?.titulo} · ${ayudantesTexto(ayudantesDe(servicio))}`, 1],
                  ['Conductor', nombreConductor(conductor), 2],
                  ['Cuándo', `${DIAS_CORTOS[fecha.getDay()]} ${fecha.getDate()}/${fecha.getMonth() + 1} · sale ${hora(fecha)}${final ? `, llega ${hora(final.estimado?.fin_estimado)}` : ''}`, 3],
                  ['Para qué es', motivo.trim() || '—', 4],
                ].map(([k, v, n], j) => (
                  <Pressable key={k} onPress={() => abrirPaso(n)} accessibilityRole="button" accessibilityLabel={`${k}: ${v}. Cambiar`}
                    style={({ pressed }) => [s.resumenFila, j > 0 && s.separador, pressed && { backgroundColor: colors.surface2 }]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={s.resumenClave}>{k}</Text>
                      <Text style={s.resumenValor}>{v}</Text>
                    </View>
                    <MaterialCommunityIcons name="chevron-right" size={22} color={colors.chevron} />
                  </Pressable>
                ))}
              </View>
              <View style={s.precio}>
                <View style={{ flex: 1 }}>
                  <View style={s.infoFila}>
                    <Text style={s.etiqueta}>Precio estimado de Fleter</Text>
                    <BotonInfo abierto={info === 'precio'} onPress={() => setInfo(info === 'precio' ? null : 'precio')} />
                  </View>
                  {final ? (
                    <>
                      <Text style={s.precioValor}>{pesos(final.total)}</Text>
                      <Text style={s.precioRango}>{pesos(final.bajo)} a {pesos(final.alto)}</Text>
                    </>
                  ) : <ActivityIndicator color={colors.accent} style={{ alignSelf: 'flex-start', marginTop: 8 }} />}
                </View>
                <View style={{ alignItems: 'center', gap: 6 }}>
                  <Text style={s.etiqueta}>Factura A</Text>
                  <Interruptor valor={facturaA} onCambiar={setFacturaA} accessibilityLabel="Factura A" />
                </View>
              </View>
              {estimaciones[claveDe(servicio)] === 'error' ? (
                <Enlace onPress={() => { setError(''); setEstimaciones((e) => { const n = { ...e }; delete n[claveDe(servicio)]; return n; }); }} style={{ marginTop: 10 }}>Calcular el precio de nuevo</Enlace>
              ) : null}
              {info === 'precio' ? <Nota style={{ marginTop: 8 }}>Lo calcula Fleter con el recorrido, el vehículo, los ayudantes, los pisos y el horario. Es una estimación: el precio final se confirma al cerrar el viaje.</Nota> : null}
            </>
          ) : null}

          {error ? <Nota tipo="error">{error}</Nota> : null}
        </ScrollView>
        {pie ? <View style={[s.pie, { paddingBottom: 12 + insets.bottom }]}>{pie}</View> : <View style={{ height: insets.bottom }} />}
      </KeyboardAvoidingView>

      <HojaParada
        visible={buscar != null}
        titulo={buscar != null ? etiquetaCampo(buscar) : ''}
        lugares={[]}
        onElegir={(p) => { poner(buscar, { ...p, acceso: 'PLANTA_BAJA', pisos: 0 }); setBuscar(null); }}
        onCerrar={() => setBuscar(null)}
      />
      {detalle != null && ps[detalle] ? (
        <HojaAccesoParada
          parada={ps[detalle]}
          onListo={(p) => { setPs((prev) => prev.map((x, j) => (j === detalle ? p : x))); setDetalle(null); }}
          onCambiarLugar={() => { const i = detalle; setDetalle(null); setPs(ps.map((x, j) => (j === i ? null : x))); setCampo(i); }}
          onSacar={detalle > 0 && detalle < ps.length - 1 ? () => sacarParada(detalle) : undefined}
          onCerrar={() => setDetalle(null)}
        />
      ) : null}
    </View>
  );
}

// ⓘ que se abre con un toque y muestra el texto en el lugar
function BotonInfo({ abierto, onPress }) {
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={abierto ? 'Ocultar la explicación' : 'Ver la explicación'}
      style={[s.info, abierto && s.infoOn]}>
      <Text style={[s.infoTexto, abierto && s.infoTextoOn]}>i</Text>
    </Pressable>
  );
}

// Conductor con su estado: Libre, En viaje, No disponible (sin vehículos) o Elegido
function FilaConductor({ conductor: c, primero, elegido, enViaje, onPress }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { apto, motivo } = aptitud(c);
  const veh = c.vehiculos?.[0];
  const sub = !apto ? motivo : [veh && `${veh.marca} ${veh.modelo}`, veh?.patente && formatearPatente(veh.patente)].filter(Boolean).join(' · ');
  const [texto, fondo, tinta] = !apto ? ['No disponible', colors.surface2, colors.ink4]
    : elegido ? ['Elegido', colors.accent, colors.onAccent]
    : enViaje ? ['En viaje', colors.accentSofter, colors.accentInk]
    : ['Libre', colors.successSoft, colors.successInk];
  return (
    <Pressable onPress={onPress} disabled={!apto} accessibilityRole="radio" accessibilityState={{ checked: elegido, disabled: !apto }}
      style={({ pressed }) => [s.conductor, !primero && s.separador, pressed && { backgroundColor: colors.surface2 }]}>
      <Avatar nombre={nombreConductor(c)} style={[s.avatar, !apto && { opacity: 0.5 }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[s.conductorNombre, !apto && { color: colors.ink4 }]}>{nombreConductor(c)}</Text>
        <Text style={s.conductorSub}>{sub}</Text>
      </View>
      <View style={[s.pastilla, { backgroundColor: fondo }]}><Text style={[s.pastillaTexto, { color: tinta }]}>{texto}</Text></View>
    </Pressable>
  );
}

const createStyles = (c) => StyleSheet.create({
  pantalla:       { flex: 1, backgroundColor: c.bg },
  mapa:           { backgroundColor: c.surface2 },
  mapaRelleno:    { flex: 1, borderRadius: 0, borderWidth: 0 },
  arriba:         { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  cerrar:         { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', ...sombraTarjeta(c) },
  tituloMapa:     { height: 42, paddingHorizontal: 16, borderRadius: 21, justifyContent: 'center', ...sombraTarjeta(c) },
  tituloMapaTexto:{ fontFamily: fonts.uiExtraBold, fontSize: 16, color: c.ink },
  eta:            { position: 'absolute', left: 14, bottom: 32, height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: c.ink, justifyContent: 'center' },
  etaTexto:       { fontFamily: fonts.uiBold, fontSize: 13, color: c.bg },
  hoja:           { flex: 1, backgroundColor: c.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, marginTop: -18, paddingTop: 8, borderTopWidth: c.sombraOpacidad ? 0 : 1, borderColor: c.line, shadowColor: c.sombra, shadowOpacity: c.sombraOpacidad * 1.4, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 8 },
  agarre:         { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.lineStrong, marginBottom: 12 },
  cabeza:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  eyebrow:        { fontFamily: fonts.uiExtraBold, fontSize: 12, letterSpacing: 0.6, color: c.ink3 },
  anterior:       { fontFamily: fonts.uiBold, fontSize: 14, color: c.accentInk, paddingVertical: 4 },
  progreso:       { flexDirection: 'row', gap: 5, paddingHorizontal: 16, marginTop: 8 },
  segmento:       { flex: 1, height: 4, borderRadius: 2, backgroundColor: c.lineSoft },
  segmentoHecho:  { backgroundColor: c.accent },
  segmentoActual: { backgroundColor: c.ink },
  cuerpo:         { flex: 1, paddingHorizontal: 16 },
  pregunta:       { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, letterSpacing: -0.4, color: c.ink, marginTop: 12, marginBottom: 14 },
  campoParada:    { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: c.surface2 },
  campoActivo:    { borderColor: c.accent, backgroundColor: c.accentSofter },
  marca:          { width: 10, height: 10, borderRadius: 5, backgroundColor: c.ink3 },
  marcaOrigen:    { backgroundColor: c.accent },
  marcaDestino:   { backgroundColor: c.ink, borderRadius: 2 },
  campoEtiqueta:  { fontFamily: fonts.uiBold, fontSize: 12, color: c.ink3 },
  campoValor:     { fontFamily: fonts.uiBold, fontSize: 16, color: c.ink, marginTop: 1 },
  campoVacio:     { fontFamily: fonts.uiMedium, color: c.ink3 },
  campoAcceso:    { fontFamily: fonts.uiBold, fontSize: 12.5, color: c.accentInk, maxWidth: '45%', textAlign: 'right' },
  agregar:        { fontFamily: fonts.uiBold, fontSize: 14, color: c.accentInk, marginTop: 14, paddingVertical: 4 },
  grupoTitulo:    { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginTop: 18, marginBottom: 8 },
  tarjeta:        { ...sombraTarjeta(c), overflow: 'hidden' },
  separador:      { borderTopWidth: 1, borderTopColor: c.lineSoft },
  lugar:          { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, paddingVertical: 10 },
  lugarIcono:     { width: 34, height: 34, borderRadius: 10, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center' },
  lugarNombre:    { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink },
  lugarDir:       { fontFamily: fonts.uiMedium, fontSize: 13, color: c.ink3, marginTop: 1 },
  vehiculo:       { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1.5, borderColor: c.line, backgroundColor: c.surface },
  vehiculoOn:     { borderColor: c.accent, backgroundColor: c.accentSofter },
  vehiculoIcono:  { width: 46, height: 46, borderRadius: 12, backgroundColor: c.surface2, alignItems: 'center', justifyContent: 'center' },
  vehiculoTitulo: { fontFamily: fonts.uiExtraBold, fontSize: 16, color: c.ink },
  vehiculoSub:    { fontFamily: fonts.uiMedium, fontSize: 13, color: c.ink3, marginTop: 1 },
  vehiculoPrecio: { fontFamily: fonts.display, fontSize: 17, color: c.ink },
  vehiculoDur:    { fontFamily: fonts.uiSemiBold, fontSize: 12.5, color: c.ink3, marginTop: 2 },
  etiqueta:       { fontFamily: fonts.uiBold, fontSize: 13.5, color: c.ink3 },
  infoFila:       { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, marginBottom: 8 },
  info:           { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: c.ink3, alignItems: 'center', justifyContent: 'center' },
  infoOn:         { backgroundColor: c.ink, borderColor: c.ink },
  infoTexto:      { fontFamily: fonts.uiExtraBold, fontSize: 11, color: c.ink3, lineHeight: 13 },
  infoTextoOn:    { color: c.bg },
  fijo:           { fontFamily: fonts.uiSemiBold, fontSize: 14, color: c.ink2, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, backgroundColor: c.surface2 },
  conductor:      { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 14, paddingVertical: 10 },
  avatar:         { backgroundColor: c.accentSofter },
  conductorNombre:{ fontFamily: fonts.uiExtraBold, fontSize: 15, color: c.ink },
  conductorSub:   { fontFamily: fonts.uiMedium, fontSize: 13, color: c.ink3, marginTop: 1 },
  pastilla:       { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pastillaTexto:  { fontFamily: fonts.uiExtraBold, fontSize: 12 },
  dias:           { gap: 8, paddingVertical: 2 },
  dia:            { width: 62, height: 66, borderRadius: 14, borderWidth: 1.5, borderColor: c.lineStrong, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  diaOn:          { borderColor: c.accent, backgroundColor: c.accentSofter },
  diaOff:         { borderColor: c.lineSoft, backgroundColor: c.surface2 },
  diaNombre:      { fontFamily: fonts.uiExtraBold, fontSize: 11.5, color: c.ink2 },
  diaNumero:      { fontFamily: fonts.display, fontSize: 20, color: c.ink, marginTop: 2 },
  horas:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  hora:           { width: '14.6%', minWidth: 48, paddingHorizontal: 0, borderRadius: 10 },
  cuarto:         { flex: 1, minWidth: 64, paddingHorizontal: 0, borderRadius: 10 },
  chips:          { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filaContador:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 },
  contadorTexto:  { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink },
  resumenFila:    { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12 },
  resumenClave:   { fontFamily: fonts.uiBold, fontSize: 12.5, color: c.ink3 },
  resumenValor:   { fontFamily: fonts.uiBold, fontSize: 15, color: c.ink, marginTop: 2 },
  precio:         { flexDirection: 'row', alignItems: 'flex-start', marginTop: 4 },
  precioValor:    { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.6, color: c.accentInk },
  precioRango:    { fontFamily: fonts.uiBold, fontSize: 13, color: c.accentInk, marginTop: 2 },
  pie:            { paddingHorizontal: 16, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.lineSoft, backgroundColor: c.surface },
});
