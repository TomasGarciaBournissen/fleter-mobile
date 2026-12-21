# Fleter Mobile — Arquitectura y archivos

> **Documento vivo.** Se actualiza en el mismo commit que cualquier cambio de código que agregue, borre o
> cambie la responsabilidad de un archivo, un endpoint, un evento o un flujo (regla en `CLAUDE.md`).
> Última actualización: 21 dic 2026 · finanzas de la empresa (permiso FINANZAS, mercadería del viaje, precio pagado, tus productos, exportar a Excel) · calendario y rueda de hora en Asignar; textos que no se salen con letra grande · diseño de celular de la empresa, fases 1 a 5 (barra de abajo, En curso, Más agrupado, campanita, Inicio con estadísticas, Asignar un viaje con mapa y pasos; editar viaje y programar serie en la misma pantalla; Conductores, Lugares, Equipo, Perfil y Acceso como listas agrupadas) · rama `staging` · fases 0, 1, 2 y 3 programadas; de la 4, lo que no depende del backend. Precio v2 del backend (`c480164`) probado contra staging. Marketplace guardado en `legacy/`, `DEV_MODE` apagado por defecto y sesión guardada en el llavero. Dueño y permisos de la empresa (backend develop) con compatibilidad para el backend sin permisos.
>
> Otros documentos: `PROGRESO.md` (estado y commits), `ISSUES.md` (problemas abiertos con el backend),
> `docs/FLUJOS_MOBILE.md` (resumen para el review), `UXUI.md` (sistema de diseño), `API.md` del backend
> en la rama `develop` (contrato).

