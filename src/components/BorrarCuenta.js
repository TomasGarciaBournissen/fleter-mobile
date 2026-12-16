import React, { useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { borrarCuenta, entraConContrasena, reautenticarConContrasena, reautenticarConGoogle } from '../services/auth';
import { useGoogleLogin } from '../services/google';
import { mensajeDeError } from '../utils/errores';
import { Boton, Campo, HojaInferior, Nota } from './ui';

// «Borrar mi cuenta» (DELETE /api/auth/cuenta): inmediato e irreversible.
// Si la sesión se abrió hace más de 5 minutos el backend pide reconfirmar
// (401 REAUTENTICAR): con la contraseña o con Google, y se reintenta solo.
// Los conflictos (viaje en curso, dueño con equipo) los explica el backend.
// `boton(abrir)`: para dibujar otro disparador (por ejemplo, una fila de Perfil)
export default function BorrarCuenta({ consecuencias, boton }) {
  const { logout } = useAuth();
  const [abierta, setAbierta] = useState(false);
  const [paso, setPaso] = useState('confirmar'); // confirmar | reautenticar
  const [contrasena, setContrasena] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const conContrasena = entraConContrasena();

  const cerrar = () => { if (cargando) return; setAbierta(false); setPaso('confirmar'); setContrasena(''); setError(''); };

  const borrar = async () => {
    setError('');
    setCargando(true);
    try {
      await borrarCuenta();
      setAbierta(false);
      await logout().catch(() => {}); // la cuenta de Firebase ya no existe
    } catch (e) {
      if (e?.response?.data?.codigo === 'REAUTENTICAR') {
        setPaso('reautenticar');
      } else {
        setError(mensajeDeError(e, 'No pudimos borrar tu cuenta. Probá de nuevo.'));
      }
    } finally {
      setCargando(false);
    }
  };

  const reconfirmar = async (fn) => {
    setError('');
    setCargando(true);
    try {
      await fn();
    } catch (e) {
      setCargando(false);
      setError(e?.code === 'auth/invalid-credential' || e?.code === 'auth/wrong-password'
        ? 'La contraseña no es correcta.' : mensajeDeError(e));
      return;
    }
    await borrar();
  };

  const google = useGoogleLogin({
    alEntrar: (idToken) => reconfirmar(() => reautenticarConGoogle(idToken)),
    onError: (e) => setError(mensajeDeError(e)),
  });

  return (
    <View style={boton ? undefined : { marginTop: 8 }}>
      {boton ? boton(() => setAbierta(true)) : <Boton titulo="Borrar mi cuenta" variante="fantasma" onPress={() => setAbierta(true)} />}
      <HojaInferior
        visible={abierta}
        titulo={paso === 'confirmar' ? '¿Borrar tu cuenta?' : 'Confirmá que sos vos'}
        bajada={paso === 'confirmar'
          ? `Se borra ya y no se puede deshacer. ${consecuencias}`
          : conContrasena
            ? 'Por seguridad, escribí tu contraseña para borrar la cuenta.'
            : 'Por seguridad, volvé a entrar con Google para borrar la cuenta.'}
        onCerrar={cerrar}
      >
        {paso === 'reautenticar' && conContrasena ? (
          <Campo label="Contraseña" secreto value={contrasena} onChangeText={(t) => { setContrasena(t); setError(''); }}
            autoComplete="current-password" textContentType="password" />
        ) : null}
        {error ? <Nota tipo="error">{error}</Nota> : null}
        {paso === 'confirmar' ? (
          <Boton titulo="Borrar mi cuenta" variante="peligroLleno" cargando={cargando} onPress={borrar} />
        ) : conContrasena ? (
          <Boton titulo="Confirmar y borrar" variante="peligroLleno" cargando={cargando} deshabilitado={!contrasena}
            onPress={() => reconfirmar(() => reautenticarConContrasena(contrasena))} />
        ) : (
          <Boton titulo="Entrar con Google y borrar" variante="peligroLleno" cargando={cargando || google.cargando}
            deshabilitado={!google.listo} onPress={google.entrar} />
        )}
        <Boton titulo="Cancelar" variante="borde" onPress={cerrar} />
      </HojaInferior>
    </View>
  );
}
