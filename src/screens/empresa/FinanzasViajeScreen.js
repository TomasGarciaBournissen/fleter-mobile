import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { fonts } from '../../theme';
import { guardarFinanzas, borrarFinanzas, listarProductos } from '../../services/finanzas';
import { aNumero, aTexto } from '../../utils/dinero';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Campo, Boton, Nota, HojaInferior, Tarjeta, SelectorSegmentado, ChipOpcion } from '../../components/ui';

const MODOS = [{ id: 'TOTAL', titulo: 'Total' }, { id: 'PRODUCTOS', titulo: 'Por producto' }];
const MAX_RENGLONES = 200;

// «El renglon 2 (Remera) no tiene precio de venta» → con tildes
const conTildes = (m) => m.replace(/renglon/gi, 'renglón').replace(/no esta /g, 'no está ');

let siguiente = 1;
const renglon = (r = {}) => ({
  key: siguiente++,
  id_producto: r.id_producto ?? null,
  nombre: r.nombre ?? '',
  unidad: r.unidad ?? '',
  cantidad: aTexto(r.cantidad),
  costo: aTexto(r.costo_unitario),
  venta: aTexto(r.precio_venta_unitario),
});

// Cuánta plata mueve un viaje (permiso FINANZAS). Dos formas: el total de la
// carga, o renglones por producto (del catálogo o escritos a mano). Los
// porcentajes y el flete por unidad los calcula el backend.
export default function FinanzasViajeScreen({ navigation, route }) {
  const { id, finanzas } = route.params;
  const s = useThemedStyles(createStyles);
  const { idOrg } = useEmpresa();
  const [modo, setModo] = useState(finanzas?.modo ?? 'TOTAL');
  const [venta, setVenta] = useState(finanzas?.modo === 'TOTAL' ? aTexto(finanzas.mercaderia_venta) : '');
  const [costo, setCosto] = useState(finanzas?.modo === 'TOTAL' ? aTexto(finanzas.mercaderia_costo) : '');
  const [filas, setFilas] = useState(() => (finanzas?.modo === 'PRODUCTOS' ? finanzas.productos.map(renglon) : []));
  const [catalogo, setCatalogo] = useState(null);
  const [accion, setAccion] = useState(null);
  const [hoja, setHoja] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { listarProductos(idOrg).then(setCatalogo).catch(() => setCatalogo([])); }, [idOrg]);

  const cambiar = (key, campo, valor) => setFilas((fs) => fs.map((f) => (f.key === key ? { ...f, [campo]: valor } : f)));
  const sacar = (key) => setFilas((fs) => fs.filter((f) => f.key !== key));
  const agregar = (p) => {
    setModo('PRODUCTOS');
    setFilas((fs) => [...fs, renglon(p ? { ...p, cantidad: null } : {})]);
  };

  // Validación antes de mandar (el backend igual valida y su mensaje se muestra)
  let motivo = null;
  if (modo === 'TOTAL') {
    const v = aNumero(venta); const c = aNumero(costo);
    if (v == null) motivo = 'Poné el valor de venta de la carga.';
    else if (v < 0 || (c != null && c < 0)) motivo = 'Los montos no pueden ser negativos.';
  } else if (!filas.length) motivo = 'Agregá al menos un producto.';
  else {
    const mal = filas.findIndex((f) => !f.nombre.trim() || !(aNumero(f.cantidad) > 0) || aNumero(f.venta) == null);
    if (mal >= 0) {
      const f = filas[mal];
      motivo = !f.nombre.trim() ? `Ponele nombre al producto ${mal + 1}.`
        : !(aNumero(f.cantidad) > 0) ? `Poné la cantidad de ${f.nombre.trim()}.`
        : `Poné el precio de venta de ${f.nombre.trim()}.`;
    }
  }

  const cuerpo = () => (modo === 'TOTAL'
    ? { modo, mercaderia_venta: aNumero(venta), ...(aNumero(costo) != null ? { mercaderia_costo: aNumero(costo) } : {}) }
    : { modo, productos: filas.map((f) => {
      const r = { cantidad: aNumero(f.cantidad), precio_venta_unitario: aNumero(f.venta) };
      if (aNumero(f.costo) != null) r.costo_unitario = aNumero(f.costo);
      if (f.id_producto) r.id_producto = f.id_producto;
      else { r.nombre = f.nombre.trim(); if (f.unidad.trim()) r.unidad = f.unidad.trim(); }
      return r;
    }) });

  const guardar = async () => {
    setError(''); setAccion('guardar');
    try {
      await guardarFinanzas(idOrg, id, cuerpo());
      navigation.goBack();
    } catch (e) {
      setError(conTildes(mensajeDeError(e, 'No pudimos guardar la mercadería. Probá de nuevo.')));
    } finally {
      setAccion(null);
    }
  };

  const borrar = async () => {
    setAccion('borrar');
    try {
      await borrarFinanzas(idOrg, id);
      setHoja(false);
      navigation.goBack();
    } catch (e) {
      setHoja(false);
      setError(mensajeDeError(e));
    } finally {
      setAccion(null);
    }
  };

  const enUso = new Set(filas.map((f) => f.id_producto).filter(Boolean));
  const libres = (catalogo ?? []).filter((p) => !enUso.has(p.id_producto));

  return (
    <Pantalla titulo="Mercadería" subtitulo={`VJ-${id}`} onVolver={() => navigation.goBack()}
      pie={(
        <>
          <Boton titulo="Guardar" onPress={guardar} cargando={accion === 'guardar'} deshabilitado={!!motivo} motivo={motivo} />
          {finanzas ? <Boton titulo="Borrar la mercadería" variante="fantasma" onPress={() => setHoja(true)} /> : null}
        </>
      )}>
      <Text style={s.bajada}>Cuánto vale lo que lleva este viaje. Con lo que le pagaste al conductor, ves qué parte es flete. Solo lo ve quien tiene el permiso Finanzas.</Text>
      <SelectorSegmentado opciones={MODOS} valor={modo} onCambiar={setModo} style={s.selector} />

      {modo === 'TOTAL' ? (
        <>
          <Campo label="Valor de venta de la carga" value={venta} onChangeText={setVenta} keyboardType="decimal-pad" placeholder="$ 0" mono />
          <Campo label="Lo que te costó" opcional hint="Con el costo ves también la ganancia." value={costo} onChangeText={setCosto} keyboardType="decimal-pad" placeholder="$ 0" mono />
        </>
      ) : (
        <>
          {filas.map((f, i) => (
            <Renglon key={f.key} f={f} n={i + 1} onCambiar={(campo, valor) => cambiar(f.key, campo, valor)} onSacar={() => sacar(f.key)} />
          ))}
          {!filas.length ? <Text style={s.vacio}>Sumá los productos que lleva: elegilos de tu lista o escribilos.</Text> : null}
          {libres.length && filas.length < MAX_RENGLONES ? (
            <>
              <Text style={s.etiqueta}>De tus productos</Text>
              <View style={s.chips}>
                {libres.map((p) => <ChipOpcion key={p.id_producto} titulo={`+ ${p.nombre}`} onPress={() => agregar(p)} />)}
              </View>
            </>
          ) : null}
          {filas.length < MAX_RENGLONES ? <Boton titulo="Agregar otro producto" variante="borde" onPress={() => agregar()} /> : null}
          <Boton titulo="Administrar tus productos" variante="fantasma" onPress={() => navigation.navigate('Productos')} />
        </>
      )}

      {error ? <Nota tipo="error">{error}</Nota> : null}

      <HojaInferior visible={hoja} titulo="¿Borrar la mercadería de este viaje?" bajada="Se borran los montos y los productos cargados. El viaje no cambia." onCerrar={() => setHoja(false)}>
        <View style={{ gap: 10 }}>
          <Boton titulo="Borrar" variante="peligroLleno" cargando={accion === 'borrar'} onPress={borrar} />
          <Boton titulo="Volver" variante="fantasma" onPress={() => setHoja(false)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

// Un producto del viaje: los del catálogo muestran su nombre fijo; los escritos a mano, campos
function Renglon({ f, n, onCambiar, onSacar }) {
  const { colors } = useTheme();
  const s = useThemedStyles(createStyles);
  return (
    <Tarjeta style={s.renglon}>
      <View style={s.renglonCab}>
        <Text style={s.renglonN}>{f.id_producto ? f.nombre : `Producto ${n}`}</Text>
        <Pressable onPress={onSacar} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Sacar ${f.nombre || `el producto ${n}`}`}>
          <MaterialCommunityIcons name="close" size={20} color={colors.ink3} />
        </Pressable>
      </View>
      {!f.id_producto ? (
        <View style={s.dos}>
          <Campo label="Nombre" value={f.nombre} onChangeText={(t) => onCambiar('nombre', t)} placeholder="Ej.: Rollo de tela" maxLength={120} style={[s.campo, { flex: 2 }]} />
          <Campo label="Unidad" opcional value={f.unidad} onChangeText={(t) => onCambiar('unidad', t)} placeholder="rollo" maxLength={30} style={[s.campo, { flex: 1 }]} />
        </View>
      ) : null}
      <Campo label={`Cantidad${f.unidad ? ` (${f.unidad})` : ''}`} value={f.cantidad} onChangeText={(t) => onCambiar('cantidad', t)} keyboardType="decimal-pad" placeholder="0" mono style={s.campo} />
      <View style={s.dos}>
        <Campo label="Venta c/u" value={f.venta} onChangeText={(t) => onCambiar('venta', t)} keyboardType="decimal-pad" placeholder="$ 0" mono style={[s.campo, { flex: 1 }]} />
        <Campo label="Costo c/u" opcional value={f.costo} onChangeText={(t) => onCambiar('costo', t)} keyboardType="decimal-pad" placeholder="$ 0" mono style={[s.campo, { flex: 1 }]} />
      </View>
    </Tarjeta>
  );
}

const createStyles = (c) => StyleSheet.create({
  bajada:     { fontFamily: fonts.ui, fontSize: 14, lineHeight: 20, color: c.ink2, marginTop: 4 },
  selector:   { marginTop: 16, marginBottom: 4 },
  vacio:      { fontFamily: fonts.ui, fontSize: 13.5, color: c.ink3, marginTop: 16 },
  etiqueta:   { fontFamily: fonts.uiExtraBold, fontSize: 13, color: c.ink3, marginTop: 20, marginBottom: 8, marginHorizontal: 4 },
  chips:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  renglon:    { marginTop: 14, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 14 },
  renglonCab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  renglonN:   { flex: 1, fontFamily: fonts.uiExtraBold, fontSize: 15, color: c.ink },
  dos:        { flexDirection: 'row', gap: 10 },
  campo:      { marginTop: 10 },
});
