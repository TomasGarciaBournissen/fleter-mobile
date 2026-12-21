# Fleter Mobile — Registro de Progreso

> Última actualización: 2026-12-21  
> Branch: claude/eager-bohr-8r69lz (al día con staging) | Commits totales: 153

---

## Historial de Commits

| Commit | Fecha | Descripción |
|--------|-------|-------------|
| `8b43895` | 28 May 2026 | Docs — PROGRESO.md + regla de actualización en CLAUDE.md |
| `8b3e4d6` | 26 Apr 2026 | Initial commit — scaffold Expo vacío |
| `44e3b35` | 07 May 2026 | Auth screens + context + DEV_MODE + estructura completa del proyecto |
| `eaf05c6` | 07 May 2026 | Habilitar Firebase Auth real (reemplaza mock de hooks/useAuth.js) |
| `2e745ac` | 08 May 2026 | Unificar flujo de auth en AuthContext, conectar botones de logout |
| `16a98e1` | 12 May 2026 | Fase 2 — llamadas API reales, nuevas pantallas, light theme, date picker |
| `7e89eb3` | 17 May 2026 | Fase 2 fixes + Fase 3 matching en tiempo real via WebSockets |
| `4a1bdaa` | 17 May 2026 | Docs — api.md actualizado con contrato completo de Fase 3 |
| `aadb6a0` | 21 May 2026 | Design — paleta naranja/crema, tareas de historial en plan |
| `dc02329` | 21 May 2026 | Fix — check de id_usuario_conductor en viaje:conductor_asignado |
| `46b5ab9` | 29 May 2026 | Feat — Google Places Autocomplete para creación de viaje |
| `8345c79` | 29 May 2026 | Feat — Places legacy API + utils formatKm/formatHoras/formatPrecio |
| `95b0640` | 29 May 2026 | Docs — api.md actualizado |
| `0499806` | 29 May 2026 | Feat — polish de pantallas con API real y bug fixes de acceptance flow |
| `ca53be1` | 29 May 2026 | Feat — reemplaza emojis con Ionicons, fix socket timeout, fix double dot en location |
| `6b79cb2` | 02 Jun 2026 | Fix — acceptance flow adaptado a nuevo payload de viaje:conductor_asignado (sin id_usuario_conductor) |
| `bd28db2` | 02 Jun 2026 | Fix — escuchar evento error del socket para cancelar spinner cuando backend rechaza viaje:aceptar |
| `f96539b` | 02 Jun 2026 | Feat — mock vehicle auto-creado en primera aceptación, id_vehiculo siempre incluido en viaje:aceptar |
| `ffbb317` | 02 Jun 2026 | Fix — setState-in-render en onConductorAsignado usando aceptandoRef |
| `9d68df8` | 02 Jun 2026 | Feat — gestión de vehículos en PerfilFleteroScreen (listar, agregar, eliminar) |
| `f8fc3ea` | 04 Jun 2026 | Feat — Fase 4: GPS tracking real, MapView en ViajeActivo (conductor + cliente), background task, socket GPS events |
| `761f30f` | 04 Jun 2026 | Fix — remover costo acumulado en tiempo real de ViajeActivoScreen (cliente) |
| `9b4243a` | 04 Jun 2026 | Feat — MapViewWrapper para Expo Go + debug GPS card en ViajeActivoFletero |
| `9d897ba` | 04 Jun 2026 | Fix — ignorar errores de conexión de socket en onError |
| `a7e7a42` | 04 Jun 2026 | Fix — GPS Highest accuracy + contador de updates en debug card |
| `ca53be1` | 08 Jun 2026 | Feat — reemplaza emojis con Ionicons, fix socket timeout, fix location double dot |
| `f2bcc23` | 08 Jun 2026 | Docs — regla de actualización de PROGRESO.md en CLAUDE.md |
| `447a9f7` | 08 Jun 2026 | Docs — PROGRESO.md actualizado con todos los cambios de sesión |
| `0499806` | 08 Jun 2026 | Feat — pantallas con datos reales de API y bug fixes |
| `95b0640` | 08 Jun 2026 | Docs — api.md actualizado |
| `102b74b` | 08 Jun 2026 | Feat — Places New API + AsyncStorage historial + fix .env + fix CARGANDO→EN_RUTA + QREntregaScreen Fase 5 + QR display cliente |
| (pendiente) | 08 Jun 2026 | Fix — adaptar QR flow al nuevo contrato de API (confirmar-parada, qr-paradas, viaje:finalizado) |
| (pendiente) | 30 Jun 2026 | Feat — retomar viaje activo, ETA, ruta recalculada, Polyline, CalificacionScreen, historial real, GERENTE |
| (pendiente) | 01 Jul 2026 | Docs — api.md sincronizado con contrato real (ruta_planeada, eta:actualizar, ruta:recalculada, mis-viajes-conductor, cancelar-conductor) |
| (pendiente) | 01 Jul 2026 | Feat — cancelación de viaje por el conductor en ViajeActivoFleteroScreen (POST /api/viajes/:id/cancelar-conductor) |
| (pendiente) | 14 Ago 2026 | Feat — build nativa iOS funcionando en dispositivo físico (Xcode + Google Maps SDK), mapa expandible + centrar en conductor/fletero |
| (pendiente) | 14 Ago 2026 | Feat — implementación completa del contrato nuevo de api.md: flujo "Iniciar viaje" manual, cancelar-cliente, zona calculada por servidor, duración/puntualidad en historiales, conductor afiliado (tab Asignados), y rol GERENTE completo (empresas, flota, conductores, reservar/asignar/reasignar, tracking) |
| (pendiente) | 19 Ago 2026 | Fix — api.md en disco había quedado desactualizado (se había revertido a la versión "Fase 5", sin zona/iniciar/admin/jerarquía) pese a que el código ya implementaba todo eso; resincronizado con el contrato completo. Agrega botón "Liberar viaje" (`POST /viajes/:id/cancelar-reserva`) en `AsignarConductorScreen` y link a remito PDF en `ViajeActivoGerenteScreen` al finalizar |
| `957bf77` | 20 Ago 2026 | Feat — reemplaza confirmación de entrega por QR con confirmación por GPS en `QREntregaScreen` (contrato nuevo: `confirmar-parada` ya no acepta `qr_firmado`, sino `id_parada+lat+lng`), botón "Finalizar viaje" en la última parada. Popup de alta de vehículo en `DisponiblesScreen` tras el registro del fletero (agregar ahora o más tarde desde Perfil). Refresco de `DisponiblesScreen` al recuperar foco + fix de pull-to-refresh (estaba atado al mismo loading state que la carga inicial). Saca el selector manual de zona en `CrearViajeScreen` (la calcula el servidor). Fix: `ViajeActivoFleteroScreen` no reflejaba el estado real si el POST a `/iniciar` fallaba en el cliente aunque el backend ya hubiera aplicado el cambio; ahora reconsulta el viaje ante ese error. Fix: la parada de origen se confirma en el momento de salir de `CARGANDO` (mientras el conductor todavía está ahí) en vez de diferirse al final, donde la validación de proximidad GPS la rechazaba por estar lejos. `ViajeActivoFleteroScreen` ahora espera el fetch inicial antes de renderizar, para no mostrar por un instante la etapa por defecto. api.md sincronizado |
| (pendiente) | 16 Sep 2026 | Design — sistema de diseño v2 "Fleter" adoptado: UXUI.md reescrito (tokens claro/oscuro, 5 familias de estado, 4 tipografías, reglas de vocabulario y 9 datos), CLAUDE.md actualizado, mockups de 9 pantallas en canvas (claro/oscuro conmutables desde Perfil → Apariencia). Primer paso en código: componente `src/components/Isotipo.js` (6 cajas, react-native-svg) en el header de HomeScreen cliente y en LoginScreen (isotipo + wordmark "Fleter." con punto naranja + eslogan oficial) |
| `43702b1` | 16 Sep 2026 | Feat — logo Fleter (isotipo + wordmark) en Home y Login + sistema de diseño v2 documentado |
| `7eb2f65` | 16 Sep 2026 | Feat — implementación completa del sistema v2: theme.js con paletas claro/oscuro, ThemeContext con persistencia y selector Apariencia en los 3 perfiles, tipografías de marca con expo-font, migración de 32 pantallas a estilos dinámicos, contraste tinta-sobre-naranja, Movix→Fleter, SVGs del logo en assets/logo/ |
| `c565311` | 17 Sep 2026 | Fix — mapa en blanco en iOS: `MapViewWrapper` ya no fuerza `PROVIDER_GOOGLE` en iOS (usa Apple Maps, que no necesita API key); Android sigue con Google Maps. Revertir cuando llegue la key nueva con "Maps SDK for iOS" habilitado |
| (este commit) | 19 Oct 2026 | Chore — tooling de Claude Code en `.claude/`: skills/agents/commands de everything-claude-code (sin sus hooks), skills de ui-ux-pro-max, skill frontend-design de Anthropic, y graphify (skill + hooks + sección en CLAUDE.md; requiere `pip install graphifyy` en cada sesión) |
| (este commit) | 19 Oct 2026 | Chore — knowledge graph de graphify en `graphify-out/` (567 nodos, 1547 aristas, 23 comunidades; código + docs, sin `.claude/`). Actualizar con `graphify update .` |
| (este commit) | 19 Oct 2026 | Docs — `ISSUES.md`: desvincular cancela viajes en curso (con propuesta), aviso antes de `VENCIDO`, y reglas a tener en cuenta (reconexión WS, radio 50 m, remito con foto) |
| (pendiente) | 17 Sep 2026 | Feat — mapa real en `DetalleViajeScreen` (pantalla de aceptar viaje del conductor): reemplaza el placeholder "Mapa disponible en Fase 4" por MapView con pins de origen/paradas/destino, `ruta_planeada` si viene (si no, línea recta entre paradas) y encuadre automático del recorrido. Build Release apuntando al backend de producción |
| (pendiente) | 30 Sep 2026 | Docs/Prototipo — pivot a herramienta B2B de gestión de flota: auditoría (fases 1–3) y prototipo HTML interactivo del panel de empresa en `prototype/fleter-empresa-prototype.html` (Nuevo viaje con repetición, Calendario mes/semana, tabla de Viajes, Fleteros, detalle de viaje con simulación de GPS). Sin cambios en el código de la app; el código del marketplace no se elimina |
| (pendiente) | 30 Sep 2026 | Docs — `docs/PIVOT_EMPRESA_BACKEND.md`: fase 5 del pivot a panel de empresa, orientada al backend (modelo de datos aditivo, contrato de API, máquina de estados reutilizando la existente, series recurrentes, sockets, suscripción, migración sobre la base compartida, hitos por dependencia y preguntas abiertas). Sin cambios de código |
| 8cef846 | 07 Oct 2026 | Test — `scripts/api-tests/organizaciones.mjs`: pruebas de contrato de la capa de identidad nueva del backend (PyMEs, miembros, invitaciones, canje, choferes, `GET /api/auth/me`), 109 verificaciones en dos modos por el límite de canjes. Validadas contra un mock local |
| 3d71ed8 | 07 Oct 2026 | Test — reintento ante 500 de Neon despertando; nota de `NODE_USE_ENV_PROXY=1` |
| 48b209c | 07 Oct 2026 | Test — corrida contra staging: `principal` 94/94, `extra` 15/15. El límite de canjes es por IP (no por usuario) y anda; la prueba del `429` ahora insiste hasta 60 intentos porque la IP de salida del entorno de Claude rota |
| 7a0447d | 07 Oct 2026 | PROGRESO: staging pasa las 109 pruebas de identidad |
| eeb72fc | 08 Oct 2026 | Test — `scripts/api-tests/viajes.mjs`: viaje interno de PyME (Paso 2): crear con chofer asignado, confirmar con vehículo, rechazar, editar/reasignar, iniciar en el origen (50 m y ventana) directo a `CARGANDO`, cierre con remito, cancelaciones, desvinculación y `VENCIDO`, más eventos WebSocket. Staging: 115/115 |
| ba05407 | 08 Oct 2026 | Test — modo `vencido` contra staging: 9/9 (`ASIGNADO` y `CONFIRMADO` pasan solos a `VENCIDO` al cerrar la ventana, con fila de historial `SISTEMA`) |
| e12c1df | 12 Oct 2026 | Test — `viajes.mjs` al Paso 3 del backend: ciclo por parada con "Salir" (confirmar la última ya no finaliza, orden obligatorio, PATCH /estado da 400), bloques `estimado`/`real`, tiempos por parada, `estimar-costo` con tramos y 400 sin ruta en auto |
| d4ca7f4 | 12 Oct 2026 | Test — corrida del Paso 3 contra staging: 148/148 (un primer intento se cortó por un error de red transitorio; el script ahora reintenta una vez y lo anota) |
| c11458d | 12 Oct 2026 | Test — modo `vencido` con el Paso 3: 9/9 (sin regresiones) |
| 9a49e25 | 16 Oct 2026 | CLAUDE.md: el contrato vigente es `API.md` de `develop` del backend; pruebas solo en staging |
| 8519e7f | 16 Oct 2026 | Test — `scripts/api-tests/series.mjs`: Paso 4 (lugares guardados y series). Lugares (CRUD, nombre único sin mayúsculas, snapshot, borrado lógico), el chofer nunca ve el nombre (REST, sockets, remito PDF), series DIARIA/DIAS_SEMANA/SEMANAL/MENSUAL con fechas en hora argentina, un solo `serie:asignada`, viajes independientes, cancelar serie, desvincular (`series_borradas`) y máximo 10 paradas. Staging: 113/113 |
| (pendiente) | 19 Oct 2026 | Docs — `docs/CAMBIO_DE_ENFOQUE.md`: constancia del cambio de marketplace a herramienta de gestión para PyMEs (motivos, decisiones, ciclo del viaje, estado de backend y mobile, fase 2) |
| (este commit) | 19 Oct 2026 | Prototipo — fase 1 del rediseño (branch `staging`): `prototype/fleter-mobile-fase1-auth.html` con 16 pantallas de entrada y alta (splash, login, error, recuperar contraseña, tipo de cuenta, registro PyME, PyME sin organización, crear PyME, sumarse con código, PyME creada, registro de conductor en 3 pasos con licencia y vehículo, vincularse con código, conductor listo). Solo diseño; la lógica se conecta al aprobarlo |
| (este commit) | 19 Oct 2026 | Prototipo — correcciones de la revisión: «empresa» en vez de «PyME» en todo texto visible (PyME queda interno), pantalla sin empresa reescrita como pregunta («¿Tu empresa ya usa Fleter?» → «No, la registro yo» / «Sí, tengo un código»). Se mantienen el login con Google y el paso de licencia del conductor |
| (este commit) | 19 Oct 2026 | Chore — skill `mobile-app-ui-design` (ceorkm/mobile-app-ui-design) en `.claude/skills/`. Donde contradice a `UXUI.md` (sombras, glow, radios grandes, emojis) manda `UXUI.md` |
| (este commit) | 19 Oct 2026 | Prototipo — `prototype/comparacion-estilos.html`: login, tipo de cuenta, empresa registrada e inicio de la empresa hechos dos veces (skill mobile-app-ui-design vs. sistema Fleter) para elegir dirección visual |
| `7df9b87` | 19 Oct 2026 | Feat — fase 0 + fase 1 del rediseño: kit `src/components/ui/`, servicios de organizaciones/invitaciones/vehículos, Google login, AuthContext con perfil `/me`, `altaEnCurso` y `rolEnAlta`, RootNavigator con splash animado y `OnboardingEmpresaStack`, 13 pantallas nuevas de entrada y alta en claro y oscuro. Se descarta el estilo de la skill (regla en CLAUDE.md) y se borra la comparación |
| (este commit) | 19 Oct 2026 | Prototipo — fase 2 (conductor): `prototype/fleter-mobile-fase2-conductor.html` con 14 pantallas: viajes (con viaje en curso y vacío), detalle con confirmar/rechazar, hoja de vehículo, permiso de ubicación, viaje activo (antes de iniciar, cargando, en ruta con desvío, última parada), viaje terminado con estimado vs. real, historial y perfil. Oscuro por default, conmutable a claro |
| (este commit) | 19 Oct 2026 | Fix — revisión del dueño: «Volver a enviar» en vez de «Volver a entrar» al recuperar la contraseña, se saca la nota de las dos cuentas en Tipo de cuenta, notas informativas en gris (no azul), el conductor no ve precios (prototipo fase 2 sin precios). Fase 2 aprobada |
| (este commit) | 19 Oct 2026 | Prototipo — fase 2: sin borde ámbar en la card «Sin confirmar» y sin la nota de sumar otra empresa en el estado vacío |
| (este commit) | 19 Oct 2026 | Feat — fase 2 del rediseño (conductor): `ConductorStack` con Viajes / Historial / Perfil, detalle con confirmar (hoja de vehículos) y rechazar, viaje activo parada por parada con GPS en 2º plano, viaje terminado con estimado vs. real, perfil con empresas y vehículos. Servicio `viajesConductor`, hooks `useEnVivo` (refetch al reconectar) y `useGpsViaje`, componentes de viaje (ChipEstado, Recorrido, DatosViaje, TarjetaViaje, MapaRecorrido, HojaInferior). ISSUES.md #3: el conductor no recibe ETA ni desvíos |
| (este commit) | 22 Oct 2026 | Docs — `docs/disenos-implementados.html`: alcance de la app (entrada, conductor, empresa), qué queda para la web (dashboard, facturación y suscripción, admin; calendario y reportes como propuesta), qué no hace ninguna de las dos, y las 34 pantallas implementadas en claro y oscuro |
| (este commit) | 22 Oct 2026 | Chore — knowledge graph de graphify reconstruido con las fases 1 y 2: 954 nodos, 3231 aristas, 45 comunidades (código + 11 docs; sin `.claude/`, imágenes ni prototipos HTML). Se forzó la escritura: los nodos viejos de pantallas del marketplace que PROGRESO.md ya no describe salen del grafo |
| `9876520` | 22 Oct 2026 | Docs — `docs/disenos-implementados.pdf`: el HTML de diseños pasado a PDF A4 (12 páginas): alcance de la app, qué queda para la web y las 34 pantallas de las fases 1 y 2, primero en claro y después en oscuro, 4 por fila |
| `aa8e483` | 22 Oct 2026 | Prototipo — fase 3 (empresa): `prototype/fleter-mobile-fase3-empresa.html` con 16 pantallas: inicio (rechazado en rojo, sin confirmar en ámbar, números del día, viaje en curso), viajes por día con filtros, nuevo viaje en pasos (recorrido con lugares guardados, hoja de agregar parada, cuándo y repetición, conductor con los no aptos apagados, revisar con precio de `estimar-costo`), seguimiento en vivo con desvío y llegada estimada, rechazado con reasignar, cancelar en curso, terminado con precio y remito, conductores con invitaciones, invitar con código, Más, viajes repetidos y equipo. Claro y oscuro. Sumado al artifact del prototipo. Pendiente de aprobación |
| `b659c60` | 22 Oct 2026 | Prototipo — fase 3, revisión del dueño: las alertas salen del Inicio y pasan a una pestaña **Alertas** con contador (para resolver con la acción a un toque + lo que pasó en el día, y estado vacío). El viaje en curso del Inicio pasa a tabla de paradas (estimado / real; variante B elegida entre dos). Barra: Inicio, Viajes, Nuevo, Alertas, Más; Conductores entra desde Más. ISSUES #4: no hay historial de alertas en el backend |
| `da062b1` | 27 Oct 2026 | Docs — `docs/FLUJOS_MOBILE.md`: guía para el review de código: arranque, router por sesión, sesión y tokens, alta de empresa y de conductor, ciclo del viaje del conductor, GPS, tiempo real, piezas compartidas y riesgos a discutir (DEV_MODE prendido por defecto, sesión en memoria, token del socket, GPS con la app cerrada) |
| `bb02cea` | 27 Oct 2026 | Docs — `docs/ARQUITECTURA.md`: documento vivo del código (mapa de carpetas, cómo se conectan las piezas, cada archivo relevante, flujos, endpoints y eventos, reglas, código heredado). Regla en CLAUDE.md: se actualiza en el mismo commit que el código. Fix de texto: el permiso de ubicación dice «la empresa» en vez de «el cliente» (`app.json`) |
| `e1ec944` | 29 Oct 2026 | Fase 3 (en curso) — `src/utils/dinero.js` (precios es-AR, solo empresa) y `src/utils/series.js` (textos y conteo previo de viajes repetidos). Falta: servicios de empresa, alertas, `PymeStack` y pantallas |
| `566af49` | 29 Oct 2026 | Feat — fase 3 del rediseño (empresa): `PymeStack` con Inicio / Viajes / Nuevo / Alertas / Más y `EmpresaContext` (alertas «para resolver» desde REST + «hoy» desde el socket, contador en la pestaña). 16 pantallas en `src/screens/empresa/`: inicio con tabla de paradas estimado/real, alertas con la acción a un toque, viajes por día con filtros, nuevo viaje en 4 pasos con lugares guardados, repetición (series) y precio de `estimar-costo`, detalle por estado (en vivo con mapa, llegada y desvío; programado con editar/reasignar/cancelar; rechazado con asignar a otro; terminado con estimado vs. real, precio y remito; finalizar a mano de la Tarea 5), conductores con invitar y desvincular con vista previa, lugares, viajes repetidos, equipo y roles, datos de la empresa y mis datos. Servicios `viajesEmpresa`, `empresa`, `direcciones` y mock DEV `mockEmpresa`; componentes `components/empresa/` y `Listas`/`HojaHora` en el kit. Verificado en Expo web, claro y oscuro, sin errores de consola. `RootNavigator` manda a la empresa a `PymeStack` (`ClienteStack` queda sin uso). Docs: `ARQUITECTURA.md` §9 con cómo se cumple el plan fase por fase y archivo por archivo, y estado en `PLAN_MOBILE_PYME.md` |
| `636ecbc` | 11 Nov 2026 | Feat — fase 4 (lo que no depende del backend): al día con develop (motivo e indicaciones, cierre sin Salir del lado del conductor, socket y errores), prueba contra staging 41/41, `docs/PEDIDOS_BACKEND.md` |
| `74791dc` | 11 Nov 2026 | Docs — `docs/PEDIDOS_BACKEND.pdf` |
| `1918b56` | 13 Nov 2026 | Feat — precio v2 del backend (`c480164`): Nuevo viaje estima con `POST /api/organizaciones/:id/viajes/estimar-precio` y muestra el rango (antes usaba el `estimar-costo` del marketplace: $1.276 contra $84.000 reales); el detalle de la empresa muestra el rango. `scripts/api-tests/precio-v2.mjs`: 54/54 contra staging (estimar, fórmula, validaciones, factura A por defecto, lugares con acceso, viaje entero, el conductor sin precios ni datos personales, remito sin precio, precio pagado) |
| `6384c55` | 13 Nov 2026 | Test — `precio-v2.mjs` suma los peajes automáticos con Google del backend (`0b690b4`): La Plata con fuente GOOGLE ($10.374 = ida $5.187 × 2), lo declarado por la empresa gana, CAMION ×2, ruta sin peajes en 0, el conductor no ve peajes. 62/62 contra staging |
| `a8097cb` | 15 Nov 2026 | Test — `seguridad.mjs` (49/52 contra staging: IDOR, roles, campos forzados, entradas, cabeceras; fallan coordenadas imposibles → 503, CORS `*` en staging y el 429 no medible por el proxy) y `carga.mjs` (listas y detalles 2,3–2,5 s de a uno, crear viaje 6 s, sin errores con 40 a la vez) |
| `e01b7fd` | 15 Nov 2026 | Chore/Fix — decisiones del dueño: el código del marketplace se guarda en `legacy/marketplace/` (fuera del bundle, con su LEEME para volver a ponerlo), `DEV_MODE` apagado por defecto (solo `EXPO_PUBLIC_DEV_MODE=true`), `api.js` sin caída a localhost y la sesión de Firebase guardada en el llavero con `expo-secure-store` (`persistenciaSesion.js`), así no pide login cada vez que se abre la app. Bundles de Android y web OK; la web arranca en el login real |
| — | 16 Nov 2026 | Release — `main` avanzado a `e01b7fd` (fast-forward) a pedido del dueño: producción del mobile con el marketplace guardado, `DEV_MODE` apagado, sesión persistente y precio v2. Lo de permisos queda solo en `staging` |
| `efb97b3` | 16 Nov 2026 | Feat — dueño y permisos de la empresa (backend develop): `utils/permisos.js`, `EmpresaContext` con `esDueno` / `puede` y el evento `organizacion:permisos_actualizados` (se ve sin recargar), pestañas y acciones según el permiso, `MiembroScreen` (permisos, pasar la empresa, sacar), Invitar miembro eligiendo permisos, desvincular con la vista previa del backend y el 409 del viaje en curso (empresa y conductor; pedido 2 al backend resuelto). Compatible con el backend sin permisos (producción). `scripts/api-tests/permisos.mjs`: 85/86 contra staging. Primera prueba de la app compilada (web) contra staging: login, permisos en vivo y sesión al recargar |
| — | 16 Nov 2026 | Release — `main` avanzado a `efb97b3` (fast-forward) a pedido del dueño: producción del mobile con dueño y permisos |
| `8b51c1e` | 16 Nov 2026 | Config — los builds de producción usan por defecto el backend de producción (`https://nombre-proyecto-back-production.up.railway.app`); desarrollo sigue en staging. `EXPO_PUBLIC_API_URL` en el `.env` manda sobre los dos. Fix: el socket usa la misma dirección (sin `.env` caía a `http://localhost:3000`) |
| `2a2f9a9` | 16 Nov 2026 | Fix — modo desarrollo: la estimación de prueba no resolvía los lugares guardados (llegan solo con su id) y Nuevo viaje mostraba «No pudimos calcular el precio». Solo afectaba al modo de prueba. Encontrado al sacar las capturas de las 67 pantallas |
| `175e582` | 16 Nov 2026 | Fix — iPhone: al tocar «Agregar el origen» la hoja de dirección quedaba detrás del teclado (solo se veía el fondo oscuro). `HojaInferior` sube con el teclado y se limita al 90 % de la pantalla; `HojaParada` desplaza sugerencias y lugares y se eligen al primer toque. Falta confirmarlo en el teléfono |
| `0e69644` | 16 Nov 2026 | Fix — hoja de dirección: alta fija (campo arriba, lista con scroll, «Cancelar» al pie) para que la caja no se recorte; tocar afuera solo baja el teclado y no cierra la hoja; «Buscar» del teclado elige la primera sugerencia. Probado en web a la altura que deja el teclado; falta confirmarlo en el iPhone |
| `5666f3b` | 16 Nov 2026 | Fix — elegir dirección pasa a pantalla completa: X para cerrar arriba, campo de búsqueda justo debajo (el teclado no lo tapa) y la dirección elegida se confirma con «Usar esta dirección». En el iPhone del dueño la hoja seguía quedando abajo, tapada por el teclado |
| `30b4d17` | 16 Nov 2026 | Chore — `scripts/demo/datos-demo.mjs`: arma en staging una empresa demo (Distribuidora del Sur) con dos conductores, 4 lugares guardados, 6 viajes entregados de verdad (3 con precio pagado), uno en ruta, uno cancelado, uno rechazado, viajes por hacer y un viaje repetido de 10 días. Corrido el 16 nov 2026 (empresa 538) |
| `3eafaec` | 16 Nov 2026 | Chore — el script de demo suma dos personas al equipo con permisos distintos (Diego: viajes y conductores; Sofía: solo ver viajes) y un código de equipo sin usar; con `SOLO_EQUIPO` + `ORG` lo agrega a una empresa ya creada. Agregado a la empresa demo 538 |
| `b14cfa8` | 29 Nov 2026 | Feat — lo nuevo del backend `develop` (21 al 27 nov): `GET /api/config` (`configPublica.js`: tope de paradas, anticipación mínima, ventana de inicio y licencia opcional sin números fijos en la app); `ventana_inicio_desde` / `_hasta` del viaje en `utils/ventana.js`; historial de alertas de la empresa (`GET …/alertas`, `PATCH …/alertas/vistas`, `alerta:nueva`, «Ver alertas anteriores», contador con las no vistas) y `alertas_count` en la card del viaje; `viaje:por_vencer`; al conductor en ruta le llegan la ETA, el aviso de desvío y la ruta recalculada; push con `expo-notifications` (`push.js`: registra el token al abrir sesión, lo borra al cerrarla, tocar el aviso abre el viaje); alta con Google para quien no tiene cuenta (registro con token, `USUARIO_NO_REGISTRADO`) y «Borrar mi cuenta» (`BorrarCuenta.js`, con la reconfirmación de 5 minutos). Precio v3 y la lista blanca de datos de la contraparte no cambian nada en la app. Bundles de Android y web OK; las rutas nuevas responden en staging (401 sin token). Falta probarlas con sesión |
| `37fc700` | 30 Nov 2026 | Config — identificador de la app `com.fleter.app` en Android (`android.package`, no existía) y en iOS (antes `com.movix.fletermobile`), para registrar las apps en el Firebase de fleter-staging. iOS: el próximo build pide un perfil de aprovisionamiento nuevo y se instala como app aparte (hay que borrar la vieja del iPhone) |
| `1069d8d` | 01 Dic 2026 | Test — `scripts/api-tests/novedades.mjs`: lo nuevo del backend contra staging con el Firebase `fleter-staging`: config, registro con token (cliente y conductor), ventana de inicio, `alertas_count`, historial de alertas con `alerta:nueva`, push tokens y borrar cuenta. **42/42 OK**. Confirma los campos que usa la app desde `b14cfa8` |
| `b8bccd8` | 02 Dic 2026 | Build — `eas.json` para subir a Play Store (pista interna de testers): perfil `production` (AAB, backend de producción, `autoIncrement`) y `preview` (APK). Nombre visible «Fleter». Falta: `eas init`, cargar las claves de Firebase/Google como variables de EAS y la key de Maps desde `app.config.js` (hoy sigue fija en `app.json`) |
| `0ea5f93` | 02 Dic 2026 | Store — ícono, ícono adaptable y splash con el isotipo (antes eran los de ejemplo de Expo); `store/PLAY_STORE.md` con todo lo de Play Console (verificadores, versión, ficha, contenido de la app, seguridad de los datos, política de privacidad) + ícono 512, gráfico destacado 1024×500 y 5 capturas |
| `5224915` | 08 Dic 2026 | Docs — `docs/ideas-diseno/BOTONES.md`: 11 ideas de botones con microinteracciones (spinner→check, mantener/deslizar para confirmar, sacudón en error, «Copiado», botón gris que explica por qué, menú +, switch con rebote…) adaptadas al sistema Fleter, con dónde va cada una y prioridad. Nada implementado |
| `bc422fe` | 09 Dic 2026 | Feat — suscripción de la empresa (backend 07-12): cartel «Te quedan N días de prueba» / «Tu prueba venció» / «Tu cuenta está suspendida» en Inicio (`AvisoSuscripcion`, `utils/suscripcion.js`); con la cuenta suspendida, cargar, editar, reasignar, series y lugares quedan grises con el motivo y Nuevo viaje muestra la pantalla de suspendida; `403 PYME_SUSPENDIDA` y `organizacion:suscripcion_actualizada` la actualizan al toque. Kit: `Boton` gris que explica por qué al tocarlo (`motivo`; Nuevo viaje y Lugar dicen qué falta) y `Campo` que se sacude con el error (`sacudon.js`, `expo-haptics`). Push: desasignado / desvinculado abre la lista, no el viaje. `/me` de staging trae `suscripcion` ✅; textos de los 8 casos probados |
| `6ed2853` | 09 Dic 2026 | Config — `app.config.js`: la key de Google Maps sale de `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` (EAS / `.env`), ya no queda fija la vieja de `app.json` en los builds |
| `b2e3b26` | 09 Dic 2026 | Config — proyecto de EAS nuevo `@suavesuavitel/fleter-mobile` (`extra.eas.projectId` en `app.json`, lo usan las push). Variables de `production` en EAS: API de producción, `DEV_MODE=false`, key de Maps/Places de producción. Falta el `firebaseConfig` de `fleter-prod` |
| `bbfcc75` | 09 Dic 2026 | Build — primer AAB de producción armado en EAS (`@suavesuavitel/fleter-mobile`, versionCode 3, build `fef5f375`) con Firebase `fleter-prod`, API de producción y key de Maps de producción. Keystore nuevo en EAS: SHA-1 `FB:02:A8:CC:F6:45:A2:38:E6:2C:8B:F1:28:DD:C5:03:4F:B9:43:A5` (para Firebase / login con Google) |
| `583ea51` | 10 Dic 2026 | Config — identificador de la app pasa a `ar.com.fleter` (Android e iOS): la app de Play Console exige ese paquete y rechazó el AAB con `com.fleter.app`. Build nuevo `885898a3` (firmado con otra clave, Play lo rechazó). Se rearmó como `9df20da3` con la clave de subida que Play ya tenía registrada: SHA-1 `FB:02:A8:CC:F6:45:A2:38:E6:2C:8B:F1:28:DD:C5:03:4F:B9:43:A5`. Hay que cargar el paquete y la SHA-1 en Firebase `fleter-prod` y en la restricción de la key de Maps |
| `1465131` | 10 Dic 2026 | Config — `ar.com.fleter` pasa a firmar con la clave de subida original (SHA-1 `FB:02…`), la que Play registró con el primer AAB. Nuevo build `9df20da3` (versionCode 3). |
| `570a34f` | 10 Dic 2026 | Play — versión 3 (1.0.0) publicada en prueba interna. Clave de firma de apps de Google Play: SHA-1 `2C:79:C5:5D:C5:9F:67:89:A5:BF:A8:B4:CE:BB:86:7D:48:40:F9:60`, SHA-256 `B8:F5:0A:E4:21:5B:CA:5C:70:05:E9:24:F5:8B:B2:37:CA:B0:7A:3F:23:DC:B2:D7:2B:D6:22:A4:AD:D4:6E:49` (pasar a Samuel junto con la de subida `FB:02…` para Firebase `fleter-prod` y la key de Maps). |
| `738f3e7` | 12 Dic 2026 | Registro — `409 COMPLETAR_REGISTRO` (el email ya está en Firebase pero no en Fleter): el registro de empresa y el de conductor muestran el aviso y un botón «Ir a iniciar sesión» en vez del error crudo. |
| `4b7a5df` | 12 Dic 2026 | Push y Google — `google-services.json` y `GoogleService-Info.plist` de `fleter-prod` (sin el de Android no hay token de push), `scheme` `ar.com.fleter` para la vuelta del login con Google, IDs de OAuth (web, Android con la clave de Play, iOS) en EAS `production`. Credencial FCM V1 de `fleter-prod` subida a Expo. |
| `dbe52d2` | 13 Dic 2026 | Registro — después de crear la cuenta se entra directo a la app. Con email: la app crea el usuario de Firebase (`createUserWithEmailAndPassword`) y llama a `registro-cliente`/`registro-conductor` con ese token, sin email ni contraseña; el 409 de DNI se reintenta con el mismo usuario; `auth/email-already-in-use` → «Ya tenés una cuenta con este mail: iniciá sesión». «Completá tu registro» si quedó a medias. Contrato probado en staging (cliente 201, conductor 201, DNI 409 y reintento 201). La sesión ya persistía en el llavero (`persistenciaSesion.js`). |
| `49bd304` | 14 Dic 2026 | Build 5 (versionCode 5, `87cafd15`) para Play: registro que entra directo, push con `google-services.json`, login con Google de `fleter-prod`. Pendiente: prueba completa en prod con dos celulares. |
| `729f63f` | 16 Dic 2026 | Diseño de celular de la empresa, fase 1 — barra de abajo propia (`BarraPestanas`: Inicio · Viajes con cuántos activos · Asignar redondo naranja · En curso con punto · Más), pantalla nueva `EnCursoScreen`, Más con tarjeta de perfil y listas agrupadas, campanita de alertas en Inicio (Alertas pasa a ser pantalla del stack), kit `Tarjeta`/`Grupo`/`FilaGrupo`/`SelectorSegmentado` y tokens `sombraTarjeta`, `radius.tarjeta`, `lineSoft`, `chevron`, `ink5`. CLAUDE.md y UXUI.md: excepción de sombra y radio 18 para las pantallas de empresa rediseñadas. Verificado en claro y oscuro a 390 px. |
| `2b8a2c4` | 16 Dic 2026 | Diseño de celular de la empresa, fase 2 — Inicio con estadísticas (`GET /organizaciones/:id/analytics`, permiso ANALYTICS): saludo que rota, período con flechas y Hoy/Semana/Mes/Año/Todo, lo gastado con la comparación contra los mismos días del período anterior (segundo pedido), seis números con su comparación (verde si mejora, rojo si empeora), gráfico con cuatro vistas (gasto por día con la punteada del período anterior, pedidos y terminados por semana, lo hecho y lo que faltó, avance acumulado) y viajes destacados. Sin ANALYTICS queda el resumen del día (`ResumenDelDia`). Contrato probado en staging (empresa demo, 6 rangos, todos 200). |
| `e55a0d6` | 16 Dic 2026 | Diseño de celular de la empresa, fase 3 — Asignar un viaje (`AsignarViajeScreen`): mapa arriba y hoja paso por paso (recorrido con acceso y pisos por parada, vehículo Liviano/Mediano/Pesado con el precio y la duración de cada uno desde `estimar-precio`, ayudantes, conductor Libre/En viaje/No disponible, día y hora con cuartos, detalles con qué lleva, bultos y cuidados, revisión con rango, ⓘ y Factura A). `viajesEmpresa` manda los datos declarados del precio v3. Contrato probado en staging (LIVIANO/EQUIPO/CAMION 200; sin ayudantes con escalera 400, que la app evita). Verificado en claro y oscuro a 390 px. |
| `a345756` | 16 Dic 2026 | Diseño de celular de la empresa, fase 4 — Editar viaje y Programar una serie en `AsignarViajeScreen` (modos `editar`, `copiar`, `serie`): editar arranca en el resumen y manda solo lo que cambió; la serie pide días de la semana o día del mes y hora, muestra los próximos 30 días y el total. Se borra `NuevoViajeScreen` |
| `23edf63` | 16 Dic 2026 | Diseño de celular de la empresa, fase 5 — Conductores (lista agrupada con filtro por vehículo, hoja «Invitá a un conductor», ficha con patente y desvincular), Lugares (alta con «Ponele un nombre», detalle editable), Equipo y Miembro (permisos con interruptores, transferir, sacar), `HistorialPermisosScreen` (`GET /permisos/historial`), `PerfilScreen` nuevo (tus datos, tu empresa, plan, cuenta, tema, borrar cuenta), Datos de la empresa (Factura A por defecto), Login con selector Iniciar sesión / Crear cuenta. Kit: `Pantalla` con barra de título, `FilaDato`, `AvatarIniciales`, `BotonBarra`, `Boton` `peligroLleno`, token `onError` |
| `5fb71c1` | 16 Dic 2026 | iOS usa Google Maps en vez de Apple Maps (`MapViewWrapper`) |
| `f4f5a55` | 16 Dic 2026 | Mapa con botones agrandar (pantalla completa) y centrar en el conductor; la app pide la ubicación al entrar (empresa y conductor) y centra los mapas ahí (GPS, o aproximada por IP con la Geolocation API de Google); el buscador de direcciones sugiere primero lo cercano; rueda de hora con renglones de 44 px |
| `5e1f8e9` | 16 Dic 2026 | Mapa: camioncito para el conductor; botón de centrar siempre en un viaje en curso (apagado hasta que llega la posición); tu ubicación solo en mapas sin recorrido |
| `c949792` | 16 Dic 2026 | Viaje de la empresa: usa `ultima_posicion` del detalle si el backend la manda y avisa cuando todavía no llegó la ubicación del conductor |
| `d82018d` | 16 Dic 2026 | El camioncito aparece en la última posición conocida del viaje (guardada en el celular desde el GPS del conductor y desde `mapa:actualizar`); sin nota vacía |
| `974abf1` | 16 Dic 2026 | Asignar: «¿Cuándo sale?» con `CalendarioMes` (hasta 90 días) y `RuedaHora` (hora + franjas de 15 min, botón Seguir); la serie usa la misma rueda. Letra grande del teléfono: horas de `TablaParadas`, estimado vs. real y viaje terminado ya no se parten en dos renglones; chips, pastillas, botones y campos del kit con `minHeight` |
| `d2cb804` | 16 Dic 2026 | `RuedaHora` compacta: 3 renglones a la vista, al lado de «¿A qué hora sale?» |
| `c390487` | 21 Dic 2026 | Finanzas de la empresa: permiso FINANZAS, «Mercadería» y «Lo que le pagaste» en el detalle del viaje, pantallas Mercadería / Lo que le pagaste / Tus productos y «Exportar a Excel» en Más (`expo-file-system` + `expo-sharing`) |
| `8287d63` | 21 Dic 2026 | Tus productos: al editar, vaciar la unidad o un precio lo borra (`null` en el PUT) |
| (este commit) | 21 Dic 2026 | Viaje de la empresa: `ultima_posicion` del backend (en staging) con `timestamp` en ms |
| (este commit) | 01 Dic 2026 | Chore — `datos-demo.mjs` acepta `EMAIL_EMPRESA`, `SUFIJO` y `SUFIJO_EQUIPO` para repetir las mismas cuentas. Demo recreada en el Firebase `fleter-staging` (empresa 8, Distribuidora del Sur): `empresa@demofleter.com`, conductores `fleterdemo.martin.nn9j` / `fleterdemo.lucia.nn9j`, equipo `fleterdemo.diego.cor0` / `fleterdemo.sofia.cor0` (todas `@example.com` salvo la empresa), contraseña `Fleter2026` |

