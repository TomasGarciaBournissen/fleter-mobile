import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { pesos } from '../../utils/dinero';

// Gráficos del Inicio de la empresa, dibujados con react-native-svg.
// Todos los números vienen de GET /analytics; acá solo se dibujan.

const ALTO = 200;
const IZQ = 56;   // lugar para las etiquetas del eje Y
const ABAJO = 26; // lugar para las del eje X

// Plata corta para los ejes: $500 mil · $1,3 M
export function plataCorta(v) {
  if (v >= 1e6) return `$${(v / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 })} M`;
  if (v >= 1e3) return `$${Math.round(v / 1e3).toLocaleString('es-AR')} mil`;
  return `$${Math.round(v)}`;
}

// Tope redondo del eje y sus 4 marcas
function escala(max) {
  if (!max) return [0, 1];
  const paso = 10 ** Math.floor(Math.log10(max / 4));
  const opciones = [1, 1.25, 2, 2.5, 5, 10].map((m) => m * paso);
  const p = opciones.find((o) => o * 4 >= max) ?? opciones[opciones.length - 1];
  return [p * 4, p];
}

// Qué etiquetas del eje X se muestran (no más de ~6)
const marcasX = (n) => {
  if (n <= 7) return () => true;
  const salto = Math.ceil(n / 5);
  return (i) => i === 0 || i === n - 1 || (i % salto === 0 && n - 1 - i >= salto / 2);
};

function Ejes({ ancho, tope, paso, formato, c }) {
  const h = ALTO - ABAJO;
  const marcas = [];
  for (let v = 0; v <= tope + 1e-9; v += paso) marcas.push(v);
  return marcas.map((v) => {
    const y = h - (v / tope) * (h - 8);
    return (
      <React.Fragment key={v}>
        <Line x1={IZQ} x2={ancho} y1={y} y2={y} stroke={c.lineSoft} strokeWidth={1} />
        <SvgText x={0} y={y + 4} fontSize={11} fontFamily={fonts.uiSemiBold} fill={c.ink3}>{formato(v)}</SvgText>
      </React.Fragment>
    );
  });
}

// Barras: series = [{ valores, color }] lado a lado; `linea` = punteada encima
function Barras({ ancho, etiquetas, series, linea, formato, elegido, onElegir }) {
  const { colors: c } = useTheme();
  const n = etiquetas.length;
  const max = Math.max(1, ...series.flatMap((x) => x.valores), ...(linea ?? []));
  const [tope, paso] = escala(max);
  const h = ALTO - ABAJO;
  const zona = (ancho - IZQ) / Math.max(n, 1);
  const anchoBarra = Math.min(28, (zona * 0.72) / series.length);
  const y = (v) => h - (v / tope) * (h - 8);
  const ver = marcasX(n);
  const puntos = linea?.map((v, i) => `${IZQ + zona * (i + 0.5)},${y(v)}`).join(' ');

  return (
    <Svg width={ancho} height={ALTO}>
      <Ejes ancho={ancho} tope={tope} paso={paso} formato={formato} c={c} />
      {etiquetas.map((et, i) => {
        const x0 = IZQ + zona * i + (zona - anchoBarra * series.length - 4 * (series.length - 1)) / 2;
        return (
          <React.Fragment key={i}>
            {series.map((se, k) => {
              const v = se.valores[i] ?? 0;
              return (
                <Rect key={k} x={x0 + k * (anchoBarra + 4)} y={y(v)} width={anchoBarra} height={Math.max(0, h - y(v))} rx={3}
                  fill={se.colores?.[i] ?? se.color} opacity={elegido == null || elegido === i ? 1 : 0.45} />
              );
            })}
            {/* zona tocable a toda la altura */}
            <Rect x={IZQ + zona * i} y={0} width={zona} height={ALTO} fill="transparent" onPress={() => onElegir(elegido === i ? null : i)} />
            {ver(i) ? <SvgText x={IZQ + zona * (i + 0.5)} y={ALTO - 6} fontSize={11} fontFamily={fonts.uiSemiBold} fill={c.ink3} textAnchor="middle">{et}</SvgText> : null}
          </React.Fragment>
        );
      })}
      {puntos ? <Polyline points={puntos} fill="none" stroke={c.chevron} strokeWidth={2} strokeDasharray="5,4" /> : null}
    </Svg>
  );
}

