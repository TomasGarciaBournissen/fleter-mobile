import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { editarPerfil } from '../../services/empresa';
import { formatearDni } from '../../utils/formularios';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Campo, Boton, Nota } from '../../components/ui';

// Tus datos (diseño de celular dic-2026): nombre, apellido y teléfono
// (PUT /api/auth/perfil). El DNI y el email no se cambian desde acá.
export default function MisDatosScreen({ navigation }) {
  const { user, refrescarUsuario } = useAuth();
  const inicial = { nombre: user?.nombre ?? '', apellido: user?.apellido ?? '', telefono: user?.telefono ?? '' };
  const [f, setF] = useState(inicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const cambiar = (k) => (t) => setF((x) => ({ ...x, [k]: t }));
  const cambio = f.nombre !== inicial.nombre || f.apellido !== inicial.apellido || f.telefono !== inicial.telefono;

  const guardar = async () => {
    setError('');
    setGuardando(true);
    try {
      await editarPerfil(f);
      await refrescarUsuario().catch(() => {});
      navigation.goBack();
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos guardar tus datos. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  const motivo = !f.nombre.trim() ? 'Poné tu nombre.' : !f.apellido.trim() ? 'Poné tu apellido.' : !cambio ? 'No cambiaste nada.' : null;

  return (
    <Pantalla titulo="Tus datos" onVolver={() => navigation.goBack()}
      pie={<Boton titulo="Guardar" onPress={guardar} cargando={guardando} deshabilitado={!!motivo} motivo={motivo} />}>
      <Campo label="Nombre" value={f.nombre} onChangeText={cambiar('nombre')} autoCapitalize="words" />
      <Campo label="Apellido" value={f.apellido} onChangeText={cambiar('apellido')} autoCapitalize="words" />
      {user?.dni ? <Campo label="DNI" mono value={formatearDni(user.dni)} editable={false} hint="No se cambia desde la app." /> : null}
      <Campo label="Teléfono" opcional value={f.telefono} onChangeText={cambiar('telefono')} keyboardType="phone-pad" placeholder="+54 9 11 …" />
      {error ? <Nota tipo="error">{error}</Nota> : null}
    </Pantalla>
  );
}
