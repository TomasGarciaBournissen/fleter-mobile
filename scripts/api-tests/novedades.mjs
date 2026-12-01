#!/usr/bin/env node
// Lo nuevo del backend develop (21 al 27 nov 2026) que usa la app desde el 29 nov:
// GET /api/config, registro con token (alta después de entrar con Google), ventana de
// inicio en el viaje, historial de alertas (GET / PATCH, alerta:nueva, alertas_count),
// tokens de push y borrar la cuenta. Solo staging o local, nunca producción.
//
// Uso:
//   BASE_URL=https://nombre-proyecto-back-staging.up.railway.app FIREBASE_API_KEY=AIza... \
//   NODE_USE_ENV_PROXY=1 node scripts/api-tests/novedades.mjs
//
// Crea 2 cuentas, 1 empresa y 1 viaje; al final borra las dos cuentas con DELETE /api/auth/cuenta
// (la empresa queda suspendida y sin dueño, como dice el contrato).

import { createRequire } from 'node:module';
const BASE = (process.env.BASE_URL || '').replace(/\/$/, '');
const KEY = process.env.FIREBASE_API_KEY || '';
if (!BASE) { console.error('Falta BASE_URL'); process.exit(2); }
if (!KEY) { console.error('Falta FIREBASE_API_KEY'); process.exit(2); }
if (/production|prod\./i.test(BASE) && !/staging/i.test(BASE)) { console.error('Esto no se corre contra producción'); process.exit(2); }

// ── Helpers (los mismos que mobile.mjs) ───────────────────────────────────
const resultados = [];
const notas = [];
let grupo = '';
const seccion = (nombre) => { grupo = nombre; console.log(`\n▸ ${nombre}`); };
const nota = (t) => { notas.push(t); console.log(`  · ${t}`); };
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

function registrar(nombre, ok, detalle = '') {
  resultados.push({ grupo, nombre, ok, detalle });
  console.log(`  ${ok ? '✔' : '✘'} ${nombre}${ok || !detalle ? '' : `\n      ${detalle}`}`);
  return ok;
}

async function api(usuario, method, ruta, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (usuario) headers.Authorization = `Bearer ${usuario.token}`;
  const pedir = () => fetch(BASE + ruta, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let res;
  try { res = await pedir(); } catch (e) {
    console.log(`  (error de red en ${method} ${ruta}: ${e.cause?.code || e.message}; reintento)`);
    await dormir(3000);
    res = await pedir();
  }
  const text = await res.text();
  let json; try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: res.status, body: json };
}

function espera(nombre, r, status, textoError) {
  let ok = r.status === status;
  if (ok && textoError) ok = typeof r.body?.error === 'string' && r.body.error.toLowerCase().includes(textoError.toLowerCase());
  return registrar(nombre, ok, `esperaba ${status}${textoError ? ` "${textoError}"` : ''}, llegó ${r.status} ${JSON.stringify(r.body).slice(0, 300)}`);
}

const seg = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const PASS = 'Prueba1234';

async function login(email) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASS, returnSecureToken: true }),
  });
  const j = await r.json();
  if (!j.idToken) throw new Error(`Login Firebase falló para ${email}: ${JSON.stringify(j)}`);
  return j.idToken;
}

async function crearUsuario(tipo, etiqueta) {
  const email = `fleter-mobile-${etiqueta.toLowerCase()}-${seg()}@example.com`;
  const dni = String(10000000 + Math.floor(Math.random() * 89999999));
  const base = { nombre: etiqueta, apellido: 'Prueba', dni, email, contrasena: PASS, telefono: '+5491100000000' };
  const alta = () => tipo === 'CLIENTE'
    ? api(null, 'POST', '/api/auth/registro-cliente', base)
    : api(null, 'POST', '/api/auth/registro-conductor', { ...base, nro_licencia: `LIC${dni}`, licencia_vencimiento: '2028-12-31T00:00:00.000Z' });
  let r = await alta();
  if (r.status >= 500) { await dormir(5000); r = await alta(); }
  if (r.status !== 201) throw new Error(`No se pudo registrar ${etiqueta}: ${r.status} ${JSON.stringify(r.body)}`);
  const u = { etiqueta, email, dni, token: await login(email) };
  const me = await api(u, 'GET', '/api/auth/me');
  if (me.status !== 200) throw new Error(`/me falló para ${etiqueta}: ${me.status}`);
  u.me = me.body;
  return u;
}

