# Fleter en Google Play: todo lo que pide la consola

Textos listos para pegar, en el orden en que aparecen en el Panel de Play Console.
Donde dice **[COMPLETAR]** falta un dato tuyo.

Archivos de esta carpeta:

| Archivo | Dónde va |
|---|---|
| `icono-512.png` | Ficha de Play Store → Ícono de la app (512 × 512) |
| `grafico-destacado-1024x500.png` | Ficha de Play Store → Gráfico de funciones |
| `captura-1.png` … `captura-5.png` | Ficha de Play Store → Capturas de pantalla del teléfono (1080 × 1920) |

---

## 1. Prueba interna

### 1.1 Seleccionar verificadores
1. **Prueba interna → Verificadores → Crear lista de correo.**
2. Nombre de la lista: `Equipo Fleter`.
3. Pegá los mails de los testers separados por coma. Tienen que ser **cuentas de Google** (las que usan en el Play Store del celular).
4. Guardá y marcá la lista.
5. En **Comentarios de los verificadores** podés poner tu mail de contacto.
6. Copiá el **link para unirse a la prueba** (aparece abajo, después de lanzar la primera versión) y mandáselo a los testers. Cada uno lo abre con su cuenta, acepta, y después instala desde el Play Store.

### 1.2 Crear una nueva versión
1. **Prueba interna → Crear versión nueva.**
2. **Firma de apps de Google Play:** aceptá (es lo recomendado; EAS firma la subida y Google la de distribución).
3. **Paquetes de apps:** subí el `.aab` que baja de `eas build -p android --profile production`.
4. **Nombre de la versión:** `1.0.0 (1)` (lo completa solo).
5. **Notas de la versión:**

```
<es-419>
Primera versión de prueba de Fleter.
- Empresas: pedí viajes, seguí la ruta en tiempo real y recibí avisos de cada parada.
- Conductores: aceptá los viajes asignados, compartí tu ubicación y confirmá cada entrega.
Si algo no anda, avisanos por WhatsApp o mail.
</es-419>
```

6. **Siguiente → Guardar → Lanzar en prueba interna.**

---

## 2. Ficha de Play Store (Crecimiento → Presencia en Play Store → Ficha principal)

**Nombre de la app** (máx. 30):
```
Fleter
```

**Descripción breve** (máx. 80):
```
Viajes de carga para empresas: pedí, seguí y confirmá cada entrega.
```

**Descripción completa** (máx. 4000):
```
Fleter ordena la logística de tu empresa de punta a punta. Pedís el viaje, se lo asignás a tu conductor y seguís todo el recorrido en tiempo real, parada por parada.

PARA EMPRESAS
• Creá viajes con origen, paradas y destino, fecha y hora, y el motivo del viaje.
• Asignalos a los conductores de tu equipo.
• Seguí la ubicación del vehículo en el mapa mientras dura el viaje.
• Recibí avisos cuando el conductor llega a cada parada, se desvía de la ruta o viene demorado.
• Mirá el historial de todos tus viajes, con fechas, distancias y tiempos.
• Sumá a tu equipo y definí qué puede hacer cada uno.

PARA CONDUCTORES
• Mirá los viajes que te asignaron, con todos los datos: horario, recorrido, paradas y distancia.
• Confirmá el viaje y elegí con qué vehículo lo hacés.
• Compartí tu ubicación solo mientras estás en viaje.
• Marcá la llegada y la salida de cada parada con un toque.
• Tené tu historial de viajes siempre a mano.

Pensada para empresas de CABA y Gran Buenos Aires. Funciona en modo claro y oscuro.
```

**Recursos gráficos**
- Ícono: `icono-512.png`
- Gráfico de funciones: `grafico-destacado-1024x500.png`
- Capturas del teléfono: `captura-1.png` a `captura-5.png` (mínimo 2)

**Categoría** (Configuración de la tienda):
- Tipo de app: **App**
- Categoría: **Empresa** (Business)
- Etiquetas: Logística, Transporte

**Datos de contacto:**
- Correo: **[COMPLETAR]**
- Teléfono y sitio web: opcionales

---

## 3. Contenido de la app (Política → Contenido de la app)