---

## Estado Actual por Pantalla

### Auth (rediseño fase 1 — branch `staging`)
Modelo empresa + conductores. Componentes base en `src/components/ui/`. Todas en claro y oscuro (verificado con capturas en Expo web, 390×844).
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `SplashScreen` | ✅ | Naranja, el isotipo se estiba caja por caja (`IsotipoAnimado`, respeta «reducir movimiento»). Queda hasta que termina la animación y se resolvió la sesión |
| `LoginScreen` | ✅ | Diseño de celular (fase 5): selector Iniciar sesión / Crear cuenta; email + contraseña (Firebase) y Google (`expo-auth-session`, necesita los client IDs). En Crear se elige «Tengo una empresa» / «Soy conductor» y sigue al alta de ese tipo. Muestra `errorSesion` |
| `RecuperarContrasenaScreen` | ✅ | `sendPasswordResetEmail`; estado «Revisá tu email» con reenvío a los 60 s |
| `TipoCuentaScreen` | ✅ | Empresa / Conductor; el botón dice qué cuenta crea. Setea `rolEnAlta` para que el alta del conductor arranque en oscuro |
| `RegistroEmpresaScreen` | ✅ | Paso 1 de 2. POST /api/auth/registro-cliente sin campos legacy (CUIT/empresa van en la organización) |
| `RegistroConductorScreen` → `LicenciaConductorScreen` → `VehiculoConductorScreen` | ✅ | 3 pasos. Licencia con `HojaCalendario` propia. El vehículo (tipo, patente, marca, modelo, año, color, condiciones) se da de alta junto con la cuenta — resuelve «el registro no carga vehículo». Se puede saltear. `altaEnCurso` mantiene el AuthStack montado durante el alta |
| `CodigoConductorScreen` | ✅ | Opcional, después de crear la cuenta (el canje necesita sesión). POST /api/invitaciones/canjear |
| `ConductorListoScreen` | ✅ | Empresa + vehículo, o aviso si no cargó vehículo |
| `_marketplace/*` | 📦 Guardadas | En `legacy/marketplace/` desde el 15 nov 2026, fuera del bundle |