function cuitValido() {
  const w = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  for (;;) {
    const base = '30' + String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
    const s = [...base].reduce((a, d, i) => a + Number(d) * w[i], 0);
    let dv = 11 - (s % 11);
    if (dv === 11) dv = 0;
    if (dv === 10) continue;
    return base + dv;
  }
}

const LETRAS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const patente = () => Array.from({ length: 2 }, () => LETRAS[Math.floor(Math.random() * 23)]).join('')
  + String(Math.floor(Math.random() * 1000)).padStart(3, '0') + Array.from({ length: 2 }, () => LETRAS[Math.floor(Math.random() * 23)]).join('');

const ORIGEN = { lat: -34.6037, lng: -58.3816, direccion: 'Plaza de Mayo, CABA' };
const DESTINO = { lat: -34.5895, lng: -58.3974, direccion: 'Recoleta, CABA' };
const PROVINCIA = { lat: -34.4708, lng: -58.5286, direccion: 'San Isidro, Buenos Aires' };
const LA_PLATA = { lat: -34.9214, lng: -57.9545, direccion: 'Plaza Moreno, La Plata' }; // por la autopista, con peaje
const enMin = (min) => new Date(Date.now() + min * 60000).toISOString();
const pesos = (n) => (n == null ? '—' : `$${Number(n).toLocaleString('es-AR')}`);
const cerca = (a, b, tol = 1000) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol;

// ── Socket (handshake con el token, como services/socket.js) ───────────────
let io = null; let agente;
try {
  const req = createRequire(new URL('../../package.json', import.meta.url));
  io = req('socket.io-client').io;
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (proxy) { const { HttpsProxyAgent } = req('https-proxy-agent'); agente = new HttpsProxyAgent(proxy); }
} catch (e) { console.log(`(sin prueba de socket: ${e.message})`); }

function conectar(usuario) {
  return new Promise((ok) => {
    const s = io(BASE, { auth: { token: `Bearer ${usuario.token}` }, transports: ['websocket'], reconnection: false, agent: agente, timeout: 15000 });
    const eventos = [];
    s.onAny((nombre, data) => eventos.push({ nombre, data }));
    s.on('connect', () => ok({ s, eventos, error: null }));
    s.on('connect_error', (err) => { ok({ s, eventos, error: err }); s.close(); });
  });
}


const no = (r) => r.status >= 400 && r.status < 500 && r.status !== 429;
function bloqueado(nombre, r) {
  return registrar(nombre, no(r), `llegó ${r.status} ${JSON.stringify(r.body).slice(0, 200)}`);
}
// Claves de precio o datos personales en cualquier nivel (lo que el conductor no puede recibir)
function fugas(obj, ruta = '') {
  if (!obj || typeof obj !== 'object') return [];
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const r = ruta ? `${ruta}.${k}` : k;
    if (/precio|tarifa|desglose|peaje/i.test(k) && k !== 'fecha_corte_precio') out.push(r);
    if (/^(email|dni)$/i.test(k)) out.push(r);
    out.push(...fugas(v, r));
  }
  return out;
}

const TODOS = ['VER_VIAJES', 'GESTIONAR_VIAJES', 'ANALYTICS', 'CHOFERES'];
const mismo = (a, b) => JSON.stringify([...(a ?? [])].sort()) === JSON.stringify([...b].sort());
const recibio = (sock, nombre, filtro = () => true) => sock?.eventos.find((e) => e.nombre === nombre && filtro(e.data));
const deViaje = (T) => (d) => Number(d?.id_viaje ?? d?.viaje?.id_viaje) === T;

// Cuenta solo en Firebase (como quien entra por primera vez con Google): sin alta en Fleter
async function cuentaFirebase(etiqueta) {
  const email = `fleter-mobile-${etiqueta.toLowerCase()}-${seg()}@example.com`;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASS, returnSecureToken: true }),
  });
  const j = await r.json();
  if (!j.idToken) throw new Error(`signUp de Firebase falló: ${JSON.stringify(j)}`);
  return { etiqueta, email, token: j.idToken };
}
const dniNuevo = () => String(10000000 + Math.floor(Math.random() * 89999999));

