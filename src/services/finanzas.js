import { Platform } from 'react-native';
import api, { baseURL } from './api';
import { auth } from './firebase';
import { DEV_MODE } from '../config';

// Plata de la empresa (API.md de develop → «Finanzas, importar y exportar Excel»
// y «Feedback del precio pagado»). Todo cuelga de la organización del usuario.
// El conductor nunca ve nada de esto. El mobile no calcula: ganancia, % de flete
// y flete por unidad vienen armados del backend (solo el modo de prueba los inventa).
const org = (idOrg) => `/api/organizaciones/${idOrg}`;

// Sin el permiso FINANZAS el backend da 403: la pantalla esconde la sección
export const sinPermiso = (e) => e?.response?.status === 403;

// ── Precio pagado (lo que la empresa le pagó al conductor) ──
export async function obtenerPrecioPagado(idOrg, idViaje) {
  if (DEV_MODE) return dev.precioPagado(idViaje);
  const { data } = await api.get(`${org(idOrg)}/viajes/${idViaje}/precio-pagado`);
  return data;
}

// { monto, incluye_iva, monto_peajes?, metodo_pago?, comentario? }: reemplaza lo que había
export async function guardarPrecioPagado(idOrg, idViaje, body) {
  if (DEV_MODE) return dev.guardarPrecioPagado(idViaje, body);
  const { data } = await api.put(`${org(idOrg)}/viajes/${idViaje}/precio-pagado`, body);
  return data;
}

// ── Mercadería de un viaje ──
export async function obtenerFinanzas(idOrg, idViaje) {
  if (DEV_MODE) return dev.finanzas(idViaje);
  const { data } = await api.get(`${org(idOrg)}/viajes/${idViaje}/finanzas`);
  return data;
}

// { modo: 'TOTAL', mercaderia_venta, mercaderia_costo? }
// { modo: 'PRODUCTOS', productos: [{ id_producto?, nombre?, unidad?, cantidad, costo_unitario?, precio_venta_unitario? }] }
export async function guardarFinanzas(idOrg, idViaje, body) {
  if (DEV_MODE) return dev.guardarFinanzas(idViaje, body);
  const { data } = await api.put(`${org(idOrg)}/viajes/${idViaje}/finanzas`, body);
  return data;
}

export async function borrarFinanzas(idOrg, idViaje) {
  if (DEV_MODE) return dev.borrarFinanzas(idViaje);
  const { data } = await api.delete(`${org(idOrg)}/viajes/${idViaje}/finanzas`);
  return data;
}

// ── Catálogo de productos ──
export async function listarProductos(idOrg) {
  if (DEV_MODE) return dev.productos();
  const { data } = await api.get(`${org(idOrg)}/productos`);
  return Array.isArray(data) ? data : data?.productos ?? [];
}

// { nombre, unidad?, costo_unitario?, precio_venta_unitario? } — sin id crea; con id edita
// (PUT parcial: lo que no va queda igual; null borra unidad o precios, el nombre no)
export async function guardarProducto(idOrg, idProducto, body) {
  if (DEV_MODE) return dev.guardarProducto(idProducto, body);
  const { data } = idProducto
    ? await api.put(`${org(idOrg)}/productos/${idProducto}`, body)
    : await api.post(`${org(idOrg)}/productos`, body);
  return data;
}

export async function borrarProducto(idOrg, idProducto) {
  if (DEV_MODE) return dev.borrarProducto(idProducto);
  const { data } = await api.delete(`${org(idOrg)}/productos/${idProducto}`);
  return data;
}

