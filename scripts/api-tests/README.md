# Pruebas de contrato del backend

## Lo que hace la app — `mobile.mjs`

Los mismos pedidos que manda la app (`src/services/*`), con los mismos bodies: alta de empresa y de
conductor, empresa, vehículo sin condiciones, código, viaje con `motivo` y `descripcion` (y sus `400`),
lista, edición, lugar, serie, socket (token bueno y malo), recorrido entero del conductor hasta el remito
con el bloque `cierre` y `cerrado_por`, y cancelar. Espera ~2 minutos a que abra la ventana de inicio.
Usa 1 canje. Último resultado: 41/41 contra staging (`11d2f80`, 11 nov 2026).

```bash
BASE_URL=https://nombre-proyecto-back-staging.up.railway.app FIREBASE_API_KEY=AIza... \
NODE_USE_ENV_PROXY=1 node scripts/api-tests/mobile.mjs
```

## Precio v2 — `precio-v2.mjs`

La sección «Precio v2» de `API.md` (`develop` desde `c480164`) desde el lado de la app: `estimar-precio` con la
aritmética de la fórmula (mínimo de 2 h, ayudante, escalera, factura A, peajes, provincia, paradas extra y el rango
−20 % / +30 %), los `400` nuevos, factura A por defecto, lugar con acceso por defecto, viaje creado con los datos
nuevos, lo que recibe el conductor (lista, detalle, `GET /api/viajes/:id`, sockets, `salir`: sin precios ni datos
personales, con servicio, carga y acceso por parada), `costo-acumulado` `403` para el conductor, el viaje entero
sin GPS (el precio no sale $0), el remito sin precio, el feedback del precio pagado y los peajes automáticos con Google (`0b690b4`: ida × 2 ×
multiplicador, lo de la empresa gana, el conductor no los ve). Usa 1 canje y espera ~2 minutos. Último resultado:
62/62 contra staging (13 nov 2026).

```bash
BASE_URL=https://nombre-proyecto-back-staging.up.railway.app FIREBASE_API_KEY=AIza... \
NODE_USE_ENV_PROXY=1 node scripts/api-tests/precio-v2.mjs
```

## Seguridad — `seguridad.mjs`

Dos empresas, un miembro y dos conductores que intentan leer o tocar lo que no es suyo: sin token y con
token falso, IDOR entre empresas y entre conductores, roles (conductor en rutas de empresa, miembro
haciendo cosas de responsable, panel de admin), campos forzados (precio, estado, organización, rol),
entradas raras (inyección SQL, JSON roto, body de 200 KB, coordenadas imposibles), cabeceras, CORS y
rate limit. No intenta tirar el servidor. Último resultado: 49/52 contra staging (15 nov 2026). Las 3
que fallan: coordenadas imposibles dan 503 en vez de 400, CORS abierto (`*`) en staging, y el 429 no
se ve desde acá porque el proxy sale por IPs distintas (el límite sí está activo: cabecera `ratelimit`).

## Carga y tiempos — `carga.mjs`

Cuánto tarda cada pedido de la app de a uno y con 1, 5, 10, 20 y 40 usuarios a la vez (10 s cada
escalón, lecturas mezcladas), y 20 sockets juntos. Carga moderada a propósito: la base de staging es la
de producción. Último resultado (15 nov 2026): `/health` 0,1 s, `/me` 0,7 s, listas y detalles 2,3 a
2,5 s, crear viaje 6 s; con 40 a la vez no hay errores y la mediana no empeora (2,6 s), o sea que la
demora es de cada pedido, no de capacidad.

> `viajes.mjs` y `series.mjs` son anteriores al pedido del 20-10-2026: todavía mandan
> `condiciones_requeridas` y no mandan `motivo`, así que contra el `develop` actual fallan en esos
> casos. El backend ya cubre el ciclo con su simulador (`e2e/sim/` del repo del backend).

`organizaciones.mjs` prueba la capa de identidad de `api.md` (PyMEs, miembros, invitaciones, canje,
choferes y los campos nuevos de `GET /api/auth/me`). No necesita dependencias: alcanza con Node 18 o más.

## Dueño y permisos — `permisos.mjs`

Sistema de permisos de la PyME (develop, «Dueño y permisos»): el dueño (`es_dueno`, `mis_permisos` en `/me` y en la
organización), invitaciones de miembro con permisos (por defecto VER_VIAJES + ANALYTICS), qué ve un miembro sin
permisos (nombre, dueño y equipo, sin email ni teléfono), los 403 de cada permiso, que GESTIONAR_VIAJES incluye ver,
que solo el dueño cambia permisos, edita, saca e invita, que `PUT …/rol` ya no existe, el evento
`organizacion:permisos_actualizados` (y `{ miembro: false }` al sacar a alguien), que sin VER_VIAJES no llegan
eventos de viajes, analytics, historial de permisos, transferir la propiedad y desvincular con un viaje en curso
(vista previa de los dos lados y 409). Hace un viaje entero (~2 min de espera para iniciarlo).

```bash
BASE_URL=https://nombre-proyecto-back-staging.up.railway.app FIREBASE_API_KEY=AIza... \
NODE_USE_ENV_PROXY=1 node scripts/api-tests/permisos.mjs
```

**Resultado (16 nov 2026): 85/86.** Falla «sin `desde` = Todo» en analytics: sin `desde` el backend toma el mes
en curso (`rango.todo: false`), no todo el historial. `en_curso` de la vista previa es un id (o `null`), no una lista.