async function main() {
  seccion('GET /api/config');
  const cfg = await fetch(`${BASE}/api/config`);
  const c = await cfg.json();
  registrar('responde 200 sin token', cfg.status === 200, String(cfg.status));
  registrar('trae los 5 parámetros', ['anticipacion_minima_minutos', 'radio_confirmacion_metros', 'max_paradas_por_viaje', 'licencia_opcional'].every((k) => k in c)
    && typeof c.ventana_inicio?.antes_minutos === 'number' && typeof c.ventana_inicio?.despues_minutos === 'number', JSON.stringify(c));
  registrar('Cache-Control público', /public/.test(cfg.headers.get('cache-control') || ''), cfg.headers.get('cache-control'));
  nota(`Config de staging: ${JSON.stringify(c)}`);

  seccion('Registro con token (cliente)');
  const D = await cuentaFirebase('Dueno');
  const l1 = await api(D, 'POST', '/api/auth/login');
  registrar('login sin alta → 404 USUARIO_NO_REGISTRADO con el email', l1.status === 404 && l1.body?.codigo === 'USUARIO_NO_REGISTRADO' && l1.body?.email === D.email, `${l1.status} ${JSON.stringify(l1.body)}`);
  const altaD = await api(D, 'POST', '/api/auth/registro-cliente', { nombre: 'Dueno', apellido: 'Token', dni: dniNuevo(), telefono: '+5491100000000' });
  espera('alta con el token, sin email ni contraseña → 201', altaD, 201);
  espera('después, login → 200', await api(D, 'POST', '/api/auth/login'), 200);
  const rep = await api(D, 'POST', '/api/auth/registro-cliente', { nombre: 'Dueno', apellido: 'Token', dni: dniNuevo() });
  registrar('repetir el alta → 409 YA_REGISTRADO', rep.status === 409 && rep.body?.codigo === 'YA_REGISTRADO', `${rep.status} ${JSON.stringify(rep.body)}`);
  D.me = (await api(D, 'GET', '/api/auth/me')).body;
  registrar('/me trae el email del token', D.me?.email === D.email, JSON.stringify(D.me).slice(0, 200));

  seccion('Registro con token (conductor)');
  const C = await cuentaFirebase('Conductor');
  const dniC = dniNuevo();
  const altaC = await api(C, 'POST', '/api/auth/registro-conductor', { nombre: 'Conductor', apellido: 'Token', dni: dniC, telefono: '+5491100000001', nro_licencia: `LIC${dniC}`, licencia_vencimiento: '2028-12-31T00:00:00.000Z' });
  espera('alta de conductor con el token → 201', altaC, 201);
  C.me = (await api(C, 'GET', '/api/auth/me')).body;

  seccion('Preparación');
  const org = await api(D, 'POST', '/api/organizaciones', { nombre: `Fleter Mobile ${seg()}`, cuit: cuitValido() });
  espera('crear la empresa', org, 201);
  const A = org.body?.id_organizacion;
  const O = `/api/organizaciones/${A}`;
  await api(C, 'POST', '/api/conductores/mis-vehiculos', { patente: patente(), marca: 'Ford', modelo: 'Transit', anio: 2022, color: 'Blanco', tipo_vehiculo: 'utilitario' });
  const invC = await api(D, 'POST', `${O}/invitaciones`, { tipo: 'CHOFER' });
  espera('vincular al conductor', await api(C, 'POST', '/api/invitaciones/canjear', { codigo: invC.body?.codigo }), 200);
  const IDC = (await api(D, 'GET', `${O}/choferes`)).body?.find?.((x) => x.id_usuario === C.me.id_usuario)?.id_conductor;

  seccion('Ventana de inicio y alertas_count en el viaje');
  const fecha = new Date(Date.now() + 3 * 86400000); fecha.setSeconds(0, 0);
  const v = await api(D, 'POST', `${O}/viajes`, { id_conductor: IDC, fecha_programada: fecha.toISOString(), motivo: 'Prueba mobile', descripcion: 'Prueba de lo nuevo', paradas: [ORIGEN, DESTINO] });
  espera('crear el viaje', v, 201);
  const T = v.body?.id_viaje;
  const desde = Date.parse(v.body?.ventana_inicio_desde); const hasta = Date.parse(v.body?.ventana_inicio_hasta);
  registrar('trae ventana_inicio_desde / _hasta', !Number.isNaN(desde) && !Number.isNaN(hasta), JSON.stringify({ d: v.body?.ventana_inicio_desde, h: v.body?.ventana_inicio_hasta }));
  registrar('coinciden con /api/config', desde === fecha.getTime() - c.ventana_inicio.antes_minutos * 60000 && hasta === fecha.getTime() + c.ventana_inicio.despues_minutos * 60000,
    `${v.body?.ventana_inicio_desde} / ${v.body?.ventana_inicio_hasta} para ${fecha.toISOString()}`);
  registrar('alertas_count al crear', v.body?.alertas_count === 0, String(v.body?.alertas_count));
  const vc = await api(C, 'GET', `/api/choferes/viajes/${T}`);
  registrar('el conductor también recibe la ventana', !!vc.body?.ventana_inicio_desde && !!vc.body?.ventana_inicio_hasta, JSON.stringify(vc.body).slice(0, 200));
  registrar('el conductor no recibe alertas_count', !('alertas_count' in (vc.body ?? {})), 'llegó alertas_count');

  seccion('Historial de alertas');
  let sD = null;
  if (io) { sD = await conectar(D); registrar('la empresa se conecta por socket', !sD.error, sD.error?.message); }
  const vacio = await api(D, 'GET', `${O}/alertas`);
  registrar('GET alertas con la forma del contrato', vacio.status === 200 && Array.isArray(vacio.body?.alertas) && 'total' in vacio.body && 'no_vistas' in vacio.body, `${vacio.status} ${JSON.stringify(vacio.body).slice(0, 200)}`);
  espera('el conductor rechaza el viaje', await api(C, 'POST', `/api/choferes/viajes/${T}/rechazar`), 200);
  await dormir(2000);
  if (sD && !sD.error) {
    const ev = recibio(sD, 'alerta:nueva', deViaje(T));
    registrar('alerta:nueva le llega a la empresa', !!ev && ev.data?.tipo === 'VIAJE_RECHAZADO' && ev.data?.vista === false, ev ? JSON.stringify(ev.data) : `eventos: ${sD.eventos.map((e) => e.nombre).join(', ')}`);
    if (ev) nota(`alerta:nueva: ${JSON.stringify(ev.data)}`);
  }
  const lista = await api(D, 'GET', `${O}/alertas`);
  const al = lista.body?.alertas?.find?.((x) => x.id_viaje === T && x.tipo === 'VIAJE_RECHAZADO');
  registrar('el rechazo queda en el historial, sin ver', !!al && al.vista === false && lista.body?.no_vistas >= 1, JSON.stringify(lista.body).slice(0, 300));
  registrar('el mensaje no trae precios', !!al && !/\$\s?\d/.test(al.mensaje ?? ''), al?.mensaje);
  const filtro = await api(D, 'GET', `${O}/alertas?id_viaje=${T}&tipo=VIAJE_RECHAZADO&solo_no_vistas=true`);
  registrar('filtros id_viaje, tipo y solo_no_vistas', filtro.status === 200 && filtro.body?.alertas?.length === 1, `${filtro.status} ${JSON.stringify(filtro.body).slice(0, 200)}`);
  const vl = (await api(D, 'GET', `${O}/viajes`)).body;
  const enLista = (Array.isArray(vl) ? vl : vl?.viajes ?? []).find((x) => x.id_viaje === T);
  registrar('alertas_count = 1 en la lista de viajes', enLista?.alertas_count === 1, JSON.stringify({ alertas_count: enLista?.alertas_count }));
  bloqueado('el conductor no ve las alertas de la empresa', await api(C, 'GET', `${O}/alertas`));
  espera('marcar vistas sin ids ni todas → 400', await api(D, 'PATCH', `${O}/alertas/vistas`, {}), 400);
  espera('con ids y todas a la vez → 400', await api(D, 'PATCH', `${O}/alertas/vistas`, { ids: [al?.id_alerta], todas: true }), 400);
  const mv = await api(D, 'PATCH', `${O}/alertas/vistas`, { ids: [al?.id_alerta] });
  registrar('marcar vista por id', mv.status === 200 && mv.body?.marcadas === 1 && mv.body?.no_vistas === 0, `${mv.status} ${JSON.stringify(mv.body)}`);
  const mt = await api(D, 'PATCH', `${O}/alertas/vistas`, { todas: true });
  registrar('todas: true es idempotente', mt.status === 200 && mt.body?.marcadas === 0, `${mt.status} ${JSON.stringify(mt.body)}`);
  const an = await api(D, 'GET', `${O}/analytics`);
  registrar('analytics suma alertas', an.status === 200 && an.body?.alertas?.total >= 1, JSON.stringify(an.body?.alertas));
  sD?.s?.close();

  seccion('Tokens de push');
  const tok = `ExponentPushToken[pruebaMobile${seg()}]`;
  espera('token inválido → 400', await api(D, 'POST', '/api/auth/push-token', { token: 'cualquiera' }), 400);
  espera('plataforma inválida → 400', await api(D, 'POST', '/api/auth/push-token', { token: tok, plataforma: 'windows' }), 400);
  const pt = await api(D, 'POST', '/api/auth/push-token', { token: tok, plataforma: 'android' });
  registrar('registrar el token → { registrado: true }', pt.status === 200 && pt.body?.registrado === true, `${pt.status} ${JSON.stringify(pt.body)}`);
  registrar('es idempotente', (await api(D, 'POST', '/api/auth/push-token', { token: tok, plataforma: 'android' })).status === 200);
  const pd = await api(D, 'DELETE', '/api/auth/push-token', { token: tok });
  registrar('borrarlo al cerrar sesión → { eliminado: true }', pd.status === 200 && pd.body?.eliminado === true, `${pd.status} ${JSON.stringify(pd.body)}`);
  const pd2 = await api(D, 'DELETE', '/api/auth/push-token', { token: tok });
  registrar('borrarlo de nuevo → { eliminado: false }', pd2.status === 200 && pd2.body?.eliminado === false, `${pd2.status} ${JSON.stringify(pd2.body)}`);
  espera('sin token de sesión → 401', await api(null, 'POST', '/api/auth/push-token', { token: tok }), 401);

  seccion('Borrar la cuenta');
  await api(C, 'POST', '/api/auth/push-token', { token: `ExponentPushToken[conductor${seg()}]` });
  const bc = await api(C, 'DELETE', '/api/auth/cuenta');
  registrar('el conductor borra su cuenta → 200', bc.status === 200 && bc.body?.mensaje === 'Cuenta eliminada', `${bc.status} ${JSON.stringify(bc.body)}`);
  const trasC = await api(C, 'POST', '/api/auth/login');
  registrar('su token ya no entra', trasC.status === 401 || trasC.status === 404, `${trasC.status} ${JSON.stringify(trasC.body)}`);
  const choferes = (await api(D, 'GET', `${O}/choferes`)).body;
  registrar('la empresa ya no lo tiene como conductor', Array.isArray(choferes) && !choferes.some((x) => x.id_conductor === IDC), JSON.stringify(choferes).slice(0, 200));
  const bd = await api(D, 'DELETE', '/api/auth/cuenta');
  registrar('el dueño único borra su cuenta → la empresa queda suspendida', bd.status === 200 && bd.body?.pymes_suspendidas?.includes(A), `${bd.status} ${JSON.stringify(bd.body)}`);
  nota('No se probó el 401 REAUTENTICAR (pide una sesión de más de 5 minutos) ni la ETA / desvío al conductor (pide un viaje en ruta con GPS).');

  const malos = resultados.filter((r) => !r.ok);
  console.log(`\n${resultados.length - malos.length}/${resultados.length} OK`);
  malos.forEach((r) => console.log(`  ✘ [${r.grupo}] ${r.nombre}: ${r.detalle}`));
  process.exit(malos.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