// ── Exportar a Excel ──
// Baja el .xlsx con el token y abre «Compartir» (WhatsApp, mail, Archivos…).
// desde/hasta en AAAA-MM-DD; sin fechas, todos los viajes. Devuelve { viajes }.
export async function exportarExcel(idOrg, { desde, hasta } = {}) {
  if (DEV_MODE || Platform.OS === 'web') {
    await new Promise((r) => setTimeout(r, 600));
    return { viajes: 12, prueba: true };
  }
  const FileSystem = await import('expo-file-system/legacy');
  const Sharing = await import('expo-sharing');
  const q = new URLSearchParams();
  if (desde) q.set('desde', desde);
  if (hasta) q.set('hasta', hasta);
  const token = await auth.currentUser?.getIdToken();
  const destino = `${FileSystem.cacheDirectory}viajes-fleter.xlsx`;
  const r = await FileSystem.downloadAsync(`${baseURL}${org(idOrg)}/exportar${q.toString() ? `?${q}` : ''}`, destino, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const header = (nombre) => {
    const k = Object.keys(r.headers ?? {}).find((h) => h.toLowerCase() === nombre);
    return k ? r.headers[k] : null;
  };
  if (r.status !== 200) {
    // El cuerpo es el JSON del error: lo leemos para mostrar el mensaje del backend
    let mensaje = null;
    try { mensaje = JSON.parse(await FileSystem.readAsStringAsync(r.uri))?.error; } catch { /* sin cuerpo */ }
    await FileSystem.deleteAsync(r.uri, { idempotent: true });
    const e = new Error(mensaje ?? 'No se pudo exportar');
    e.response = { status: r.status, data: { error: mensaje } };
    throw e;
  }
  // Con el nombre que manda el backend (viajes-fleter-2026-12-19.xlsx)
  const nombre = /filename="?([^";]+)"?/i.exec(header('content-disposition') ?? '')?.[1];
  let uri = r.uri;
  if (nombre && /^[\w.-]+$/.test(nombre)) {
    uri = `${FileSystem.cacheDirectory}${nombre}`;
    await FileSystem.deleteAsync(uri, { idempotent: true });
    await FileSystem.moveAsync({ from: r.uri, to: uri });
  }
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      UTI: 'org.openxmlformats.spreadsheetml.sheet',
      dialogTitle: 'Exportar viajes',
    });
  }
  return { viajes: Number(header('x-viajes')) || null };
}