## Lo nuevo del 21 al 27 nov — `novedades.mjs`

`GET /api/config`, registro con token (una cuenta que solo existe en Firebase, como quien entra por primera vez con
Google: `USUARIO_NO_REGISTRADO` → alta sin email ni contraseña → `YA_REGISTRADO`), `ventana_inicio_desde` / `_hasta`
contra la config, `alertas_count`, historial de alertas (`alerta:nueva` por socket, filtros, marcar vistas,
analytics), tokens de push y borrar la cuenta (conductor y dueño único). Borra las cuentas que crea.

```bash
BASE_URL=https://nombre-proyecto-back-staging.up.railway.app FIREBASE_API_KEY=AIza... \
NODE_USE_ENV_PROXY=1 node scripts/api-tests/novedades.mjs
```

**Resultado (1 dic 2026): 42/42.** No cubre el 401 `REAUTENTICAR` (pide una sesión de más de 5 minutos) ni la ETA y
el desvío al conductor (piden un viaje en ruta con GPS). Desde el 27 nov staging usa el Firebase `fleter-staging`:
la key es la de ese proyecto.

## Antes de correrlo

- Crea cuentas y PyMEs de prueba que **no se borran**. Correrlo contra el backend local o staging,
  nunca contra la base de producción.
- `FIREBASE_API_KEY` es la Web API key del proyecto Firebase (la misma de `EXPO_PUBLIC_FIREBASE_API_KEY`).
- El canje tiene un límite de 5 intentos cada 15 minutos por IP (no por usuario). Por eso hay dos modos: `principal`
  usa exactamente 5 canjes y `extra` insiste hasta recibir `429` (máximo 60 intentos, porque detrás de
  un proxy con IP de salida rotativa cada intento puede salir por otra IP). Entre uno y otro hay que
  esperar 15 minutos.
- Para el `extra`, el servidor tiene que tener configurado el secreto de invitaciones (si no, todo da `503`).

## Cómo correrlo

```bash
export BASE_URL=http://localhost:3000
export FIREBASE_API_KEY=AIza...
node scripts/api-tests/organizaciones.mjs principal
# esperar 15 minutos
node scripts/api-tests/organizaciones.mjs extra
```

Detrás de un proxy (por ejemplo, en el entorno de Claude Code), sumar `NODE_USE_ENV_PROXY=1` para que
`fetch` de Node use `HTTPS_PROXY`. Si el primer registro da `500` con "Can't reach database server", es
la base de Neon despertando: el script reintenta una vez.

Imprime cada prueba con ✔ o ✘, y al final la lista de las que fallaron con lo que se esperaba y lo
que llegó. Sale con código 1 si alguna falló.

## Qué cubre

| Modo | Pruebas |
| --- | --- |
| `principal` | `GET /me` (huérfano, responsable, miembro, chofer) · crear PyME con todas sus validaciones de CUIT · alta concurrente · ver y editar · permisos de responsable y miembro · invitaciones (formato del código, vencimiento a 72 h, el listado no muestra el código) · canje con minúsculas y espacios, código de un solo uso, código del tipo equivocado (y que no se consuma), chofer ya vinculado · listado y desvinculación de choferes · cambio de roles, regla del último responsable, degradación concurrente · eliminar miembro |
| `extra` | Dos cuentas canjeando el mismo código a la vez · salir de la PyME · chofer que se desvincula solo · código revocado · límite de intentos (`429`, tolera IP rotativa) |

No cubre el `503` por falta del secreto de invitaciones ni el vencimiento real a las 72 h (solo
verifica las fechas que devuelve la API).

## Viaje interno de PyME — `viajes.mjs`

Prueba el ciclo nuevo del viaje (Paso 2 de `api.md`): la PyME crea el viaje con un chofer asignado,
el chofer confirma eligiendo vehículo o rechaza, inicia estando en el origen (50 m, dentro de la
ventana) y pasa directo a `CARGANDO`, cierra con remito; además editar, reasignar, cancelar,
desvincular (cancela sus viajes, incluso en curso) y quién ve qué. Usa 5 canjes.

```bash
ESTADO=/tmp/viajes.json node scripts/api-tests/viajes.mjs principal
# cuando cierra la ventana de inicio (fecha programada + 90 min por default):
ESTADO=/tmp/viajes.json node scripts/api-tests/viajes.mjs vencido
```

`principal` deja dos viajes (uno `ASIGNADO` y uno `CONFIRMADO`) y guarda en `ESTADO` lo necesario
para que `vencido` verifique que pasaron solos a `VENCIDO`. Con `SOCKET_IO_CLIENT=<carpeta con
socket.io-client>` suma las pruebas de eventos WebSocket (detrás de un proxy, con `https-proxy-agent`
en la misma carpeta). La anticipación mínima se detecta sola del mensaje de error del servidor.

## Lugares guardados y series — `series.mjs`

Prueba el Paso 4 de `API.md` (branch `develop` del backend): lugares de la PyME, paradas con
`{ id_lugar }`, que el chofer nunca vea el nombre del lugar (REST, sockets y el texto del remito PDF),
series `DIARIA` / `DIAS_SEMANA` / `SEMANAL` / `MENSUAL` con las fechas verificadas en hora argentina,
un solo `serie:asignada`, viajes de la serie independientes, cancelar la serie, desvincular al chofer
(`series_borradas`) y el máximo de 10 paradas. Usa 2 canjes. Con `SOCKET_IO_CLIENT` suma los eventos.

```bash
node scripts/api-tests/series.mjs
```