### 3.1 Política de privacidad
Pide una **URL pública**. La forma rápida: copiá el texto de la sección 4 de este archivo en un Google Doc → **Archivo → Compartir → Publicar en la Web** (o una página pública de Notion) y pegá ese link.

### 3.2 Acceso a la app
- Elegí: **«Toda la funcionalidad o parte de ella está restringida».**
- Agregá instrucciones:
  - Nombre: `Cuenta de empresa`
  - Usuario: **[COMPLETAR: mail de una cuenta de empresa en PRODUCCIÓN]**
  - Contraseña: **[COMPLETAR]**
  - Instrucciones: `Iniciá sesión con estos datos. Se entra a la vista de empresa con viajes de ejemplo.`
- Agregá otra igual para `Cuenta de conductor`.

> Ojo: las cuentas demo que armamos (`empresa@demofleter.com`, etc.) existen en **staging**, no en producción. Esta versión va a producción, así que hay que crearlas allá (registrándote desde la app).

### 3.3 Anuncios
**No, mi app no contiene anuncios.**

### 3.4 Clasificación del contenido
1. Correo: el tuyo. Categoría: **«Todos los demás tipos de apps»** (utilidad, productividad, comunicación u otras).
2. Respuestas:
   - Violencia, miedo, sexualidad, lenguaje, drogas, apuestas, humor grosero: **No** a todo.
   - ¿Los usuarios pueden interactuar o intercambiar contenido? **No** (no hay chat ni contenido entre usuarios).
   - ¿Comparte la ubicación física del usuario con otros usuarios? **Sí** (la ubicación del conductor la ve su empresa durante el viaje).
   - ¿Permite comprar bienes digitales? **No.**
   - ¿Es un navegador web o motor de búsqueda? **No.**
3. Guardá → Enviar. Da apto para todo público / PEGI 3 o similar.

### 3.5 Público objetivo y contenido
- Edades: **18 años o más** (solo esa).
- ¿Puede atraer a menores? **No.**

### 3.6 Seguridad de los datos
**Recolección y seguridad:**
- ¿Recopila o comparte datos del usuario? **Sí.**
- ¿Los datos se encriptan en tránsito? **Sí.**
- ¿Cómo pueden pedir que se borren? **Desde la app** (Perfil → Borrar mi cuenta) **y** con un link web: **[COMPLETAR: URL]**. Sirve el mismo documento de la política de privacidad si incluye la sección «Borrar tu cuenta».
- ¿Se puede pedir borrar datos sin borrar la cuenta? **No.**

**Tipos de datos** (para todos: **Recopilados = Sí, Compartidos = No, Obligatorio**, se procesan **no de forma efímera**):

| Categoría | Dato | Para qué (marcá) |
|---|---|---|
| Ubicación | Ubicación precisa | Funcionalidad de la app |
| Ubicación | Ubicación aproximada | Funcionalidad de la app |
| Información personal | Nombre | Funcionalidad de la app, Administración de la cuenta |
| Información personal | Dirección de correo electrónico | Funcionalidad de la app, Administración de la cuenta |
| Información personal | ID de usuario | Funcionalidad de la app, Administración de la cuenta |
| Información personal | Número de teléfono | Funcionalidad de la app, Administración de la cuenta |
| Información personal | Otra información (DNI, licencia de conducir, patente del vehículo) | Funcionalidad de la app |
| Actividad en la app | Interacciones con la app | Funcionalidad de la app |
| Identificadores de dispositivo u otros | ID del dispositivo (token de notificaciones) | Funcionalidad de la app |

No marques: datos financieros, salud, mensajes, fotos, audio, archivos, calendario, contactos, historial web.

> «Compartidos = No» porque pasarle la ubicación del conductor a su propia empresa es parte del servicio que el usuario pidió (Google no lo cuenta como compartir con terceros).

### 3.7 Apps gubernamentales
**No.**

### 3.8 Funciones financieras
**Mi app no ofrece ninguna función financiera.** (El pago es entre la empresa y el conductor, por fuera de la app.)

### 3.9 Salud
**Mi app no tiene funciones de salud.**

### 3.10 ID de publicidad
**No**, la app no usa el ID de publicidad.