// ── Modo de prueba (DEV_MODE): datos en memoria ──
const dev = (() => {
  const copia = (x) => JSON.parse(JSON.stringify(x));
  const ahora = () => new Date().toISOString();
  const fallo = (status, error) => Object.assign(new Error(error), { response: { status, data: { error } } });
  let prox = 4;
  const productos = [
    { id_producto: 1, nombre: 'Caja de vino x6', unidad: 'caja', costo_unitario: 18000, precio_venta_unitario: 32000 },
    { id_producto: 2, nombre: 'Gaseosa 2,25 L x8', unidad: 'pack', costo_unitario: 9500, precio_venta_unitario: 15400 },
    { id_producto: 3, nombre: 'Agua 6 L', unidad: 'bidón', costo_unitario: 2100, precio_venta_unitario: 3900 },
  ];
  const pagados = { 2416: { monto: 70000, incluye_iva: false, monto_peajes: 1800, metodo_pago: 'TRANSFERENCIA', ayudantes_reales: null, comentario: null, creado_en: ahora(), actualizado_en: ahora(), ediciones: 0 } };
  const finanzas = {
    2416: { modo: 'PRODUCTOS', productos: [{ id_producto: 1, nombre: 'Caja de vino x6', unidad: 'caja', cantidad: 40, costo_unitario: 18000, precio_venta_unitario: 32000 }, { id_producto: 2, nombre: 'Gaseosa 2,25 L x8', unidad: 'pack', cantidad: 60, costo_unitario: 9500, precio_venta_unitario: 15400 }] },
    2419: { modo: 'TOTAL', mercaderia_venta: 1850000, mercaderia_costo: 1100000 },
  };
  const red = (n) => (n == null ? null : Math.round(n * 100) / 100);
  const pct = (a, b) => (a == null || !b || b <= 0 ? null : red((a / b) * 100));
  const fin = (id) => (pagados[id] ? pagados[id].monto : null);
  const armar = (id) => {
    const f = finanzas[id];
    const flete = fin(id);
    const base = { id_viaje: Number(id), estado: null, flete, flete_incluye_iva: pagados[id]?.incluye_iva ?? null, flete_pendiente: flete == null };
    if (!f) return { ...base, finanzas: null };
    let venta; let costo; let prods = [];
    if (f.modo === 'TOTAL') { venta = f.mercaderia_venta; costo = f.mercaderia_costo ?? null; } else {
      prods = f.productos.map((p) => ({ ...p, subtotal_venta: p.cantidad * p.precio_venta_unitario, subtotal_costo: p.costo_unitario == null ? null : p.cantidad * p.costo_unitario }));
      venta = prods.reduce((a, p) => a + p.subtotal_venta, 0);
      costo = prods.some((p) => p.subtotal_costo == null) ? null : prods.reduce((a, p) => a + p.subtotal_costo, 0);
      prods = prods.map((p) => {
        const asignado = flete == null || !venta ? null : red((flete * p.subtotal_venta) / venta);
        const g = p.subtotal_costo == null ? null : p.subtotal_venta - p.subtotal_costo;
        return { ...p, flete_asignado: asignado, flete_por_unidad: asignado == null ? null : red(asignado / p.cantidad), ganancia: g, porcentaje_flete_sobre_venta: pct(asignado, p.subtotal_venta), porcentaje_flete_sobre_ganancia: pct(asignado, g), ganancia_despues_del_flete: g == null || asignado == null ? null : red(g - asignado) };
      });
    }
    const g = costo == null ? null : venta - costo;
    return { ...base, finanzas: {
      modo: f.modo, mercaderia_venta: venta, mercaderia_costo: costo, ganancia: g,
      porcentaje_flete_sobre_venta: pct(flete, venta), porcentaje_flete_sobre_ganancia: pct(flete, g),
      ganancia_despues_del_flete: g == null || flete == null ? null : red(g - flete), productos: prods, actualizado_en: ahora(), ediciones: 0,
    } };
  };
  return {
    precioPagado: (id) => ({ id_viaje: Number(id), precio_pagado: copia(pagados[id] ?? null), precio_pagado_pendiente: !pagados[id], editable: true, editable_hasta: new Date(Date.now() + 29 * 864e5).toISOString() }),
    guardarPrecioPagado(id, body) {
      if (!(body.monto > 0)) throw fallo(400, 'monto debe ser un entero mayor a 0');
      pagados[id] = { monto_peajes: null, metodo_pago: null, ayudantes_reales: null, comentario: null, ...body, creado_en: ahora(), actualizado_en: ahora(), ediciones: pagados[id] ? pagados[id].ediciones + 1 : 0 };
      return this.precioPagado(id);
    },
    finanzas: (id) => armar(id),
    guardarFinanzas(id, body) {
      if (body.modo === 'PRODUCTOS') {
        const filas = body.productos.map((r, i) => {
          const cat = r.id_producto ? productos.find((p) => p.id_producto === r.id_producto) : null;
          const p = { id_producto: cat?.id_producto ?? null, nombre: cat?.nombre, unidad: cat?.unidad ?? null, costo_unitario: cat?.costo_unitario ?? null, precio_venta_unitario: cat?.precio_venta_unitario, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v != null)) };
          if (p.precio_venta_unitario == null) throw fallo(400, `El renglon ${i + 1} (${p.nombre}) no tiene precio de venta`);
          return p;
        });
        finanzas[id] = { modo: 'PRODUCTOS', productos: filas };
      } else finanzas[id] = { modo: 'TOTAL', mercaderia_venta: body.mercaderia_venta, mercaderia_costo: body.mercaderia_costo ?? null };
      return armar(id);
    },
    borrarFinanzas(id) { delete finanzas[id]; return { mensaje: 'Finanzas borradas' }; },
    productos: () => copia(productos).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    guardarProducto(id, body) {
      const igual = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0;
      if (body.nombre && productos.some((p) => p.id_producto !== id && igual(p.nombre, body.nombre))) throw fallo(400, 'Ya existe un producto con ese nombre');
      if (id) { const p = productos.find((x) => x.id_producto === id); Object.assign(p, body); return copia(p); }
      const p = { id_producto: prox++, unidad: null, costo_unitario: null, precio_venta_unitario: null, ...body };
      productos.push(p);
      return copia(p);
    },
    borrarProducto(id) { productos.splice(productos.findIndex((p) => p.id_producto === id), 1); return { mensaje: 'Producto borrado' }; },
  };
})();
