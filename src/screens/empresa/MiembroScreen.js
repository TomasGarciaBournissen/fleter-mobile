import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { cambiarPermisos, transferirEmpresa, eliminarMiembro } from '../../services/empresa';
import { efectivos } from '../../utils/permisos';
import { fechaMedia } from '../../utils/fechas';
import { formatearTelefono } from '../../utils/formularios';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Grupo, FilaGrupo, AvatarIniciales, Nota, Boton, HojaInferior } from '../../components/ui';
import ElegirPermisos from '../../components/empresa/ElegirPermisos';

const nombreDe = (m) => [m.nombre, m.apellido].filter(Boolean).join(' ');

// Una persona del equipo, vista por el dueño (diseño de celular dic-2026):
// cada permiso con su interruptor, que se guarda al tocarlo (si falla, vuelve
// a como estaba); abajo, transferir la empresa o sacarla.
export default function MiembroScreen({ navigation, route }) {
  const { miembro: m } = route.params;
  const s = useThemedStyles(createStyles);
  const { refrescarUsuario } = useAuth();
  const { idOrg } = useEmpresa();
  const [permisos, setPermisos] = useState([...efectivos(m.permisos_efectivos ?? m.permisos)]);
  const [guardando, setGuardando] = useState(false);
  const [hoja, setHoja] = useState(null); // 'transferir' | 'sacar'
  const [accion, setAccion] = useState(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const nombre = nombreDe(m);

  const cambiar = async (nuevos) => {
    const antes = permisos;
    setPermisos(nuevos);
    setGuardando(true);
    setError(''); setAviso('');
    try {
      await cambiarPermisos(idOrg, m.id_usuario, nuevos);
      setAviso(`Listo: ${m.nombre} ya ve el cambio en su app.`);
    } catch (e) {
      setPermisos(antes);
      setError(mensajeDeError(e, 'No pudimos cambiar el permiso. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  const hacer = async (que, fn) => {
    setAccion(que);
    setError('');
    try {
      await fn();
      setHoja(null);
      return true;
    } catch (e) {
      setHoja(null);
      setError(mensajeDeError(e));
      return false;
    } finally {
      setAccion(null);
    }
  };

  const transferir = async () => {
    if (await hacer('transferir', () => transferirEmpresa(idOrg, m.id_usuario))) {
      await refrescarUsuario().catch(() => {});
      navigation.goBack();
    }
  };
  const sacar = async () => {
    if (await hacer('sacar', () => eliminarMiembro(idOrg, m.id_usuario))) navigation.goBack();
  };

  const contacto = [m.email, m.telefono ? formatearTelefono(m.telefono) : null].filter(Boolean).join(' · ');

  return (
    <Pantalla titulo={nombre} onVolver={() => navigation.goBack()}>
      <View style={s.cabeza}>
        <AvatarIniciales nombre={nombre} tamano={76} />
        <Text style={s.nombre}>{nombre}</Text>
        {contacto ? <Text style={s.contacto}>{contacto}</Text> : null}
        {m.fecha_alta ? <Text style={s.desde}>Miembro desde el {fechaMedia(m.fecha_alta)}</Text> : null}
      </View>

      <ElegirPermisos titulo="Permisos" valor={permisos} onCambiar={cambiar} deshabilitado={guardando} style={s.grupo} />
      <Text style={s.pie}>Sin permisos, solo ve el nombre de la empresa, quién es el dueño y los miembros.</Text>
      {aviso ? <Nota tipo="ok">{aviso}</Nota> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}

      <Grupo style={s.grupo}>
        <FilaGrupo titulo={`Transferir la empresa a ${m.nombre}`} sub="Pasa a ser el dueño. Vos quedás como miembro" onPress={() => setHoja('transferir')} />
        <FilaGrupo peligro chevron={false} titulo="Sacar de la empresa" onPress={() => setHoja('sacar')} />
      </Grupo>

      <HojaInferior visible={hoja === 'transferir'} titulo={`¿Transferir la empresa a ${m.nombre}?`} onCerrar={() => setHoja(null)}
        bajada={`${m.nombre} pasa a ser el dueño: invita y saca personas, elige los permisos y edita los datos de la empresa. Vos seguís en el equipo con todos los permisos, pero ya no podés cambiar nada de eso. Solo ${m.nombre} te la puede devolver.`}>
        <View style={s.botones}>
          <Boton titulo="Transferir" variante="peligroLleno" cargando={accion === 'transferir'} onPress={transferir} />
          <Boton titulo="Cancelar" variante="borde" onPress={() => setHoja(null)} />
        </View>
      </HojaInferior>

      <HojaInferior visible={hoja === 'sacar'} titulo={`¿Sacar a ${m.nombre} de la empresa?`} onCerrar={() => setHoja(null)}
        bajada="Deja de ver la empresa al instante. Para volver, le tenés que pasar un código nuevo.">
        <View style={s.botones}>
          <Boton titulo="Sacar de la empresa" variante="peligroLleno" cargando={accion === 'sacar'} onPress={sacar} />
          <Boton titulo="Cancelar" variante="borde" onPress={() => setHoja(null)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  cabeza:   { alignItems: 'center', gap: 4, marginTop: 8 },
  nombre:   { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.3, color: c.ink, marginTop: 6, textAlign: 'center' },
  contacto: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: c.ink2, textAlign: 'center' },
  desde:    { fontFamily: fonts.ui, fontSize: 13, color: c.ink3 },
  grupo:    { marginTop: 20 },
  pie:      { fontFamily: fonts.ui, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 10, marginHorizontal: 4 },
  botones:  { gap: 10 },
});