### 3.11 Permisos de ubicación y servicio en primer plano (si te lo pide)
Puede pedirte declarar el **servicio en primer plano de tipo ubicación**:
- Tarea: **Ubicación → «Navegación / seguimiento de viaje»**.
- Descripción:
```
Mientras el conductor tiene un viaje en curso, la app comparte su ubicación con la empresa que le asignó el viaje para que pueda seguir el recorrido y recibir avisos de llegada a cada parada y de desvíos. El seguimiento empieza cuando el conductor inicia el viaje y termina cuando lo cierra; se muestra una notificación fija todo el tiempo.
```
- Video: piden un link de YouTube (puede ser «no listado») de 30 s mostrando: iniciar viaje → aparece la notificación de «Compartiendo ubicación» → la empresa ve el pin moverse.

---

## 4. Política de privacidad (texto para publicar)

```
Política de privacidad de Fleter
Última actualización: 2 de diciembre de 2026

Fleter es una aplicación para que las empresas organicen sus viajes de carga y para que los conductores de esas empresas los realicen. Esta política explica qué datos usamos y para qué.

1. Qué datos recopilamos
• Datos de la cuenta: nombre, apellido, correo electrónico, teléfono y, si sos conductor, DNI, número y vencimiento de la licencia de conducir y datos del vehículo (patente, tipo).
• Datos de la empresa: razón social, CUIT, direcciones guardadas y los viajes que crea (origen, paradas, destino, fecha, hora y motivo).
• Ubicación del conductor: solo mientras tiene un viaje en curso, incluso con la app en segundo plano. El seguimiento empieza al iniciar el viaje y termina al cerrarlo, y se muestra una notificación todo el tiempo.
• Datos técnicos: el identificador para enviarte notificaciones y registros de uso de la app (por ejemplo, cuándo se confirmó o entregó un viaje).

2. Para qué los usamos
• Para que la empresa pueda crear viajes, asignarlos y seguirlos en tiempo real.
• Para avisarle a la empresa cuando el conductor llega a una parada, se desvía o viene demorado.
• Para mandarte notificaciones sobre tus viajes.
• Para mantener tu cuenta segura y darte soporte.
No vendemos tus datos ni los usamos para publicidad.

3. Con quién los compartimos
• Con la empresa a la que pertenecés: si sos conductor, la empresa que te asignó el viaje ve tus datos de contacto, tu vehículo y tu ubicación durante ese viaje.
• Con proveedores que nos dan el servicio técnico: Google (Firebase, para el inicio de sesión, y Google Maps, para mapas y direcciones) y nuestro proveedor de servidores. Solo usan los datos para prestarnos ese servicio.
• Con autoridades, si una ley o una orden judicial nos obliga.

4. Seguridad
Toda la información viaja encriptada (HTTPS). Las sesiones se guardan en el almacenamiento seguro del teléfono.

5. Cuánto tiempo los guardamos
Mientras tu cuenta esté activa. Si la borrás, eliminamos tus datos personales; el historial de viajes de la empresa puede conservarse sin datos que te identifiquen, y lo que la ley nos obligue a guardar se guarda por el plazo legal.

6. Borrar tu cuenta
Desde la app: Perfil → Borrar mi cuenta. O escribinos a [COMPLETAR: mail] desde el correo de tu cuenta pidiendo la baja y la hacemos en un plazo de 30 días.

7. Tus derechos
Podés pedir acceder, corregir o borrar tus datos en cualquier momento escribiendo a [COMPLETAR: mail], según la Ley 25.326 de Protección de Datos Personales de Argentina. La Agencia de Acceso a la Información Pública es el órgano de control de esa ley.

8. Menores
Fleter es solo para mayores de 18 años.

9. Cambios
Si cambiamos esta política, lo vamos a avisar en la app.

Contacto: [COMPLETAR: mail]
```

---

## 5. Después de lanzar
- En **Prueba interna → Verificadores**, copiá el link «Unirse en Android» y mandáselo a los testers.
- Para la versión siguiente (el patch): `eas build -p android --profile production` y subís el nuevo `.aab` como otra versión en Prueba interna. El número de versión sube solo.
