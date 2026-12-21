// Precios en formato es-AR: $12.500, sin decimales. Solo del lado de la
// empresa: el conductor nunca ve el precio del viaje (CLAUDE.md).
export function pesos(v) {
  if (v == null || v === '' || Number.isNaN(Number(v))) return 'A confirmar';
  return `$${Math.round(Number(v)).toLocaleString('es-AR')}`;
}

// Monto con centavos solo si los tiene: $1.250 · $344,44 (flete por unidad)
export function pesosCentavos(v) {
  if (v == null || v === '' || Number.isNaN(Number(v))) return 'A confirmar';
  const n = Number(v);
  return `$${n.toLocaleString('es-AR', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

// Porcentaje que ya viene calculado del backend: 4,68 %
export function porcentaje(v) {
  if (v == null || Number.isNaN(Number(v))) return 'A confirmar';
  return `${Number(v).toLocaleString('es-AR', { maximumFractionDigits: 2 })} %`;
}

// Lo que escribe la persona → número para la API. Acepta «1.200.000», «1200000»
// y decimales con coma («2,5»). Vacío o inválido → null.
export function aNumero(texto) {
  const t = String(texto ?? '').replace(/[$\s]/g, '').replace(/\./g, '').replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// Número → texto para editar en un campo (sin «$», con coma decimal)
export const aTexto = (n) => (n == null ? '' : Number(n).toLocaleString('es-AR', { maximumFractionDigits: 2 }));
