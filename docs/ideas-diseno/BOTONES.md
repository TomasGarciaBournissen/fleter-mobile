# Ideas de diseño — botones con microinteracciones

> Estado: **hechas la 4 (sacudón en `Campo` y en el botón gris) y la 8 (`Boton` con `motivo`) el 9 dic 2026.** La 7 («Copiado») ya existía en Invitar. El resto, ideas.
> Fuente: video «11 app buttons that don't feel like AI slop» (@arshan.adili), 8 dic 2026.
> Referencia visual: `botones-referencia.jpg` (en esta carpeta).

Las 11 ideas del video, pasadas por el **sistema Fleter** (UXUI.md manda): naranja #E85D2A, texto chico sobre naranja en tinta #1B1A17, sin sombras ni glow, radios chicos, modo claro y oscuro, todo con tokens de `theme.js`. Ninguna de estas animaciones cambia el estilo visual del sistema: solo agregan **movimiento y respuesta** a los componentes que ya existen (`Boton`, `CampoCodigo`, `Opcion`, `Chip`…).

![Referencia](botones-referencia.jpg)

---

## Resumen

| # | Idea del video | En Fleter | Dónde | Prioridad |
|---|---|---|---|---|
| 1 | Spinner → check | `Boton` muestra ✓ al terminar antes de seguir | Confirmar viaje, Crear viaje, Guardar | **Alta** |
| 2 | Mantener para confirmar | Se llena de naranja mientras mantenés apretado | Cancelar viaje, Borrar mi cuenta, Desvincular | Media |
| 3 | Deslizar para confirmar | Riel con perilla que se arrastra | Conductor: Iniciar viaje, Llegué a la parada, Terminar | **Alta** |
| 4 | Sacudón en error | El campo tiembla + vibración de error | `CampoCodigo`, login, formularios | **Alta** |
| 5 | Corazón que late | *Sin corazones.* «Pop» del contador de alertas | Badge de Alertas, chip de estado al cambiar | Baja |
| 6 | Crece hasta ser la pantalla | El botón se expande y se vuelve la pantalla | «Nuevo viaje» → formulario | Baja |
| 7 | Dice «Copiado» | El botón cambia a «✓ Copiado» 1,5 s y vuelve | Código de invitación, ID de viaje, patente | **Alta** |
| 8 | Explica por qué está gris | Tocar el botón deshabilitado dice qué falta | Nuevo viaje, Iniciar viaje fuera de horario | **Alta** |
| 9 | Botón + con menú | «+» que abre 2–3 acciones | Inicio de la empresa | Media |
| 10 | Switch con rebote | Los toggles rebotan apenas | Perfil → Notificaciones, Apariencia | Baja |
| 11 | Botón de vidrio líquido | **Descartado** | — | — |

---

## 1. Spinner → check
**Qué hace:** al tocar, el texto se cambia por un spinner; cuando el backend responde OK, el spinner se convierte en un ✓ durante ~600 ms y recién ahí se navega.

**En Fleter:** `Boton` ya tiene `cargando`. Sumar una prop `exito` (o que `onPress` async resuelva) para mostrar el ✓ en tinta sobre naranja. Si falla, vuelve al texto y se muestra el error como hoy.

**Dónde:** «Confirmar viaje» (conductor), «Crear viaje» (empresa), «Guardar» en Mis datos / Vehículo.

**Por qué:** hoy el botón deja de cargar y la pantalla cambia de golpe; el ✓ confirma que se guardó.

## 2. Mantener para confirmar
**Qué hace:** el botón se llena de izquierda a derecha mientras lo mantenés apretado (~1,2 s). Si soltás antes, se vacía. Al completarse, vibración de éxito.

**En Fleter:** para acciones **destructivas o irreversibles**, en lugar de la hoja de «¿Seguro?»: «Cancelar viaje», «Borrar mi cuenta», «Desvincular conductor». Relleno en rojo (`error`) para las destructivas.

**Ojo:** tiene que haber un texto que lo explique («Mantené apretado para cancelar») — no es obvio para todos. Accesibilidad: con lector de pantalla, cae a la confirmación normal.

## 3. Deslizar para confirmar
**Qué hace:** un riel con una perilla que se arrastra hasta el final; al llegar, se confirma.

**En Fleter:** las acciones del **conductor en ruta**, que hoy son botones grandes que se pueden tocar sin querer con el teléfono en el soporte o en el bolsillo:
- «Iniciar viaje» (`ViajeActivoScreen.js:182`)
- «Llegué a la parada» (`ViajeActivoScreen.js:270`)
- «Salir de la parada» / «Terminar viaje»

Riel en `surface2`, perilla naranja con flecha en tinta, texto «Deslizá para iniciar». Al confirmar: la perilla queda al final, aparece el ✓ (idea 1) y vibra.