## Índice
1. [Qué es la app](#1-qué-es-la-app)
2. [Mapa de carpetas](#2-mapa-de-carpetas)
3. [Cómo se conectan las piezas](#3-cómo-se-conectan-las-piezas)
4. [Archivo por archivo](#4-archivo-por-archivo)
5. [Flujos de punta a punta](#5-flujos-de-punta-a-punta)
6. [Endpoints y eventos que usa la app](#6-endpoints-y-eventos-que-usa-la-app)
7. [Reglas para escribir código nuevo](#7-reglas-para-escribir-código-nuevo)
8. [Código heredado del marketplace](#8-código-heredado-del-marketplace)
9. [Cómo se cumple el plan, fase por fase](#9-cómo-se-cumple-el-plan-fase-por-fase)
10. [Registro de cambios de este documento](#10-registro-de-cambios-de-este-documento)

---

## 1. Qué es la app

App de React Native + Expo (SDK 54) para iOS, Android y web. Herramienta B2B: una **empresa** carga viajes y se
los asigna a sus **conductores** de confianza; el conductor los confirma, los hace parada por parada con GPS y
los cierra con un remito.

Tres principios que explican casi todas las decisiones del código:

- **El backend decide todo.** Precios, distancias, tiempos, ventanas de inicio, radio de confirmación (200 m en staging) y validaciones viven
  en el backend. La app manda datos (acciones, posición) y muestra lo que vuelve.
- **La sesión elige la pantalla.** No hay navegación manual entre las zonas de la app: cuando cambia el usuario en
  el contexto, el router muestra otro stack.
- **REST es la fuente de verdad.** El socket solo avisa que algo cambió; la pantalla vuelve a pedir los datos.

## 2. Mapa de carpetas

```
App.js                     entrada: fuentes, providers, tarea de GPS
src/
  config.js                DEV_MODE
  theme.js                 paletas clara y oscura, tipografías, escalas
  context/                 estado global (sesión, tema, socket, empresa y alertas)
  navigation/              router y stacks
  services/                todas las llamadas al backend y a Firebase
  hooks/                   lógica reutilizable (tiempo real, GPS)
  tasks/                   tarea de ubicación en segundo plano
  utils/                   funciones puras (fechas, formatos, estados, errores)
  components/
    ui/                    kit del sistema Fleter (botones, campos, hojas…)
    viaje/                 piezas de un viaje (estado, recorrido, tarjeta, mapa)
    empresa/               piezas del lado de la empresa (tarjeta con precio, tabla de paradas, hojas)
    *.js                   componentes sueltos (isotipo, mapa, formulario de vehículo…)
  screens/
    auth/                  entrada y alta (fase 1)
    onboarding/            cuenta de empresa sin empresa (fase 1)
    conductor/             app del conductor (fase 2)
    empresa/               app de la empresa (fase 3)
  mocks/                   stubs de Firebase nativo para web / Expo Go
legacy/marketplace/        código del marketplace guardado fuera de src/ (no se compila), ver sección 8
prototype/                 prototipos HTML aprobados por fase
docs/                      documentación
```

## 3. Cómo se conectan las piezas

```
App.js
 └ SafeAreaProvider
    └ AuthProvider ─────────── user, altaEnCurso, refrescarUsuario, logout
       └ ThemeProvider ─────── lee user.rol / rolEnAlta → colors, isDark, setMode
          └ SocketProvider ─── lee user → conecta/desconecta socket.io
             └ RootNavigator ─ lee user + altaEnCurso → elige el stack
                 ├ AuthStack ─────────────── screens/auth
                 ├ OnboardingEmpresaStack ── screens/onboarding
                 ├ PymeStack ─────────────── EmpresaProvider (idOrg, rol, alertas) → screens/empresa
                 └ ConductorStack ────────── screens/conductor

Pantalla ──usa──► services/*  ──axios──► api.js (token de Firebase) ──► backend REST
   │                                                        ▲
   ├──usa──► hooks/useEnVivo ──escucha──► socket ───────────┘ (solo avisa; se vuelve a pedir por REST)
   ├──usa──► hooks/useGpsViaje ──► expo-location + tasks/locationTask ──emite──► socket
   └──arma con──► components/ui + components/viaje + utils/*  (estilos desde useThemedStyles)
```

Dependencias entre capas (de arriba hacia abajo, nunca al revés):

| Capa | Puede usar | No usa |
|---|---|---|
| `screens/` | `components/`, `hooks/`, `services/`, `utils/`, `context/` | axios directo, colores fijos |
| `components/` | `components/ui`, `utils/`, `context/ThemeContext` | `services/` (salvo `FormVehiculo`, que lee las listas de `vehiculos.js`) |
| `hooks/` | `context/`, `services/`, `tasks/` | pantallas |
| `services/` | `api.js`, `firebase.js`, `config.js`, `utils/` | React |
| `utils/` | nada del proyecto (funciones puras) | React, red |

## 4. Archivo por archivo

### 4.1 Entrada y configuración

**`App.js`** — Carga las cuatro familias tipográficas (Archivo Black, Manrope, JetBrains Mono, Josefin Sans)
con `useFonts`; si fallan, sigue con las del sistema. Importa `src/tasks/locationTask` **antes** de renderizar,
porque `TaskManager.defineTask` tiene que correr a nivel de módulo. Arma el árbol de providers de la sección 3.

**`src/config.js`** — Exporta `DEV_MODE = EXPO_PUBLIC_DEV_MODE === 'true'`. Con DEV_MODE prendido no se usa
Firebase ni el backend: cada servicio devuelve datos de ejemplo, el login entra sin contraseña (un email con
«conductor» o «martin» entra como conductor) y el GPS usa una posición fija. Apagado por defecto desde el 15 nov
2026: un build sin `.env` va contra Firebase y el backend reales, nunca con usuarios de prueba.

**`app.json` / `package.json`** — Configuración de Expo (permisos de ubicación, ícono, splash, plugin de notificaciones) y dependencias. Identificador de la app: `ar.com.fleter` en Android (`android.package`) y en iOS (`ios.bundleIdentifier`; antes `com.movix.fletermobile`). `google-services.json` (Android) y `GoogleService-Info.plist` (iOS) son los de Firebase `fleter-prod` (`android/ios.googleServicesFile`): sin el de Android el celular no consigue el token de push. `scheme`: `fleter` y `ar.com.fleter` (este último es la vuelta del login con Google). Los IDs de OAuth de Google van en `EXPO_PUBLIC_GOOGLE_{WEB,ANDROID,IOS}_CLIENT_ID` (variables de EAS, `production`); el de Android es el de la clave de firma de Google Play.
`package.json` redirige `@react-native-firebase/*` a `src/mocks/` para que el código heredado compile en web.

**`src/theme.js`** — Única fuente de colores. `palettes.light` y `palettes.dark` tienen las mismas claves:
fondos (`bg`, `surface`, `surface2`, `surface3`), bordes (`line`, `lineStrong`), tintas (`ink`…`ink4`, `onInk`),
naranja (`accent`, `accentPress`, `accentInk` para texto, `accentSoft`, `onAccent` = tinta sobre naranja, `onError` = texto sobre rojo lleno),
estados (`success`/`warning`/`error`/`info` en base, ink y soft) y `scrim`. `conAliases()` suma los nombres
viejos (`background`, `textPrimary`, `primary`…) para el código heredado. También exporta `fonts` (roles fijos),
`fontSize`, `spacing` y `radius`. El export `colors` (paleta clara fija) es solo para código no migrado.

### 4.2 Contextos (`src/context/`)

**`AuthContext.js`** — La sesión.
- Estado: `user`, `loading`, `errorSesion`, `altaEnCurso`, `rolEnAlta`.
- `onAuthStateChanged` de Firebase → `cargarUsuario()`: `POST /api/auth/login` (confirma que existe en la base)
  más `GET /api/auth/me` (suma `organizacion` del CLIENTE u `organizaciones` del CONDUCTOR). Si `/me` falla,
  queda lo de `/login`.
- 404 en `/login` = cuenta sin registro en Fleter (típico con Google): cierra Firebase y llena `errorSesion`.
- `refrescarUsuario()`: vuelve a pedir el perfil; se usa después de crear la empresa o canjear un código.
- `altaEnCurso`: mientras está en `true`, el router deja montado el `AuthStack` aunque haya sesión.
- `rolEnAlta`: rol elegido en «Tipo de cuenta», antes de tener sesión; define el tema del alta.
- `mockLogin(rol)` y `DEV_USERS`: usuarios de prueba para DEV_MODE. `DEV_ROL` permite arrancar logueado.
- `logout()`: cierra Firebase y limpia todo.

**`ThemeContext.js`** — El tema.
- Lee la preferencia guardada en AsyncStorage (`@fleter/apariencia`: `light` | `dark` | `system`).
- Sin preferencia: conductor oscuro, todos los demás claro (usa `user.rol` o `rolEnAlta`).
- `useTheme()` → `{ colors, isDark, mode, setMode }`.
- `useThemedStyles(createStyles)`: memoriza `createStyles(colors)`, así los `StyleSheet` se recalculan solo cuando
  cambia la paleta. Toda pantalla nueva arma sus estilos así.

**`SocketContext.js`** — Conecta socket.io cuando hay `user` y lo desconecta cuando no. Expone `{ socket }`
solo cuando está conectado (en `disconnect` vuelve a `null`). Lo consumen `useEnVivo`, `useGpsViaje`,
`EmpresaContext` y las pantallas de seguimiento de la empresa. Una cuenta `CLIENTE` entra sola a la sala
`organizacion:{id}` de su empresa (lo hace el backend al conectar).

**`EmpresaContext.js`** — Estado compartido del lado de la empresa (lo monta `PymeStack`).
- `idOrg`, `organizacion` (de `user.organizacion`) y, con `utils/permisos.js`: `esDueno`, `puede(permiso)` y
  `sistemaNuevo` (el backend manda `es_dueno` / `mis_permisos`). `esResponsable` queda como alias de `esDueno`.
  Sin `VER_VIAJES` no pide la lista de viajes (daría 403). Escucha `organizacion:permisos_actualizados` y vuelve a
  pedir `/me`: los permisos nuevos, la propiedad o `{ miembro: false }` (sin empresa → onboarding) se ven al instante.
- `suscripcion` y `suspendida` (API.md → «Suscripción de la PyME»): salen de `organizacion.suscripcion` de `/me`; se pisan
  al instante con `organizacion:suscripcion_actualizada` (y se vuelve a pedir `/me`) o con un `403 PYME_SUSPENDIDA`
  (lo avisa `api.js`). Suspendida = puede ver todo; cargar, editar, reasignar, series y lugares quedan grises con el
  motivo (`MOTIVO_SUSPENDIDA`) y Nuevo viaje muestra la pantalla de cuenta suspendida. Cancelar sigue andando.
- `viajes` + `recargar()`: la lista de viajes de la empresa (`GET /organizaciones/:id/viajes`), que se vuelve a
  pedir con los eventos del viaje (`useEnVivo`), al reconectar y al volver al frente. Inicio y Más la leen de acá.
- `pendientes` («Para resolver», contador de la pestaña Alertas): se **deriva del REST**, así sobrevive a cortes y
  reinicios: rechazados que todavía se pueden reasignar, sin confirmar a menos de 24 h del fin de su ventana, y
  viajes con `cierre.cierre_manual_habilitado` (el conductor no tocó «Salir»). Cuando se resuelven, salen solos.
- `hoy` («Hoy» en Alertas): avisos del socket (`alerta:desvio`, `alerta:parada`, `viaje:confirmado`,
  `viaje:vencido`, `viaje:cancelado` del conductor, `viaje:finalizado`, `parada:salida_detectada` y la salida tarde
  que se arma al recibir `viaje:estado_cambiado` → `EN_RUTA`). No hay historial de alertas en el backend
  (ISSUES.md #4): viven en memoria. `marcarVistas()` saca el punto de «nueva».
- `resolverRechazo(idViaje)`: un rechazado ya reasignado deja de pedir acción (se guarda en AsyncStorage,
  `@fleter/rechazos-resueltos`; no es un dato sensible).
- En DEV arranca con avisos de ejemplo (`mock.alertasDelDia()`), porque no hay socket.

### 4.3 Navegación (`src/navigation/`)

**`RootNavigator.js`** — Muestra el `SplashScreen` hasta que termina la animación **y** se resolvió la sesión.
Con sesión iniciada (empresa o conductor) llama a `pedirUbicacion()`.
Después, `Stacks()` elige:

| Condición | Stack |
|---|---|
| sin `user` o `altaEnCurso` | `AuthStack` |
| `CLIENTE` con `organizacion === null` | `OnboardingEmpresaStack` |
| `CLIENTE` con empresa | `PymeStack` (fase 3) |
| `CONDUCTOR` | `ConductorStack` |
| otro rol (incluye `FLETERO` / `GERENTE` del marketplace guardado) | «Acceso no disponible» |

También arma el tema de React Navigation desde la paleta activa, para que no haya destellos blancos.

**`AuthStack.js`** — Login, RecuperarContrasena, TipoCuenta, RegistroEmpresa, RegistroConductor,
LicenciaConductor, VehiculoConductor, CodigoConductor, ConductorListo. Sin encabezado nativo.

**`OnboardingEmpresaStack.js`** — SinEmpresa, CrearEmpresa, CodigoMiembro, EmpresaRegistrada.

**`ConductorStack.js`** — Un stack con las pestañas (`Pestanas`: Viajes, Historial, Perfil) y, encima, las
pantallas de un viaje y del perfil (DetalleViaje, ViajeActivo, ViajeTerminado, EmpresaConductor, SumarEmpresa,
NuevoVehiculo), que se abren sin barra de pestañas. Pestaña activa: ícono naranja y texto en tinta.

**`PymeStack.js`** — La app de la empresa, envuelta en `EmpresaProvider`. Pestañas (diseño de celular
dic-2026) dibujadas por `components/empresa/BarraPestanas.js`: **Inicio · Viajes · Asignar · En curso · Más**.
«Viajes» lleva cuántos viajes activos hay (andando o de hoy en adelante); «Asignar» es el botón redondo naranja
que sobresale y no tiene pantalla propia: su `tabPress` abre `AsignarViaje` (sube desde abajo); «En curso» lleva un punto naranja
si hay alguno andando. Sin `VER_VIAJES` no hay Viajes ni En curso; sin `GESTIONAR_VIAJES` no hay Asignar.
Encima de las pestañas, sin barra: AsignarViaje (alta, editar, copiar y series), Viaje, Alertas (se abre desde la campanita de Inicio y desde
una push sin viaje), Conductores, Conductor, Invitar, Lugares, Lugar, Series, Serie, Equipo, Miembro, HistorialPermisos,
DatosEmpresa, MisDatos y Perfil (lo abren el avatar de Inicio y la tarjeta de Más).

### 4.4 Servicios (`src/services/`)

Toda llamada al backend o a Firebase pasa por acá. Cada función tiene su rama `if (DEV_MODE)` con datos de ejemplo.

**`api.js`** — Instancia de axios con `baseURL = EXPO_PUBLIC_API_URL` y timeout de 30 s. Sin la variable, en
desarrollo (`__DEV__`) usa staging y en un build de producción usa el backend de producción
(`https://nombre-proyecto-back-production.up.railway.app`). Ya no cae a `http://localhost:3000`. Un interceptor pide el
ID token de Firebase en **cada** request (`getIdToken()`; Firebase lo renueva solo) y lo manda como `Bearer`.
Otro interceptor, de respuesta, avisa a quien se anotó con `escucharSuspension(fn)` cuando llega un `403` con
`codigo: "PYME_SUSPENDIDA"` (lo usa `EmpresaContext`).

**`firebase.js`** — Inicializa Firebase con las variables `EXPO_PUBLIC_FIREBASE_*` (sin clave usa una falsa para
arrancar y avisa en consola). La sesión usa `persistenciaSesion`; en DEV queda en memoria.

**`persistenciaSesion.js`** / **`persistenciaSesion.web.js`** — Dónde guarda Firebase la sesión (con el refresh
token) para que sobreviva a cerrar la app. En el teléfono: `getReactNativePersistence` sobre `expo-secure-store`
(Keychain / Keystore, nunca AsyncStorage); normaliza la clave a `[A-Za-z0-9._-]` y parte el valor en pedazos de
1.800 caracteres (`<clave>.0`, `<clave>.1`…, con la cantidad en `<clave>.n`) porque SecureStore acepta ~2 KB por
valor. En web: `browserLocalPersistence`.

**`configPublica.js`** — `GET /api/config` (sin token): `anticipacion_minima_minutos`, `ventana_inicio`,
`radio_confirmacion_metros`, `max_paradas_por_viaje`, `licencia_opcional`. `App.js` la pide al abrir y al volver a
primer plano; `configPublica()` devuelve lo último (o los defaults del backend). La usan Nuevo viaje (tope de paradas,
anticipación), `utils/ventana.js` y el alta del conductor (licencia opcional).

**`push.js`** — Notificaciones con `expo-notifications`. `registrarPush()` (AuthContext, en cada apertura de sesión):
pide permiso, crea el canal de Android y manda el token de Expo a `POST /api/auth/push-token`. `quitarPush()` (antes
de cerrar sesión): `DELETE /api/auth/push-token`. `escucharToques(abrir)`: al tocar un aviso, `RootNavigator` abre el
viaje (`data.id_viaje`) o la pestaña de alertas / viajes. Sin permiso, en simulador o sin `extra.eas.projectId` en
`app.json` no hace nada.

**`auth.js`** — `loginEmail`, `loginGoogle(idToken)`, `recuperarContrasena`, `registroCliente`,
`registroConductor` (con email: primero `createUserWithEmailAndPassword` deja la sesión abierta y después
`POST /api/auth/registro-*` va con ese token y sin email ni contraseña; con `conToken` la sesión ya estaba abierta.
Mientras dura el alta con email, `altaConEmail.enCurso` hace que `AuthContext` ignore el cambio de sesión; si el
backend devuelve 409 (DNI repetido) el reintento reusa el mismo usuario de Firebase), `obtenerPerfil`
(`/api/auth/me`), `logout`. `registroGerente` es heredado.

**`google.js`** — `useGoogleLogin({ onError })`: hook que abre el selector de Google con `expo-auth-session`, recibe
el `id_token` y llama a `loginGoogle`. `GOOGLE_CONFIGURADO` es `false` mientras no estén los client IDs
(`EXPO_PUBLIC_GOOGLE_*_CLIENT_ID`); el botón lo avisa.

**`organizaciones.js`** — `crearOrganizacion` (`POST /api/organizaciones`, CUIT solo dígitos) y
`canjearCodigo` (`POST /api/invitaciones/canjear`; mismo endpoint para miembro y para conductor).

**`vehiculos.js`** — Listas `TIPOS_VEHICULO` (utilitario, camión chico, camión grande; texto libre en el backend)
y `CONDICIONES` (frágil, refrigerado, carga pesada, peligroso, voluminoso). `crearVehiculoPropio` →
`POST /api/conductores/mis-vehiculos`.

**`viajesConductor.js`** — Todo el viaje del lado del conductor: `listarViajes`, `obtenerViaje`,
`confirmarViaje(id, idVehiculo)`, `rechazarViaje`, `cancelarViaje`, `iniciarViaje(id, {lat, lng})`,
`salirDeParada`, `confirmarLlegada(id, idParada, {lat, lng})`, `misVehiculos`, `misOrganizaciones`,
`previaDesvincularme` (misma forma que la de la empresa, sin precios) y `desvincularme` (409 con un viaje en curso). Al final está el `mock`: cinco viajes de ejemplo en memoria que las acciones modifican, así el
recorrido completo se puede probar sin backend.

**`viajesEmpresa.js`** — Los viajes del lado de la empresa, todos bajo `/api/organizaciones/:id`:
`listarViajes(idOrg, { grupo | estado })`, `obtenerViaje`, `estimarViaje(idOrg, …)` (`POST /api/organizaciones/:id/viajes/estimar-precio`:
precio v3 `total` con su rango `bajo` / `alto`, `estimado` y `tramos` con la hora de cada parada; las paradas van como en
crear, `paradaParaApi`, que suma `acceso`, `pisos` y `operacion` si vienen. Estimar y crear aceptan lo que declara la empresa:
`tipo_servicio`, `ayudantes`, `factura_a`, `tipo_carga` y `bultos` (solo se mandan los que vienen). El `/api/viajes/estimar-costo` del marketplace daba otro número y ya no se usa), `crearViaje`,
`editarViaje` (solo ASIGNADO o CONFIRMADO), `reasignarViaje`, `cancelarViaje(motivo)` (también en curso),
`finalizarViaje` (cierre a mano de la Tarea 5), `obtenerRemito`. `paradaParaApi(p)` manda un lugar guardado como
`{ id_lugar }` y una dirección suelta como `{ lat, lng, direccion }`. `asignarRechazadoA(idOrg, viaje, idConductor)`:
un RECHAZADO es final y `reasignar` no lo acepta, así que «Asignar a otro conductor» **crea un viaje nuevo** con el
mismo recorrido, hora, motivo e indicaciones (un viaje anterior al 20-10-2026 sin motivo se completa con «Reemplazo de VJ-…»). `crearViaje` y `crearSerie` mandan `motivo` y `descripcion`, **obligatorios** (pedido del front del 20-10-2026); los viajes de PyME ya **no tienen condiciones**. Series: `crearSerie`, `listarSeries`, `obtenerSerie`, `cancelarSerie`.
`vivoDeEjemplo(viaje)`: en DEV, posición, llegada y desvío de ejemplo para el seguimiento (con backend llegan solo
por socket).

**`empresa.js`** — La organización y su gente: `obtenerAnalytics(idOrg, { desde, hasta, agrupar })` (`GET /api/organizaciones/:id/analytics`, permiso ANALYTICS; sin `desde` = «Todo»), `obtenerOrganizacion` / `editarOrganizacion` (solo responsable;
razón social y dirección vacías van como `null`), `listarMiembros`, `cambiarPermisos`, `transferirEmpresa` e `historialPermisos(idOrg, { page, limit })` (`GET /api/organizaciones/:id/permisos/historial`; solo
el dueño), `editarOrganizacion` también manda `factura_a_por_defecto`, `cambiarRol` (solo para un backend sin permisos: en develop ya no existe), `eliminarMiembro`,
`salirDeEmpresa`, `crearInvitacion(idOrg, 'CHOFER' | 'MIEMBRO', permisos?)` (el `codigo` viene **solo** en esa
respuesta), `listarInvitaciones`, `revocarInvitacion`, `listarConductores` (con sus vehículos),
`previaDesvinculacion` (`{ viajes_a_cancelar, en_curso, series_a_borrar }`; `en_curso` es un id o `null`; devuelve
`null` si el backend no tiene la vista previa) y `desvincularConductor` (devuelve `viajes_cancelados` y
`series_borradas`; con un viaje en curso, 409 `{ error, en_curso }`), lugares guardados (`listarLugares`, `guardarLugar` crea o
edita, `borrarLugar`) y `editarPerfil` (`PUT /api/auth/perfil`).

**`mockEmpresa.js`** — El backend de mentira de DEV para la empresa: Distribuidora Norte con 3 conductores
(Martín, Juan, Lucía), 3 personas en el equipo, 4 lugares, 2 series y viajes en todos los estados (uno en ruta
con salida tarde, sin confirmar, confirmado, rechazado, entregados, cancelado, vencido), con horas relativas a
ahora. Las acciones lo modifican (crear, editar, reasignar, cancelar, series, desvincular) y validan lo mismo que
el contrato (10 paradas, vehículo compatible, 30 días, nombre de lugar único). Sus precios son inventados: con
backend los calcula el servidor.

**`direcciones.js`** — Búsqueda de direcciones con Google Places (API v1, la misma que usaba
`LocationPickerModal`): `buscarDirecciones(texto)` → sugerencias, `resolverDireccion(sug)` → `{ direccion, lat, lng }`.
Sin `EXPO_PUBLIC_GOOGLE_PLACES_KEY`, en DEV busca en una lista de ejemplo. Con la ubicación de la persona (`ubicacion.js`) manda
`locationBias` (círculo de 50 km) para que salgan primero las direcciones cercanas.

**`finanzas.js`** — La plata de la empresa (API.md de develop: «Finanzas, importar y exportar Excel» y «Feedback del precio pagado»), todo bajo `/api/organizaciones/:id`: `obtenerPrecioPagado` / `guardarPrecioPagado` (`GET`/`PUT /viajes/:idViaje/precio-pagado`, viaje FINALIZADO, hasta 30 días), `obtenerFinanzas` / `guardarFinanzas` / `borrarFinanzas` (`GET`/`PUT`/`DELETE /viajes/:idViaje/finanzas`, modo TOTAL o PRODUCTOS, permiso FINANZAS), `listarProductos` / `guardarProducto` / `borrarProducto` (`/productos`) y `exportarExcel(idOrg, { desde, hasta })` (`GET /exportar`: baja el .xlsx con `expo-file-system/legacy` mandando el token, le pone el nombre de `Content-Disposition` y abre «Compartir» con `expo-sharing`; el error viene como JSON en el cuerpo y se lee para mostrar el mensaje). `sinPermiso(e)` = 403 (la pantalla esconde la sección). En DEV tiene sus propios datos en memoria (los porcentajes del modo de prueba son inventados; con backend vienen del servidor).

**`ultimasPosiciones.js`** — Última posición del conductor por viaje, guardada en el celular (AsyncStorage, hasta 30 viajes): la guardan `useGpsViaje` (GPS del conductor) y `ViajeScreen` (`mapa:actualizar`); `ultimaPosicion(id)` la devuelve para que el camioncito aparezca donde estuvo al abrir el viaje.

**`ubicacion.js`** — Ubicación de quien usa la app, empresa o conductor (no se manda al backend). `pedirUbicacion()`
(una vez por sesión; lo llama `RootNavigator` al entrar) pide el permiso de primer plano y toma el GPS; sin permiso,
una aproximada por la IP con la Geolocation API de Google (`considerIp`, misma key que Places). `useMiUbicacion()`
→ `{ latitude, longitude, fuente: 'gps' | 'ip' }` o `null`; `ubicacionActual()` para usarla fuera de React.

**`socket.js`** — `conectarSocket()` abre socket.io contra el mismo backend que el REST (`baseURL` de `api.js`) con el token de Firebase
(`auth: { token: 'Bearer …' }`). Los cortes de red los reintenta socket.io solo; un **rechazo del handshake**
no (API.md → «Socket.io — handshake»), así que `reintentar()` lo hace a mano: `RATE_LIMIT` → espera
`err.data.retryAfter` + un poco de azar; `Token invalido` / `Token no proporcionado` → refresca el token
(`getIdToken(true)`) y reconecta con backoff; `Usuario no registrado` → no reintenta; cualquier otro → backoff
exponencial de 1 s a 30 s. `desconectarSocket()` corta los reintentos.

### 4.5 Hooks (`src/hooks/`)

**`useEnVivo(eventos, recargar, { filtro })`** — Llama a `recargar()` cuando llega alguno de los `eventos` del
socket (opcionalmente filtrado, por ejemplo por `id_viaje`), cuando el socket se reconecta y cuando la app vuelve
a primer plano. Guarda `recargar` en un `ref` para no re-suscribirse en cada render.

**`useGpsViaje(idViaje, { compartir })`** — Devuelve `{ posicion, permiso, pedirPermiso, posicionActual, compartiendo }`.
- Consulta el permiso al entrar; `pedirPermiso()` pide primer plano y después «Permitir siempre». Como el de primer
  plano ya se pide al entrar a la app, «Permitir siempre» se pide también cuando arranca `compartir`.
- Sigue la posición en pantalla con `watchPositionAsync` (cada 3 s o 5 m).
- Con `compartir` en `true` (el viaje está en curso), arranca la tarea de segundo plano y emite
  `conductor:ubicacion` cada 15 s; si la tarea no arranca, emite desde primer plano con un intervalo.
- `posicionActual()`: lectura precisa para iniciar o confirmar una parada.
- En DEV, posición fija en el origen de los viajes de ejemplo.

### 4.6 Tareas (`src/tasks/`)

**`locationTask.js`** — Define la tarea `conductor-ubicacion` con `TaskManager`. `startLocationTracking()` pide
actualizaciones cada 15 s con servicio en primer plano (la notificación de Android «Fleter: viaje en curso»).
La función que emite se registra en memoria con `setLocationEmitter`; si el sistema mata la app, la tarea no la tiene
y no emite (pendiente).

### 4.7 Utilidades (`src/utils/`)

| Archivo | Qué hace |
|---|---|
| `permisos.js` | Dueño y permisos de la empresa: `PERMISOS` (id, título, descripción, ícono; desde dic-2026 también FINANZAS, que no viene por defecto), `PERMISOS_POR_DEFECTO` (ver viajes y estadísticas, lo mismo que el backend), `efectivos(lista)` (GESTIONAR_VIAJES suma VER_VIAJES), `permisosDe(organizacion)` → `{ sistemaNuevo, esDueno, puede }` (sin `es_dueno` en la respuesta vale el rol viejo: RESPONSABLE = dueño y todos pueden todo) y `textoPermisos(miembro)` para las listas. |
| `estados.js` | `ESTADOS`: etiqueta y familia de color de cada estado del viaje; `EN_CURSO`, `FINALES`; `coloresFamilia(familia, colors)`; `motivoFinal(viaje)` (por qué terminó sin hacerse, contado al conductor) y `motivoFinalEmpresa(viaje)` (lo mismo, contado a la empresa: «Lucía lo rechazó»). |
| `fechas.js` | Formatos es-AR: `hora` (14:30), `diaCorto` (mié 22 oct), `cuando` (Hoy, 14:30), `cuandoLargo` (Hoy / Mañana / Ayer, mié 28 oct, 09:00), `mesAnio`, `mesAlta`, `duracionMin`/`duracionHoras` (1 h 20 min), `transcurrido` (cronómetro), `km`. Lo que falta devuelve «A confirmar». | `fechaMedia` (12 oct 2026) y `fechaLarga` (14 de enero de 2026).
| `formularios.js` | Formato al tipear y limpieza para la API: DNI, CUIT, código de invitación (XXXXX-XXXXX), patente (AE 421 KL), email, fecha corta. El backend vuelve a validar. | `formatearTelefono` (+54 9 11 XXXX-XXXX).
| `errores.js` | `mensajeDeError(err, porDefecto)`: traduce códigos de Firebase y mensajes del backend a texto en voseo. Los `400`, `403`, `409` y `429` del backend se muestran tal cual (vienen en castellano: validaciones, «Ya tenés un viaje en curso», «Probá de nuevo en 40 segundos»); algunos se reescriben (viaje cerrado por la empresa o automáticamente, `Acceso denegado`). `503` → «Fleter no está disponible». `pideCompletarRegistro(err)` detecta el `409 COMPLETAR_REGISTRO` (email que ya está en Firebase pero no en Fleter): el registro de empresa (`RegistroEmpresaScreen`) y el de conductor (`VehiculoConductorScreen`) muestran el aviso y un botón «Ir a iniciar sesión». Ninguna pantalla muestra códigos técnicos. |
| `suscripcion.js` | Suscripción de la empresa: `suspendida(s)`, `MOTIVO_SUSPENDIDA` (lo que dice un botón gris por la suspensión) y `cartelSuscripcion(s)` → `{ tipo, texto }`: «Te quedan N días de prueba (hasta el …)», «Tu prueba venció. Podés seguir … hasta el …» (gracia), «Tu cuenta está suspendida. …» según `motivo_suspension`; `null` si no hay aviso. El backend decide cuándo avisar (`aviso`). | `textoPlan(s)` para el Perfil («Prueba · te quedan N días», «Activa · al día»…).
| `ventana.js` | Ventana de inicio de referencia (−60 / +90 min de `fecha_programada`). Solo para mostrar (ISSUES #3). |
| `dinero.js` | `pesos(v)`: precio es-AR ($12.500, sin decimales). Solo del lado de la empresa (fase 3); el conductor nunca ve precios. |
| `series.js` | Viajes repetidos (fase 3): `FRECUENCIAS`, `LETRAS_DIAS`, `DIAS_MAXIMOS_SERIE` (30), `textoFrecuencia(serie)` («Lun, mié y vie a las 07:00»), `etiquetaFrecuencia(serie)` (marca corta de las cards: «Diario», «L, M y V»), `contarViajes(...)` (aviso previo; el número real lo da el backend), `fechaIso`/`desdeIso`, `diaSemanaIso` (1 = lunes). |

### 4.8 Kit de UI (`src/components/ui/`)

Todo se importa desde `components/ui` (`index.js`). Usarlos antes de crear estilos nuevos.

| Componente | Para qué |
|---|---|
| `Pantalla` | Esqueleto de toda pantalla: zona segura, barra de estado del tema, scroll, botón de volver (`onVolver`), algo a la derecha (`derecha`), pie fijo para la acción principal (`pie`, `pieConLinea`), `refreshControl`. | Con `titulo` (y `subtitulo`) dibuja una barra fija arriba del scroll: chevron de volver + título en Archivo Black 24; `derecha` va dentro de esa barra (diseño de celular, fase 5).
| `Boton` | Variantes `primario` (naranja, texto en tinta; uno por vista), `borde`, `fantasma`, `peligro`. Props `cargando`, `deshabilitado`, `icono`. `motivo`: con `deshabilitado`, el botón gris **se puede tocar** y explica por qué (se sacude, vibra y muestra el motivo en gris debajo; se esconde si el motivo cambia). | `peligroLleno`: rojo lleno con texto `onError`, para confirmar algo que no se deshace en una hoja.
| `Campo` | Campo con label arriba, foco naranja con halo, `hint`, `error` (texto o `true` para solo marcar el borde), `secreto` (ojito), `mono` (solo con valor cargado), `icono`, y modo selector con `onPress`. Con `editable={false}` se ve como dato fijo (fondo `surface2`). Cuando aparece el error, la caja se sacude y el teléfono vibra. |
| `sacudon.js` | `useSacudon()` → `{ estilo, sacudir(tipo) }` (300 ms de lado a lado + vibración con `expo-haptics`), `useSacudonAlAparecer(valor)` y `vibrar(tipo)`. Con «Reducir movimiento» solo vibra. No se exporta en `index.js`: lo usan `Boton` y `Campo`. |
| `CampoCodigo` | Código de invitación grande, se formatea solo y tiene botón «Pegar». |
| `Opcion` | Tarjeta de opción única (tipo de cuenta, tipo de vehículo). |
| `HojaInferior` | Hoja desde abajo para elegir o confirmar algo que no se deshace. En iOS sube con el teclado (`KeyboardAvoidingView`) y no pasa del 90 % de la pantalla; el contenido largo lleva su propio `ScrollView`. `alta` la fija en ese 90 % (hojas con un campo: el campo arriba, la lista estirada debajo) y `cerrarConFondo={false}` hace que tocar afuera solo baje el teclado. |
| `HojaCalendario` | Calendario propio (sin picker nativo) en una hoja inferior: usa `CalendarioMes` con flechas de año, `minimo`. |
| `CalendarioMes` | Grilla de un mes en línea (semana desde el lunes, días de 44px que crecen con la letra del teléfono, punto en «hoy»). `minimo`/`maximo` apagan días y frenan las flechas, `deshabilitado(d)` apaga días sueltos, `conAnios` suma las flechas dobles. La usan `HojaCalendario` y el paso «¿Cuándo sale?» de `AsignarViajeScreen`. |
| `RuedaHora` | Rueda propia de hora, compacta (3 renglones a la vista, va al lado de la pregunta): horas 00–23 y minutos en franjas de 15, se gira o se toca. `valor`/`onCambiar` en 'HH:MM'; `libre(h, m)` apaga franjas (tachadas) y la rueda nunca queda en una apagada. Accesible como control ajustable. Exporta `ajustarHora(texto, libre)` (la franja libre más cercana). | Renglones de 44 px y columnas de 68 px, sin relleno alrededor: toda la caja gira la rueda (antes el dedo erraba y movía la página).
| `HojaHora` | Hora en franjas de 15 min con grilla propia (sin picker nativo); `desde` apaga las que ya pasaron. Fase 3. Hoy sin uso: el paso «Cuándo» usa `RuedaHora`. |
| `Agrupado.js` | Diseño de celular de la empresa (dic-2026). `ChipOpcion` (chip de una opción: elegido con borde naranja), `Tarjeta` (blanca, radio 18, sombra suave con `sombraTarjeta`; con `onPress` se achica al tocarla), `Grupo` (lista agrupada tipo Ajustes: título chico gris y filas en una tarjeta), `FilaGrupo` (ícono en cuadrado naranja suave, título, valor gris y chevron), `SelectorSegmentado` (la opción elegida en blanco sobre gris claro), `Interruptor` (prender y apagar, grande) y `Contador` (− valor +, para pisos y bultos). | Fase 5: `FilaGrupo` suma `izquierda`, `derecha`, `acento` y `apagada`; `FilaDato` (etiqueta gris sobre valor, ⓘ que despliega el texto en el lugar, vacío = «A confirmar»); `AvatarIniciales`; `BotonBarra` (pastilla naranja chica para la barra, p. ej. «+ Invitar»).
| `Listas.js` | Fase 3. `Lista` (caja con filas separadas por línea), `Fila` (izquierda, título, bajada, chevron o acción en texto; sin `onPress` es una vista, así la acción de adentro se puede tocar), `Avatar` (iniciales o ícono, 36×36), `Seccion` (título en Archivo Black 14 + nota), `Vacio` (estado vacío con ícono, título y qué va a aparecer), `Filtros` (opción única: Activos / En curso / Terminados), `iniciales()`. |
| `IsotipoAnimado` | El isotipo se estiba caja por caja; respeta «reducir movimiento». Splash y cierres. |
| `Texto.js` | `Titulo`, `Bajada`, `Meta`, `Etiqueta`, `Eslogan`, `Enlace`. |
| `Varios.js` | `Marca`, `Pasos`, `Nota` (gris por defecto; `aviso`, `error`, `ok`), `Chip`, `Separador`, `ProximosPasos`, `Pastilla` (`aviso`, `info`, `ok`, `error`, `neutra`: rol de una persona, estado de una serie). | `Pastilla` tiene también `tipo="acento"`.

### 4.9 Componentes del viaje (`src/components/viaje/`)

| Componente | Para qué |
|---|---|
| `ChipEstado` | Badge del estado con los colores de su familia; los estados en curso tienen un punto que late. |
| `Recorrido` | Lista de paradas con los marcadores del sistema (origen naranja, parada gris, destino cuadrado). Las hechas en verde con horas reales; la actual resaltada. `partirDireccion()` separa calle y localidad. |
| `DatosViaje` | Grilla de dato y valor en dos columnas («A confirmar» si falta). `datosBasicos(v)` arma motivo, distancia y tiempo **sin precio**. `textoMotivo(v)` («Sin motivo» en viajes viejos); `textoCondiciones` queda solo para las condiciones de un vehículo. |
| `TarjetaViaje` | Card de viaje del conductor, compacta (una línea con todo) o completa (recorrido y datos). Nunca muestra precio. |
| `MapaRecorrido` | Mapa con la ruta planeada (o las paradas unidas), marcadores y la posición del conductor. Botones arriba a la derecha (`controles`, apagados en Asignar): **agrandar** (el mismo mapa en pantalla completa, con achicar) y **centrar en el conductor** (con `posicion`, o con `seguible` en un viaje en curso: apagado hasta que llega la posición; lo sigue en cada actualización hasta que se toca de nuevo o se mueve el mapa con el dedo; `quien` = «tu posición» del lado del conductor). El conductor es un camioncito en un círculo azul. Solo un mapa sin paradas (al empezar a pedir un viaje) se centra en `useMiUbicacion()` con el punto azul propio. |

### 4.9 bis Componentes de la empresa (`src/components/empresa/`)

| Componente | Para qué |
|---|---|
| `BarraPestanas` | Barra de abajo de la empresa: cinco pestañas con «Asignar» redondo en el medio, número de viajes activos en Viajes y punto en En curso. Respeta la zona segura de abajo. |
| `PanelAnalytics` | Inicio con estadísticas: período (flechas + `SelectorSegmentado` Hoy/Semana/Mes/Año/Todo, fechas de `utils/periodos.js`), pide `obtenerAnalytics` del período y de los mismos días del anterior, tarjeta de lo gastado, seis números con comparación, gráfico con `ChipOpcion` y viajes destacados (abren el viaje si hay `VER_VIAJES`). «Pedidos y terminados» del mes se pide aparte con `agrupar=semana`. |
| `GraficoInicio` | Los cuatro gráficos con `react-native-svg`: barras con punteada del período anterior, barras dobles, barras de cómo terminaron y líneas acumuladas. Tocar una barra muestra su valor. |
| `ResumenDelDia` | Lo que era el Inicio antes de dic-2026 (números de hoy, en curso con tabla de paradas, próximos y terminados de hoy), para quien no tiene ANALYTICS. |
| `Campanita` | Botón de alertas de Inicio con el número de no vistas (`contadorAlertas`). |
| `TarjetaViajeEmpresa` | Card de viaje de la empresa con los **9 datos y el precio** (`pesos()`, el real si terminó): estado, ID, cuándo, conductor y vehículo, marca del viaje repetido si es de una serie, y una línea con origen → destino, paradas, condiciones, distancia, tiempo y motivo si terminó sin hacerse. `conTabla` cambia la línea por la `TablaParadas` (viaje en curso del Inicio). Exporta `nombreConductor`, `textoParadas`, `resumenViaje`. |
| `TablaParadas` | Tabla Parada / Estim. / Real del viaje en curso: hechas en verde, la próxima resaltada con la llegada estimada del socket (`eta`), llegada tarde en ámbar según `diferencia_min` del backend. Exporta `tituloParada(p)` (la empresa ve el **nombre del lugar guardado**; el conductor nunca), `paradaActual(v)`, `MIN_DEMORA` (5) y `MIN_TARDE` (10). |
| `AvisoSuscripcion` | Cartel de la suscripción con `cartelSuscripcion()`: ámbar si quedan pocos días o está en gracia, rojo si está suspendida; nada si no hay aviso. En Inicio y en la pantalla de cuenta suspendida de Nuevo viaje. |
| `HojaConductor` | `ListaConductores`: conductores para elegir; el que no tiene vehículos cargados queda visible y apagado, con el motivo (`aptitud`). Sin condiciones: cualquier vehículo propio sirve. `resumenConductor` muestra vehículo y tipo. La hoja la usan reasignar y «Asignar a otro». |
| `ElegirPermisos` | Un `Grupo` con un `Interruptor` por permiso (`{ valor, onCambiar, titulo, deshabilitado }`); exporta `alternarPermiso`: prender «Gestionar viajes» prende «Ver viajes». |
| `PlataViaje` | La plata en el detalle del viaje (`ViajeScreen`): «Lo que le pagaste» en los finalizados (precio pagado con IVA, medio y peajes, o «Cargá cuánto le pagaste» si tiene GESTIONAR_VIAJES y está en plazo; abre `PrecioPagado`) y, con FINANZAS, «Mercadería» (venta, costo, ganancia, flete sobre la venta y la ganancia, ganancia después del flete), «Por producto» (flete por unidad) y «Editar la mercadería» (abre `FinanzasViaje`). Con 403 no muestra nada. Sin precio pagado, nota gris que pide cargarlo. Exporta `textoPrecioPagado`. |
| `HojaExportar` | Hoja «Exportar a Excel» de Más: período (Este mes / Anterior / Este año / Todo) y «Bajar el Excel» → `exportarExcel`. Dice si sale con la mercadería según FINANZAS. |
| `HojaInvitarConductor` | Hoja «Invitá a un conductor»: genera el código `CHOFER` al abrirse y ofrece «Copiar código» / «Listo». Exporta `TarjetaCodigo` (código en mono sobre `accentSofter`) y `venceEn(fecha)`. Fase 5. |
| `HojaParada` | Elegir una dirección, en **pantalla completa** (`Modal` `fullScreen`; antes era una hoja de abajo y en iPhone el teclado la tapaba): título y **X** para cerrar arriba (tocar afuera no existe), el campo de búsqueda con Places (`direcciones.js`) debajo, y los lugares guardados como chips. Tocar una sugerencia o un lugar **no cierra**: la marca debajo del campo con **«Usar esta dirección»** para confirmar (baja el teclado para que se vea). «Buscar» del teclado marca la primera sugerencia. Devuelve `{ direccion, lat, lng, id_lugar?, nombre? }`. Reemplaza a `LocationPickerModal` en lo nuevo. |
| `HojaAccesoParada` | Hoja de una parada ya elegida en Asignar: qué se hace (Carga / Descarga / Las dos), cómo se llega (Planta baja / Escalera / Ascensor) y el piso con `Contador`, con la nota gris de lo que suma. «Cambiar el lugar» y, en las del medio, «Sacar esta parada». Exporta `textoAcceso(p)` («Descarga · Escalera, piso 2»), `OPERACIONES` y `ACCESOS`. |

### 4.10 Componentes sueltos (`src/components/`)

| Archivo | Para qué |
|---|---|
| `Isotipo.js` | El isotipo «Carga» en SVG (seis cajas que forman la F). |
| `GoogleLogo.js` | Logo de Google para el botón de login. |
| `FormVehiculo.js` | `useFormVehiculo()` (estado y validación del vehículo) y `CamposVehiculo` (los campos). Lo usan el alta y «Agregar vehículo». |
| `SelectorApariencia.js` | Claro / Oscuro / Sistema; guarda con `setMode`. |
| `MapViewWrapper.js` | Carga `react-native-maps` si existe; si no, muestra un recuadro. Google Maps en Android y en iOS (en iOS la key tiene que aceptar el bundle `ar.com.fleter` con «Maps SDK for iOS»). |
| `MapViewWrapper.web.js` | Misma API para web, sin importar `react-native-maps` (rompería el bundle). |

### 4.11 Pantallas de entrada y alta (`src/screens/auth/`)

| Pantalla | Qué hace | Llama a |
|---|---|---|
| `SplashScreen` | Naranja con el isotipo animado mientras se resuelve la sesión; avisa con `onTerminar`. | — |
| `LoginScreen` | Selector Iniciar sesión / Crear cuenta (fase 5). Entrar: Google o email y contraseña, recuperar contraseña; muestra `errorSesion`; en DEV entra sin contraseña. Crear: «Tengo una empresa» / «Soy conductor», Google o «Crear cuenta de …» → alta de ese tipo; con Google, si el backend pide registro va directo al formulario del tipo elegido. | `loginEmail`, `useGoogleLogin`, `setRolEnAlta` | — |
| `RecuperarContrasenaScreen` | Manda el link; «Volver a enviar» con cuenta regresiva. | `recuperarContrasena` |
| `TipoCuentaScreen` | Empresa o conductor; guarda `rolEnAlta`. | — |
| `RegistroEmpresaScreen` | Datos de la persona. Al crearla, la sesión queda abierta y `refrescarUsuario` pasa directo al onboarding. `auth/email-already-in-use` o `409 COMPLETAR_REGISTRO` → botón «Ir a iniciar sesión». Errores de email/DNI van al campo. | `registroCliente` |
| `RegistroConductorScreen` | Datos personales; solo valida y pasa al siguiente paso. | — |
| `LicenciaConductorScreen` | Número y vencimiento (calendario). Solo pasa datos. | — |
| `VehiculoConductorScreen` | **Crea la cuenta**: prende `altaEnCurso`, registra, abre sesión y, si cargó, crea el vehículo. Si el vehículo falla, el reintento no repite la cuenta. | `registroConductor`, `crearVehiculoPropio` |
| `CodigoConductorScreen` | Canjea el código de la empresa (opcional). | `canjearCodigo` |
| `ConductorListoScreen` | Resumen; «Empezar» refresca el perfil y apaga `altaEnCurso`. | `refrescarUsuario` |
| `CamposPersonales.js` + `useDatosPersonales.js` | Los seis campos personales y su validación, compartidos por los dos registros. | — |

### 4.12 Pantallas de empresa sin empresa (`src/screens/onboarding/`)

| Pantalla | Qué hace | Llama a |
|---|---|---|
| `SinEmpresaScreen` | Pregunta si la empresa ya usa Fleter: registrarla o sumarse con un código. | — |
| `CrearEmpresaScreen` | Nombre, CUIT (validado), razón social y dirección opcionales. | `crearOrganizacion` |
| `CodigoMiembroScreen` | Canjea el código de miembro y refresca el perfil. | `canjearCodigo`, `refrescarUsuario` |
| `EmpresaRegistradaScreen` | Cierre con el isotipo animado y próximos pasos; al salir refresca el perfil. | `refrescarUsuario` |

### 4.13 Pantallas del conductor (`src/screens/conductor/`)

| Pantalla | Qué hace | Llama a | Escucha |
|---|---|---|---|
| `ViajesScreen` | Viaje en curso fijo arriba; «Para confirmar», «Hoy», «Próximos»; estado vacío. | `listarViajes` | asignado, serie, editado, desasignado, cancelado, vencido |
| `DetalleViajeScreen` | Detalle; confirmar (hoja de vehículos aptos; con uno solo, directo) o rechazar. Si el viaje ya está en curso, pasa a `ViajeActivo`. | `obtenerViaje`, `misVehiculos`, `confirmarViaje`, `rechazarViaje` | editado, desasignado, cancelado, vencido |
| `ViajeActivoScreen` | Una acción grande según el estado: Iniciar (CONFIRMADO), Salir de la parada (CARGANDO/DESCARGANDO), Llegué (EN_RUTA). Pide permiso de ubicación con explicación previa. «Cómo llegar» abre Google/Apple Maps. Cancelar con hoja. Muestra las indicaciones de la empresa. En una parada: aviso si el GPS detectó la salida («Parece que te fuiste…, tocá Salir») y, en la última, a qué hora se cierra solo. Si la empresa lo cierra o se cierra solo, `viaje:finalizado` lo lleva al resumen. `ejecutar()` centraliza llamada, error y recarga (un `409` recarga). | `iniciarViaje`, `salirDeParada`, `confirmarLlegada`, `cancelarViaje` + `useGpsViaje` | editado, desasignado, cancelado, vencido, finalizado, `parada:salida_detectada` |
| `ViajeTerminadoScreen` | Estimado contra real (manejo, carga y descarga, distancia, total) y remito. Dice quién lo cerró si no fue el conductor (`cierre.cerrado_por`: la empresa o el cierre automático, incompleto o no). | `obtenerViaje` | — |
| `HistorialScreen` | Viajes finales agrupados por mes con filtros. | `listarViajes({ grupo: 'historial' })` | — |
| `PerfilScreen` | Datos, sus empresas, sus vehículos, apariencia, cerrar sesión. | `misOrganizaciones`, `misVehiculos` | — |
| `EmpresaConductorScreen` | Una empresa; desvincularse con aviso de lo que cancela (ISSUES #1). | `desvincularme` | — |
| `SumarEmpresaScreen` | Canjear el código de otra empresa. | `canjearCodigo` | — |
| `NuevoVehiculoScreen` | Agregar un vehículo con `FormVehiculo`. | `crearVehiculoPropio` | — |

### 4.14 Pantallas de la empresa (`src/screens/empresa/`)

Todas en claro (default de la empresa) y oscuro, con tokens. La empresa **sí** ve precios.

| Pantalla | Qué hace | Llama a | Escucha |
|---|---|---|---|
| `InicioScreen` | Arriba: saludo que rota («Buen día, Ana», «Qué bueno verte, …»), nombre de la empresa, campanita de alertas (abre `Alertas`) y avatar (abre `MisDatos`); el cartel de la suscripción. Con `ANALYTICS`, `PanelAnalytics`; sin él, `ResumenDelDia`. Deslizar para abajo recarga las dos cosas. | `obtenerAnalytics`, `EmpresaContext.viajes` | `eta:actualizar` (en `ResumenDelDia`) |
| `EnCursoScreen` | Pestaña «En curso»: los viajes andando con la tabla de paradas estimado/real y la llegada estimada; estado vacío. | `EmpresaContext.viajes` | `eta:actualizar` |
| `AlertasScreen` | Pantalla del stack (se abre desde la campanita). «Para resolver» con la acción a un toque: rechazado → **Asignar a otro** (hoja de conductores) / Ver viaje; por vencer → **Llamar** / Reasignar; cierre habilitado → **Finalizar el viaje**. «Hoy» con lo que avisó el socket y un punto en lo no visto (se marca visto al salir de la pestaña). Estado vacío «Todo en orden». | `asignarRechazadoA`, `reasignarViaje`, `finalizarViaje`, `listarConductores` | vía `EmpresaContext` |
| `ViajesScreen` | Viajes agrupados por día («Hoy, jue 29 oct · 4 viajes») con filtros Activos / En curso / Terminados (`grupo` del backend). Los de una serie llevan su marca («Diario», «L, M y V»). Tirar para abajo recarga. | `listarViajes`, `listarSeries` | asignado, serie, editado, confirmado, rechazado, iniciado, estado_cambiado, finalizado, cancelado, vencido |
| `AsignarViajeScreen` | Asignar un viaje en el celular (diseño dic-2026): mapa arriba (`MapaRecorrido`, con ✕, título y la etiqueta negra «20 km por calle · 1 h 05 min» o «Sale 15:30 · llega 16:35») y una hoja abajo, paso por paso. 1 **Recorrido**: origen y destino grandes; al tocar uno, los lugares guardados y «Buscar otra dirección» (`HojaParada`); «+ Agregar una parada en el medio»; tocar una parada abre `HojaAccesoParada`. 2 **Vehículo**: Liviano / Mediano / Pesado (`tipo_servicio` LIVIANO / EQUIPO / CAMION) con el precio y la duración de cada uno (un `estimarViaje` por servicio, guardado por clave para no repetir pedidos) y los ayudantes (EQUIPO siempre 2; los otros 0 o 1, y al menos 1 si hay escalera). 3 **Conductor**: Libre, En viaje o No disponible (sin vehículos); tocar uno avanza. 4 **Cuándo**: días en chips, Mañana / Tarde y noche, 12 horas y los cuartos (lo que no llega a la anticipación mínima, apagado). 5 **Detalles**: para qué es e indicaciones (obligatorios), qué lleva (va al final de las indicaciones), bultos y cuidados (`tipo_carga`). **Revisar**: filas que llevan a su paso, precio con rango y ⓘ, Factura A (`factura_a`, arranca con `factura_a_por_defecto` de la empresa) y «Asignar a Marcos · $90.000» → `crearViaje` → detalle del viaje. Empresa suspendida: pantalla de bloqueo. | `listarLugares`, `listarConductores`, `estimarViaje`, `crearViaje` | — |
| `AsignarViajeScreen` (modos) | `params.editar` (viaje): arranca en el resumen, cada fila lleva a su paso y vuelve al resumen; el conductor no se cambia acá (Reasignar); si estaba CONFIRMADO avisa que lo tiene que confirmar de nuevo; manda a `editarViaje` solo lo que cambió (`null` borra). `params.copiar` (viaje): precarga recorrido, vehículo y detalles. `params.serie`: el paso 4 pide días de la semana (L–D) o un día del mes y la hora; el resumen muestra «Se repite», la tira de los próximos 30 días y el total, y crea con `crearSerie` (hoy a +30) → `Serie`. | `editarViaje`, `crearSerie`, `estimarViaje` | — |
| `ViajeScreen` | Detalle que cambia según el estado. **En curso**: mapa con la posición del conductor (`mapa:actualizar`), aviso de desvío, «Llega a Av. Mitre 1450 a las 15:12» (`eta:actualizar`), conductor con **Llamar**, recorrido con horas reales y salida tarde; Cancelar (la hoja explica que se corta con la carga arriba) y **Finalizar el viaje** si el conductor no tocó «Salir». **Programado**: ventana de inicio o aviso de sin confirmar; **Editar**, **Reasignar** (hoja de conductores) y **Cancelar** (motivo opcional, lo ve el conductor). **Rechazado**: «Lucía lo rechazó a las 11:20» + **Asignar a otro conductor** o cargarlo de nuevo cambiando datos. **Terminado**: tabla estimado vs. real con precio (el `*` marca la descarga no medida), quién lo cerró, puntualidad en cada parada y **Ver remito**. Vencido o cancelado: el motivo y «Cargarlo de nuevo». Abajo, en cualquier estado, `PlataViaje` (precio pagado y mercadería). | `obtenerViaje`, `cancelarViaje`, `reasignarViaje`, `asignarRechazadoA`, `finalizarViaje`, `obtenerRemito`, `listarConductores` | editado, confirmado, rechazado, iniciado, estado_cambiado, finalizado, cancelado, vencido, cierre_habilitado, salida_detectada; en vivo `mapa:actualizar`, `eta:actualizar`, `alerta:desvio`, `ruta:recalculada` | Al abrir un viaje en curso usa `ultima_posicion` del detalle (`{ lat, lng, timestamp }` en ms, solo en curso; en staging desde el 21 dic); si no, la última que vio este celular (`services/ultimasPosiciones.js`; gana la más nueva). Con una de más de 2 min dice «Última ubicación de X: 14:32». Sin ninguna, el mapa muestra solo el recorrido (sin nota).
| `MasScreen` | Tarjeta de perfil (abre Mis datos) y listas agrupadas: «Viajes» (Series activas, Lugares guardados, Tus productos con FINANZAS, Exportar a Excel con VER_VIAJES → `HojaExportar`) y «Tu empresa» (Conductores con cuántos en ruta, Equipo, Datos de la empresa); Apariencia (Claro / Oscuro / Sistema), Cerrar sesión y el eslogan. | `listarConductores`, `listarLugares`, `listarSeries`, `listarMiembros` | — |
| `ConductoresScreen` | Diseño de celular (fase 5): barra «Conductores» con «+ Invitar» (permiso CHOFERES, abre `HojaInvitarConductor`), chips por tipo de vehículo, lista agrupada con avatar, `resumenVehiculos` y «En viaje» / «Libre»; «Códigos sin usar» con Revocar. | `listarConductores`, `listarInvitaciones`, `revocarInvitacion`, `crearInvitacion` | — |
| `ConductorScreen` | Ficha de un conductor: avatar, estado, «Datos» (teléfono que llama, vinculado desde, viajes por hacer), «Vehículos» con la patente Mercosur y **Desvincular** (permiso CHOFERES) con la vista previa del backend: cuántos viajes se cancelan y qué series se borran. | `listarConductores`, `previaDesvinculacion`, `desvincularConductor` | — |
| `InvitarScreen` | «Invitar a alguien» (MIEMBRO, solo el dueño: permisos con interruptores, por defecto ver viajes y estadísticas) o «Invitá a un conductor» (CHOFER). «Generar el código» → `TarjetaCodigo` mostrado **una única vez**, con Copiar y Compartir. | `crearInvitacion` | — |
| `LugaresScreen` / `LugarScreen` | Lista agrupada con «Agregar un lugar» y aviso verde del recién guardado (`params.guardado`). Alta: abre `HojaParada` y después «Ponele un nombre» (mini mapa, nombre único, tipo Depósito/Sucursal/…). Detalle: mapa, renombrar, cambiar dirección y borrar con confirmación. Cambiar un lugar no toca los viajes que ya lo usan. | `listarLugares`, `guardarLugar`, `borrarLugar` | — |
| `SeriesScreen` / `SerieScreen` | Viajes repetidos: frecuencia, recorrido, conductor, hasta cuándo y cuántos viajes quedan por hacer (`resumen_viajes`). Detalle con la regla, el recorrido, todos sus viajes y **Cancelar el viaje repetido** (no toca los viajes ya creados). Al crear una serie, avisa cuántos se crearon y cuántos se saltearon. | `listarSeries`, `obtenerSerie`, `cancelarSerie` | — |
| `EquipoScreen` | Barra «Equipo» con «+ Invitar» (dueño); miembros (vos primero, Dueño o sus permisos), códigos sin usar, «Tu empresa» (Datos de la empresa, Historial de permisos para el dueño) y **Salir de la empresa** (apagado para el dueño: primero transfiere). Con un backend sin permisos queda la hoja de roles vieja. | `listarMiembros`, `listarInvitaciones`, `revocarInvitacion`, `salirDeEmpresa` | — |
| `MiembroScreen` | Ficha de una persona para el dueño: permisos con interruptores que se guardan al tocar (vuelve atrás si falla), **Transferir la empresa** y **Sacar de la empresa**, cada uno con su hoja. | `cambiarPermisos`, `transferirEmpresa`, `eliminarMiembro` | — |
| `HistorialPermisosScreen` | Para el dueño: cada cambio de permisos en una línea («Le dio «Estadísticas» a Sofía», «Entró Diego, con …», «… pasó a ser el dueño») con quién y cuándo. | `historialPermisos` | — |
| `PerfilScreen` | Perfil de la empresa (fase 5; lo abren el avatar de Inicio y la tarjeta de Más): tus datos, tu empresa (CUIT, razón social, Factura, Plan con `textoPlan`), cuenta (email, cómo entrás, miembro desde, Tema), Cerrar sesión y Borrar la cuenta (el dueño con más miembros ve primero «Todavía no podés borrar tu cuenta»). | `cerrarSesion`, `BorrarCuenta` | — |
| `DatosEmpresaScreen` | Nombre, CUIT (con formato), razón social, dirección y Factura por defecto (selector «Sin factura A» / «Factura A» con ⓘ); editable solo por el dueño (los demás los ven fijos). | `obtenerOrganizacion`, `editarOrganizacion` | — |
| `FinanzasViajeScreen` | «Mercadería» de un viaje (permiso FINANZAS): selector Total / Por producto. Total: valor de venta y, opcional, lo que costó. Por producto: renglones del catálogo (chips «+ Caja de vino x6», nombre fijo) o escritos a mano (nombre, unidad), con cantidad (acepta decimales), venta y costo por unidad; hasta 200. Guardar reemplaza todo; «Borrar la mercadería» con hoja de confirmación. Los mensajes del backend salen con tildes («El renglón 2…»). | `guardarFinanzas`, `borrarFinanzas`, `listarProductos` | — |
| `PrecioPagadoScreen` | «Lo que le pagaste» (viaje finalizado, GESTIONAR_VIAJES, hasta 30 días): monto sin centavos, Incluye IVA, peajes aparte, medio de pago (chips) y comentario. El PUT reemplaza todo: los ayudantes que ya estaban se mandan igual. | `guardarPrecioPagado` | — |
| `ProductosScreen` | «Tus productos» (FINANZAS, desde Más): lista agrupada con precio de venta y costo por unidad; hoja para agregar o editar (nombre único, unidad, venta y costo; al editar, vaciar unidad o un precio lo borra: se manda `null`) y borrar (baja lógica). Suspendida: no deja agregar ni editar. | `listarProductos`, `guardarProducto`, `borrarProducto` | — |
| `MisDatosScreen` | «Tus datos»: nombre, apellido, DNI (fijo) y teléfono; Guardar se apaga si no cambiaste nada. Borrar la cuenta pasó al Perfil. | `editarPerfil` | — |

## 5. Flujos de punta a punta

### 5.1 Abrir la app
`App.js` carga fuentes → `RootNavigator` muestra `SplashScreen` → `AuthProvider` espera `onAuthStateChanged`
→ con sesión: `/login` + `/me` → `user` → el router elige el stack. Sin sesión: `AuthStack` (Login).

### 5.2 Login
`LoginScreen` → `loginEmail` (Firebase) → `onAuthStateChanged` → `cargarUsuario` → `user` → stack.
Con Google: `useGoogleLogin` → `id_token` → `loginGoogle` → mismo camino. 404 en `/login` → `errorSesion`.

### 5.3 Alta de empresa
`TipoCuenta` (rolEnAlta = CLIENTE) → `RegistroEmpresa` → `registroCliente` (Firebase + backend) → `refrescarUsuario` (entra directo, sin pasar por el login) → `user` con
`organizacion: null` → `OnboardingEmpresaStack` → `SinEmpresa` →
- `CrearEmpresa` → `crearOrganizacion` → `EmpresaRegistrada` → «Empezar» → `refrescarUsuario` → stack de empresa.
- `CodigoMiembro` → `canjearCodigo` → `refrescarUsuario` → stack de empresa.

### 5.4 Alta de conductor
`TipoCuenta` (rolEnAlta = CONDUCTOR, tema oscuro) → `RegistroConductor` → `LicenciaConductor` (solo datos) →
`VehiculoConductor`: `altaEnCurso = true` → `registroConductor` → `crearVehiculoPropio` → `CodigoConductor`
(opcional) → `ConductorListo` → `refrescarUsuario` + `altaEnCurso = false` → `ConductorStack`.

### 5.5 Viaje del conductor
```
ASIGNADO ─confirmar(vehículo)→ CONFIRMADO ─iniciar(lat,lng)→ CARGANDO ─salir→ EN_RUTA
EN_RUTA ─llegué(id_parada, lat,lng)→ DESCARGANDO ─salir→ EN_RUTA … ─salir en la última→ FINALIZADO
ASIGNADO ─rechazar→ RECHAZADO · sistema → VENCIDO · cualquiera no final → CANCELADO
```
`ViajesScreen` → `DetalleViajeScreen` (confirmar/rechazar) → `ViajeActivoScreen` (iniciar, paradas; el GPS se
comparte desde el 200 de `/iniciar`) → `ViajeTerminadoScreen`. Los errores del backend (fuera del radio, fuera de
la ventana) se muestran tal cual; ante un 409 se recarga el viaje.

### 5.6 Tiempo real
Evento del socket / reconexión / volver al frente → `useEnVivo` → `recargar()` → GET por REST → pantalla.
Además, cada pantalla recarga al enfocarse (`useFocusEffect`) y al tirar para abajo. Las únicas cosas que se pintan
directo desde el evento son las que **solo** existen por socket: la posición (`mapa:actualizar`), la llegada estimada
(`eta:actualizar`), el aviso de desvío y la ruta recalculada.

### 5.7 Nuevo viaje de la empresa
`AsignarViaje` paso 1 (recorrido, acceso y pisos) → 2 (vehículo con precio por tipo) → 3 (conductor) → 4 (día y hora, o días y hora si es serie) → 5
(motivo e indicaciones, obligatorios) → Revisar: `estimarViaje` → precio y horas del backend →
- una vez: `crearViaje` → `viaje:asignado` al conductor → `Viaje` (ASIGNADO).
- se repite: `crearSerie` (todos los viajes de hasta 30 días de una vez; el conductor recibe **un** `serie:asignada`)
  → `Serie` con cuántos se crearon y cuántos se saltearon.

### 5.8 Seguir y resolver un viaje
```
ASIGNADO ──editar / reasignar──► ASIGNADO   (si estaba CONFIRMADO, el conductor reconfirma)
ASIGNADO / CONFIRMADO / en curso ──cancelar(motivo)──► CANCELADO
RECHAZADO ──«Asignar a otro»──► viaje NUEVO con los mismos datos (el rechazado queda como está)
en curso, llegó a la última y no tocó «Salir» ──finalizar──► FINALIZADO (cerrado_por ORGANIZACION)
FINALIZADO ──► estimado vs. real + remito
```
`Viaje` reacciona a los eventos del viaje (refetch) y a los de seguimiento (posición, llegada, desvío). Un 409
(carrera con el conductor) se muestra tal cual y la pantalla recarga.

### 5.9 Alertas
`EmpresaContext` deriva «Para resolver» de la lista de viajes (REST). «Últimas» es el historial del backend
(`GET …/alertas`, de a 30, «Ver alertas anteriores» pide la página siguiente) más `alerta:nueva` en vivo, mezclado con
los avisos que el backend no guarda (confirmaciones, entregas, salidas por GPS, salidas tarde), que viven en memoria.
Al salir de la pestaña se marcan todas como vistas (`PATCH …/alertas/vistas`, por usuario). El contador de la pestaña
es `contadorAlertas`: lo pendiente más lo no visto, sin contar dos veces rechazos, cierres y por vencer. Resolver (reasignar, asignar a otro, finalizar) recarga la lista y
la alerta desaparece sola.

## 6. Endpoints y eventos que usa la app

| Método y ruta | Servicio | Desde |
|---|---|---|
| `POST /api/auth/login` | `AuthContext.cargarUsuario` | toda sesión |
| `GET /api/auth/me` | `auth.obtenerPerfil` | toda sesión, `refrescarUsuario` |
| `POST /api/auth/registro-cliente` | `auth.registroCliente` | RegistroEmpresa |
| `POST /api/auth/registro-conductor` | `auth.registroConductor` | VehiculoConductor |
| `POST /api/organizaciones` | `organizaciones.crearOrganizacion` | CrearEmpresa |
| `POST /api/invitaciones/canjear` | `organizaciones.canjearCodigo` | CodigoMiembro, CodigoConductor, SumarEmpresa |
| `POST /api/conductores/mis-vehiculos` | `vehiculos.crearVehiculoPropio` | VehiculoConductor, NuevoVehiculo |
| `GET /api/conductores/mis-vehiculos` | `viajesConductor.misVehiculos` | DetalleViaje, Perfil |
| `GET /api/choferes/viajes` | `listarViajes` | Viajes, Historial |
| `GET /api/choferes/viajes/:id` | `obtenerViaje` | Detalle, Activo, Terminado |
| `POST /api/choferes/viajes/:id/confirmar` | `confirmarViaje` | Detalle |
| `POST /api/choferes/viajes/:id/rechazar` | `rechazarViaje` | Detalle |
| `POST /api/choferes/viajes/:id/cancelar` | `cancelarViaje` | Activo |
| `POST /api/choferes/viajes/:id/iniciar` | `iniciarViaje` | Activo |
| `POST /api/choferes/viajes/:id/salir` | `salirDeParada` | Activo |
| `POST /api/viajes/:id/confirmar-parada` | `confirmarLlegada` | Activo |
| `GET /api/choferes/mis-organizaciones` | `misOrganizaciones` | Perfil |
| `DELETE /api/choferes/mis-organizaciones/:id` | `desvincularme` | EmpresaConductor |
| `GET /api/organizaciones/:id/viajes?grupo=` | `viajesEmpresa.listarViajes` | EmpresaContext, Viajes |
| `GET /api/organizaciones/:id/viajes/:idViaje` | `obtenerViaje` | Viaje, salida tarde en EmpresaContext |
| `POST /api/organizaciones/:id/viajes/estimar-precio` | `estimarViaje` | AsignarViaje (un pedido por tipo de vehículo) (revisar) |
| `POST /api/organizaciones/:id/viajes` | `crearViaje`, `asignarRechazadoA` | AsignarViaje, Viaje, Alertas |
| `PUT /api/organizaciones/:id/viajes/:idViaje` | `editarViaje` | AsignarViaje (editar) |
| `POST …/viajes/:idViaje/reasignar` | `reasignarViaje` | Viaje, Alertas |
| `POST …/viajes/:idViaje/cancelar` | `cancelarViaje` | Viaje |
| `POST …/viajes/:idViaje/finalizar` | `finalizarViaje` | Viaje, Alertas |
| `GET …/viajes/:idViaje/remito` | `obtenerRemito` | Viaje (si el detalle no trae `remito_url`) |
| `POST / GET /api/organizaciones/:id/series`, `GET …/series/:idSerie`, `POST …/series/:idSerie/cancelar` | `crearSerie`, `listarSeries`, `obtenerSerie`, `cancelarSerie` | AsignarViaje, Viajes, Más, Series, Serie, Conductor |
| `GET / PUT /api/organizaciones/:id` | `empresa.obtenerOrganizacion`, `editarOrganizacion` | DatosEmpresa |
| `GET …/miembros`, `DELETE …/miembros/:idUsuario`, `POST …/salir` | `listarMiembros`, `eliminarMiembro`, `salirDeEmpresa` | Equipo, Miembro, Más |
| `PUT …/miembros/:idUsuario/permisos`, `POST …/transferir` | `cambiarPermisos`, `transferirEmpresa` | Miembro (solo el dueño) |
| `PUT …/miembros/:idUsuario/rol` | `cambiarRol` | Equipo, solo con un backend sin permisos (en develop da 404) |
| `POST / GET …/invitaciones`, `DELETE …/invitaciones/:idInv` | `crearInvitacion`, `listarInvitaciones`, `revocarInvitacion` | Invitar, Conductores, Equipo |
| `GET …/choferes`, `DELETE …/choferes/:idConductor` | `listarConductores`, `desvincularConductor` | AsignarViaje, Conductores, Conductor, Más, hojas de conductor |
| `GET …/choferes/:idConductor/desvinculacion` | `previaDesvinculacion` | Conductor |
| `GET /api/choferes/mis-organizaciones/:id/desvinculacion` | `previaDesvincularme` | EmpresaConductor |
| `GET / POST …/lugares`, `PUT / DELETE …/lugares/:idLugar` | `listarLugares`, `guardarLugar`, `borrarLugar` | AsignarViaje, Lugares, Lugar, Más |
| `PUT /api/auth/perfil` | `editarPerfil` | MisDatos |
| `GET /api/config` | `configPublica.cargarConfigPublica` | App (al abrir y al volver a primer plano) |
| `POST / DELETE /api/auth/push-token` | `push.registrarPush`, `quitarPush` | AuthContext (abrir y cerrar sesión) |
| `DELETE /api/auth/cuenta` | `auth.borrarCuenta` | BorrarCuenta (Perfil del conductor, Mis datos) |
| `POST /api/auth/registro-cliente` / `-conductor` con el token de Google | `registroCliente` / `registroConductor` con `conToken` | alta después de `USUARIO_NO_REGISTRADO` |
| `GET …/alertas`, `PATCH …/alertas/vistas` | `empresa.listarAlertas`, `marcarAlertasVistas` | EmpresaContext, Alertas |

| Evento | Dirección | Dónde |
|---|---|---|
| `viaje:asignado`, `serie:asignada` | servidor → conductor | ViajesScreen |
| `viaje:editado`, `viaje:desasignado`, `viaje:cancelado`, `viaje:vencido` | servidor → conductor | Viajes, Detalle, Activo |
| `viaje:finalizado` (la empresa lo cerró o se cerró solo), `parada:salida_detectada` | servidor → conductor | Activo |
| `conductor:ubicacion` `{ id_viaje, lat, lng, timestamp }` | conductor → servidor | useGpsViaje / locationTask |
| `viaje:asignado`, `viaje:desasignado`, `viaje:editado`, `viaje:confirmado`, `viaje:rechazado`, `viaje:iniciado`, `viaje:estado_cambiado`, `viaje:finalizado`, `viaje:cancelado`, `viaje:vencido`, `viaje:cierre_habilitado`, `serie:asignada` | servidor → sala `organizacion:{id}` | EmpresaContext (refetch + alertas), Viajes, Viaje |
| `mapa:actualizar`, `eta:actualizar`, `alerta:desvio`, `alerta:parada`, `ruta:recalculada`, `parada:salida_detectada` | servidor → empresa | Viaje (seguimiento), Inicio (llegada), EmpresaContext («Hoy») |
| `eta:actualizar`, `alerta:desvio`, `ruta:recalculada`, `viaje:por_vencer` | servidor → conductor (sala personal) | Activo: «Llegás en ~N min», aviso de desvío, ruta nueva en el mapa, aviso de vencimiento |
| `alerta:nueva`, `viaje:por_vencer` | servidor → empresa | EmpresaContext (historial de alertas, refetch) |
| `organizacion:suscripcion_actualizada` `{ id_organizacion, suscripcion }` | servidor → sala de viajes de la empresa | EmpresaContext (pisa la suscripción y vuelve a pedir `/me`) |
| `organizacion:permisos_actualizados` `{ id_organizacion, es_dueno, permisos }` o `{ miembro: false }` | servidor → la persona afectada | EmpresaContext (vuelve a pedir `/me`). Sin `VER_VIAJES` el backend deja de mandarle los eventos de viajes. |

## 7. Reglas para escribir código nuevo

- **Colores:** nunca un hexadecimal en una pantalla. `const s = useThemedStyles(createStyles)` con
  `createStyles = (c) => StyleSheet.create({...})`. Probar en claro y en oscuro.
- **Componentes:** primero `components/ui` y `components/viaje`; un estilo nuevo solo si no existe la pieza.
- **Red:** solo desde `services/`, con su rama `DEV_MODE`. Las pantallas no importan axios.
- **Errores:** `mensajeDeError(err, 'texto por defecto')`; mostrar el del backend tal cual cuando es una validación.
- **Tiempo real:** `useEnVivo(EVENTOS, cargar)`; nunca pintar con el contenido del evento.
- **Nada de cálculos de negocio:** si hace falta un número (precio, distancia, ETA), lo trae el backend.
- **Textos:** voseo, «empresa» y «conductor» en lo visible, formatos es-AR, «A confirmar» para lo que falta.
- **El conductor no ve precios.** La empresa sí: `pesos()` de `utils/dinero.js`, solo en `components/empresa` y `screens/empresa`.
- **Documentación:** actualizar este archivo, `PROGRESO.md` y, si corresponde, `ISSUES.md` en el mismo commit.

## 8. Código heredado del marketplace

La versión anterior de la app (fleteros que aceptaban ofertas, gerentes de empresas de transporte). Desde el 15 nov
2026 está **guardada fuera de `src/`, en `legacy/marketplace/`** (decisión del dueño: guardarla, no borrarla). Metro solo
empaqueta lo que se importa, así que no entra en la app. Conserva las rutas originales (`legacy/marketplace/src/...`)
para volver a ponerla con `git mv`; ver `legacy/marketplace/LEEME.md`. `RootNavigator` ya no monta `FleteroStack` ni
`GerenteStack`: esos roles ven «Acceso no disponible».

- `screens/cliente/`, `screens/fletero/`, `screens/gerente/`, `screens/auth/_marketplace/`
- `navigation/ClienteStack.js`, `FleteroStack.js`, `GerenteStack.js`
- `hooks/useMiEmpresa.js`, `utils/format.js`, `utils/vehiculo.js`, `components/LocationPickerModal.js`

Siguen en `src/` porque los usa la app nueva: `src/mocks/` (Firebase nativo para web), `MapViewWrapper`, `Isotipo`,
`SelectorApariencia`, `tasks/locationTask`. `services/auth.js` conserva `registroGerente` sin uso.

## 9. Cómo se cumple el plan, fase por fase

El plan es `docs/PLAN_MOBILE_PYME.md` (pivot a «la empresa asigna, el conductor confirma»). Acá, cada ítem del plan
con los archivos que lo resuelven, qué hace cada uno y cómo se verificó. Estado: ✅ hecho · ⚠️ hecho con un desvío
explicado · ⏳ queda para la fase 4 o depende del backend.

**Cómo se verificó cada fase.** Prototipo HTML aprobado por el dueño antes de programar (`prototype/fleter-mobile-fase1-auth.html`,
`…fase2-conductor.html`, `…fase3-empresa.html`). Después, la app corriendo en Expo web (390×844) en modo
desarrollo, recorrida de punta a punta con Playwright en **claro y oscuro**, sin errores de consola. El contrato del
backend se probó aparte contra staging con `scripts/api-tests/` (identidad 109/109, viaje interno 148/148, lugares
y series 113/113; ver `PROGRESO.md`). En DEV la app no toca el backend: cada servicio tiene su `if (DEV_MODE)` con
datos de ejemplo (`viajesConductor.js`, `mockEmpresa.js`) que imitan las respuestas de `API.md`.

### 9.1 Principios y reglas fijas del plan

| Regla del plan | Cómo se cumple en el código |
|---|---|
| Dos tipos de cuenta: `CLIENTE` (empresa, `RESPONSABLE` o `MIEMBRO`) y `CONDUCTOR` | `RootNavigator.Stacks()` elige `OnboardingEmpresaStack` / `PymeStack` / `ConductorStack` según `user.rol` y `user.organizacion`. El rol dentro de la empresa sale de `user.organizacion.rol` → `EmpresaContext.esResponsable`, que decide qué ve cada uno (invitar miembros, editar la empresa, roles). |
| Vocabulario: «empresa» y «conductor», voseo, formatos es-AR | Textos de todas las pantallas nuevas; «PyME» y «chofer» solo en nombres internos y en la API. Formatos en `utils/fechas.js` (14:30, mié 22 oct), `utils/dinero.js` ($12.500), `utils/formularios.js` (AE 421 KL, CUIT 30-71234567-1, código XXXXX-XXXXX). `mensajeDeError` traduce errores a voseo. |
| El mobile no calcula nada | Precio, distancia, tiempos, hora de cada parada, ventana, vencimiento, cierre y puntualidad (`diferencia_min`) vienen del backend. Lo único que la app hace con números es mostrar: sumar los precios del día que ya dio el backend (Inicio), contar viajes de una serie **antes** de crearla (`contarViajes`, solo un aviso: el número real vuelve en la respuesta) y marcar en ámbar una salida tarde comparando dos horas que dio el backend. |
| Refetch por REST al reconectar y al volver a primer plano | `hooks/useEnVivo.js` (eventos + `reconnect` + `AppState`), usado por las pantallas del conductor, `ViajesScreen` de la empresa, `ViajeScreen` y `EmpresaContext`. El socket solo avisa; la pantalla vuelve a pedir. |
| Radio de 50 m nunca hardcodeado | La app manda la posición (`iniciarViaje`, `confirmarLlegada`) y muestra el error del backend tal cual; no hay ninguna distancia en el código. |
| Regla de los 9 datos en toda card de viaje | `components/viaje/TarjetaViaje.js` (conductor, sin precio) y `components/empresa/TarjetaViajeEmpresa.js` (empresa, con precio): fecha y hora, origen, paradas, destino, condiciones, distancia, tiempo, precio (solo empresa) y estado; nada se trunca y lo que falta dice «A confirmar». |
| El conductor nunca ve el precio | `TarjetaViaje`, `DatosViaje.datosBasicos`, `ViajeTerminadoScreen` no lo muestran; `pesos()` solo se importa en `components/empresa` y `screens/empresa`. |
| Solo el sistema Fleter, claro y oscuro, sin colores fijos | Todo color sale de `theme.js` vía `useThemedStyles`; `grep` de hexadecimales en `screens/empresa`, `components/empresa` y el kit nuevo da cero. Defaults: empresa claro, conductor oscuro (`ThemeContext`); conmutable en Perfil / Más → Apariencia. |
| Notas informativas en gris | `Nota` sin tipo = neutra (gris); ámbar solo para avisos, rojo para errores, verde para éxito. |

### 9.2 Fase 0 — Base

| # | Ítem del plan | Cómo se cumple | Estado |
|---|---|---|---|
| 0.1 | Mergear la rama del pivot (docs, prototipo, pruebas de API) | Commit `08c3214`: entran `docs/PIVOT_EMPRESA_BACKEND.md`, el prototipo del panel de empresa y `scripts/api-tests/` (`organizaciones.mjs`, después `viajes.mjs` y `series.mjs`), que corren contra **staging**, nunca producción. | ✅ |
| 0.2 | Reescribir `CLAUDE.md` y `PLAN_DESARROLLO.md` con el modelo nuevo | `CLAUDE.md` tiene el modelo nuevo: sistema Fleter y decisiones del dueño, «empresa»/«conductor», el conductor sin precios, contrato en `develop`, pruebas en staging, reglas de `PROGRESO.md` y de este documento. `PLAN_DESARROLLO.md` **no** se reescribió: su lugar lo ocupan `docs/PLAN_MOBILE_PYME.md` (este plan) y `docs/CAMBIO_DE_ENFOQUE.md` (por qué se cambió de enfoque). | ⚠️ |
| 0.3 | Kit compartido: `Pantalla`, `Boton`, `Campo`, `CodigoInvitacion`, `ChipEstado`, `CardViaje`, `FilaParada`, `Vacio`, `ErrorBanner` | `components/ui/`: `Pantalla`, `Boton`, `Campo`, `CampoCodigo` (= CodigoInvitacion), `Opcion`, `HojaInferior`, `HojaCalendario`, `HojaHora`, `IsotipoAnimado`, `Texto` (Titulo, Bajada, Meta, Etiqueta, Enlace), `Varios` (Nota, Chip, Pasos, Pastilla…) y `Listas` (Lista, Fila, Avatar, Seccion, **Vacio**, Filtros). `components/viaje/`: `ChipEstado` (los 9 estados en 5 familias), `TarjetaViaje` (= CardViaje), `Recorrido` (= FilaParada), `DatosViaje`, `MapaRecorrido`. `ErrorBanner` es `Nota tipo="error"` (misma pieza para todos los tonos). | ✅ |
| 0.4 | Servicios por dominio + hook de eventos en vivo | `services/organizaciones.js` (crear empresa, canjear código), `empresa.js` (organización, miembros, **invitaciones**, conductores, **lugares**, perfil), `viajesEmpresa.js` (= viajesPyme, más **series**), `viajesConductor.js`, `vehiculos.js`, `direcciones.js` (Places). Lugares y series quedaron dentro de `empresa.js` y `viajesEmpresa.js` en vez de archivos sueltos: son pocas funciones y siempre cuelgan de la organización. Hook `useEnVivo` (= useEventosEnVivo). | ✅ |
| 0.5 | Navegación `AuthStack` → onboarding → `PymeStack` \| `ConductorStack` | `navigation/RootNavigator.js` + `AuthStack.js` + `OnboardingEmpresaStack.js` + `PymeStack.js` (fase 3) + `ConductorStack.js` (fase 2). El router elige por sesión; no hay navegación manual entre zonas. | ✅ |
| 0.6 | Marketplace apagado detrás de flags y archivado en `src/screens/_marketplace/` | No hay flags `MARKETPLACE_HABILITADO` / `CALIFICACIONES_HABILITADAS` en el mobile: el código viejo simplemente **no se monta** (el router no lo alcanza con los roles nuevos) y sigue en sus carpetas (`screens/cliente`, `fletero`, `gerente`, `auth/_marketplace`). Borrarlo es decisión del dueño (fase 4). | ⚠️ |

### 9.3 Fase 1 — Entrada y alta

| # | Pantalla del plan | Archivos y qué hacen | Estado |
|---|---|---|---|
| 1.1 | Splash / carga de sesión | `screens/auth/SplashScreen.js` (naranja, isotipo que se estiba con `IsotipoAnimado`) + `RootNavigator` (espera animación **y** sesión) + `AuthContext` (`onAuthStateChanged` → `/login` + `/me`). | ✅ |
| 1.2 | Login (email + Google, recuperar contraseña) | `LoginScreen.js` (`auth.loginEmail`, `google.useGoogleLogin`; muestra `errorSesion` de una cuenta de Google sin registro), `RecuperarContrasenaScreen.js` (link y reenvío a los 60 s). Google necesita los client IDs en `.env` (pendiente de configuración, avisa en pantalla). | ✅ |
| 1.3 | Elegir tipo de cuenta | `TipoCuentaScreen.js`: Empresa o Conductor; guarda `rolEnAlta`, que pone el alta del conductor en oscuro. | ✅ |
| 1.4 | Registro de empresa (usuario `CLIENTE`) | `RegistroEmpresaScreen.js` + `CamposPersonales.js` + `useDatosPersonales.js` → `auth.registroCliente` (Firebase + backend con el token). Errores de email/DNI en su campo. | ✅ |
| 1.5 | Registro de conductor (+ primer vehículo y condiciones) | `RegistroConductorScreen` → `LicenciaConductorScreen` (vencimiento con `HojaCalendario`) → `VehiculoConductorScreen` (crea la cuenta y el vehículo con `FormVehiculo`; `altaEnCurso` deja el alta montada). Se puede saltear el vehículo. | ✅ |
| 1.6 | Empresa sin organización: crear o unirse con código | `screens/onboarding/`: `SinEmpresaScreen` («¿Tu empresa ya usa Fleter?»), `CrearEmpresaScreen` (CUIT validado → `crearOrganizacion`), `CodigoMiembroScreen` (`canjearCodigo` + `refrescarUsuario`), `EmpresaRegistradaScreen` (cierre con próximos pasos). | ✅ |
| 1.7 | Conductor: canjear código de una empresa (opcional) | `CodigoConductorScreen` (después de crear la cuenta) → `ConductorListoScreen`. Más tarde, desde Perfil → `SumarEmpresaScreen`. | ✅ |

### 9.4 Fase 2 — Conductor (pestañas Viajes, Historial, Perfil)

| # | Pantalla del plan | Archivos y qué hacen | Estado |
|---|---|---|---|
| 2.1 | Mis viajes: hoy / próximos, avisos de `VENCIDO` | `screens/conductor/ViajesScreen.js`: viaje en curso fijo arriba, «Para confirmar», «Hoy», «Próximos», estado vacío; en vez de agrupar por empresa, cada card dice de qué empresa es (así lo muestra el prototipo aprobado de la fase 2). Refresca con `viaje:asignado`, `serie:asignada`, editado, desasignado, cancelado, vencido. Los vencidos quedan en Historial con su filtro y su motivo. | ⚠️ |
| 2.2 | Detalle + Confirmar (elegir vehículo) / Rechazar | `DetalleViajeScreen.js`: hoja con los vehículos (sirve cualquiera: los viajes de PyME no tienen condiciones; con uno solo confirma directo); muestra las indicaciones de la empresa → `confirmarViaje(id, idVehiculo)`; rechazar con confirmación → `rechazarViaje`. | ✅ |
| 2.3 | Viaje activo: iniciar en el origen, parada por parada, GPS en 2º plano, ETA, desvíos | `ViajeActivoScreen.js` (Iniciar → Salir de la parada → Llegué, una acción grande por momento; «Cómo llegar»; cancelar antes de iniciar) + `hooks/useGpsViaje.js` (permiso explicado, `conductor:ubicacion` cada 15 s solo después del 200 de `/iniciar`) + `tasks/locationTask.js` (servicio en primer plano de Android). ETA y desvíos **no** llegan al conductor: el backend se los manda solo a la empresa (ISSUES.md #3). | ⚠️ |
| 2.4 | Viaje finalizado: estimado vs. real + remito | `ViajeTerminadoScreen.js`: manejo, carga y descarga, distancia y total, estimado contra real, y «Ver remito». Sin precio. | ✅ |
| 2.5 | Historial | `HistorialScreen.js`: viajes finales por mes, filtros Todos / Entregados / Cancelados / Vencidos, motivo en la fila. | ✅ |
| 2.6 | Perfil: datos, vehículos, Mis empresas (canjear / desvincularme), apariencia | `PerfilScreen.js` + `EmpresaConductorScreen.js` (desvincularse con la vista previa del backend; con un viaje en curso no deja, ISSUES.md #1 resuelto en develop) + `SumarEmpresaScreen.js` + `NuevoVehiculoScreen.js` (`FormVehiculo`) + `SelectorApariencia`. | ✅ |

### 9.5 Fase 3 — Empresa

Pestañas: el plan decía Inicio, Viajes, Nuevo, Conductores, Más. En la revisión del prototipo el dueño eligió
**Inicio, Viajes, Nuevo, Alertas, Más**: lo que pide una acción va a una pestaña propia con contador, y Conductores
pasa a encabezar Más (invitar también queda a mano desde Nuevo viaje). Así quedó programado (`PymeStack.js`). ⚠️

| # | Pantalla del plan | Archivos y qué hacen | Estado |
|---|---|---|---|
| 3.1 | Inicio: en curso ahora, próximos de hoy, sin confirmar / por vencer, alertas | `screens/empresa/InicioScreen.js`: tres números del día, «En curso» con `TablaParadas` (estimado y real por parada, próxima resaltada con la llegada de `eta:actualizar`, llegada tarde en ámbar), «Próximos de hoy» (los sin confirmar llevan su estado ámbar), «Terminados hoy». Las alertas viven en `AlertasScreen.js` + `context/EmpresaContext.js` (rechazados, por vencer y cierre habilitado con la acción a un toque; desvíos, salidas tarde, entregas y confirmaciones del día). | ✅ |
| 3.2 | Nuevo viaje: lugares guardados, hasta 10 paradas, fecha/hora, motivo e indicaciones (antes condiciones; cambio pedido al backend el 20-10-2026), conductor + precio estimado; «repetir» → serie | `NuevoViajeScreen.js` (4 pasos + revisión) con `components/empresa/HojaParada.js` (Places vía `services/direcciones.js` + lugares guardados), `HojaCalendario`, `HojaHora`, `ListaConductores` (los que no tienen vehículo, apagados). Precio, rango y horas de `estimarViaje` (`estimar-precio`, precio v2). Crea con `crearViaje` o, si se repite, `crearSerie` (todas las frecuencias del backend, máx. 30 días). | ✅ |
| 3.3 | Seguimiento en vivo: mapa, ETA, timeline por parada, estimado vs. real, remito | `ViajeScreen.js` en curso: `MapaRecorrido` con la posición de `mapa:actualizar` y la ruta de `ruta:recalculada`, aviso de `alerta:desvio`, «Llega a … a las …» con `eta:actualizar`, recorrido con horas reales, salida tarde y puntualidad (`diferencia_min`). Terminado: tabla estimado vs. real con precio, quién lo cerró y «Ver remito» (`remito_url` u `obtenerRemito`). | ✅ |
| 3.4 | Editar / reasignar / cancelar (y alcance en series) | Editar: `AsignarViajeScreen` con `params.editar` → `editarViaje` (avisa si el conductor tiene que reconfirmar). Reasignar: `HojaConductor` → `reasignarViaje`. Cancelar: hoja con motivo → `cancelarViaje`, también en curso, con el texto que explica qué pasa. Rechazado: `asignarRechazadoA` (viaje nuevo con los mismos datos, porque el backend no reasigna un rechazado). Extra de la Tarea 5: `finalizarViaje` cuando el conductor no tocó «Salir». Series: el contrato edita, reasigna y cancela **uno por uno** los viajes de una serie; la serie entera solo se cancela (`SerieScreen`). | ✅ |
| 3.5 | Viajes: lista con filtros | `ViajesScreen.js` (empresa): por día, filtros Activos / En curso / Terminados (`grupo=activos|en_curso|historial`; Terminados incluye entregados, rechazados, vencidos y cancelados, cada uno con su motivo en la card), marca de la serie en cada viaje repetido. | ✅ |
| 3.6 | Conductores: lista, invitar (código una vez + compartir), desvincular con vista previa | `ConductoresScreen.js` (con su vehículo y si están en ruta; invitaciones pendientes con Revocar), `InvitarScreen.js` (código grande, vence, Copiar, Compartir; «no lo vas a poder ver de nuevo»), `ConductorScreen.js` (Llamar, vehículos, viajes por hacer, **Desvincular** con la cuenta de lo que se cancela antes de confirmar). La vista previa la da el backend (`previaDesvinculacion`) y con un viaje en curso no deja (409); contra un backend sin vista previa, sale de los viajes y series que la app ya tiene. | ✅ |
| 3.7 | Lugares guardados (CRUD) | `LugaresScreen.js` + `LugarScreen.js` (nombre único, dirección con `HojaParada`, borrar con confirmación) → `listarLugares`, `guardarLugar`, `borrarLugar`. En Nuevo viaje aparecen como chips y la parada se manda como `{ id_lugar }`. | ✅ |
| 3.8 | Series (lista, detalle, cancelar) | `SeriesScreen.js` (frecuencia, recorrido, conductor, hasta cuándo, cuántos viajes quedan con `resumen_viajes`) + `SerieScreen.js` (regla, recorrido, todos sus viajes, cancelar; al crearla avisa cuántos se crearon y salteados). | ✅ |
| 3.9 | Equipo: miembros, roles, invitar miembro (solo responsable), salir | Desde el 16 nov, con el sistema de dueño y permisos: `EquipoScreen.js` (dueño o resumen de permisos, invitaciones con Revocar), `MiembroScreen.js` (permisos, pasar la empresa, sacar), `InvitarScreen` con permisos. El dueño no se puede ir sin pasar la empresa. Contra un backend sin permisos queda lo viejo (roles). | ✅ |
| 3.10 | Perfil + datos de la empresa + apariencia | `MasScreen.js` (empresa, accesos, Apariencia, Cerrar sesión), `DatosEmpresaScreen.js` (`editarOrganizacion`, solo responsable), `MisDatosScreen.js` (`PUT /api/auth/perfil`). | ✅ |

Piezas nuevas que sostienen la fase 3: `context/EmpresaContext.js`, `navigation/PymeStack.js`,
`services/viajesEmpresa.js`, `services/empresa.js`, `services/mockEmpresa.js`, `services/direcciones.js`,
`components/empresa/*` (TarjetaViajeEmpresa, TablaParadas, HojaConductor, HojaParada), `components/ui/Listas.js`,
`components/ui/HojaHora.js`, `utils/dinero.js`, `utils/series.js` y `motivoFinalEmpresa` en `utils/estados.js`.

### 9.6 Fase 4 — Cierre (en curso: hecho lo que no depende del backend)

| Ítem | Qué se hizo o qué falta, y de quién depende | Estado |
|---|---|---|
| Ponerse al día con `develop` (Tareas 5 y 6, pedido del 20-10) | Motivo e indicaciones obligatorios y sin condiciones (`NuevoViajeScreen`, `viajesEmpresa`, `HojaConductor`, `DetalleViajeScreen`, tarjetas y detalles); conductor: aviso de salida detectada por GPS, hora de cierre automático, `viaje:finalizado` lo lleva al resumen y el resumen dice quién cerró (`ViajeActivoScreen`, `ViajeTerminadoScreen`); reintento manual del socket ante rechazos del handshake (`services/socket.js`); errores `403`/`409`/`429`/`503` (`utils/errores.js`). | ✅ |
| App contra staging | `scripts/api-tests/mobile.mjs` hace los mismos pedidos que la app (alta, empresa, conductor, viaje con motivo, serie, socket, recorrido entero hasta el remito y `cerrado_por`): **41/41 contra staging** (`version 11d2f80`, 11 nov 2026). Falta abrir la app compilada con `EXPO_PUBLIC_DEV_MODE=false`: necesita el `.env` de Firebase web. | ✅ / ⏳ `.env` |
| Accesibilidad | Revisados los botones del kit y de las pantallas nuevas: todos con `accessibilityRole`, etiqueta y estado; área táctil de 44 px. Falta probar con TalkBack/VoiceOver en un teléfono. | ✅ / ⏳ dispositivo |
| Push notifications | El backend todavía no integra FCM (ISSUES.md #2, `docs/PEDIDOS_BACKEND.md`). | ⏳ backend |
| Remito con foto | El backend no lo definió. | ⏳ backend |
| Desvincular con vista previa / bloqueo en curso | Hecho en develop: vista previa del backend y 409 con un viaje en curso, los dos lados (ISSUES.md #1). Falta pasarlo a producción. | ✅ develop |
| Historial de alertas | Sin endpoint, las alertas del día viven en memoria (ISSUES.md #4). | ⏳ backend |
| Pruebas en dispositivo físico (GPS en 2º plano, mapas, Places) | Requiere build nativa; en web los mapas son un recuadro. | ⏳ dispositivo |
| Limpieza del marketplace y `DEV_MODE` apagado por defecto | Marketplace guardado en `legacy/marketplace/` (§8); `DEV_MODE` solo con `=true`; sesión guardada en el llavero (`persistenciaSesion.js`). | ✅ |

## 10. Registro de cambios de este documento

| Fecha | Cambio |
|---|---|
| 10 dic 2026 | `app.json`: `android.package` y `ios.bundleIdentifier` pasan a `ar.com.fleter` (la app de Play Console ya tenía fijado ese paquete). Proyecto de EAS `@suavesuavitel/fleter-mobile` (`extra.eas.projectId`, `owner`). |
| 09 dic 2026 | `app.config.js` nuevo: toma `app.json` y pone la key de Google Maps de `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` (`.env.*.local` o variables de EAS) en iOS y Android; sin la variable queda la de `app.json`. |
| 09 dic 2026 | Suscripción de la empresa: `utils/suscripcion.js`, `components/empresa/AvisoSuscripcion.js`, `suscripcion` / `suspendida` en `EmpresaContext`, evento `organizacion:suscripcion_actualizada`, interceptor de `403 PYME_SUSPENDIDA` en `api.js`; botones de cargar, editar y reasignar grises con el motivo en Inicio, Viaje, Series, Lugares y Lugar; Nuevo viaje con pantalla de cuenta suspendida. Kit: `Boton` con `motivo` (el gris explica por qué; Nuevo viaje y Lugar dicen qué falta), `Campo` se sacude al aparecer el error, `sacudon.js` nuevo. Dependencia `expo-haptics`. |
| 02 dic 2026 | Ícono, ícono adaptable y splash nuevos con el isotipo de Fleter (`assets/icon.png`, `adaptive-icon.png`, `splash-icon.png`; reemplazan los de ejemplo de Expo). Carpeta `store/` con la guía de Play Console (`PLAY_STORE.md`), ícono 512, gráfico destacado y capturas. |
| 02 dic 2026 | `eas.json` nuevo (perfiles `preview` = APK interno y `production` = AAB para Play Store, versión remota con `autoIncrement`, backend de producción y `DEV_MODE` apagado; `submit` a la pista interna). Las claves de Firebase y Google van como variables de entorno de EAS, no en el repo. `app.json`: nombre visible «Fleter». |
| 30 nov 2026 | `app.json`: `android.package` y `ios.bundleIdentifier` pasan a `com.fleter.app` (Firebase de fleter-staging registra las apps con ese identificador). |
| 29 nov 2026 | Al día con el backend `develop` del 27 nov: `configPublica.js`, `push.js`, `components/BorrarCuenta.js`; `utils/ventana.js` usa `ventana_inicio_desde` / `_hasta`; historial de alertas en `EmpresaContext` y Alertas; ETA, desvío y ruta recalculada en el viaje activo del conductor; alta con Google por token (`registroToken` en `AuthContext`; el Login pasa solo a TipoCuenta). Dependencias `expo-notifications`, `expo-device`, `expo-constants`. |
| 27 oct 2026 | Versión inicial: fases 0, 1 y 2 completas, archivo por archivo. |
| 29 oct 2026 | Fase 3 (en curso): utilidades `dinero.js` y `series.js`. |
| 29 oct 2026 | Fase 3 completa: `PymeStack`, `EmpresaContext`, servicios de empresa (`viajesEmpresa`, `empresa`, `mockEmpresa`, `direcciones`), `components/empresa/`, `Listas` y `HojaHora` en el kit, 16 pantallas en `screens/empresa/`, flujos 5.7 a 5.9, endpoints y eventos de la empresa. Sección 9 nueva: cómo se cumple el plan, fase por fase y archivo por archivo. |
| 16 nov 2026 | `HojaParada` pasa a pantalla completa con X para cerrar y «Usar esta dirección» para confirmar (en iPhone la hoja seguía quedando abajo, tapada por el teclado). |
| 16 nov 2026 | `HojaInferior` suma `alta` y `cerrarConFondo`; `HojaParada` los usa, con «Buscar» en el teclado y botón «Cancelar» (la caja de búsqueda se veía recortada y tocar afuera cerraba la hoja). |
| 16 nov 2026 | Fix de iPhone: `HojaInferior` sube con el teclado (la hoja de dirección quedaba escondida detrás y solo se veía el fondo oscuro) y `HojaParada` desplaza sus sugerencias. |
| 16 nov 2026 | `mockEmpresa.estimar` resuelve los lugares guardados antes de estimar (en modo de prueba, Nuevo viaje fallaba con lugares guardados). |
| 16 nov 2026 | `api.js`: los builds de producción van al backend de producción por defecto; exporta `baseURL` y `socket.js` la usa (el socket todavía caía a `http://localhost:3000` sin `.env`). |
| 16 nov 2026 | Dueño y permisos (backend develop): `utils/permisos.js`, `EmpresaContext` con `esDueno` / `puede` / `sistemaNuevo` y el evento `organizacion:permisos_actualizados`; pestañas, Inicio, Más, Viaje, Alertas, Series, Lugares y Nuevo viaje según el permiso; `MiembroScreen` y `ElegirPermisos` nuevos; Equipo e Invitar con permisos; desvincular (empresa y conductor) con la vista previa del backend y el 409 del viaje en curso. Todo funciona igual contra un backend sin permisos. `Opcion` suma `multiple`. |
| 15 nov 2026 | Marketplace a `legacy/marketplace/` (fuera del bundle; `RootNavigator` sin `FleteroStack` ni `GerenteStack`); `DEV_MODE` apagado por defecto; `api.js` sin caída a localhost; sesión persistente con `persistenciaSesion.js` (SecureStore en el teléfono, `browserLocalPersistence` en web); dependencia `expo-secure-store`. |
| 13 nov 2026 | Precio v2 del backend: `estimarViaje` pasa a `POST /api/organizaciones/:id/viajes/estimar-precio` (antes usaba el `estimar-costo` del marketplace, que daba $1.276 para un viaje que en v2 cuesta $84.000); Nuevo viaje y el detalle de la empresa muestran el rango. `scripts/api-tests/precio-v2.mjs` nuevo (54/54 contra staging). |
| 11 nov 2026 | Fase 4 (lo que no depende del backend): al día con `develop` (motivo e indicaciones obligatorios y sin condiciones; cierre sin «Salir» del lado del conductor; reintento del socket; errores 403/409/429/503). `Campo` acepta `multiline`. `scripts/api-tests/mobile.mjs` nuevo (41/41 contra staging). Pedidos al backend en `docs/PEDIDOS_BACKEND.md`. |
| 12 dic 2026 | `utils/errores.js`: `pideCompletarRegistro` y el aviso del `409 COMPLETAR_REGISTRO` con botón «Ir a iniciar sesión» en el registro de empresa y de conductor. |
| 12 dic 2026 | `google-services.json` y `GoogleService-Info.plist` de `fleter-prod` en la raíz y en `app.json`; `scheme` `fleter` + `ar.com.fleter`; IDs de OAuth de Google en EAS. |
| 13 dic 2026 | Alta con email: la app crea el usuario de Firebase y registra en el backend con ese token (sin email ni contraseña en el body), y entra directo. `altaConEmail` en `services/auth.js`, `refrescarUsuario` registra el push, `loginEmail`/`loginGoogle` cierran una sesión de alta a medias antes de entrar. «Completá tu registro» en `TipoCuenta` con `registroToken`. |
| 16 dic 2026 | Diseño de celular de la empresa, fase 1: `components/empresa/BarraPestanas.js` y `Campanita.js`, `components/ui/Agrupado.js` (`Tarjeta`, `Grupo`, `FilaGrupo`, `SelectorSegmentado`), `screens/empresa/EnCursoScreen.js`. Pestañas Inicio · Viajes · Asignar · En curso · Más; Alertas pasa al stack. `theme.js`: `sombraTarjeta`, `radius.tarjeta`, `lineSoft`, `chevron`, `ink5`. `Pantalla` acepta `conPestanas`. |
| 16 dic 2026 | Fase 2 del diseño de celular: `services/empresa.js` → `obtenerAnalytics` (`GET /api/organizaciones/:id/analytics`, con datos de ejemplo en `mockEmpresa.js`), `utils/periodos.js`, `components/empresa/PanelAnalytics.js`, `GraficoInicio.js` y `ResumenDelDia.js`, `ChipOpcion` en el kit. `InicioScreen` se reescribe. |
| 16 dic 2026 | Fase 3 del diseño de celular: `screens/empresa/AsignarViajeScreen.js` (mapa + hoja por pasos, ruta `AsignarViaje`; la pestaña Asignar y «Cargar un viaje» la abren), `components/empresa/HojaAccesoParada.js`, `Interruptor` y `Contador` en el kit. `viajesEmpresa.js`: `paradaParaApi` manda `acceso`/`pisos`/`operacion`; `estimarViaje` y `crearViaje` aceptan `tipo_servicio`, `ayudantes`, `factura_a`, `tipo_carga` y `bultos` (precio v3). |
| 16 dic 2026 | Fase 4 del diseño de celular: `AsignarViajeScreen` suma los modos editar (arranca en el resumen, manda solo lo cambiado), copiar y serie (días de la semana o día del mes, tira de 30 días, total); `ViajeScreen` y `SeriesScreen` navegan a `AsignarViaje`; se borra `screens/empresa/NuevoViajeScreen.js` y su ruta. |
| 16 dic 2026 | Fase 5 del diseño de celular: `PerfilScreen`, `HistorialPermisosScreen` (`historialPermisos`, `GET /permisos/historial`) y `components/empresa/HojaInvitarConductor.js` nuevos; Conductores, Conductor, Invitar, Lugares, Lugar, Equipo, Miembro, Datos de la empresa, Mis datos y Login rehechos; rutas `Perfil` y `HistorialPermisos`; kit: `Pantalla` con `titulo`, `FilaDato`, `AvatarIniciales`, `BotonBarra`, `Boton` `peligroLleno`, token `onError`; `ElegirPermisos` con interruptores. |
| 16 dic 2026 | `MapViewWrapper.js`: iOS también usa Google Maps (antes Apple Maps). |
| 16 dic 2026 | `services/ubicacion.js` nuevo (ubicación de empresa o conductor al entrar, GPS o por IP); `MapaRecorrido` con agrandar y centrar en el conductor; `RuedaHora` más grande; `direcciones.js` con `locationBias`; `app.json` con el texto de `locationWhenInUsePermission`. |
| 16 dic 2026 | `MapaRecorrido`: camioncito para el conductor, `seguible` (botón de centrar en un viaje en curso aunque no haya llegado la posición) y el punto azul propio solo en mapas sin paradas. |
| 16 dic 2026 | `ViajeScreen` (empresa): lee `ultima_posicion` del detalle (pedido al backend) y avisa cuando todavía no llegó la ubicación del conductor. |
| 16 dic 2026 | `services/ultimasPosiciones.js` nuevo: el camioncito aparece en la última posición conocida del viaje; sin nota cuando no hay ninguna. |
| 16 dic 2026 | Kit: `CalendarioMes` y `RuedaHora` nuevos; `HojaCalendario` usa `CalendarioMes`. `AsignarViajeScreen`: el paso «Cuándo» pasa de tira de 14 días + chips de hora a calendario del mes (hasta 90 días) + rueda de hora con botón «Seguir»; la serie elige la hora con la misma rueda. Letra grande del teléfono: las columnas de hora de `TablaParadas`, `ViajeScreen` (estimado vs. real) y `ViajeTerminadoScreen` crecen con `fontScale`, y chips, pastillas, botones y campos del kit pasan de `height` a `minHeight`. |
| 21 dic 2026 | Finanzas de la empresa (backend del 19-12-2026): `services/finanzas.js`, `components/empresa/PlataViaje.js` y `HojaExportar.js`, `screens/empresa/FinanzasViajeScreen.js`, `PrecioPagadoScreen.js` y `ProductosScreen.js` nuevos (rutas `FinanzasViaje`, `PrecioPagado`, `Productos`); permiso FINANZAS en `utils/permisos.js`; `utils/dinero.js` suma `pesosCentavos`, `porcentaje`, `aNumero` y `aTexto`; mensajes nuevos en `utils/errores.js`. Dependencias `expo-file-system` y `expo-sharing` (nativas: hace falta un build nuevo). |
| 21 dic 2026 | `ProductosScreen`: al editar, la unidad o un precio vaciados van en `null` (así los borra el backend, confirmado por Samuel). |
| 21 dic 2026 | `ViajeScreen` (empresa): `ultima_posicion` ya está en staging; el `timestamp` se lee en ms (número o texto). |
