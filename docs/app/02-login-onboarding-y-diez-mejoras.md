# App El Potaje · Login, onboarding y diez mejoras

12-dic-2026. Ricardo pidió: «10 cosas para que sea un gozo haber entrado y usarla», login obligatorio con Google (el de CapitalTorreon), un login limpio que solo diga El Potaje y un onboarding de 6 o 7 pantallas animadas.

## Login

- **Sin login no se ve nada:** la app abre en una pantalla blanca con el logo, la frase y un solo botón **Login**. Esto cambia lo que habíamos hecho antes (ver el menú sin registrarse): ahora lo pide Ricardo.
- **Es el login de la casa** (`login.capitaltorreon.com`, con Google). No hay registro ni código por SMS. De Google salen el nombre, el correo y la foto.
- **La página de login dice «Login a El Potaje»** con el logo y colores de El Potaje, en blanco y sin la marca CapitalTorreon. Se logra con un campo `marca` en `servicios.json` del login: solo los servicios que lo tengan cambian su página.
- **Si ya entraste en otro servicio de la casa**, pasas directo sin tocar Google.
- **Al cerrar sesión** se borran tu historial, tu tarjeta guardada y tu carrito de ese teléfono.

## Onboarding (la primera vez, 7 pantallas animadas)

| # | Título | Animación |
|---|---|---|
| 1 | Que comer bien sea más fácil que comer mal | La sopera con vapor |
| 2 | Comida de verdad, hecha en casa | Las tres enchiladas aparecen una por una |
| 3 | Segura de principio a fin | El termómetro sube a 60 °C y se sella el folio |
| 4 | Para la casa, primero | Se apilan charolas de 8 y 16 y litros |
| 5 | Pide en tres toques | Un dedo toca Agregar → Ver pedido → Pagar |
| 6 | Pasa de camino a casa | Un carro llega a la bahía y sale el pedido |
| 7 | Paga sin sacar la cartera | La tarjeta se vuelve •••• con candado; eliges **Guardar mi tarjeta** o **Pagaré en el local** |

En la pantalla 7 se explica el pago: tarjeta guardada como token (nunca vemos tu número), o en el local con tarjeta o celular. Se acepta efectivo, pero se pide evitarlo porque es más lento para todos. Se puede deslizar, saltar y volver a ver desde la cuenta.

## Las diez mejoras

1. **Login con Google:** tu nombre y tu foto sin capturar nada.
2. **«¿Para cuántos?»:** 1, 2, 4 o 6+ arma el pedido en un toque con tu sabor favorito. Con «Deshacer».
3. **Pedido en curso fijo arriba:** si tienes un pedido de hoy, se ve hasta arriba del menú; un toque y vuelves a su folio.
4. **«Voy en camino»:** desde «Listo» avisas en cuántos minutos llegas (5, 10, 15 o 20) para que lo tengan listo a tu llegada.
5. **«Avísame cuando esté listo»:** notificación del teléfono cuando la cocina lo marca listo.
6. **Elegir día:** Hoy, Mañana o pasado mañana, para dejar resuelta la comida de la casa.
7. **Quién recoge:** si va otra persona, pones su nombre y le compartes el folio por WhatsApp.
8. **Factura:** tu RFC y razón social se guardan una sola vez; después es una palomita.
9. **La sucursal más cercana:** con tu ubicación, se elige sola y te dice a cuántos km está.
10. **Calificar con una cara:** al recibir, 😋 🙂 😕. Si algo salió mal, un toque dice qué fue (frío, faltó algo, tardó, sabor).

## Lo que sigue simulado

El cobro con token, el aviso a cocina, los estados del pedido, la factura y el envío de la notificación. Las coordenadas de las sucursales son aproximadas: hay que poner las reales.
