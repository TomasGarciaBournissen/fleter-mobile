import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme, createNavigationContainerRef } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { pedirUbicacion } from '../services/ubicacion';
import { useTheme } from '../context/ThemeContext';
import { fontSize, spacing, radius } from '../theme';
import SplashScreen from '../screens/auth/SplashScreen';
import AuthStack from './AuthStack';
import OnboardingEmpresaStack from './OnboardingEmpresaStack';
import PymeStack from './PymeStack';
import ConductorStack from './ConductorStack';
import { escucharToques } from '../services/push';

const navRef = createNavigationContainerRef();

function RolNoSoportado({ onLogout }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing.lg }}>
      <Text style={{ fontSize: fontSize.h2, fontWeight: '800', color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.sm }}>
        Acceso no disponible
      </Text>
      <Text style={{ fontSize: fontSize.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.xl }}>
        Este rol solo tiene acceso desde la plataforma web.
      </Text>
      <TouchableOpacity
        onPress={onLogout}
        style={{ backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: spacing.md, paddingHorizontal: spacing.xl }}
      >
        <Text style={{ fontSize: fontSize.body, fontWeight: '800', color: colors.onAccent }}>Cerrar sesión</Text>
      </TouchableOpacity>
    </View>
  );
}

// Elige el stack según la sesión:
// sin sesión (o con un alta en curso) → entrada y alta
// cuenta de empresa sin empresa → registrar la empresa o sumarse con código
// conductor → ConductorStack · empresa → PymeStack. Los roles del marketplace
// (FLETERO, GERENTE) quedaron guardados en legacy/marketplace y ven «Acceso no disponible».
function Stacks({ user, altaEnCurso }) {
  if (!user || altaEnCurso) return <AuthStack />;
  if (user.rol === 'CLIENTE') return user.organizacion === null ? <OnboardingEmpresaStack /> : <PymeStack />;
  if (user.rol === 'CONDUCTOR') return <ConductorStack />;
  return null;
}

export default function RootNavigator() {
  const { user, loading, logout, altaEnCurso } = useAuth();
  const { colors, isDark } = useTheme();
  const [splashListo, setSplashListo] = useState(false);

  // Tocar una notificación push abre el viaje. Si la app todavía no tiene la
  // navegación lista (abría desde cerrada), se guarda y se abre al estar lista.
  const pendiente = useRef(null);
  const abrirAviso = (data) => {
    if (!navRef.isReady() || !user || altaEnCurso) { pendiente.current = data; return; }
    pendiente.current = null;
    const id = data?.id_viaje != null ? Number(data.id_viaje) : null;
    if (user.rol === 'CONDUCTOR') {
      // Desasignado o desvinculado: ese viaje ya no es suyo, va a la lista
      if (id && !['VIAJE_DESASIGNADO', 'DESVINCULADO'].includes(data?.tipo)) navRef.navigate('DetalleViaje', { id });
      else navRef.navigate('Pestanas', { screen: 'Viajes' });
    } else if (user.rol === 'CLIENTE' && user.organizacion) {
      if (id) navRef.navigate('Viaje', { id });
      else navRef.navigate('Alertas');
    }
  };
  const abrirRef = useRef(abrirAviso);
  abrirRef.current = abrirAviso;
  useEffect(() => escucharToques((d) => abrirRef.current(d)), []);
  // Empresa o conductor: al entrar se pide la ubicación (para los mapas y el buscador)
  useEffect(() => { if (user && !altaEnCurso) pedirUbicacion(); }, [user, altaEnCurso]);
  useEffect(() => { if (pendiente.current && user) abrirRef.current(pendiente.current); }, [user, altaEnCurso]);

  // Tema de React Navigation derivado de la paleta activa (evita flashes blancos)
  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary:    colors.primary,
      background: colors.background,
      card:       colors.surface1,
      text:       colors.textPrimary,
      border:     colors.line,
    },
  };

  // El splash se queda hasta que termina su animación y se resolvió la sesión
  if (loading || !splashListo) {
    return <SplashScreen onTerminar={() => setSplashListo(true)} />;
  }

  const rolNoSoportado = user && !altaEnCurso && !['CLIENTE', 'CONDUCTOR'].includes(user.rol);
  if (rolNoSoportado) {
    return <RolNoSoportado onLogout={logout} />;
  }

  return (
    <NavigationContainer ref={navRef} theme={navTheme} onReady={() => { if (pendiente.current) abrirRef.current(pendiente.current); }}>
      <Stacks user={user} altaEnCurso={altaEnCurso} />
    </NavigationContainer>
  );
}
