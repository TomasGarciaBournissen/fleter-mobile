import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useEmpresa } from '../../context/EmpresaContext';
import { historialPermisos } from '../../services/empresa';
import { PERMISOS } from '../../utils/permisos';
import { diaCorto, hora } from '../../utils/fechas';
import { mensajeDeError } from '../../utils/errores';
import { Pantalla, Grupo, FilaGrupo, Vacio, Nota } from '../../components/ui';

const titulo = (id) => PERMISOS.find((p) => p.id === id)?.titulo ?? id;
const lista = (ids = []) => ids.map((id) => `«${titulo(id)}»`).join(', ');
// Sin «Ver viajes» cuando ya está «Gestionar viajes» (lo incluye)
const visibles = (ids = []) => (ids.includes('GESTIONAR_VIAJES') ? ids.filter((p) => p !== 'VER_VIAJES') : ids);

// Una fila del historial en palabras: «Le dio «Conductores» a Diego»
export function textoCambio(h) {
  const quien = h.afectado?.nombre ?? 'alguien';
  const antes = h.antes?.permisos ?? [];
  const despues = h.despues?.permisos ?? [];
  switch (h.accion) {
    case 'PERMISOS': {
      // Al dar «Gestionar viajes» no se nombra «Ver viajes», que viene con él
      const dio = despues.filter((p) => !antes.includes(p) && !(p === 'VER_VIAJES' && despues.includes('GESTIONAR_VIAJES')));
      const saco = antes.filter((p) => !despues.includes(p));
      const partes = [dio.length ? `Le dio ${lista(dio)}` : null, saco.length ? `${dio.length ? 'le sacó' : 'Le sacó'} ${lista(saco)}` : null].filter(Boolean);
      return partes.length ? `${partes.join(' y ')} a ${quien}` : `Cambió los permisos de ${quien}`;
    }
    case 'CANJE': return `Entró ${[h.afectado?.nombre, h.afectado?.apellido].filter(Boolean).join(' ')}, ${despues.length ? `con ${lista(visibles(despues))}` : 'sin permisos'}`;
    case 'INVITAR': return `Generó un código de equipo ${despues.length ? `con ${lista(visibles(despues))}` : 'sin permisos'}`;
    case 'SACAR': return `Sacó a ${quien} de la empresa`;
    case 'IRSE': return `${quien} se fue de la empresa`;
    case 'TRANSFERIR': return h.despues?.es_dueno ? `${quien} pasó a ser el dueño` : `${quien} dejó de ser el dueño`;
    case 'CREAR': return 'Creó la empresa';
    case 'REASIGNAR_ADMIN':
    case 'DUENO_PEREZOSO': return `Fleter eligió a ${quien} como dueño`;
    default: return 'Cambio en el equipo';
  }
}

// Historial de permisos (diseño de celular dic-2026): quién cambió qué y
// cuándo, del más nuevo al más viejo. Solo lo ve el dueño.
export default function HistorialPermisosScreen({ navigation }) {
  const { colors } = useTheme();
  const { idOrg } = useEmpresa();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    historialPermisos(idOrg).then((r) => setItems(r.items ?? [])).catch((e) => setError(mensajeDeError(e, 'No pudimos cargar el historial.')));
  }, [idOrg]);

  return (
    <Pantalla titulo="Historial de permisos" onVolver={() => navigation.goBack()}>
      {error ? <Nota tipo="error">{error}</Nota> : null}
      {items === null && !error ? <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} /> : null}
      {items && !items.length ? <Vacio icono="history" titulo="Todavía no hay cambios" texto="Acá vas a ver cada vez que alguien entra, sale o cambia de permisos." /> : null}
      {items?.length ? (
        <Grupo style={s.grupo}>
          {items.map((h) => (
            <FilaGrupo key={h.id_historial} chevron={false} titulo={textoCambio(h)}
              sub={`${h.actor?.nombre ?? 'Fleter'} · ${diaCorto(h.fecha)} · ${hora(h.fecha)}`} />
          ))}
        </Grupo>
      ) : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({ grupo: { marginTop: 12 } });