function Lineas({ ancho, etiquetas, actual, anterior, formato }) {
  const { colors: c } = useTheme();
  const n = Math.max(etiquetas.length, anterior?.length ?? 0, 2);
  const max = Math.max(1, ...actual, ...(anterior ?? []));
  const [tope, paso] = escala(max);
  const h = ALTO - ABAJO;
  const x = (i) => IZQ + 6 + ((ancho - IZQ - 12) * i) / (n - 1);
  const y = (v) => h - (v / tope) * (h - 8);
  const ver = marcasX(etiquetas.length);
  return (
    <Svg width={ancho} height={ALTO}>
      <Ejes ancho={ancho} tope={tope} paso={paso} formato={formato} c={c} />
      {anterior?.length ? <Polyline points={anterior.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={c.chevron} strokeWidth={2} strokeDasharray="5,4" /> : null}
      <Polyline points={actual.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke={c.accent} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      {etiquetas.map((et, i) => (ver(i) ? (
        <SvgText key={i} x={x(i)} y={ALTO - 6} fontSize={11} fontFamily={fonts.uiSemiBold} fill={c.ink3}
          textAnchor={i === 0 ? 'start' : i === etiquetas.length - 1 ? 'end' : 'middle'}>{et}</SvgText>
      ) : null))}
    </Svg>
  );
}

function Leyenda({ items }) {
  const s = useThemedStyles(createStyles);
  return (
    <View style={s.leyenda}>
      {items.map((it) => (
        <View key={it.texto} style={s.leyendaItem}>
          {it.punteada ? <Text style={[s.raya, { color: it.color }]}>– –</Text> : <View style={[s.cuadro, { backgroundColor: it.color }]} />}
          <Text style={s.leyendaTexto}>{it.texto}</Text>
        </View>
      ))}
    </View>
  );
}

// tipo: 'gasto' | 'pedidos' | 'hecho' | 'avance'
// datos = { actual, anterior, pedidos } (respuestas de /analytics) y
// nombres = { actual: 'Diciembre', anterior: 'Noviembre' }
export default function GraficoInicio({ tipo, datos, nombres, etiquetaX }) {
  const { colors: c } = useTheme();
  const s = useThemedStyles(createStyles);
  const [ancho, setAncho] = useState(0);
  const [elegido, setElegido] = useState(null);
  const { actual, anterior, pedidos } = datos;
  const evo = actual?.evolucion ?? [];
  const evoAnt = anterior?.evolucion ?? [];
  const etiquetas = evo.map((e, i) => etiquetaX(e, i));

  let grafico = null;
  let leyenda = null;
  let detalle = null;

  if (ancho && tipo === 'gasto') {
    grafico = <Barras ancho={ancho} etiquetas={etiquetas} series={[{ valores: evo.map((e) => e.gasto), color: c.accent }]}
      linea={anterior ? evo.map((_, i) => evoAnt[i]?.gasto ?? 0) : null} formato={plataCorta} elegido={elegido} onElegir={setElegido} />;
    leyenda = <Leyenda items={[{ texto: nombres.actual, color: c.accent }, ...(anterior ? [{ texto: nombres.anterior, color: c.chevron, punteada: true }] : [])]} />;
    if (elegido != null && evo[elegido]) {
      detalle = `${evo[elegido].etiqueta}: ${pesos(evo[elegido].gasto)}${anterior && evoAnt[elegido] ? ` · ${nombres.anterior}: ${pesos(evoAnt[elegido].gasto)}` : ''}`;
    }
  } else if (ancho && tipo === 'pedidos') {
    const ev = pedidos?.evolucion ?? [];
    grafico = <Barras ancho={ancho} etiquetas={ev.map((e, i) => (pedidos.rango?.agrupar === 'semana' ? `Sem ${i + 1}` : etiquetaX(e, i)))}
      series={[{ valores: ev.map((e) => e.solicitados), color: c.lineStrong }, { valores: ev.map((e) => e.finalizados), color: c.accent }]}
      formato={(v) => String(Math.round(v))} elegido={elegido} onElegir={setElegido} />;
    leyenda = <Leyenda items={[{ texto: 'Pedidos', color: c.lineStrong }, { texto: 'Terminados', color: c.accent }]} />;
    if (elegido != null && ev[elegido]) detalle = `${ev[elegido].etiqueta}: ${ev[elegido].solicitados} pedidos, ${ev[elegido].finalizados} terminados`;
  } else if (ancho && tipo === 'hecho') {
    const p = actual?.puntualidad ?? {};
    const pe = actual?.por_estado ?? {};
    const pendientes = ['ASIGNADO', 'CONFIRMADO', 'CARGANDO', 'EN_RUTA', 'DESCARGANDO'].reduce((t, k) => t + (pe[k] ?? 0), 0);
    const barras = [
      { et: 'A tiempo', v: p.A_TIEMPO ?? 0, color: c.accent },
      { et: 'Tarde', v: (p.TARDE ?? 0) + (p.MUY_TARDE ?? 0), color: c.accentInk },
      { et: 'Cancelados', v: actual?.cancelados ?? 0, color: c.ink4 },
      { et: 'Pendientes', v: pendientes, color: c.lineStrong },
    ];
    grafico = <Barras ancho={ancho} etiquetas={barras.map((b) => b.et)} series={[{ valores: barras.map((b) => b.v), colores: barras.map((b) => b.color) }]}
      formato={(v) => String(Math.round(v))} elegido={elegido} onElegir={setElegido} />;
    if (elegido != null) detalle = `${barras[elegido].et}: ${barras[elegido].v} ${barras[elegido].v === 1 ? 'viaje' : 'viajes'}`;
  } else if (ancho && tipo === 'avance') {
    // Acumulado día a día de lo que ya mandó el backend por intervalo
    const acum = (lista) => lista.reduce((a, e) => [...a, (a[a.length - 1] ?? 0) + e.gasto], []);
    grafico = <Lineas ancho={ancho} etiquetas={etiquetas} actual={acum(evo)} anterior={anterior ? acum(evoAnt) : null} formato={plataCorta} />;
    leyenda = <Leyenda items={[{ texto: nombres.actual, color: c.accent }, ...(anterior ? [{ texto: nombres.anterior, color: c.chevron, punteada: true }] : [])]} />;
  }

  return (
    <View onLayout={(e) => setAncho(Math.floor(e.nativeEvent.layout.width))}>
      <View style={{ height: ALTO }}>{grafico}</View>
      {detalle ? (
        <Pressable onPress={() => setElegido(null)} style={s.detalle} accessibilityRole="button" accessibilityLabel={`${detalle}. Tocá para cerrar`}>
          <Text style={s.detalleTexto}>{detalle}</Text>
        </Pressable>
      ) : null}
      {leyenda}
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  leyenda:      { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 },
  leyendaItem:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cuadro:       { width: 18, height: 12, borderRadius: 3 },
  raya:         { fontFamily: fonts.uiExtraBold, fontSize: 14, letterSpacing: -1 },
  leyendaTexto: { fontFamily: fonts.uiSemiBold, fontSize: 13.5, color: c.ink2 },
  detalle:      { marginTop: 8, alignSelf: 'flex-start', backgroundColor: c.ink, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  detalleTexto: { fontFamily: fonts.uiBold, fontSize: 13, color: c.onInk },
});
