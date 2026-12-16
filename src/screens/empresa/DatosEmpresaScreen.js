import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { fonts } from '../../theme';
import { useAuth } from '../../context/AuthContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { obtenerOrganizacion, editarOrganizacion } from '../../services/empresa';
import { formatearCuit, soloDigitos } from '../../utils/formularios';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Campo, Boton, Nota, SelectorSegmentado } from '../../components/ui';

// Datos de la empresa (diseño de celular dic-2026): los que salen en el remito
// y la factura por defecto de los viajes nuevos. Solo el dueño los edita (el
// backend responde 403 a un miembro).
export default function DatosEmpresaScreen({ navigation }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const [info, setInfo] = useState(false);
  const { refrescarUsuario } = useAuth();
  const { idOrg, esResponsable, sistemaNuevo } = useEmpresa();
  const [f, setF] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState(false);

  useEffect(() => {
    obtenerOrganizacion(idOrg)
      .then((o) => setF({ nombre: o.nombre ?? '', cuit: formatearCuit(o.cuit ?? ''), razon_social: o.razon_social ?? '', direccion: o.direccion ?? '', factura_a_por_defecto: !!o.factura_a_por_defecto }))
      .catch((e) => setError(mensajeDeError(e, 'No pudimos cargar los datos de la empresa.')));
  }, [idOrg]);

  const cambiar = (k) => (t) => { setOk(false); setF((x) => ({ ...x, [k]: k === 'cuit' ? formatearCuit(t) : t })); };

  const guardar = async () => {
    setError('');
    setGuardando(true);
    try {
      await editarOrganizacion(idOrg, f);
      await refrescarUsuario().catch(() => {});
      setOk(true);
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos guardar los cambios. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  const valido = f && f.nombre.trim() && soloDigitos(f.cuit).length === 11;

  return (
    <Pantalla titulo="Datos de la empresa" onVolver={() => navigation.goBack()}
      pie={esResponsable && f ? <Boton titulo="Guardar" onPress={guardar} cargando={guardando} deshabilitado={!valido} motivo={!f?.nombre.trim() ? 'Poné el nombre de la empresa.' : 'El CUIT tiene 11 números.'} /> : null}>
      {!f && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}
      {f ? (
        <>
          <Campo label="Nombre" value={f.nombre} onChangeText={cambiar('nombre')} editable={esResponsable} />
          <Campo label="CUIT" mono value={f.cuit} onChangeText={cambiar('cuit')} keyboardType="number-pad" editable={esResponsable} />
          <Campo label="Razón social" opcional value={f.razon_social} onChangeText={cambiar('razon_social')} editable={esResponsable} />
          <Campo label="Dirección" opcional value={f.direccion} onChangeText={cambiar('direccion')} editable={esResponsable} />
          <View style={s.etiquetaFila}>
            <Text style={s.etiqueta}>Factura por defecto</Text>
            <Pressable onPress={() => setInfo((x) => !x)} hitSlop={10} accessibilityRole="button" accessibilityLabel="Más información: factura por defecto">
              <MaterialCommunityIcons name="information-outline" size={18} color={colors.ink3} />
            </Pressable>
          </View>
          {info ? <Text style={s.info}>Es lo que viene marcado al asignar un viaje nuevo. En cada viaje lo podés cambiar. Con factura A el precio suma el IVA.</Text> : null}
          <View pointerEvents={esResponsable ? 'auto' : 'none'}>
            <SelectorSegmentado valor={f.factura_a_por_defecto ? 'A' : 'NO'} onCambiar={(v) => { setOk(false); setF((x) => ({ ...x, factura_a_por_defecto: v === 'A' })); }}
              opciones={[{ id: 'NO', titulo: 'Sin factura A' }, { id: 'A', titulo: 'Factura A' }]} />
          </View>
          {!esResponsable ? <Nota>Solo {sistemaNuevo ? 'el dueño' : 'un responsable'} de la empresa puede cambiar estos datos.</Nota> : null}
          <Text style={s.info}>Salen en el encabezado de cada remito.</Text>
        </>
      ) : null}
      {ok ? <Nota tipo="ok">Listo, guardamos los cambios.</Nota> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  etiquetaFila: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, marginBottom: 8 },
  etiqueta:     { fontFamily: fonts.uiSemiBold, fontSize: 11.5, letterSpacing: 0.7, textTransform: 'uppercase', color: c.ink3 },
  info:         { fontFamily: fonts.ui, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginBottom: 10, marginTop: 4 },
});
