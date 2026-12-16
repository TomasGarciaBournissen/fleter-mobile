// Períodos del Inicio de la empresa (Hoy / Semana / Mes / Año / Todo): qué
// rango se le pide a GET /analytics y contra qué rango se compara. Solo arma
// fechas para el pedido; los números los calcula el backend.
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

export const TIPOS = [
  { id: 'dia', titulo: 'Hoy' },
  { id: 'semana', titulo: 'Semana' },
  { id: 'mes', titulo: 'Mes' },
  { id: 'anio', titulo: 'Año' },
  { id: 'todo', titulo: 'Todo' },
];

export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const cero = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const mas = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const min = (a, b) => (a < b ? a : b);
const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const finDeMes = (y, m) => new Date(y, m + 1, 0);

// Inicio del período que contiene `ancla` (la semana arranca el lunes)
function inicio(tipo, ancla) {
  const d = cero(ancla);
  if (tipo === 'semana') return mas(d, -((d.getDay() + 6) % 7));
  if (tipo === 'mes') return new Date(d.getFullYear(), d.getMonth(), 1);
  if (tipo === 'anio') return new Date(d.getFullYear(), 0, 1);
  return d;
}

function fin(tipo, desde) {
  if (tipo === 'semana') return mas(desde, 6);
  if (tipo === 'mes') return finDeMes(desde.getFullYear(), desde.getMonth());
  if (tipo === 'anio') return new Date(desde.getFullYear(), 11, 31);
  return desde;
}

// Corre el ancla un período para atrás (-1) o para adelante (+1)
export function mover(tipo, ancla, n) {
  const d = cero(ancla);
  if (tipo === 'dia') return mas(d, n);
  if (tipo === 'semana') return mas(d, 7 * n);
  if (tipo === 'mes') return new Date(d.getFullYear(), d.getMonth() + n, 1);
  if (tipo === 'anio') return new Date(d.getFullYear() + n, 0, 1);
  return d;
}

// { desde, hasta, titulo, sobre, anterior: { desde, hasta, nombre, corto }, siguiente }
// `hasta` nunca pasa de hoy; el anterior cubre los mismos días del período
// anterior (del 1 al 16 de noviembre si hoy es 16 de diciembre).
export function periodo(tipo, ancla, hoy = new Date()) {
  const h = cero(hoy);
  if (tipo === 'todo') {
    return { desde: null, hasta: iso(h), titulo: 'Desde el principio', sobre: 'desde el principio', anterior: null, siguiente: false, agrupar: 'mes' };
  }
  const desde = inicio(tipo, ancla);
  const hastaReal = min(fin(tipo, desde), h);
  const largo = Math.round((hastaReal - desde) / 86400000);
  const dPrev = inicio(tipo, mover(tipo, desde, -1));
  const hPrev = min(mas(dPrev, largo), fin(tipo, dPrev));
  const siguiente = mover(tipo, desde, 1) <= h;

  let titulo; let sobre; let nombre; let corto;
  if (tipo === 'dia') {
    const esHoy = +desde === +h;
    const esAyer = +desde === +mas(h, -1);
    titulo = esHoy ? 'Hoy' : esAyer ? 'Ayer' : may(`${DIAS[desde.getDay()]} ${desde.getDate()} ${MESES_CORTOS[desde.getMonth()]}`);
    sobre = esHoy ? 'hoy' : esAyer ? 'ayer' : `el ${DIAS[desde.getDay()]} ${desde.getDate()}`;
    nombre = esHoy ? 'ayer' : `el ${DIAS[dPrev.getDay()]} ${dPrev.getDate()}`;
    corto = esHoy ? 'ayer' : `${DIAS[dPrev.getDay()]} ${dPrev.getDate()}`;
  } else if (tipo === 'semana') {
    const f = fin(tipo, desde);
    titulo = desde.getMonth() === f.getMonth()
      ? `${desde.getDate()} al ${f.getDate()} ${MESES_CORTOS[f.getMonth()]}`
      : `${desde.getDate()} ${MESES_CORTOS[desde.getMonth()]} al ${f.getDate()} ${MESES_CORTOS[f.getMonth()]}`;
    const esta = +desde === +inicio('semana', h);
    sobre = esta ? 'esta semana' : 'esa semana';
    nombre = 'la semana anterior';
    corto = 'sem. ant.';
  } else if (tipo === 'mes') {
    titulo = `${may(MESES[desde.getMonth()])} ${desde.getFullYear()}`;
    sobre = `en ${MESES[desde.getMonth()]}`;
    nombre = MESES[dPrev.getMonth()];
    corto = MESES_CORTOS[dPrev.getMonth()];
  } else {
    titulo = String(desde.getFullYear());
    sobre = `en ${desde.getFullYear()}`;
    nombre = String(dPrev.getFullYear());
    corto = String(dPrev.getFullYear());
  }
  return {
    desde: iso(desde), hasta: iso(hastaReal), titulo, sobre, siguiente,
    agrupar: tipo === 'anio' ? 'mes' : 'dia',
    anterior: { desde: iso(dPrev), hasta: iso(hPrev), nombre, corto, parcial: +hastaReal < +fin(tipo, desde) },
  };
}