### Alta de empresa (`OnboardingEmpresaStack`, cuenta CLIENTE con `organizacion: null`)
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `SinEmpresaScreen` | ✅ | «¿Tu empresa ya usa Fleter?» → «No, la registro yo» / «Sí, tengo un código». Se ve en cada entrada hasta resolverlo |
| `CrearEmpresaScreen` | ✅ | POST /api/organizaciones (nombre, CUIT con formato, razón social y dirección opcionales). Dirección como texto libre por ahora |
| `CodigoMiembroScreen` | ✅ | Canje de código de MIEMBRO → refresca perfil → stack de la empresa |
| `EmpresaRegistradaScreen` | ✅ | Isotipo animado + 3 próximos pasos. «Invitar conductores» lleva al inicio hasta que exista Conductores → Invitar (fase 3) |

### Conductor (rediseño fase 2 — `ConductorStack`, branch `staging`)
Viaje interno (API.md de develop, Pasos 2 a 4). Oscuro por default, verificado en claro y oscuro con capturas (Expo web, modo desarrollo con datos de ejemplo en `services/viajesConductor.js`). El conductor nunca ve precios.
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `ViajesScreen` | ✅ | `GET /choferes/viajes`: card fija del viaje en curso, «Para confirmar» (card completa), Hoy y Próximos (compactas), estado vacío. Refresca con `viaje:asignado`, `serie:asignada`, `viaje:editado`, `viaje:desasignado`, `viaje:cancelado`, `viaje:vencido`, al reconectar y al volver a primer plano (`useEnVivo`) |
| `DetalleViajeScreen` | ✅ | Recorrido con horas estimadas, mapa, datos sin precio, ventana de inicio. Confirmar: hoja con vehículos (sirve cualquiera: los viajes de PyME ya no tienen condiciones; con uno solo se salta). Muestra las indicaciones de la empresa. Rechazar con confirmación |
| `ViajeActivoScreen` | ✅ | Una pantalla por momento: permiso de ubicación explicado → antes de iniciar (Iniciar / Cancelar / Cómo llegar) → en parada (reloj de peón, «Salir de la parada» / «Salir y terminar el viaje») → en ruta («Llegué a la parada»). GPS en 2º plano y `conductor:ubicacion` solo después del 200 de `/iniciar` (`useGpsViaje`). Errores del backend tal cual |
| `ViajeTerminadoScreen` | ✅ | Estimado vs. real (manejo, carga y descarga, distancia, total) y «Ver remito». Dice si lo cerró la empresa o se cerró solo (Tarea 5) |
| `HistorialScreen` | ✅ | Agrupado por mes, filtros Todos / Entregados / Cancelados / Vencidos, motivo en la fila |
| `PerfilScreen` + `EmpresaConductorScreen` + `SumarEmpresaScreen` + `NuevoVehiculoScreen` | ✅ | Empresas (sumar con código, desvincularse con aviso de ISSUES.md #1), vehículos (form compartido `FormVehiculo`), Apariencia, cerrar sesión |
| `FleteroStack` (fletero/*) | 📦 Guardado | En `legacy/marketplace/`; el rol FLETERO ve «Acceso no disponible» |

### Empresa (rediseño fase 3 — `PymeStack`, branch `staging`)
Viaje interno del lado de la empresa (API.md de develop: Pasos 2 a 4 y Tarea 5). Claro por default, verificado en claro y oscuro con capturas (Expo web 390×844, modo desarrollo con datos de ejemplo en `services/mockEmpresa.js`). La empresa sí ve precios.
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `InicioScreen` | ✅ | Diseño dic-2026: saludo, campanita y avatar; con ANALYTICS, estadísticas del período (`PanelAnalytics` + `GraficoInicio`); sin ANALYTICS, el resumen del día (`ResumenDelDia`): números del día (viajes, en curso, estimado), «En curso» con tabla de paradas estimado/real y llegada de `eta:actualizar`, próximos y terminados de hoy, estado vacío |
| `AlertasScreen` | ✅ | Pantalla del stack que se abre desde la campanita de Inicio (ya no es pestaña). «Para resolver» (rechazado → asignar a otro; por vencer → llamar / reasignar; cierre habilitado → finalizar) y «Hoy» (desvíos, salidas tarde, entregas, confirmaciones) con punto de no visto; contador en la pestaña. Sin historial en el backend (ISSUES.md #4) |
| `ViajesScreen` | ✅ | Por día, filtros Activos / En curso / Terminados, marca de la serie |
| `AsignarViajeScreen` | ✅ | Diseño de celular dic-2026: mapa + hoja por pasos (recorrido con acceso y pisos, vehículo con precio por tipo, ayudantes, conductor, día y hora, detalles, revisar con Factura A). Lo abre la pestaña Asignar. Fase 4: también edita (`params.editar`, arranca en el resumen), copia (`params.copiar`) y programa series (`params.serie`) |
| `ViajeScreen` | ✅ | Según estado: en vivo (mapa, desvío, llegada, llamar, cancelar, finalizar), programado (editar, reasignar, cancelar), rechazado (asignar a otro), terminado (estimado vs. real con precio, puntualidad, remito) |
| `MasScreen` | ✅ | Diseño de celular dic-2026: tarjeta de perfil, grupos «Viajes» (Series, Lugares guardados) y «Tu empresa» (Conductores, Equipo, Datos de la empresa), Apariencia, cerrar sesión. Facturación no existe todavía en la app |
| `FinanzasViajeScreen` + `PrecioPagadoScreen` + `ProductosScreen` | ✅ | Finanzas (backend 19-12-2026): mercadería del viaje (total o por producto, flete por unidad), precio pagado del viaje finalizado y catálogo de productos; «Exportar a Excel» en Más. Visto en claro y oscuro con datos de prueba; falta probar contra staging y bajar el Excel en un celular (necesita build nuevo) |
| `EnCursoScreen` | ✅ | Pestaña nueva (dic-2026): viajes andando con tabla de paradas y llegada estimada (`eta:actualizar`) |
| `ConductoresScreen` + `ConductorScreen` + `InvitarScreen` | ✅ | Diseño de celular (fase 5): lista agrupada con filtro por tipo de vehículo, «En viaje»/«Libre», hoja «Invitá a un conductor» con código; ficha con datos, patente y desvincular con vista previa de lo que cancela (ISSUES.md #1) |
| `LugaresScreen` + `LugarScreen` | ✅ | Diseño de celular (fase 5): «Agregar un lugar» → dirección → «Ponele un nombre» con tipo; detalle con mapa, renombrar, cambiar dirección y borrar |
| `SeriesScreen` + `SerieScreen` | ✅ | Frecuencia, recorrido, conductor, viajes que quedan; detalle con sus viajes y cancelar la serie |
| `EquipoScreen` + `MiembroScreen` + `HistorialPermisosScreen` | ✅ | Diseño de celular (fase 5): miembros con «(vos)» y Dueño, códigos sin usar, permisos con interruptores que se guardan al tocar, transferir, sacar, salir; historial de permisos para el dueño |
| `DatosEmpresaScreen` + `MisDatosScreen` + `PerfilScreen` | ✅ | `PUT /organizaciones/:id` (con Factura A por defecto) y `PUT /auth/perfil`. Perfil nuevo (fase 5): tus datos, tu empresa, plan, cuenta, tema y borrar cuenta |
| Contra staging | ✅ / ⏳ | `scripts/api-tests/mobile.mjs` (los mismos pedidos que la app, recorrido entero hasta el remito): 41/41 el 11 nov 2026. Falta abrir la app compilada con `EXPO_PUBLIC_DEV_MODE=false` (necesita el `.env` de Firebase web) |

### Cliente
> 📦 Heredado del marketplace: desde la fase 3 la empresa entra a `PymeStack` y `ClienteStack` ya no se monta.
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `HomeScreen` | ✅ Funcional | Últimos 3 viajes reales vía GET /api/viajes/mis-viajes, pull-to-refresh, FAB nuevo viaje |
| `CrearViajeScreen` | ✅ Funcional | Google Places Legacy API para origen/destino/paradas, coords reales en payload, POST /api/viajes/estimar-costo. Selector manual de zona (CABA/PROVINCIA/MIXTO) eliminado — el `zona` del body ya no se manda, el servidor la calcula solo. `fecha_programada` mínima bajada a 1 minuto desde ahora en el mobile (antes 1 hora) — **ojo:** el backend sigue exigiendo su propio mínimo (`ANTICIPACION_MINIMA_MINUTOS`, default 60), así que con ese default el publish puede devolver 400 aunque el form lo deje avanzar, ver Problemas Conocidos |
| `ConfirmacionViajeScreen` | ✅ Funcional | Resumen + POST /api/viajes, navega a BuscandoFletero. Campo "Zona" ahora usa únicamente `estimado.zona` (la calculada por el servidor) |
| `BuscandoFleteroScreen` | ✅ Funcional | Animación de búsqueda, escucha `viaje:conductor_asignado` via socket, botón "Cancelar búsqueda" (POST /cancelar-cliente, funciona en BUSCANDO_CONDUCTOR ya que el timeout automático de 10min se eliminó del backend) |
| `ViajeActivoScreen` | ✅ Funcional | MapView con marcador del conductor en tiempo real, mapa expandible a pantalla completa + botón centrar, Apple Maps en iOS (ver Problemas Conocidos) y Google Maps en Android, mapa:actualizar, alerta:desvio, timeline de estados, escucha `viaje:iniciado` (reemplaza el auto-inicio por GPS), botón cancelar (POST /cancelar-cliente) solo en CONDUCTOR_ASIGNADO, viaje:finalizado. Panel de QR por parada removido (GET /qr-paradas ya no existe en el contrato — la confirmación de entrega pasó a ser por GPS del lado del conductor) |
| `HistorialScreen` | ✅ Funcional | GET /api/viajes/mis-viajes, agrupado por mes, filtros (Todos/Finalizados/Cancelados/En curso), back button |
| `PerfilScreen` | ✅ Funcional | Nombre y email reales del AuthContext, edición local, logout |

### Fletero
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `DisponiblesScreen` | ✅ Funcional | GET /api/viajes/disponibles + socket `viaje:disponible`, bug fix stale closure en acceptance flow. Refetch con `useFocusEffect` al recuperar foco (antes solo cargaba una vez al montar). Pull-to-refresh separado del loading inicial (antes compartían el mismo state y el pull tapaba la lista entera con el spinner). Popup "Registrá tu vehículo" si el conductor no tiene ninguno — Agregar ahora (navega a Perfil y abre el modal de alta) o Más tarde (se descarta, persistido en AsyncStorage por usuario) |
| `NuevoViajeModal` | ✅ Funcional | Bottom sheet con countdown 30s, barra animada, Aceptar/Rechazar |
| `DetalleViajeScreen` | ✅ Funcional | Mapa del recorrido (pins origen/paradas/destino + ruta), fetch /api/viajes/:id para nombre real del cliente, bug fix stale closure, timeout 10s en handleAceptar |
| `ViajeActivoFleteroScreen` | ✅ Funcional | GPS real (expo-location + background task) gateado detrás de "Iniciar viaje" (POST /api/viajes/:id/iniciar) — ya no arranca solo con el primer ping, MapView con posición propia + paradas, mapa expandible + centrar, PATCH CARGANDO/EN_RUTA/DESCARGANDO, timeline reactivo a viaje:estado_cambiado, botón "Cancelar viaje" (POST /cancelar-conductor) visible solo en estado CONDUCTOR_ASIGNADO, botón "Confirmar entrega" en DESCARGANDO (ya no "Escanear QR"). Confirma la parada de origen automáticamente al salir de CARGANDO (mientras el conductor sigue ahí — confirmar-parada exige EN_RUTA/DESCARGANDO y proximidad GPS, así que dejarla para el final la hacía fallar por estar lejos). Si el POST a /iniciar falla del lado del cliente, reconsulta el viaje para no dejar el botón desincronizado del estado real. Espera el fetch inicial antes de renderizar (no muestra la etapa por defecto antes de tener el estado real) |
| `AsignadosScreen` | ✅ Funcional (nueva) | GET /api/viajes/asignados + socket `viaje:asignado`, para conductores afiliados a una empresa que reciben viajes sin tener que aceptarlos — tab nueva en FleteroStack |
| `HistorialFleteroScreen` | ✅ Funcional | API real GET /api/viajes/mis-viajes-conductor, filtros Todos/En curso/Finalizados/Cancelados, duración/puntualidad si vienen en la respuesta |
| `PerfilFleteroScreen` | ✅ Funcional | Datos del usuario, gestión de vehículos (listar/agregar/eliminar), sección "Mis empresas" (afiliarse con código, listar afiliaciones PENDIENTE/ACTIVO, desafiliarse), logout. Abre el modal de alta de vehículo automáticamente si llega desde el popup de `DisponiblesScreen` (route param `abrirVehiculo`) |
| `CobroScreen` | ✅ Funcional | Muestra precio_real y remito PDF reales de route params, navega a DisponiblesHome |
| `CalificacionScreen` | ✅ Funcional | Rating 1-5 + comentario opcional, POST /api/viajes/:id/calificacion, link remito PDF |
| `QREntregaScreen` | ✅ Funcional | Reescrita: ya no escanea QR (`expo-camera` sin uso, contrato eliminó `qr_firmado`) — pide permiso de ubicación y por cada parada pendiente muestra un botón "Confirmar entrega" ("Finalizar viaje" en la última) que manda `POST /confirmar-parada` con `id_parada+lat+lng`. Soporta múltiples paradas, cierre automático al confirmar la última |

### Gerente (nuevo — rol completo)
| Pantalla | Estado | Notas |
|----------|--------|-------|
| `EmpresaHomeScreen` | ✅ Funcional | Dashboard: nombre, CUIT, código de afiliación (regenerar + compartir vía `Share`), calificación promedio, cantidad de conductores activos. Escucha `viaje:requiere_reasignacion` → alerta + navega a asignar |
| `FlotaScreen` | ✅ Funcional | CRUD de vehículos de la flota vía `/api/empresas/:id/vehiculos` (mismo patrón que vehículos propios del conductor) |
| `ConductoresScreen` | ✅ Funcional | Lista conductores PENDIENTE/ACTIVO, aprobar solicitudes, desafiliar |
| `DisponiblesGerenteScreen` | ✅ Funcional | Pull `GET /api/empresas/:id/viajes-disponibles` + push `viaje:disponible` |
| `DetalleViajeGerenteScreen` | ✅ Funcional | Detalle del viaje + botón "Reservar" (`POST /api/viajes/:id/reservar`) |
| `AsignarConductorScreen` | ✅ Funcional | Elegir conductor ACTIVO + vehículo (filtrado por `condiciones_req` del viaje) → `asignar` o `reasignar` según corresponda. Botón "Liberar viaje" (`POST /viajes/:id/cancelar-reserva`) para soltar la reserva sin esperar el timeout de 10min |
| `ViajeActivoGerenteScreen` | ✅ Funcional | Tracking en vivo: mapa, ETA, costo acumulado, timeline, datos de cliente/conductor. Al recibir `viaje:finalizado` muestra link "Ver remito PDF" (o lo pide a `GET /viajes/:id/remito` si se reabre la pantalla ya finalizado) |
| `HistorialEmpresaScreen` | ✅ Funcional | `GET /api/empresas/:id/viajes`, filtros Todos/En curso/Finalizados/Cancelados |
| `PerfilGerenteScreen` | ✅ Funcional | Datos del usuario + logout |

> Nota: helper compartido `src/hooks/useMiEmpresa.js` resuelve la empresa activa del gerente (primera de `GET /api/empresas/mias`) — no hay selector de múltiples empresas todavía, se agregaría ahí si hace falta.

> **Sin probar de punta a punta contra el backend real** — no había una cuenta GERENTE real disponible en esta sesión. El bundle compila sin errores (verificado pidiéndole a Metro que bundlee la app completa), pero falta validar los flujos reales de reservar/asignar/afiliación en dispositivo.

---

## Servicios y Contextos

| Archivo | Estado | Descripción |
|---------|--------|-------------|
| `services/api.js` | ✅ | Axios con interceptor JWT automático |
| `services/auth.js` | ✅ | registroCliente, registroConductor via Firebase + backend |
| `services/firebase.js` | ✅ | Inicializa Firebase app (web SDK) |
| `services/socket.js` | ✅ | socket.io-client con Bearer token en auth header |
| `context/AuthContext.js` | ✅ | onAuthStateChanged → POST /api/auth/login → setUser; la sesión sobrevive a cerrar la app (SecureStore). DEV_MODE solo con `EXPO_PUBLIC_DEV_MODE=true` |
| `context/SocketContext.js` | ✅ | Conecta al login, desconecta al logout |

---

## Navegación

| Stack | Estado | Pantallas |
|-------|--------|-----------|
| `AuthStack` | ✅ | Login → RegisterCliente / RegisterFletero / RegisterGerente → CuentaPendiente |
| `PymeStack` | ✅ (dic-2026) | Bottom tabs: Inicio, Viajes, Asignar (abre AsignarViaje), En curso, Más + AsignarViaje, Viaje, Alertas, Conductores, Conductor, Invitar, Lugares, Lugar, Series, Serie, Equipo, DatosEmpresa, MisDatos |
| `ClienteStack` | 📦 Guardado | En `legacy/marketplace/`. Reemplazado por `PymeStack` |
| `FleteroStack` | ✅ | Bottom tabs: Disponibles, **Asignados** (nueva), Historial, Perfil + DetalleViaje, ViajeActivo |
| `GerenteStack` | ✅ (nueva) | Bottom tabs: Disponibles, Empresa, Historial, Perfil — stacks anidados para reservar/asignar y flota/conductores |
| `RootNavigator` | ✅ | Detecta rol (CLIENTE/CONDUCTOR/FLETERO/GERENTE) y redirige al stack correcto; ADMIN sigue en placeholder "Acceso no disponible" (decisión: panel admin no va en mobile) |

---

## WebSockets — Eventos Implementados

| Evento | Dirección | Dónde | Estado |
|--------|-----------|-------|--------|
| `viaje:disponible` | servidor → conductor | `DisponiblesScreen` | ✅ Agrega a lista + muestra modal |
| `viaje:aceptar` | conductor → servidor | `DisponiblesScreen`, `DetalleViajeScreen` | ✅ |
| `viaje:conductor_asignado` | servidor → room | `DisponiblesScreen`, `DetalleViajeScreen`, `BuscandoFleteroScreen` | ✅ Distingue por `id_usuario_conductor` |
| `viaje:ya_asignado` | servidor → conductor | `DisponiblesScreen`, `DetalleViajeScreen` | ✅ Muestra alerta |
| `viaje:cancelado_sin_conductor` | servidor → cliente | — | ❌ Removido — el backend eliminó el timeout automático de 10min, se sacó el listener de `BuscandoFleteroScreen` |
| `viaje:iniciado` | servidor → room personal cliente | `ViajeActivoScreen` | ✅ Reemplaza el auto-inicio por GPS |
| `viaje:asignado` | servidor → room personal conductor | `AsignadosScreen` | ✅ Refresca la lista de asignados |
| `viaje:reservado` | servidor → room del viaje | `DisponiblesGerenteScreen` | ✅ Saca el viaje de la lista |
| `viaje:reserva_cancelada` | servidor → room del viaje | — | ⚠️ No escuchado todavía (el viaje vuelve al mercado, `DisponiblesGerenteScreen` lo vuelve a ver por `viaje:disponible`) |
| `viaje:requiere_reasignacion` | servidor → room personal gerente | `EmpresaHomeScreen` | ✅ Alert + navega a `AsignarConductorScreen` |
| `conductor:ubicacion` | conductor → servidor | `ViajeActivoFleteroScreen` | ✅ Background task cada 15s, solo después de `POST /iniciar` |
| `mapa:actualizar` | servidor → room | `ViajeActivoScreen` | ✅ Actualiza marcador del conductor |
| `costo:actualizar` | servidor → room | `ViajeActivoScreen` | ✅ Actualiza costo acumulado |
| `viaje:estado_cambiado` | servidor → room | `ViajeActivoFleteroScreen`, `ViajeActivoScreen` | ✅ Timeline reactivo |
| `alerta:desvio` | servidor → room | `ViajeActivoScreen` | ✅ Banner de alerta |
| `alerta:parada` | servidor → room | `ViajeActivoScreen` | ✅ Banner de parada sospechosa |
| `eta:actualizar` | servidor → room | `ViajeActivoScreen`, `ViajeActivoFleteroScreen` | ✅ Muestra "Llega en ~X min" / "Próxima parada en ~X min" |
| `ruta:recalculada` | servidor → room | `ViajeActivoScreen`, `ViajeActivoFleteroScreen` | ✅ Actualiza Polyline en mapa + banner "Ruta recalculada" |
| `viaje:finalizado` | servidor → room | `ViajeActivoScreen`, `ViajeActivoFleteroScreen` | ✅ Cliente → CalificacionScreen, Fletero → CobroScreen |
| Eventos del viaje interno (`viaje:asignado` … `viaje:cierre_habilitado`, `serie:asignada`) | servidor → sala `organizacion:{id}` | `EmpresaContext`, `ViajesScreen` y `ViajeScreen` de la empresa | ✅ Fase 3: refetch por REST + alertas |
| `mapa:actualizar`, `eta:actualizar`, `alerta:desvio`, `alerta:parada`, `ruta:recalculada`, `parada:salida_detectada` | servidor → empresa | `ViajeScreen`, `InicioScreen`, `EmpresaContext` (empresa) | ✅ Fase 3: posición, llegada, desvío y «Hoy» en Alertas |

---

## Problemas Conocidos

| Problema | Causa | Estado |
|----------|-------|--------|
| Exportar a Excel en la app instalada | `expo-file-system` y `expo-sharing` son módulos nativos nuevos: la app de Play / la instalada desde la Mac antes del 21-12 no los tiene y el botón falla hasta el próximo build (o `npx expo prebuild --clean` + reinstalar) | ⏳ build nuevo |
| Asignar: Liviano / Mediano / Pesado ↔ `tipo_servicio` | El diseño dice Liviano / Mediano / Pesado y el backend tiene LIVIANO / EQUIPO / CAMION. Se tomó Mediano = EQUIPO (siempre con 2 ayudantes). El conductor sale «No disponible» solo si no tiene vehículos: el backend no compara el tipo de vehículo. El rango del precio es el del backend (−20 % / +30 %), no el ±4 % del prototipo | ⚠️ Confirmar con Samuel |
| Series: sin «semana por medio» ni varios días del mes | El diseño ofrece cada 2 semanas y varios días del mes; el backend solo tiene DIARIA, DIAS_SEMANA, SEMANAL y MENSUAL con un solo `dia_mes`. La app ofrece lo que el backend acepta | ⚠️ Pedir al backend si hace falta |
| Login web no funciona | Firebase web SDK vs React Native Firebase SDK se comportan diferente | ❌ Sin resolver |
| Entrar con Google sin configurar | Faltan `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` / `_IOS_` / `_ANDROID_` en `.env` y habilitar Google en Firebase Auth. El alta con Google ya está (29 nov: una cuenta de Google nueva completa sus datos con el mismo token) | ⚠️ Pendiente de config |
| Push sin `projectId` de EAS | `getExpoPushTokenAsync` necesita el `projectId` del proyecto de EAS (`eas init` lo agrega a `app.json` → `extra.eas.projectId`). Sin él la app sigue sin push y lo avisa en consola. Además el backend lo tiene apagado (`PUSH_HABILITADO`) y solo anda en un build o en un teléfono real (no en el simulador) | ✅ Resuelto (9 dic: `6ef03c34…` en `app.json`) |
| Push en Android sin credencial FCM | Para que Expo mande a Android hay que subir a EAS la credencial FCM V1 (cuenta de servicio del Firebase de producción `fleter-prod`) con `eas credentials`. Samuel prende `PUSH_HABILITADO` en staging cuando haya un build con push | ❌ Pendiente (Tomás / Samuel) |
| Firebase de staging en el `.env` local | El backend de staging pasó al proyecto `fleter-staging` (27 nov). El `firebaseConfig` web ya está (1 dic): va en `.env.development.local` de cada PC (no se sube). Con el de `fletes-8faba` el login contra staging da «Token invalido o expirado». Las cuentas demo ya están recreadas en fleter-staging (1 dic); falta el `google-services.json` para push en Android | ⚠️ Falta cargarlo en cada PC |
| Firebase de producción es `fleter-prod` | Desde el 26-11 producción usa el proyecto `fleter-prod`, no `fletes-8faba`. Las variables de EAS (`production`) y `.env.production.local` tienen que llevar su `firebaseConfig` (lo pasa Samuel) | ✅ Resuelto (9 dic: variables de EAS `production`) |
| Entrar con Apple | El backend ya acepta el registro con token de Apple, pero la app no tiene el botón: necesita `expo-apple-authentication`, la cuenta de Apple Developer paga y habilitar Apple en Firebase | ⚠️ Pendiente |
| `tipo_vehiculo` | Texto libre en el backend (`z.string()`, sin categorías): el mobile manda `utilitario` / `camion_chico` / `camion_grande` | ✅ Decidido (19 Oct 2026) |
| Web sin mapas | `react-native-maps` rompe el bundle web; `MapViewWrapper.web.js` muestra un placeholder (solo afecta a Expo web) | ✅ Resuelto |
| Retomar viaje activo | Fletero cierra y vuelve a abrir la app — `DisponiblesScreen` detecta viaje activo y navega automáticamente | ✅ Resuelto |
| Conductor no ve viajes con requisitos | `RegisterFleteroScreen` no registra vehículo ni condiciones → backend filtra por elegibilidad | ❌ Pendiente Fase 1 completa |
| `viaje:ya_asignado` + `viaje:conductor_asignado` doble alert | Conductor que pierde en `DetalleViajeScreen` puede recibir dos alerts | ⚠️ Menor, sin resolver |
| `OfertaScreen` legada | Existía antes de NuevoViajeModal, posiblemente sin uso | ⚠️ Revisar si eliminar |
| Acceptance flow no responde | Backend no procesa `viaje:aceptar` — frontend ya tiene timeout 10s como safety net | ❌ Requiere fix en backend |
| GPS background en Expo Go | `startLocationUpdatesAsync` requiere build nativa — fallback a interval foreground activo | ⚠️ Funciona en foreground, background requiere build nativa |
| MapView no disponible en Expo Go | `react-native-maps` requiere módulo nativo — MapViewWrapper muestra placeholder | ⚠️ Funciona en build nativa |
| Mapa en blanco en iOS | Desde el 16 dic iOS usa Google Maps (`MapViewWrapper`). La key de `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` tiene que aceptar apps iOS con el bundle `ar.com.fleter` y tener «Maps SDK for iOS» habilitado; si no, el mapa sale en blanco | ⏳ Pedir a Samuel que habilite iOS en la key |
| Ubicación por IP | Sin permiso de ubicación, `services/ubicacion.js` usa la Geolocation API de Google con la key de Places: Samuel tiene que habilitar esa API en la key; si no, simplemente no hay ubicación aproximada | ⏳ Pedir a Samuel |
| Última ubicación del conductor | El backend guarda la última posición en Redis pero no la devuelve por REST: al abrir un viaje en curso la empresa no ve nada hasta el próximo `mapa:actualizar`. La app ya lee `ultima_posicion: { lat, lng, timestamp }` en `GET /organizaciones/:id/viajes/:idViaje` | ✅ En staging desde el 21-12-2026 (Samuel) |
| Perfil de aprovisionamiento vencido | El "iOS Team Provisioning Profile" del Apple ID gratuito caducó el 21 Ago 2026 y `expo run:ios` no lo renueva solo | ✅ Resuelto — compilar con `xcodebuild … -allowProvisioningUpdates` lo regenera (ver comando en Variables de Entorno) |
| Transición CARGANDO → EN_RUTA | Confirmado en api.md nuevo: es manual, vía `PATCH /api/viajes/:id/estado` con `estado: 'EN_RUTA'` (agregado a la lista de estados válidos de ese endpoint) | ✅ Resuelto — ya lo hace `ViajeActivoFleteroScreen` |
| `id_usuario_conductor` removido del payload | API nueva no incluye ese campo en `viaje:conductor_asignado` — lógica de navegación actualizada para no depender de él | ✅ Resuelto |
| Cancelación del cliente rota | `ViajeActivoScreen` (cliente) llamaba `PATCH /api/viajes/:id/estado` con `estado: 'CANCELADO'`, que nunca fue válido para rol CLIENTE | ✅ Resuelto — el backend agregó `POST /api/viajes/:id/cancelar-cliente`, ya conectado en `ViajeActivoScreen` y `BuscandoFleteroScreen` |
| GERENTE sin probar contra backend real | No había cuenta GERENTE disponible en la sesión que se implementó el rol completo | ⚠️ Pendiente — el bundle compila (verificado con Metro) pero falta test end-to-end de reservar/asignar/afiliación en dispositivo |
| `viaje:reserva_cancelada` no escuchado | El viaje vuelve al mercado, pero `DisponiblesGerenteScreen` no lo saca proactivamente de otras listas (sí lo vuelve a agregar `viaje:disponible` si se re-publica) | ⚠️ Menor, sin resolver |
| `api.md` desincronizado del código | El archivo en disco había quedado en la versión "Fase 5" (sin zona/iniciar/admin/jerarquía) aunque el código del rol GERENTE ya estaba implementado — probablemente una escritura anterior no se guardó bien | ✅ Resuelto — resincronizado con el contrato completo, verificado contra cada pantalla existente |
| Gerente no podía soltar una reserva | `POST /viajes/:id/cancelar-reserva` existe en el contrato pero nada lo llamaba — un gerente que reservaba y se arrepentía dejaba el viaje bloqueado hasta el timeout de 10min | ✅ Resuelto — botón "Liberar viaje" en `AsignarConductorScreen` |
| Gerente sin acceso al remito | `GET /viajes/:id/remito` acepta rol GERENTE pero `ViajeActivoGerenteScreen` no mostraba nada al finalizar el viaje | ✅ Resuelto — link "Ver remito PDF" usando `remito_url` de `viaje:finalizado` (o fetch de respaldo si la pantalla se reabre) |
| `fecha_programada` mínima desincronizada mobile/backend | `CrearViajeScreen` baja su mínimo a 1 minuto, pero el backend real sigue con `ANTICIPACION_MINIMA_MINUTOS` en 60 (default) — confirmado en dispositivo: el form deja publicar y el backend devuelve 400 `fecha_programada debe ser una fecha ISO futura (al menos 1 hora desde ahora)` | ❌ Pendiente — hay que bajar la variable de entorno en el backend, o subir de nuevo el mínimo del mobile a 60 |
| Botón "Iniciar viaje" quedaba desincronizado | Si el POST a `/api/viajes/:id/iniciar` fallaba del lado del cliente (timeout, cold start) aunque el backend ya hubiera aplicado el cambio, el botón seguía mostrando "Iniciar viaje" y el segundo intento devolvía error de "ya iniciado". El endpoint no emite ningún evento que el fletero escuche | ✅ Resuelto — ante error, `ViajeActivoFleteroScreen` reconsulta `GET /api/viajes/:id` y sincroniza el estado real antes de mostrar un error |
| Confirmación de la parada de origen imposible al final del viaje | `confirmar-parada` exige estado `EN_RUTA`/`DESCARGANDO` + proximidad GPS a la parada. Si la confirmación de la parada de origen se difiere hasta `DESCARGANDO` (como hacía la pantalla de confirmación), el conductor ya está lejos del origen y la valida por proximidad la rechaza | ✅ Resuelto — se confirma automáticamente al salir de `CARGANDO`, mientras el conductor sigue en el origen. Nota: viajes que ya estaban más allá de `CARGANDO` antes de este fix no tienen la parada de origen confirmada retroactivamente |

---

## Próximos Pasos por Fase

> **Ideas de diseño pendientes:** microinteracciones de botones en `docs/ideas-diseno/BOTONES.md` (prioridad alta: botón gris que explica por qué, sacudón en error, «Copiado», spinner→check, deslizar para confirmar del conductor).

### Rediseño v2 "Fleter" (implementado — ver UXUI.md)
- [x] UXUI.md + CLAUDE.md actualizados con el sistema v2
- [x] Mockups de 11 pantallas en canvas (claro + oscuro, ambos roles, login)
- [x] Componente `Isotipo` (theme-aware) en HomeScreen y LoginScreen
- [x] `src/theme.js` reescrito: paletas `palettes.light/dark` v2 con alias legacy (background, surface1, textPrimary…) para compatibilidad; radios v2; export `fonts`
- [x] `src/context/ThemeContext.js`: `useTheme()` + `useThemedStyles()`, persistencia en AsyncStorage (`@fleter/apariencia`), default por rol (conductor → oscuro), modo Sistema con `useColorScheme`
- [x] Selector Claro/Oscuro/Sistema (`SelectorApariencia`) en los 3 perfiles (cliente, conductor, gerente)
- [x] Tipografías cargadas en App.js (Archivo Black, Manrope 400–800, JetBrains Mono, Josefin Sans 600); aplicadas al wordmark del login y al saludo del Home
- [x] Migración de 32 pantallas/componentes al patrón `createStyles(colors)` + `useThemedStyles` (los estilos reaccionan al cambio de tema); `barStyle` dinámico; tema de React Navigation derivado de la paleta
- [x] Regla de contraste v2: texto y spinners sobre botones naranjas pasados a `colors.onAccent` (tinta) — 25 estilos corregidos
- [x] Textos visibles "Movix" → "Fleter" (notificación GPS, permisos de app.json, mensaje de afiliación); el bundleIdentifier `com.movix.fletermobile` NO se tocó para no romper firma (cambiado a `com.fleter.app` el 30 nov 2026)
- [x] SVGs del isotipo en `assets/logo/` (claro, oscuro, mono, ícono de app claro/oscuro)
- [ ] Aplicar Manrope al resto de los textos (hoy usan la fuente del sistema) y Archivo Black/Mono a precios, IDs y patentes pantalla por pantalla
- [ ] Ícono nativo de la app (assets/icon.png) regenerado desde app-icon.svg
- [ ] Layout v2 de las cards de viaje (regla de los 9 datos, cards sin sombra) pantalla por pantalla

### Rediseño — fase 3, empresa (completo)
- [x] `PymeStack` + `EmpresaContext` (organización, rol, alertas y contador)
- [x] Inicio, Alertas, Viajes, Nuevo viaje (con series), detalle por estado, Más, Conductores, Invitar, Lugares, Viajes repetidos, Equipo, Datos de la empresa, Mis datos — claro y oscuro
- [x] Documentación de evaluación: `docs/ARQUITECTURA.md` §9 (cómo se cumple cada fase, archivo por archivo) y estado en `docs/PLAN_MOBILE_PYME.md`
- [ ] Recorrer las pantallas de la empresa contra staging (`EXPO_PUBLIC_DEV_MODE=false`)

### Diseño de celular de la empresa (dic-2026, en curso)
Paquete «Fleter · pantallas nuevas de la PyME» (carpetas `celular/`). Decisiones del dueño: estilo del diseño nuevo (sombra suave, radio 18), «empresa»/«conductor» en el texto, alertas en una campanita de Inicio.
- [x] Fase 1: barra de abajo, Más, En curso, campanita, kit base
- [x] Fase 2: Inicio con analytics (`GET /organizaciones/:id/analytics`)
- [x] Fase 3: Asignar un viaje (mapa arriba y hoja por pasos; precio por tipo de vehículo)
- [x] Fase 4: Editar viaje (arranca en el resumen) y programar serie
- [x] Fase 5: Conductores, Lugares, Equipo, Perfil, Acceso
- Falta del lado del backend: cantidad de viajes por conductor y por lugar, «avisos por mail», «semana por medio» y varios días del mes en series. El alta sigue en varios pasos porque el backend pide DNI, teléfono y licencia.

### Rediseño — fase 4, cierre (en curso)
- [x] Al día con `develop` `11d2f80`: motivo e indicaciones obligatorios y sin condiciones (pedido del 20-10), cierre sin «Salir» del lado del conductor (Tarea 5), reintento del socket y errores 403/409/429/503 (Tarea 6), anticipación mínima de 60 min
- [x] Prueba de punta a punta contra staging con los pedidos de la app (`scripts/api-tests/mobile.mjs`, 41/41)
- [x] Revisión de accesibilidad del kit y las pantallas nuevas (roles, etiquetas, estados, 44 px)
- [x] Documento para el backend: `docs/PEDIDOS_BACKEND.md`
- [ ] Push (FCM, ISSUES.md #2), historial de alertas (ISSUES.md #4), remito con foto, vista previa de desvincular en el backend (ISSUES.md #1), sin precio para el conductor — esperan al backend
- [ ] Pruebas en dispositivo físico (GPS en 2º plano, mapas, Places) y con TalkBack/VoiceOver
- [x] Decisiones del dueño: marketplace guardado en `legacy/marketplace/` (no se borra) y `DEV_MODE` apagado por defecto
- [x] Sesión que sobrevive a cerrar la app (`persistenciaSesion.js`, SecureStore)

### Fase 1 (incompleto)
- [ ] Agregar sección de vehículo + condiciones a `RegisterFleteroScreen`
- [ ] Backend: endpoint para registrar vehículo (POST /api/vehiculos o similar)

### Fase 2 (completo)
- [x] `HistorialScreen` (cliente) — GET /api/viajes/mis-viajes, estados con colores, agrupado por mes
- [x] `HistorialFleteroScreen` — GET /api/viajes/mis-viajes-conductor real, filtros Todos/En curso/Finalizados/Cancelados

### Fase 3 (casi completo)
- [ ] Pantalla de espera del cliente con animación (`BuscandoFleteroScreen` existe pero básica)
- [x] Manejar `viaje:cancelado_sin_conductor` en `BuscandoFleteroScreen`
- [ ] Fix doble alert en `DetalleViajeScreen` cuando conductor pierde
- [x] Cancelación de viaje por el conductor (`POST /api/viajes/:id/cancelar-conductor`) en `ViajeActivoFleteroScreen`, solo habilitada en estado `CONDUCTOR_ASIGNADO`

### Fase 4 (completo)
- [x] `react-native-maps` + `expo-task-manager` instalados
- [x] Google Maps API key en app.json (android)
- [x] Plugin `expo-location` con background permissions en app.json
- [x] `src/tasks/locationTask.js` — background GPS task (defineTask + start/stop)
- [x] `ViajeActivoFleteroScreen` — GPS real, MapView, PATCH estados, timeline reactivo
- [x] `ViajeActivoScreen` — MapView con conductor marker, socket mapa:actualizar + costo:actualizar + alerta:desvio

### Fase 5 (completo)
- [x] `QREntregaScreen` — `expo-barcode-scanner` real, permiso de cámara, `POST /api/viajes/:id/confirmar-parada` con `qr_firmado+lat+lng`, modal de ingreso manual
- [x] `ViajeActivoScreen` (cliente) — QR via `GET /api/viajes/:id/qr-paradas` desde CARGANDO, paginador multi-parada, expandible a pantalla completa
- [x] `CalificacionScreen` (cliente) — rating 1-5 + comentario, `POST /api/viajes/:id/calificacion`, link remito PDF
- [x] `CobroScreen` (fletero) — muestra precio_real y remito PDF reales
- [x] `ViajeActivoScreen` navega a `CalificacionScreen` al recibir `viaje:finalizado`
- [x] Fix CARGANDO → EN_RUTA: transición de estado y label de botón agregados en `ViajeActivoFleteroScreen`
- [x] `react-native-qrcode-svg` + `react-native-svg` instalados

### Fase 4 extra (completo)
- [x] `eta:actualizar` en `ViajeActivoScreen` (cliente) y `ViajeActivoFleteroScreen`
- [x] `ruta:recalculada` en ambas pantallas — actualiza Polyline + banner info
- [x] Polyline en mapa exportada desde `MapViewWrapper` y renderizada con `ruta_planeada` del backend
- [x] Retomar viaje activo: `DisponiblesScreen` detecta en mount si hay viaje activo y navega a `ViajeActivoFleteroScreen`
- [x] Google Maps en iOS (antes solo Android) + mapa expandible a pantalla completa + botón centrar (cliente y fletero)

### Fase 6 — Estructura jerárquica: empresas y rol GERENTE (completo, sin probar contra backend real)
- [x] Flujo "Iniciar viaje" manual (`POST /api/viajes/:id/iniciar`) reemplaza el auto-inicio por GPS — gatea el `useEffect` de tracking en `ViajeActivoFleteroScreen`
- [x] `viaje:iniciado` en `ViajeActivoScreen` (cliente)
- [x] Cancelación de búsqueda del cliente (`BuscandoFleteroScreen`, ya no hay timeout automático)
- [x] Zona mostrada en `ConfirmacionViajeScreen` usa la calculada por el servidor, no la elegida por el usuario
- [x] Duración real y puntualidad en `HistorialScreen` y `HistorialFleteroScreen`
- [x] Conductor afiliado: tab "Asignados" + gestión de afiliaciones en `PerfilFleteroScreen`
- [x] Rol GERENTE completo: registro, `GerenteStack`, empresa/flota/conductores, reservar/asignar/reasignar, tracking, historial
- [ ] Probar contra un backend real con cuenta GERENTE (reservar → asignar → iniciar → tracking → finalizar de punta a punta)
- [ ] Escuchar `viaje:reserva_cancelada` en `DisponiblesGerenteScreen`
- [ ] Selector de múltiples empresas en `useMiEmpresa` si un gerente llega a tener más de una

### Fase 7 — Confirmación por GPS y fixes de testing en dispositivo (completo)
- [x] `QREntregaScreen` reescrita: confirmación de entrega por GPS en vez de QR (contrato eliminó `qr_firmado`/`GET /qr-paradas`)
- [x] Panel de QR removido de `ViajeActivoScreen` (cliente) — llamaba a un endpoint que ya no existe
- [x] Popup de alta de vehículo para el fletero sin vehículos registrados
- [x] `DisponiblesScreen`: refetch al recuperar foco + fix de pull-to-refresh
- [x] Selector manual de zona eliminado de `CrearViajeScreen`
- [x] Fix: parada de origen se confirma al salir de `CARGANDO`, no al final del viaje
- [x] Fix: botón "Iniciar viaje" se resincroniza con el backend si el POST falla del lado del cliente
- [x] `ViajeActivoFleteroScreen` espera el estado real antes de renderizar la etapa del viaje
- [ ] Coordinar con backend el valor de `ANTICIPACION_MINIMA_MINUTOS` (mobile ya está en 1 min, backend sigue en 60)

---

## Variables de Entorno

| Variable | Valor actual | Descripción |
|----------|-------------|-------------|
| `EXPO_PUBLIC_DEV_MODE` | `false` | `false` = Firebase real, `true` = mock auth para desarrollo |
| `EXPO_PUBLIC_API_URL` | URL backend | Base URL para axios |
| `EXPO_PUBLIC_SOCKET_URL` | URL backend | URL para socket.io |
