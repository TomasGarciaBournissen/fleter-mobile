import React, { useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { editarPerfil } from '../../services/empresa';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Titulo, Campo, Boton, Nota } from '../../components/ui';
import BorrarCuenta from '../../components/BorrarCuenta';
import { useEmpresa } from '../../context/EmpresaContext';

// Mis datos: nombre, apellido y teléfono (PUT /api/auth/perfil). El email es
// el de la cuenta y no se cambia desde acá.
export default function MisDatosScreen({ navigation }) {
  const { user, refrescarUsuario } = useAuth();
  const { esDueno } = useEmpresa();
  const [f, setF] = useState({ nombre: user?.nombre ?? '', apellido: user?.apellido ?? '', telefono: user?.telefono ?? '' });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  const cambiar = (k) => (t) => { setOk(false); setF((x) => ({ ...x, [k]: t })); };

  const guardar = async () => {
    setError('');
    setGuardando(true);
    try {
      await editarPerfil(f);
      await refrescarUsuario().catch(() => {});
      setOk(true);
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos guardar tus datos. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla onVolver={() => navigation.goBack()}
      pie={<Boton titulo="Guardar" onPress={guardar} cargando={guardando} deshabilitado={!f.nombre.trim() || !f.apellido.trim()} />}>
      <Titulo>Mis datos</Titulo>
      <Campo label="Nombre" value={f.nombre} onChangeText={cambiar('nombre')} autoCapitalize="words" />
      <Campo label="Apellido" value={f.apellido} onChangeText={cambiar('apellido')} autoCapitalize="words" />
      <Campo label="Teléfono" opcional value={f.telefono} onChangeText={cambiar('telefono')} keyboardType="phone-pad" placeholder="+54 9 11 …" />
      <Campo label="Email" value={user?.email} editable={false} hint="Es el de tu cuenta: no se cambia desde acá." />
      {ok ? <Nota tipo="ok">Listo, guardamos tus datos.</Nota> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}
      <View style={{ marginTop: 28 }}>
        <BorrarCuenta consecuencias={esDueno
          ? 'Si sos el único en la empresa, la empresa queda suspendida: se desvinculan sus conductores y se cancelan los viajes que no empezaron. Si hay más gente en el equipo, primero pasale la empresa a otra persona.'
          : 'Salís del equipo de tu empresa. Los viajes que cargaste quedan en el historial, sin tus datos.'} />
      </View>
    </Pantalla>
  );
}
