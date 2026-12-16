import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';

// Rueda de hora propia (UXUI.md: nada de pickers nativos): una columna de
// horas (00 a 23) y otra de minutos en franjas de 15. Se gira con el dedo o se
// toca un número. `valor` y lo que devuelve onCambiar son 'HH:MM'.
// `libre(h, m)` apaga las franjas que no se pueden elegir (por ejemplo, las
// que ya pasaron hoy): la rueda nunca se queda parada en una apagada.
const HORAS = Array.from({ length: 24 }, (_, i) => i);
const MINUTOS = [0, 15, 30, 45];
const VISIBLES = 3; // renglones a la vista; el del medio es el elegido
const dos = (n) => String(n).padStart(2, '0');

export const aTexto = (h, m) => `${dos(h)}:${dos(m)}`;
export const deTexto = (t) => (t ? t.split(':').map(Number) : [8, 0]);

// La franja libre más cercana a la pedida (primero para adelante)
function cercana(valores, i, esLibre) {
  if (esLibre(valores[i])) return i;
  for (let d = 1; d < valores.length; d++) {
    if (i + d < valores.length && esLibre(valores[i + d])) return i + d;
    if (i - d >= 0 && esLibre(valores[i - d])) return i - d;
  }
  return i;
}

export function ajustarHora(texto, libre = () => true) {
  let [h, m] = deTexto(texto);
  const hi = cercana(HORAS, h, (x) => MINUTOS.some((mm) => libre(x, mm)));
  if (hi !== h) { h = HORAS[hi]; m = MINUTOS.find((mm) => libre(h, mm)) ?? 0; }
  const mi = cercana(MINUTOS, Math.max(0, MINUTOS.indexOf(m)), (mm) => libre(h, mm));
  return aTexto(h, MINUTOS[mi]);
}

function Columna({ valores, indice, onIndice, esLibre, etiqueta, alto }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const ref = useRef(null);
  const reportado = useRef(indice);
  const espera = useRef(null);
  const ubicada = useRef(false);
  const [centro, setCentro] = useState(indice);

  // Cuando el valor cambia desde afuera (o se corrige a una franja libre)
  useEffect(() => {
    setCentro(indice);
    if (indice === reportado.current) return;
    reportado.current = indice;
    ref.current?.scrollTo({ y: indice * alto, animated: true });
  }, [indice, alto]);

  useEffect(() => () => clearTimeout(espera.current), []);

  const fijar = (y) => {
    clearTimeout(espera.current);
    const crudo = Math.max(0, Math.min(valores.length - 1, Math.round(y / alto)));
    const i = cercana(valores, crudo, esLibre);
    reportado.current = i;
    setCentro(i);
    if (i !== crudo || Math.abs(y - i * alto) > 1) ref.current?.scrollTo({ y: i * alto, animated: true });
    if (i !== indice) onIndice(i);
  };

  // En iOS y Android termina con el impulso; en la web no hay ese evento, así
  // que se fija cuando el scroll se queda quieto un momento
  const alMover = (e) => {
    const y = e.nativeEvent.contentOffset.y;
    setCentro(Math.max(0, Math.min(valores.length - 1, Math.round(y / alto))));
    clearTimeout(espera.current);
    espera.current = setTimeout(() => fijar(y), 140);
  };

  const mover = (paso) => {
    let i = indice + paso;
    while (i >= 0 && i < valores.length && !esLibre(valores[i])) i += paso;
    if (i >= 0 && i < valores.length) onIndice(i);
  };

  return (
    <View
      style={[s.columna, { height: alto * VISIBLES }]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={etiqueta}
      accessibilityValue={{ text: dos(valores[indice]) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => mover(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
    >
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        snapToInterval={alto}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={alMover}
        onMomentumScrollEnd={(e) => fijar(e.nativeEvent.contentOffset.y)}
        // contentOffset solo lo respeta iOS: en Android y la web se ubica al medir
        contentOffset={{ x: 0, y: indice * alto }}
        onContentSizeChange={() => { if (!ubicada.current) { ubicada.current = true; ref.current?.scrollTo({ y: indice * alto, animated: false }); } }}
        contentContainerStyle={{ paddingVertical: alto * Math.floor(VISIBLES / 2) }}
        nestedScrollEnabled
      >
        {valores.map((v, i) => {
          const lejos = Math.abs(i - centro);
          const libre = esLibre(v);
          return (
            <Pressable key={v} disabled={!libre} onPress={() => { ref.current?.scrollTo({ y: i * alto, animated: true }); onIndice(i); }}
              importantForAccessibility="no" style={[s.renglon, { height: alto }]}>
              <Text style={[
                s.numero,
                lejos === 0 ? s.numeroCentro : { opacity: 0.45 },
                !libre && { color: colors.ink4, textDecorationLine: 'line-through' },
              ]}>{dos(v)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function RuedaHora({ valor, onCambiar, libre = () => true, style }) {
  const s = useThemedStyles(createStyles);
  const { fontScale } = useWindowDimensions();
  // 44 px por renglón: el mínimo cómodo para el dedo (con 34 se erraba y se
  // terminaba moviendo la página en vez de la rueda)
  const alto = Math.round(44 * Math.max(1, Math.min(fontScale, 1.5)));
  const [h, m] = deTexto(valor);
  const hi = Math.max(0, HORAS.indexOf(h));
  const mi = Math.max(0, MINUTOS.indexOf(m));

  const elegirHora = (i) => {
    const nh = HORAS[i];
    // Si el minuto que estaba no se puede a esa hora, el primero que sí
    const nm = libre(nh, m) ? m : MINUTOS.find((mm) => libre(nh, mm)) ?? m;
    onCambiar(aTexto(nh, nm));
  };

  return (
    <View style={[s.rueda, style]}>
      <View pointerEvents="none" style={[s.banda, { top: alto * Math.floor(VISIBLES / 2), height: alto }]} />
      <Columna valores={HORAS} indice={hi} onIndice={elegirHora} etiqueta="Hora" alto={alto}
        esLibre={(x) => MINUTOS.some((mm) => libre(x, mm))} />
      <Text style={s.dosPuntos} importantForAccessibility="no">:</Text>
      <Columna valores={MINUTOS} indice={mi} onIndice={(i) => onCambiar(aTexto(h, MINUTOS[i]))} etiqueta="Minutos" alto={alto}
        esLibre={(mm) => libre(h, mm)} />
    </View>
  );
}

const createStyles = (c) => StyleSheet.create({
  // Sin relleno alrededor: toda la caja gira la rueda (los bordes muertos hacían
  // que el dedo moviera la página)
  rueda:        { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', borderRadius: 14, backgroundColor: c.surface2 },
  banda:        { position: 'absolute', left: 4, right: 4, borderRadius: 10, backgroundColor: c.surface, borderWidth: 1, borderColor: c.line },
  columna:      { width: 68, overflow: 'hidden' },
  renglon:      { alignItems: 'center', justifyContent: 'center' },
  numero:       { fontFamily: fonts.mono, fontSize: 17, color: c.ink3 },
  numeroCentro: { fontFamily: fonts.monoMedium, fontSize: 20, color: c.ink },
  dosPuntos:    { width: 8, textAlign: 'center', fontFamily: fonts.monoMedium, fontSize: 20, color: c.ink, marginBottom: 2 },
});
