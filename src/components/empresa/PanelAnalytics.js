import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { pesos } from '../../utils/dinero';
import { mensajeDeError } from '../../utils/errores';
import { TIPOS, periodo, mover } from '../../utils/periodos';
import { obtenerAnalytics } from '../../services/empresa';
import { Tarjeta, Grupo, FilaGrupo, SelectorSegmentado, ChipOpcion, Nota } from '../ui';
import GraficoInicio from './GraficoInicio';

const GRAFICOS = [
  { id: 'gasto', titulo: 'Gasto por día' },
  { id: 'pedidos', titulo: 'Pedidos y terminados' },
  { id: 'hecho', titulo: 'Lo hecho y lo que faltó' },
  { id: 'avance', titulo: 'Avance del período' },
];
const ACTIVOS = ['ASIGNADO', 'CONFIRMADO', 'CARGANDO', 'EN_RUTA', 'DESCARGANDO'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const pct = (v) => `${Math.round(v * 100)} %`;
const puntualidad = (a) => (a?.puntualidad?.iniciados ? a.puntualidad.A_TIEMPO / a.puntualidad.iniciados : null);
const pendientes = (a) => ACTIVOS.reduce((t, k) => t + (a?.por_estado?.[k] ?? 0), 0);
const duracion = (m) => (m == null ? 'Sin datos' : `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min`);
const fechaCorta = (iso) => { const d = new Date(iso); return `${d.getDate()} ${MESES_CORTOS[d.getMonth()]}`; };

// Comparación contra el período anterior. `mejor`: 'sube' | 'baja' | null
// (null = neutro, en gris). Devuelve { texto, tono: 'ok' | 'mal' | 'neutro' }.
function comparar(actual, anterior, { corto, puntos, mejor }) {
  if (actual == null || anterior == null) return null;
  if (puntos) {
    const d = Math.round((actual - anterior) * 100);
    if (!d) return { texto: `Igual que ${corto}`, tono: 'neutro' };
    const sube = d > 0;
    return { texto: `${sube ? '↑' : '↓'} ${Math.abs(d)} ${Math.abs(d) === 1 ? 'punto' : 'puntos'} vs. ${corto}`, tono: tono(sube, mejor) };
  }
  if (!anterior) return null;
  const d = Math.round(((actual - anterior) / anterior) * 100);
  if (!d) return { texto: `Igual que ${corto}`, tono: 'neutro' };
  const sube = d > 0;
  return { texto: `${sube ? '↑' : '↓'} ${Math.abs(d)} % vs. ${corto}`, tono: tono(sube, mejor), n: Math.abs(d), sube };
}
// «↓ 15 % menos que en noviembre» · «Igual que ayer»
function textoGasto(g, nombre) {
  const contra = nombre === 'ayer' || nombre.startsWith('la ') || nombre.startsWith('el ') ? nombre : `en ${nombre}`;
  if (!g.n) return `Igual que ${contra}`;
  return `${g.sube ? '↑' : '↓'} ${g.n} % ${g.sube ? 'más' : 'menos'} que ${contra}`;
}
const tono = (sube, mejor) => (!mejor ? 'neutro' : (sube === (mejor === 'sube') ? 'ok' : 'mal'));

// Inicio con estadísticas (diseño de celular dic-2026): período con flechas y
// Hoy / Semana / Mes / Año / Todo, lo gastado, seis números con su comparación,
// el gráfico con chips y los viajes destacados. `recarga` cambia para pedir de nuevo.
export default function PanelAnalytics({ recarga }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const navigation = useNavigation();
  const { idOrg, puede } = useEmpresa();
  const [tipo, setTipo] = useState('mes');
  const [ancla, setAncla] = useState(() => new Date());
  const [grafico, setGrafico] = useState('gasto');
  const [datos, setDatos] = useState(null);
  const [pedidos, setPedidos] = useState(null);
  const [error, setError] = useState('');

  const p = periodo(tipo, ancla);
  const clave = `${p.desde}|${p.hasta}|${p.agrupar}`;

  useEffect(() => {
    let vivo = true;
    setError('');
    setDatos(null);
    setPedidos(null);
    const q = { desde: p.desde, hasta: p.hasta, agrupar: p.agrupar };
    Promise.all([
      obtenerAnalytics(idOrg, q),
      p.anterior ? obtenerAnalytics(idOrg, { desde: p.anterior.desde, hasta: p.anterior.hasta, agrupar: p.agrupar }).catch(() => null) : null,
    ]).then(([actual, anterior]) => { if (vivo) setDatos({ clave, actual, anterior }); })
      .catch((e) => { if (vivo) setError(mensajeDeError(e)); });
    return () => { vivo = false; };
  }, [idOrg, p.desde, p.hasta, p.agrupar, recarga]);

  // «Pedidos y terminados» va por semana en el mes (Sem 1, Sem 2…): se pide
  // aparte y solo cuando se elige ese gráfico
  useEffect(() => {
    if (grafico !== 'pedidos' || pedidos || !datos || datos.clave !== clave) return;
    if (tipo !== 'mes') { setPedidos(datos.actual); return; }
    obtenerAnalytics(idOrg, { desde: p.desde, hasta: p.hasta, agrupar: 'semana' }).then(setPedidos).catch(() => setPedidos(datos.actual));
  }, [grafico, pedidos, datos]);

  const cambiarTipo = (t) => { setTipo(t); setAncla(new Date()); };
  // Mientras llega el período nuevo no se mezclan datos del anterior
  const vigentes = datos?.clave === clave ? datos : null;
  const a = vigentes?.actual;
  const ant = p.anterior ? vigentes?.anterior : null;
  const corto = p.anterior?.corto;
  const gasto = comparar(a?.total_gastado, ant?.total_gastado, { corto, mejor: 'baja' });

  const kpis = a ? [
    { titulo: 'Terminados', valor: `${a.finalizados} de ${a.solicitados}`, comp: comparar(a.finalizados, ant?.finalizados, { corto, mejor: 'sube' }) },
    { titulo: 'Pendientes', valor: String(pendientes(a)), nota: 'Todavía sin hacer' },
    { titulo: 'Cancelación', valor: a.tasa_cancelacion == null ? 'Sin datos' : pct(a.tasa_cancelacion), comp: comparar(a.tasa_cancelacion, ant?.tasa_cancelacion, { corto, puntos: true, mejor: 'baja' }) },
    { titulo: 'Costo promedio', valor: a.costo_promedio == null ? 'Sin datos' : pesos(a.costo_promedio), comp: comparar(a.costo_promedio, ant?.costo_promedio, { corto, mejor: 'baja' }) },
    { titulo: 'Puntualidad', valor: puntualidad(a) == null ? 'Sin datos' : pct(puntualidad(a)), comp: comparar(puntualidad(a), puntualidad(ant), { corto, puntos: true, mejor: 'sube' }) },
    { titulo: 'Duración promedio', valor: duracion(a.duracion_promedio_min), comp: comparar(a.duracion_promedio_min, ant?.duracion_promedio_min, { corto, mejor: null }) },
  ] : [];

  const nombreGasto = p.agrupar === 'mes' ? 'Gasto por mes' : 'Gasto por día';
  const explicacion = {
    gasto: `Lo que pagaste por los viajes terminados cada ${p.agrupar === 'mes' ? 'mes' : 'día'}.${ant ? ` La punteada gris es ${p.anterior.nombre}.` : ''} Tocá una barra.`,
    pedidos: `${tipo === 'mes' ? 'Por semana' : p.agrupar === 'mes' ? 'Por mes' : 'Por día'}: en gris los que pediste, en naranja los que se terminaron. Tocá una barra.`,
    hecho: `Cómo terminaron los ${a?.solicitados ?? 0} viajes ${p.sobre}. Tocá una barra.`,
    avance: `Lo gastado acumulado ${p.agrupar === 'mes' ? 'mes a mes' : 'día a día'}.${ant ? ` La punteada gris es ${p.anterior.nombre}.` : ''}`,
  }[grafico];
  const etiquetaX = (e) => (p.agrupar === 'mes' ? e.etiqueta.split(' ')[0] : String(Number(e.desde.slice(8, 10))));
  const nombres = { actual: { mes: p.titulo.split(' ')[0], semana: 'Esta semana', todo: 'Acumulado' }[tipo] ?? p.titulo, anterior: p.anterior ? p.anterior.nombre.charAt(0).toUpperCase() + p.anterior.nombre.slice(1) : '' };

  const destacado = (titulo, f) => (f ? (
    <FilaGrupo key={titulo} titulo={`${titulo} · ${pesos(f.monto)}`}
      sub={`${f.origen && f.destino ? `${f.origen} → ${f.destino} · ` : ''}${fechaCorta(f.fecha)}`}
      onPress={f.id_viaje && puede('VER_VIAJES') ? () => navigation.navigate('Viaje', { id: f.id_viaje }) : undefined} />
  ) : null);

  return (
    <View>
      <View style={s.periodo}>
        {tipo !== 'todo' ? <Flecha icono="chevron-left" etiqueta="Período anterior" onPress={() => setAncla(mover(tipo, p.desde ? new Date(`${p.desde}T12:00:00`) : ancla, -1))} /> : <View style={s.flechaLugar} />}
        <Text style={s.periodoTitulo} numberOfLines={1} adjustsFontSizeToFit>{p.titulo}</Text>
        {tipo !== 'todo' ? <Flecha icono="chevron-right" etiqueta="Período siguiente" deshabilitada={!p.siguiente} onPress={() => setAncla(mover(tipo, new Date(`${p.desde}T12:00:00`), 1))} /> : <View style={s.flechaLugar} />}
      </View>
      <SelectorSegmentado opciones={TIPOS} valor={tipo} onCambiar={cambiarTipo} style={{ marginTop: 12, height: 44 }} />

      {error ? <Nota tipo="error" style={{ marginTop: 16 }}>{error}</Nota> : !a ? (
        <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <>
          <Tarjeta style={s.gasto}>
            <Text style={s.gastoTitulo}>Gastaste {p.sobre}</Text>
            <Text style={s.gastoMonto} numberOfLines={1} adjustsFontSizeToFit>{pesos(a.total_gastado)}</Text>
            {gasto ? (
              <View style={[s.pastilla, gasto.tono === 'mal' ? s.pastillaMal : gasto.tono === 'ok' ? s.pastillaOk : s.pastillaNeutra]}>
                <Text style={[s.pastillaTexto, gasto.tono === 'mal' ? s.textoMal : gasto.tono === 'ok' ? s.textoOk : s.textoNeutro]}>
                  {textoGasto(gasto, p.anterior.nombre)}
                </Text>
              </View>
            ) : null}
            {ant ? <Text style={s.gastoNota}>Comparado con {p.anterior.parcial ? 'los mismos días de ' : ''}{p.anterior.nombre} ({pesos(ant.total_gastado)})</Text> : null}
          </Tarjeta>

          <View style={s.grilla}>
            {kpis.map((k) => (
              <Tarjeta key={k.titulo} style={s.kpi}>
                <Text style={s.kpiTitulo}>{k.titulo}</Text>
                <Text style={s.kpiValor} numberOfLines={1} adjustsFontSizeToFit>{k.valor}</Text>
                {k.comp ? <Text style={[s.kpiComp, k.comp.tono === 'ok' ? s.textoOk : k.comp.tono === 'mal' ? s.textoMal : s.textoNeutro]}>{k.comp.texto}</Text>
                  : <Text style={[s.kpiComp, s.textoNeutro]}>{k.nota ?? ' '}</Text>}
              </Tarjeta>
            ))}
          </View>

          <Tarjeta style={s.graficoCaja}>
            <Text style={s.graficoTitulo}>{grafico === 'gasto' ? nombreGasto : GRAFICOS.find((g) => g.id === grafico).titulo}</Text>
            <View style={s.chips}>
              {GRAFICOS.map((g) => <ChipOpcion key={g.id} titulo={g.id === 'gasto' ? nombreGasto : g.titulo} activo={grafico === g.id} onPress={() => setGrafico(g.id)} />)}
            </View>
            <Text style={s.explicacion}>{explicacion}</Text>
            {grafico === 'pedidos' && !pedidos ? <ActivityIndicator color={colors.accent} style={{ height: 200 }} />
              : <GraficoInicio key={`${grafico}-${p.desde}-${tipo}`} tipo={grafico} datos={{ actual: a, anterior: ant, pedidos }} nombres={nombres} etiquetaX={etiquetaX} />}
          </Tarjeta>

          {a.flete_mas_caro || a.flete_mas_barato ? (
            <Grupo titulo="Viajes destacados" style={{ marginTop: 22 }}>
              {destacado('El más caro', a.flete_mas_caro)}
              {destacado('El más barato', a.flete_mas_barato)}
            </Grupo>
          ) : null}
        </>
      )}
    </View>
  );
}

function Flecha({ icono, etiqueta, onPress, deshabilitada }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  return (
    <Pressable onPress={onPress} disabled={deshabilitada} accessibilityRole="button" accessibilityLabel={etiqueta} accessibilityState={{ disabled: !!deshabilitada }}
      style={({ pressed }) => [s.flecha, pressed && { backgroundColor: colors.surface2 }, deshabilitada && { opacity: 0.35 }]}>
      <MaterialCommunityIcons name={icono} size={24} color={colors.ink} />
    </Pressable>
  );
}

const createStyles = (c) => StyleSheet.create({
  periodo:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 18 },
  periodoTitulo: { flex: 1, textAlign: 'center', fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.4, color: c.ink },
  flecha:        { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: c.lineStrong, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' },
  flechaLugar:   { width: 40 },
  gasto:         { marginTop: 18, paddingVertical: 18, paddingHorizontal: 18 },
  gastoTitulo:   { fontFamily: fonts.uiBold, fontSize: 14.5, color: c.ink2 },
  gastoMonto:    { fontFamily: fonts.display, fontSize: 38, letterSpacing: -1, color: c.accent, marginTop: 2 },
  gastoNota:     { fontFamily: fonts.uiSemiBold, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 8 },
  pastilla:      { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, marginTop: 8 },
  pastillaOk:    { backgroundColor: c.successSoft },
  pastillaMal:   { backgroundColor: c.errorSoft },
  pastillaNeutra:{ backgroundColor: c.surface2 },
  pastillaTexto: { fontFamily: fonts.uiExtraBold, fontSize: 13.5 },
  textoOk:       { color: c.successInk },
  textoMal:      { color: c.errorInk },
  textoNeutro:   { color: c.ink3 },
  grilla:        { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  kpi:           { width: '48.4%', flexGrow: 1, flexBasis: '45%', paddingVertical: 14, paddingHorizontal: 14 },
  kpiTitulo:     { fontFamily: fonts.uiBold, fontSize: 13.5, color: c.ink2 },
  kpiValor:      { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.4, color: c.ink, marginTop: 2 },
  kpiComp:       { fontFamily: fonts.uiBold, fontSize: 12.5, marginTop: 4 },
  graficoCaja:   { marginTop: 16, paddingVertical: 18, paddingHorizontal: 16 },
  graficoTitulo: { fontFamily: fonts.display, fontSize: 19, letterSpacing: -0.3, color: c.ink },
  chips:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  explicacion:   { fontFamily: fonts.uiSemiBold, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 12, marginBottom: 10 },
});
