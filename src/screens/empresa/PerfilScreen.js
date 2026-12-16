import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { obtenerOrganizacion, listarMiembros } from '../../services/empresa';
import { entraConContrasena } from '../../services/auth';
import { formatearCuit, formatearDni, formatearTelefono } from '../../utils/formularios';
import { fechaLarga } from '../../utils/fechas';
import { textoPlan } from '../../utils/suscripcion';
import { Pantalla, Grupo, FilaGrupo, FilaDato, AvatarIniciales, Pastilla, SelectorSegmentado, Boton, HojaInferior } from '../../components/ui';
import BorrarCuenta from '../../components/BorrarCuenta';

const TEMAS = [{ id: 'light', titulo: 'Claro' }, { id: 'dark', titulo: 'Oscuro' }, { id: 'system', titulo: 'Automático' }];

// Perfil (diseño de celular dic-2026): tus datos, los de tu empresa (los
// fiscales solo los ve el dueño) y la cuenta: cómo entrás, desde cuándo, el
// tema, cerrar sesión y borrar la cuenta. El dueño con más gente en el equipo
// no puede borrarla: primero transfiere la empresa.
export default function PerfilScreen({ navigation }) {
  const s = useThemedStyles(createStyles);
  const { mode, setMode } = useTheme();
  const { user, logout } = useAuth();
  const { idOrg, organizacion, esDueno, sistemaNuevo, suscripcion } = useEmpresa();
  const [org, setOrg] = useState(null);
  const [miembros, setMiembros] = useState(null);
  const [bloqueo, setBloqueo] = useState(false);

  useFocusEffect(useCallback(() => {
    obtenerOrganizacion(idOrg).then(setOrg).catch(() => {});
    listarMiembros(idOrg).then(setMiembros).catch(() => {});
  }, [idOrg]));

  const nombre = [user?.nombre, user?.apellido].filter(Boolean).join(' ');
  const nombreEmpresa = org?.nombre ?? organizacion?.nombre;
  const rol = sistemaNuevo ? (esDueno ? 'Dueño' : 'Miembro') : (esDueno ? 'Responsable' : 'Miembro');
  const fiscales = esDueno || !sistemaNuevo; // el backend solo se los manda al dueño
  const duenoConEquipo = sistemaNuevo && esDueno && (miembros?.length ?? 1) > 1;
  const plan = textoPlan(suscripcion);

  return (
    <Pantalla titulo="Perfil" onVolver={() => navigation.goBack()}>
      <View style={s.cabeza}>
        <AvatarIniciales nombre={nombre} tamano={68} lleno />
        <View style={s.cabezaTextos}>
          <Text style={s.nombre}>{nombre}</Text>
          {user?.email ? <Text style={s.email} numberOfLines={1}>{user.email}</Text> : null}
          {nombreEmpresa ? <View style={s.pastilla}><Pastilla tipo="acento" texto={`${rol} de ${nombreEmpresa}`} /></View> : null}
        </View>
      </View>

      <Grupo titulo="Tus datos" style={s.grupo}>
        <FilaDato etiqueta="Nombre y apellido" valor={nombre} />
        {user?.dni ? <FilaDato etiqueta="DNI" valor={formatearDni(user.dni)} /> : null}
        <FilaDato etiqueta="Teléfono" valor={user?.telefono ? formatearTelefono(user.telefono) : 'Sin cargar'} />
        <FilaGrupo acento titulo="Editar tus datos" onPress={() => navigation.navigate('MisDatos')} />
      </Grupo>

      <Grupo titulo="Tu empresa" style={s.grupo}>
        <FilaDato etiqueta="Empresa" valor={nombreEmpresa} />
        {fiscales && org ? <FilaDato etiqueta="CUIT" valor={org.cuit ? formatearCuit(org.cuit) : 'Sin cargar'} /> : null}
        {fiscales && org ? <FilaDato etiqueta="Razón social" valor={org.razon_social || 'Sin cargar'} /> : null}
        {fiscales && org ? <FilaDato etiqueta="Dirección" valor={org.direccion || 'Sin cargar'} /> : null}
        {fiscales && org ? <FilaDato etiqueta="Factura por defecto" valor={org.factura_a_por_defecto ? 'Factura A' : 'Sin factura A'} /> : null}
        {plan ? <FilaDato etiqueta="Plan" valor={plan} /> : null}
        <FilaGrupo acento titulo="Ir a Equipo" sub={fiscales ? 'Ahí editás los datos de la empresa y los miembros' : 'Los miembros de la empresa'}
          onPress={() => navigation.navigate('Equipo')} />
      </Grupo>

      <Grupo titulo="Cuenta" style={s.grupo}>
        {user?.email ? <FilaDato etiqueta="Email" valor={user.email} /> : null}
        <FilaDato etiqueta="Entrás con" valor={entraConContrasena() ? 'Email y contraseña' : 'Google'}
          info="Es como iniciás sesión. Para cambiarlo, cerrá sesión y entrá con el otro método usando el mismo email." />
        {user?.fecha_registro ? <FilaDato etiqueta="Miembro desde" valor={fechaLarga(user.fecha_registro)} /> : null}
        <View style={s.tema}>
          <Text style={s.temaTitulo}>Tema</Text>
          <SelectorSegmentado opciones={TEMAS} valor={mode} onCambiar={setMode} />
        </View>
      </Grupo>

      <Grupo style={s.grupo}>
        <FilaGrupo chevron={false} titulo="Cerrar sesión" onPress={() => logout()} />
        {duenoConEquipo
          ? <FilaGrupo peligro chevron={false} titulo="Borrar la cuenta" onPress={() => setBloqueo(true)} />
          : (
            <BorrarCuenta
              consecuencias={esDueno
                ? 'Como sos el único en la empresa, la empresa queda suspendida: se desvinculan sus conductores y se cancelan los viajes que no empezaron.'
                : 'Salís del equipo de tu empresa. Los viajes que cargaste quedan en el historial, sin tus datos.'}
              boton={(abrir) => <FilaGrupo peligro chevron={false} titulo="Borrar la cuenta" onPress={abrir} />} />
          )}
      </Grupo>

      <HojaInferior visible={bloqueo} titulo="Todavía no podés borrar tu cuenta" onCerrar={() => setBloqueo(false)}
        bajada={`Sos el dueño de ${nombreEmpresa ?? 'la empresa'}. Primero transferí la empresa a otro miembro desde Equipo. Después vas a poder borrar tu cuenta.`}>
        <Boton titulo="Ir a Equipo" onPress={() => { setBloqueo(false); navigation.navigate('Equipo'); }} />
        <Boton titulo="Entendido" variante="borde" onPress={() => setBloqueo(false)} />
      </HojaInferior>
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  cabeza:       { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
  cabezaTextos: { flex: 1, minWidth: 0 },
  nombre:       { fontFamily: fonts.display, fontSize: 22, letterSpacing: -0.3, color: c.ink },
  email:        { fontFamily: fonts.uiSemiBold, fontSize: 14, color: c.ink2, marginTop: 2 },
  pastilla:     { flexDirection: 'row', marginTop: 6 },
  grupo:        { marginTop: 22 },
  tema:         { paddingVertical: 13, paddingHorizontal: 16, gap: 10, backgroundColor: c.surface },
  temaTitulo:   { fontFamily: fonts.uiBold, fontSize: 15.5, color: c.ink },
});
