import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { guardarPrecioPagado } from '../../services/finanzas';
import { aNumero, aTexto } from '../../utils/dinero';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Campo, Boton, Nota, Grupo, FilaGrupo, Interruptor, ChipOpcion } from '../../components/ui';

const METODOS = [
  { id: 'TRANSFERENCIA', titulo: 'Transferencia' },
  { id: 'EFECTIVO', titulo: 'Efectivo' },
  { id: 'OTRO', titulo: 'Otro' },
];

// Cuánto le pagó la empresa al conductor por un viaje finalizado (hasta 30 días
// después). Con esto se ve qué parte de la mercadería es flete. El conductor no lo ve.
export default function PrecioPagadoScreen({ navigation, route }) {
  const { id, actual } = route.params;
  const s = useThemedStyles(createStyles);
  const { idOrg } = useEmpresa();
  const [monto, setMonto] = useState(aTexto(actual?.monto));
  const [iva, setIva] = useState(actual?.incluye_iva ?? false);
  const [peajes, setPeajes] = useState(aTexto(actual?.monto_peajes));
  const [metodo, setMetodo] = useState(actual?.metodo_pago ?? null);
  const [comentario, setComentario] = useState(actual?.comentario ?? '');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const m = aNumero(monto);
  const pj = aNumero(peajes);
  const motivo = !(m > 0) ? 'Poné cuánto le pagaste.' : !Number.isInteger(m) ? 'El monto va sin centavos.' : pj != null && (!Number.isInteger(pj) || pj < 0) ? 'Revisá los peajes: van sin centavos.' : null;

  const guardar = async () => {
    setError(''); setGuardando(true);
    try {
      // PUT reemplaza todo: lo que no se edita acá (ayudantes) se manda como estaba
      await guardarPrecioPagado(idOrg, id, {
        monto: m,
        incluye_iva: iva,
        ...(pj != null ? { monto_peajes: pj } : {}),
        ...(metodo ? { metodo_pago: metodo } : {}),
        ...(actual?.ayudantes_reales != null ? { ayudantes_reales: actual.ayudantes_reales } : {}),
        ...(comentario.trim() ? { comentario: comentario.trim().slice(0, 500) } : {}),
      });
      navigation.goBack();
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos guardarlo. Probá de nuevo.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Pantalla titulo="Lo que le pagaste" subtitulo={`VJ-${id}`} onVolver={() => navigation.goBack()}
      pie={<Boton titulo="Guardar" onPress={guardar} cargando={guardando} deshabilitado={!!motivo} motivo={motivo} />}>
      <Campo label="Cuánto le pagaste" value={monto} onChangeText={setMonto} keyboardType="number-pad" placeholder="$ 0" mono autoFocus={!actual} />
      <Grupo style={s.grupo}>
        <FilaGrupo titulo="Incluye IVA" chevron={false} derecha={<Interruptor valor={iva} onCambiar={setIva} accessibilityLabel="El monto incluye IVA" />} />
      </Grupo>
      <Campo label="Peajes que pagaste aparte" opcional value={peajes} onChangeText={setPeajes} keyboardType="number-pad" placeholder="$ 0" mono />
      <Text style={s.etiqueta}>Cómo le pagaste <Text style={s.opcional}>(opcional)</Text></Text>
      <View style={s.chips}>
        {METODOS.map((o) => <ChipOpcion key={o.id} titulo={o.titulo} activo={metodo === o.id} onPress={() => setMetodo(metodo === o.id ? null : o.id)} />)}
      </View>
      <Campo label="Comentario" opcional value={comentario} onChangeText={setComentario} maxLength={500} multiline placeholder="Ej.: le sumé la espera en el depósito" />
      <Nota>Solo lo ve tu empresa. Lo usamos para que los precios estimados se parezcan a lo que pagás.</Nota>
      {error ? <Nota tipo="error">{error}</Nota> : null}
    </Pantalla>
  );
}

const createStyles = (c) => StyleSheet.create({
  grupo:    { marginTop: 14 },
  etiqueta: { fontFamily: fonts.uiSemiBold, fontSize: 11.5, letterSpacing: 0.7, textTransform: 'uppercase', color: c.ink3, marginTop: 18, marginBottom: 8 },
  opcional: { fontFamily: fonts.uiMedium, textTransform: 'none', letterSpacing: 0 },
  chips:    { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
