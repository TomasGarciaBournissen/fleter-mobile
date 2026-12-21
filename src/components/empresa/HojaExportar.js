import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { exportarExcel } from '../../services/finanzas';
import { mensajeDeError } from '../../utils/errores';
import { HojaInferior, SelectorSegmentado, Boton, Nota } from '../ui';

const OPCIONES = [
  { id: 'mes', titulo: 'Este mes' },
  { id: 'pasado', titulo: 'Anterior' },
  { id: 'anio', titulo: 'Este año' },
  { id: 'todo', titulo: 'Todo' },
];

// Fecha local en AAAA-MM-DD (el backend las toma en hora de Buenos Aires)
const dia = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function rango(id, hoy = new Date()) {
  const y = hoy.getFullYear(); const m = hoy.getMonth();
  if (id === 'mes') return { desde: dia(new Date(y, m, 1)), hasta: dia(new Date(y, m + 1, 0)) };
  if (id === 'pasado') return { desde: dia(new Date(y, m - 1, 1)), hasta: dia(new Date(y, m, 0)) };
  if (id === 'anio') return { desde: `${y}-01-01`, hasta: `${y}-12-31` };
  return {};
}

// Exportar los viajes a Excel (VER_VIAJES): elige el período, baja el .xlsx y
// abre «Compartir» para mandarlo por WhatsApp o mail, o guardarlo.
export default function HojaExportar({ visible, onCerrar }) {
  const s = useThemedStyles(createStyles);
  const { idOrg, puede } = useEmpresa();
  const [periodo, setPeriodo] = useState('mes');
  const [bajando, setBajando] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState('');

  const bajar = async () => {
    setError(''); setListo(''); setBajando(true);
    try {
      const r = await exportarExcel(idOrg, rango(periodo));
      if (r?.prueba) setListo('En el modo de prueba no se baja el archivo: en el celular se abre «Compartir» con el Excel.');
      else onCerrar();
    } catch (e) {
      setError(mensajeDeError(e, 'No pudimos armar el Excel. Probá de nuevo en un rato.'));
    } finally {
      setBajando(false);
    }
  };

  return (
    <HojaInferior visible={visible} titulo="Exportar a Excel" onCerrar={() => { setError(''); setListo(''); onCerrar(); }}
      bajada="Un archivo con tus viajes y sus paradas, para mandarlo por WhatsApp o mail, o guardarlo en el celular.">
      <Text style={s.etiqueta}>¿Qué viajes?</Text>
      <SelectorSegmentado opciones={OPCIONES} valor={periodo} onCambiar={setPeriodo} />
      <Nota>{puede('FINANZAS')
        ? 'Sale con los precios, lo que le pagaste a cada conductor y la mercadería que cargaste.'
        : 'Sale con los precios y lo que le pagaste a cada conductor. La mercadería solo la ve quien tiene el permiso Finanzas.'}</Nota>
      {error ? <Nota tipo="error">{error}</Nota> : null}
      {listo ? <Nota>{listo}</Nota> : null}
      <View style={s.botones}>
        <Boton titulo="Bajar el Excel" onPress={bajar} cargando={bajando} />
      </View>
    </HojaInferior>
  );
}

const createStyles = (c) => StyleSheet.create({
  etiqueta: { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginBottom: 8, marginHorizontal: 4 },
  botones:  { marginTop: 14 },
});
