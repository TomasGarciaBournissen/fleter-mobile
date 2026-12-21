import React, { useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useThemedStyles } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { listarProductos, guardarProducto, borrarProducto } from '../../services/finanzas';
import { aNumero, aTexto, pesosCentavos } from '../../utils/dinero';
import { mensajeDeError } from '../../utils/errores';
import { MOTIVO_SUSPENDIDA } from '../../utils/suscripcion';
import { Pantalla, Campo, Boton, Nota, HojaInferior, Grupo, FilaGrupo, Vacio } from '../../components/ui';

const vacio = { id_producto: null, nombre: '', unidad: '', costo: '', venta: '' };

// «Venta $32.000 por caja · costo $18.000»
const resumen = (p) => [
  p.precio_venta_unitario != null ? `Venta ${pesosCentavos(p.precio_venta_unitario)} por ${p.unidad || 'unidad'}` : null,
  p.costo_unitario != null ? `costo ${pesosCentavos(p.costo_unitario)}` : null,
].filter(Boolean).join(' · ') || 'Sin precios';

// Tus productos (permiso FINANZAS): la lista para elegir al cargar la mercadería
// de un viaje en vez de escribir. Cambiarlos no toca los viajes ya cargados.
export default function ProductosScreen({ navigation }) {
  const s = useThemedStyles(createStyles);
  const { idOrg, suspendida } = useEmpresa();
  const [lista, setLista] = useState(null);
  const [form, setForm] = useState(null); // el producto que se edita en la hoja
  const [borrando, setBorrando] = useState(false);
  const [accion, setAccion] = useState(null);
  const [error, setError] = useState('');
  const [errorHoja, setErrorHoja] = useState('');

  const cargar = useCallback(() => {
    listarProductos(idOrg).then((l) => { setLista(l); setError(''); })
      .catch((e) => { setLista([]); setError(mensajeDeError(e, 'No pudimos traer tus productos. Probá de nuevo.')); });
  }, [idOrg]);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const abrir = (p) => {
    setErrorHoja(''); setBorrando(false);
    setForm(p ? { id_producto: p.id_producto, nombre: p.nombre, unidad: p.unidad ?? '', costo: aTexto(p.costo_unitario), venta: aTexto(p.precio_venta_unitario) } : vacio);
  };
  const campo = (k) => (t) => setForm((f) => ({ ...f, [k]: t }));

  const guardar = async () => {
    setErrorHoja(''); setAccion('guardar');
    try {
      // Al crear, lo vacío no se manda. Al editar (PUT parcial), un campo vaciado
      // va en null para borrarlo; el nombre no se puede borrar.
      const body = { nombre: form.nombre.trim() };
      const valores = { unidad: form.unidad.trim() || null, costo_unitario: aNumero(form.costo), precio_venta_unitario: aNumero(form.venta) };
      Object.entries(valores).forEach(([k, v]) => { if (v != null || form.id_producto) body[k] = v; });
      await guardarProducto(idOrg, form.id_producto, body);
      setForm(null);
      cargar();
    } catch (e) {
      const m = mensajeDeError(e, 'No pudimos guardar el producto. Probá de nuevo.');
      setErrorHoja(/ya existe un producto/i.test(m) ? 'Ya tenés un producto con ese nombre. Usá otro.' : m);
    } finally {
      setAccion(null);
    }
  };

  const borrar = async () => {
    setAccion('borrar');
    try {
      await borrarProducto(idOrg, form.id_producto);
      setForm(null);
      cargar();
    } catch (e) {
      setErrorHoja(mensajeDeError(e));
    } finally {
      setAccion(null);
    }
  };

  const motivo = suspendida ? MOTIVO_SUSPENDIDA
    : !form?.nombre.trim() ? 'Ponele un nombre.'
    : [form.costo, form.venta].some((t) => t.trim() && (aNumero(t) == null || aNumero(t) < 0)) ? 'Revisá los precios.' : null;

  return (
    <Pantalla titulo="Tus productos" onVolver={() => navigation.goBack()}
      pie={<Boton titulo="Agregar un producto" onPress={() => abrir(null)} deshabilitado={suspendida} motivo={MOTIVO_SUSPENDIDA} />}>
      {lista && !lista.length && !error ? (
        <Vacio icono="package-variant-closed" titulo="Todavía no tenés productos"
          texto="Guardá lo que mandás seguido, con sus precios, para elegirlo al cargar la mercadería de un viaje." />
      ) : null}
      {lista?.length ? (
        <Grupo style={s.grupo}>
          {lista.map((p) => (
            <FilaGrupo key={p.id_producto} titulo={p.nombre} sub={resumen(p)} onPress={() => abrir(p)} />
          ))}
        </Grupo>
      ) : null}
      {lista?.length ? <Nota>Cambiar un producto no toca los viajes que ya lo tienen cargado.</Nota> : null}
      {error ? <Nota tipo="error">{error}</Nota> : null}

      <HojaInferior visible={!!form && !borrando} titulo={form?.id_producto ? 'Editar el producto' : 'Agregar un producto'} onCerrar={() => setForm(null)}>
        {form ? (
          <>
            <View style={s.dos}>
              <Campo label="Nombre" value={form.nombre} onChangeText={campo('nombre')} maxLength={120} placeholder="Ej.: Rollo de tela" autoFocus={!form.id_producto} style={[s.sinMargen, { flex: 2 }]} />
              <Campo label="Unidad" opcional value={form.unidad} onChangeText={campo('unidad')} maxLength={30} placeholder="rollo" style={[s.sinMargen, { flex: 1 }]} />
            </View>
            <View style={s.dos}>
              <Campo label="Venta c/u" opcional value={form.venta} onChangeText={campo('venta')} keyboardType="decimal-pad" placeholder="$ 0" mono style={{ flex: 1 }} />
              <Campo label="Costo c/u" opcional value={form.costo} onChangeText={campo('costo')} keyboardType="decimal-pad" placeholder="$ 0" mono style={{ flex: 1 }} />
            </View>
            {errorHoja ? <Nota tipo="error">{errorHoja}</Nota> : null}
            <View style={s.botones}>
              <Boton titulo="Guardar" onPress={guardar} cargando={accion === 'guardar'} deshabilitado={!!motivo} motivo={motivo} />
              {form.id_producto ? <Boton titulo="Borrar el producto" variante="fantasma" onPress={() => setBorrando(true)} /> : null}
            </View>
          </>
        ) : null}
      </HojaInferior>

      <HojaInferior visible={!!form && borrando} titulo={`¿Borrar ${form?.nombre ?? 'el producto'}?`}
        bajada="Deja de aparecer en tu lista. Los viajes que ya lo tienen cargado no cambian." onCerrar={() => setBorrando(false)}>
        {errorHoja ? <Nota tipo="error">{errorHoja}</Nota> : null}
        <View style={s.botones}>
          <Boton titulo="Borrar" variante="peligroLleno" cargando={accion === 'borrar'} onPress={borrar} />
          <Boton titulo="Volver" variante="fantasma" onPress={() => setBorrando(false)} />
        </View>
      </HojaInferior>
    </Pantalla>
  );
}

const createStyles = () => StyleSheet.create({
  grupo:     { marginTop: 8 },
  dos:       { flexDirection: 'row', gap: 10 },
  sinMargen: { marginTop: 0 },
  botones:   { marginTop: 14, gap: 10 },
});
