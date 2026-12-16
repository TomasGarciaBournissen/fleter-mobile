import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useThemedStyles } from '../../context/ThemeContext';
import { DEV_MODE } from '../../config';
import { fonts, sombraTarjeta } from '../../theme';
import { loginEmail } from '../../services/auth';
import { useGoogleLogin, GOOGLE_CONFIGURADO } from '../../services/google';
import { mensajeDeError } from '../../utils/errores';
import { emailValido } from '../../utils/formularios';
import { Pantalla, Marca, Campo, Boton, Separador, Enlace, Nota, Opcion, SelectorSegmentado } from '../../components/ui';
import GoogleLogo from '../../components/GoogleLogo';

const TITULOS = {
  entrar:    ['Tu logística, de punta a punta.', 'Entrá para ver tus viajes en vivo, asignar nuevos y saber cuánto gastás.'],
  EMPRESA:   ['Ordená los viajes de tu empresa.', 'Asignale viajes a tus conductores de confianza y seguilos en vivo.'],
  CONDUCTOR: ['Trabajá con las empresas de siempre.', 'Recibí los viajes, confirmalos con tu vehículo y cerralos con el remito.'],
};

// Acceso (diseño de celular dic-2026): un selector «Iniciar sesión / Crear
// cuenta» en una tarjeta. Crear cuenta elige cómo se usa Fleter y sigue al
// alta con Google o con el email (los datos que pide el backend —DNI,
// teléfono, licencia— van en las pantallas del alta).
export default function LoginScreen({ navigation, route }) {
  const s = useThemedStyles(createStyles);
  const { mockLogin, errorSesion, setErrorSesion, registroToken, setRolEnAlta } = useAuth();
  const [modo, setModo] = useState(route.params?.crear ? 'crear' : 'entrar');
  const [tipo, setTipo] = useState('EMPRESA');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const refContrasena = useRef(null);
  const tipoGoogle = useRef(null); // el tipo elegido al tocar «Registrarme con Google»

  // Entró con Google sin cuenta en Fleter: a completar el alta con ese token.
  // Si lo hizo desde «Crear cuenta», ya eligió el tipo: va directo a sus datos.
  useEffect(() => {
    if (!registroToken) return;
    const t = tipoGoogle.current;
    if (t) {
      setRolEnAlta(t === 'EMPRESA' ? 'CLIENTE' : 'CONDUCTOR');
      navigation.navigate(t === 'EMPRESA' ? 'RegistroEmpresa' : 'RegistroConductor');
    } else {
      navigation.navigate('TipoCuenta');
    }
  }, [registroToken, navigation, setRolEnAlta]);

  const google = useGoogleLogin({ onError: (e) => setError(mensajeDeError(e)) });
  const errorVisible = error || errorSesion;
  const [titulo, bajada] = TITULOS[modo === 'entrar' ? 'entrar' : tipo];

  const entrar = async () => {
    setError(''); setErrorSesion('');
    if (DEV_MODE) {
      // Sin Firebase: un email con «conductor» o «martin» entra como conductor
      mockLogin(/conductor|martin/i.test(email) ? 'CONDUCTOR' : 'CLIENTE');
      return;
    }
    if (!emailValido(email) || !contrasena) {
      setError('Completá tu email y tu contraseña.');
      return;
    }
    setCargando(true);
    try {
      await loginEmail(email.trim().toLowerCase(), contrasena);
      // AuthContext detecta la sesión y RootNavigator cambia de stack
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  };

  const conGoogle = () => {
    setError(''); setErrorSesion('');
    if (!GOOGLE_CONFIGURADO) {
      setError('Entrar con Google todavía no está disponible en esta versión. Usá tu email.');
      return;
    }
    tipoGoogle.current = modo === 'crear' ? tipo : null;
    google.entrar();
  };

  const crearConEmail = () => {
    setRolEnAlta(tipo === 'EMPRESA' ? 'CLIENTE' : 'CONDUCTOR');
    navigation.navigate(tipo === 'EMPRESA' ? 'RegistroEmpresa' : 'RegistroConductor');
  };

  const botonGoogle = (
    <Boton titulo={modo === 'entrar' ? 'Continuar con Google' : 'Registrarme con Google'} variante="borde"
      icono={<GoogleLogo size={20} />} cargando={google.cargando} onPress={conGoogle} />
  );

  return (
    <Pantalla contenidoStyle={s.contenido}>
      <Marca conEslogan={false} style={{ marginTop: 8 }} />
      <Text style={s.titulo} accessibilityRole="header">{titulo}</Text>
      <Text style={s.bajada}>{bajada}</Text>

      <View style={s.tarjeta}>
        <SelectorSegmentado valor={modo} onCambiar={(m) => { setModo(m); setError(''); setErrorSesion(''); }}
          opciones={[{ id: 'entrar', titulo: 'Iniciar sesión' }, { id: 'crear', titulo: 'Crear cuenta' }]} style={s.selector} />

        {modo === 'entrar' ? (
          <>
            {botonGoogle}
            <Separador texto="o con tu email" />
            <Campo label="Email" value={email} placeholder="vos@empresa.com"
              onChangeText={(t) => { setEmail(t); setError(''); }}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress"
              returnKeyType="next" onSubmitEditing={() => refContrasena.current?.focus()} error={!!errorVisible} style={{ marginTop: 0 }} />
            <Campo ref={refContrasena} label="Contraseña" value={contrasena} placeholder="Tu contraseña"
              onChangeText={(t) => { setContrasena(t); setError(''); }} secreto
              autoComplete="current-password" textContentType="password" returnKeyType="done" onSubmitEditing={entrar} error={errorVisible} />
            <View style={s.olvide}>
              <Enlace onPress={() => navigation.navigate('RecuperarContrasena', { email })}>¿Te olvidaste la contraseña?</Enlace>
            </View>
            <Boton titulo="Iniciar sesión" onPress={entrar} cargando={cargando} />
            {DEV_MODE ? <Nota>Modo desarrollo: entrás sin contraseña. Con «conductor» en el email entrás como conductor.</Nota> : null}
          </>
        ) : (
          <>
            <Text style={s.pregunta}>¿Cómo vas a usar Fleter?</Text>
            <View style={s.opciones} accessibilityRole="radiogroup">
              <Opcion compacta icono="office-building-outline" titulo="Tengo una empresa" descripcion="Asigno viajes a mis conductores"
                seleccionada={tipo === 'EMPRESA'} onPress={() => setTipo('EMPRESA')} />
              <Opcion compacta icono="steering" titulo="Soy conductor" descripcion="Hago los viajes con mi vehículo"
                seleccionada={tipo === 'CONDUCTOR'} onPress={() => setTipo('CONDUCTOR')} />
            </View>
            {botonGoogle}
            <Separador texto="o con tu email" />
            <Boton titulo={tipo === 'EMPRESA' ? 'Crear cuenta de empresa' : 'Crear cuenta de conductor'} onPress={crearConEmail} />
            {errorVisible ? <Nota tipo="error">{errorVisible}</Nota> : null}
            <Text style={s.legal}>Al crear la cuenta aceptás los términos y la política de privacidad.</Text>
          </>
        )}
      </View>
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  contenido: { paddingBottom: 32 },
  titulo:    { fontFamily: fonts.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.8, color: c.ink, marginTop: 26 },
  bajada:    { fontFamily: fonts.ui, fontSize: 16, lineHeight: 23, color: c.ink2, marginTop: 10 },
  tarjeta:   { ...sombraTarjeta(c), padding: 16, marginTop: 24, gap: 12 },
  selector:  { height: 44, marginBottom: 4 },
  pregunta:  { fontFamily: fonts.uiBold, fontSize: 14, color: c.ink2, marginTop: 4 },
  opciones:  { gap: 10 },
  olvide:    { alignItems: 'flex-start', marginVertical: 2 },
  legal:     { fontFamily: fonts.ui, fontSize: 12.5, lineHeight: 18, color: c.ink3, textAlign: 'center' },
});
