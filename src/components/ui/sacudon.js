import { useCallback, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// Sacudón corto (300 ms) para «esto no va»: un campo con error o un botón
// deshabilitado que se tocó. Con «Reducir movimiento» activado no se mueve,
// solo vibra. Devuelve { estilo, sacudir }: `estilo` va en un Animated.View.
let reducir = false;
AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { reducir = !!v; }).catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => { reducir = !!v; });

export function vibrar(tipo = 'error') {
  if (Platform.OS === 'web') return;
  const t = { error: Haptics.NotificationFeedbackType.Error, aviso: Haptics.NotificationFeedbackType.Warning, exito: Haptics.NotificationFeedbackType.Success }[tipo];
  Haptics.notificationAsync(t).catch(() => {});
}

export function useSacudon() {
  const x = useRef(new Animated.Value(0)).current;
  const sacudir = useCallback((tipo = 'error') => {
    vibrar(tipo);
    if (reducir) return;
    x.setValue(0);
    const paso = (v) => Animated.timing(x, { toValue: v, duration: 50, useNativeDriver: Platform.OS !== 'web' });
    Animated.sequence([paso(8), paso(-8), paso(6), paso(-6), paso(3), paso(0)]).start();
  }, [x]);
  return { estilo: { transform: [{ translateX: x }] }, sacudir };
}

// Sacude cuando `valor` pasa de vacío a algo (p. ej. aparece un error)
export function useSacudonAlAparecer(valor) {
  const s = useSacudon();
  const antes = useRef(valor);
  useEffect(() => {
    if (valor && !antes.current) s.sacudir();
    antes.current = valor;
  }, [valor, s.sacudir]); // eslint-disable-line react-hooks/exhaustive-deps
  return s.estilo;
}
