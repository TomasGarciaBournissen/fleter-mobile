import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Share, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { crearInvitacion } from '../../services/empresa';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Boton, Nota } from '../../components/ui';
import ElegirPermisos from '../../components/empresa/ElegirPermisos';
import { TarjetaCodigo, venceEn } from '../../components/empresa/HojaInvitarConductor';
import { PERMISOS, PERMISOS_POR_DEFECTO } from '../../utils/permisos';

const TEXTOS = {
  CHOFER: {
    titulo: 'Invitá a un conductor',
    bajada: 'Pasale este código. Lo carga en la app de Fleter, al crear su cuenta o en «Mis empresas».',
    mensaje: (org, codigo) => `Sumate a ${org} en Fleter: bajate la app, entrá como conductor y cargá este código: ${codigo}`,
  },
  MIEMBRO: {
    titulo: 'Invitar a alguien',
    bajada: 'Elegí con qué permisos entra. Después los podés cambiar cuando quieras.',
    mensaje: (org, codigo) => `Sumate a ${org} en Fleter: creá tu cuenta de empresa y elegí «Unirme con un código»: ${codigo}`,
  },
};

// Genera un código de invitación (diseño de celular dic-2026). El backend
// guarda solo un hash: el código se ve una única vez. tipo: CHOFER | MIEMBRO.
// Para un miembro, con el sistema de permisos, primero se eligen sus permisos
// y el código entra con esos (se ven abajo del código).
export default function InvitarScreen({ navigation, route }) {
  const tipo = route.params?.tipo ?? 'CHOFER';
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  const { idOrg, organizacion, sistemaNuevo } = useEmpresa();
  const eligePermisos = tipo === 'MIEMBRO' && sistemaNuevo;
  const [permisos, setPermisos] = useState(PERMISOS_POR_DEFECTO);
  const [pedido, setPedido] = useState(!eligePermisos);
  const [inv, setInv] = useState(null);
  const [error, setError] = useState('');
  const [copiado, setCopiado] = useState(false);
  const t = TEXTOS[tipo];

  useEffect(() => {
    if (!pedido) return;
    crearInvitacion(idOrg, tipo, eligePermisos ? permisos : undefined).then(setInv).catch((e) => {
      setPedido(!eligePermisos);
      setError(mensajeDeError(e, 'No pudimos generar el código. Probá de nuevo en unos minutos.'));
    });
    // permisos queda fijo una vez pedido el código
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idOrg, tipo, pedido]);

  const copiar = async () => {
    await Clipboard.setStringAsync(inv.codigo);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };
  const compartir = () => Share.share({ message: t.mensaje(organizacion?.nombre ?? 'mi empresa', inv.codigo) }).catch(() => {});

  const entraCon = PERMISOS.filter((p) => permisos.includes(p.id)).map((p) => p.titulo).join(', ') || 'sin permisos';
  const pieCodigo = inv ? `Sirve una vez y vence en ${venceEn(inv.fecha_vencimiento)}${eligePermisos ? ` · Entra con: ${entraCon}` : ''}` : '';

  const pie = !pedido
    ? <Boton titulo="Generar el código" onPress={() => { setError(''); setPedido(true); }} />
    : (
      <>
        <Boton titulo={copiado ? 'Copiado' : 'Copiar código'} onPress={copiar} deshabilitado={!inv} />
        {inv ? <Boton titulo="Compartir" variante="borde" onPress={compartir} /> : null}
      </>
    );

  return (
    <Pantalla titulo={t.titulo} onVolver={() => navigation.goBack()} pie={pie}>
      <Text style={s.bajada}>{t.bajada}</Text>
      {eligePermisos ? (
        <ElegirPermisos valor={permisos} onCambiar={setPermisos} deshabilitado={pedido} style={s.grupo} />
      ) : null}
      {eligePermisos && !permisos.length ? <Text style={s.nota}>Sin permisos, solo ve el nombre de la empresa, quién es el dueño y los miembros.</Text> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}
      {pedido && !inv && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 30 }} /> : null}
      {inv ? (
        <View style={s.grupo}>
          <TarjetaCodigo codigo={inv.codigo} pie={pieCodigo} />
          <Text style={s.nota}>Por seguridad no lo vas a poder ver de nuevo. Si se pierde, revocalo y generá otro.</Text>
        </View>
      ) : null}
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  bajada: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 21, color: c.ink2, marginTop: 6 },
  grupo:  { marginTop: 18 },
  nota:   { fontFamily: fonts.ui, fontSize: 13.5, lineHeight: 19, color: c.ink3, marginTop: 10, marginHorizontal: 4 },
});