**Por qué es la más útil:** evita marcar una llegada falsa, que dispara alertas a la empresa.

## 4. Sacudón en error
**Qué hace:** cuando el dato es incorrecto, el campo se mueve de lado a lado 3 veces (~300 ms) y el teléfono vibra.

**En Fleter:** `CampoCodigo` (código de la empresa, código de verificación), contraseña incorrecta en Login, y campos obligatorios vacíos al tocar «Crear viaje». Borde rojo + `<Nota tipo="error">` como hoy, más el sacudón.

## 5. «Pop» (en vez del corazón)
**Qué hace en el video:** el corazón crece y vuelve, con una vibración corta.

**En Fleter:** no hay «me gusta» ni emojis. Se usa el mismo rebote en:
- el **contador de Alertas** de la pestaña cuando llega `alerta:nueva`;
- el **chip de estado** de un viaje cuando cambia (Confirmado → En ruta).

Escala 1 → 1,15 → 1 en 250 ms. Sin vibración (puede llegar seguido).

## 6. Crece hasta ser la pantalla
**Qué hace:** el botón se agranda y se convierte en la pantalla siguiente (transición compartida).

**En Fleter:** «Nuevo viaje» en Inicio → formulario de Nuevo viaje; o tocar una card de viaje → Detalle. Requiere transiciones compartidas (Reanimated); es la más cara de hacer. Dejar para el final.

## 7. «Copiado»
**Qué hace:** al tocar «Copiar», el botón cambia a «✓ Copiado» en verde por 1,5 s y vuelve solo.

**En Fleter:** ya usamos `expo-clipboard`. Aplicar en:
- código de invitación de la empresa (`InvitarScreen.js`);
- ID del viaje (VJ-2419) en el detalle — mantener apretado para copiar;
- patente del vehículo.

Verde con los tokens de éxito (`successSoft` / `successInk`). Reemplaza cualquier toast de «Copiado».

## 8. Explica por qué está gris
**Qué hace:** el botón deshabilitado **se puede tocar** y muestra qué falta (un globo o una nota debajo).

**En Fleter:** encaja perfecto con la ventana de inicio y los formularios:
- «Iniciar viaje» fuera de horario → «Lo podés iniciar desde las 07:00.»
- «Crear viaje» incompleto → «Falta el destino y la hora.»
- «Confirmar viaje» sin vehículo → «Elegí con qué vehículo lo hacés.»

Implementación: `Boton` con `deshabilitado` + prop `motivo`. Al tocar: `<Nota>` gris (neutra) debajo del botón + sacudón suave (idea 4) del campo que falta, si está en pantalla.

## 9. Botón + con menú
**Qué hace:** un «+» flotante que se abre en 2–3 acciones con un pequeño despliegue; la X lo cierra.

**En Fleter (empresa):** Nuevo viaje · Repetir un viaje · Sumar conductor. Abajo a la derecha (zona del pulgar), naranja, ícono en tinta, **sin sombra** (borde `border`). Hay que decidir si convive con la pestaña «Nuevo» o la reemplaza.

## 10. Switch con rebote
**Qué hace:** el círculo del switch se pasa un poco y vuelve (resorte corto).

**En Fleter:** toggles de Perfil → Notificaciones y Apariencia. Resorte sutil (overshoot chico). Bajo impacto, se puede hacer junto con otra cosa.

## 11. Vidrio líquido — descartado
Transparencias, desenfoque y brillo contradicen el sistema Fleter (sin sombras, sin glow, superficies planas con borde). No se usa.

---

## Reglas para implementarlas
- **Una sola fuente:** cada animación vive en el componente del kit (`src/components/ui/`), no en cada pantalla.
- **Cortas:** 150–300 ms (excepto mantener/deslizar). Nada en loop salvo el spinner.
- **Vibración** con `expo-haptics` (hay que sumarla): éxito al confirmar, error en el sacudón, liviana al tocar el «+».
- **Reducir movimiento:** si el teléfono tiene activado «Reducir movimiento» (`AccessibilityInfo.isReduceMotionEnabled`), sin animación: cambio directo de estado.
- **Lector de pantalla:** mantener y deslizar se reemplazan por un botón normal con confirmación.
- **Claro y oscuro:** todos los colores desde tokens; probar las dos.
- **Librerías:** `Animated` de React Native alcanza para 1, 4, 5, 7, 8 y 10. Para 2, 3, 6 y 9 conviene `react-native-reanimated` + `react-native-gesture-handler` (no están instaladas).

## Orden sugerido
1. **8 · Explica por qué está gris** y **4 · Sacudón** — poco código, mucho beneficio en Nuevo viaje y Login.
2. **7 · Copiado** y **1 · Spinner → check** — cambios chicos en `Boton`.
3. **3 · Deslizar para confirmar** para el conductor.
4. El resto cuando haya tiempo.
