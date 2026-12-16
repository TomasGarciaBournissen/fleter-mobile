import React, { useCallback, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { listarMiembros, cambiarRol, eliminarMiembro, salirDeEmpresa, listarInvitaciones, revocarInvitacion } from '../../services/empresa';
import { diaCorto, hora, fechaMedia } from '../../utils/fechas';
import { mensajeDeError } from '../../utils/errores';
import { DEV_MODE } from '../../config';
import { textoPermisos } from '../../utils/permisos';
import { Pantalla, Grupo, FilaGrupo, AvatarIniciales, BotonBarra, Pastilla, Nota, Boton, HojaInferior } from '../../components/ui';

const ROLES = { RESPONSABLE: 'Responsable', MIEMBRO: 'Miembro' };
const nombreDe = (m) => [m.nombre, m.apellido].filter(Boolean).join(' ');

// Equipo (diseño de celular dic-2026): miembros en una lista agrupada (el
// dueño abre la ficha de cada uno), «Tu empresa» con los datos y el historial
// de permisos, y abajo «Salir de la empresa». El dueño no se puede ir sin
// pasarle la empresa a otro. Con un backend sin permisos (`sistemaNuevo`
// false) queda el modelo viejo: responsables y miembros, en una hoja.
export default function EquipoScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { user, refrescarUsuario, logout } = useAuth();
  const { idOrg, organizacion, esResponsable, esDueno, sistemaNuevo } = useEmpresa();
  const [miembros, setMiembros] = useState(null);
  const [invitaciones, setInvitaciones] = useState([]);
  const [elegido, setElegido] = useState(null); // miembro (modelo viejo) | 'salir'
  const [accion, setAccion] = useState(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      const [m, inv] = await Promise.all([listarMiembros(idOrg), listarInvitaciones(idOrg).catch(() => [])]);
      setMiembros(m);
      setInvitaciones(inv.filter((i) => i.tipo === 'MIEMBRO'));
      setError('');
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos cargar el equipo.'));
    }
  }, [idOrg]);

  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const hacer = async (nombre, fn) => {
    setAccion(nombre);
    try {
      await fn();
      setElegido(null);
      await cargar();
    } catch (e) {
      setElegido(null);
      setError(mensajeDeError(e).replace(/promove a otro miembro antes/i, 'hacé responsable a otra persona antes.'));
    } finally {
      setAccion(null);
    }
  };

  // Irse deja la cuenta sin empresa: vuelve al alta de empresa
  const salir = () => hacer('salir', async () => {
    await salirDeEmpresa(idOrg);
    if (DEV_MODE) await logout(); else await refrescarUsuario();
  });

  const yo = (m) => m.id_usuario === user?.id_usuario;
  // Yo primero, después el dueño, después el resto
  const orden = (miembros ?? []).slice().sort((a, b) => (yo(b) - yo(a)) || ((b.es_dueno ? 1 : 0) - (a.es_dueno ? 1 : 0)));
  const m = elegido && elegido !== 'salir' ? elegido : null;
  const duenoNoSeVa = sistemaNuevo && esDueno;

  const subDe = (x) => (sistemaNuevo ? (x.es_dueno ? 'Todos los permisos' : textoPermisos(x)) : x.email);
  const abrir = (x) => {
    if (sistemaNuevo) return esResponsable && !yo(x) ? () => navigation.navigate('Miembro', { miembro: x }) : undefined;
    return esResponsable || yo(x) ? () => setElegido(x) : undefined;
  };

  return (
    <Pantalla titulo="Equipo" subtitulo={organizacion?.nombre} onVolver={() => navigation.goBack()}
      derecha={esResponsable ? <BotonBarra titulo="+ Invitar" onPress={() => navigation.navigate('Invitar', { tipo: 'MIEMBRO' })} /> : null}>
      {error ? <Nota tipo="error">{error}</Nota> : null}
      {miembros === null && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}

      {orden.length ? (
        <Grupo titulo={`Miembros (${orden.length})`} style={s.grupo}>
          {orden.map((x) => {
            const pastilla = sistemaNuevo ? (x.es_dueno ? 'Dueño' : null) : ROLES[x.rol];
            return (
              <FilaGrupo key={x.id_usuario} izquierda={<AvatarIniciales nombre={nombreDe(x)} lleno={yo(x)} />}
                titulo={`${nombreDe(x)}${yo(x) ? ' (vos)' : ''}`} sub={subDe(x)}
                derecha={pastilla ? <Pastilla tipo="acento" texto={pastilla} /> : null} onPress={abrir(x)} />
            );
          })}
        </Grupo>
      ) : null}

      {esResponsable && invitaciones.length ? (
        <Grupo titulo="Códigos sin usar" style={s.grupo}>
          {invitaciones.map((inv) => (
            <FilaGrupo key={inv.id_invitacion} icono="ticket-outline" titulo="Código de equipo" chevron={false}
              sub={`${inv.permisos ? `${textoPermisos({ permisos: inv.permisos })}\n` : ''}Vence ${diaCorto(inv.fecha_vencimiento)}, ${hora(inv.fecha_vencimiento)}`}
              derecha={<Pastilla tipo="error" texto="Revocar" />} accessibilityLabel="Revocar el código"
              onPress={() => hacer('revocar', () => revocarInvitacion(idOrg, inv.id_invitacion))} />
          ))}
        </Grupo>
      ) : null}

      <Grupo titulo="Tu empresa" style={s.grupo}>
        {esDueno || !sistemaNuevo ? <FilaGrupo titulo="Datos de la empresa" sub="Nombre, CUIT, dirección y factura" onPress={() => navigation.navigate('DatosEmpresa')} /> : null}
        {esDueno && sistemaNuevo ? <FilaGrupo titulo="Historial de permisos" sub="Quién cambió qué y cuándo" onPress={() => navigation.navigate('HistorialPermisos')} /> : null}
      </Grupo>

      {miembros ? (
        <Grupo style={s.grupo}>
          {duenoNoSeVa
            ? <FilaGrupo titulo="Salir de la empresa" sub="Sos el dueño: primero transferí la empresa a otro miembro" chevron={false} apagada />
            : <FilaGrupo peligro chevron={false} titulo="Salir de la empresa" sub="Dejás de ver sus viajes" onPress={() => setElegido('salir')} />}
        </Grupo>
      ) : null}

      {/* Modelo viejo (sin permisos): rol y sacar, en una hoja */}
      <HojaInferior visible={!!m} titulo={m ? `${nombreDe(m)}${yo(m) ? ' (vos)' : ''}` : ''} bajada={m ? `${ROLES[m.rol] ?? 'En el equipo'} desde el ${fechaMedia(m.fecha_alta)}.` : ''} onCerrar={() => setElegido(null)}>
        <View style={s.botones}>
          {m && esResponsable ? (
            <Boton titulo={m.rol === 'RESPONSABLE' ? 'Pasar a miembro' : 'Hacer responsable'} variante="borde" cargando={accion === 'rol'}
              onPress={() => hacer('rol', () => cambiarRol(idOrg, m.id_usuario, m.rol === 'RESPONSABLE' ? 'MIEMBRO' : 'RESPONSABLE'))} />
          ) : null}
          {m && esResponsable && !yo(m) ? (
            <Boton titulo="Sacar de la empresa" variante="peligroLleno" cargando={accion === 'eliminar'} onPress={() => hacer('eliminar', () => eliminarMiembro(idOrg, m.id_usuario))} />
          ) : null}
          <Boton titulo="Cancelar" variante="borde" onPress={() => setElegido(null)} />
        </View>
      </HojaInferior>

      <HojaInferior visible={elegido === 'salir'} titulo="¿Salir de la empresa?" onCerrar={() => setElegido(null)}
        bajada={`Dejás de ver sus viajes. Para volver, ${sistemaNuevo ? 'el dueño' : 'alguien responsable'} te tiene que pasar un código nuevo.`}>
        <View style={s.botones}>
          <Boton titulo="Salir" variante="peligroLleno" cargando={accion === 'salir'} onPress={salir} />
          <Boton titulo="Cancelar" variante="borde" onPress={() => setElegido(null)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

const createStyles = () => StyleSheet.create({
  grupo:   { marginTop: 18 },
  botones: { gap: 10 },
});
