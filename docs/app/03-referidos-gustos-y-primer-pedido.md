# Referidos, saldo, gustos y primer pedido (13-dic-2026)

**En vivo:** https://elpotaje.capitaltorreon.com/pedir/ · tablero → **Referidos y saldo**

## El camino del primer comensal

Cuántos toques le toma a alguien que nunca ha pedido, desde que abre la liga hasta que su pedido queda hecho:

| | Antes | Ahora |
|---|---|---|
| Sin saltarse nada | 11 toques: Login, cuenta de Google, 6 × «Siguiente», cómo pagas, «¿para cuántos?», pedir | **7 toques:** Login, cuenta de Google, «Siguiente», «Siguiente» (gustos como vienen), para cuántos (avanza solo), cómo pagas, **Pedir** |
| Acomodando sus tres enchiladas | — | 9 toques (los de la prueba) |
| Con «Saltar» | 6 toques | 5 toques |

Lo que cambió:

1. **Onboarding de 7 a 4 pantallas.** Bienvenida (con «comida de verdad · sellada · sin bajarte» en una línea), **tus gustos**, **para cuántos comes** y **cómo pagas**. Se quitaron las pantallas que solo explicaban: lo de la bahía ya lo dice la pantalla «Listo».
2. **Tus gustos.** Pollo, res o queso y sus tres enchiladas en orden: se tocan en el orden en que le gustan. Lo que elige la proteína ya viene ordenado, así que «Siguiente» sin tocar nada también sirve.
3. **Para cuántos.** 1, 2, 4 o 5+. Al tocarlo avanza solo.
4. **La pre-app «Tu primer pedido».** Una sola pantalla: el pedido armado con sus gustos (o con lo que le recomendaron), para cuántos, la hora en botones, la sucursal, cómo paga y un botón **Pedir**. «Ver todo el menú» abre la app completa. Después del primer pedido, siempre la app completa.

## Lo que cambia con sus gustos

- «¿Para cuántos?» y los paquetes salen con **su** favorita y su segunda (antes: rojas y verdes para todos).
- Si le gusta la res, las verdes aparecen de res.
- Las enchiladas del menú van en su orden; el número de cada tarjeta es su lugar.
- Si come para menos de 5, **«Para comer ya» va antes** que «Para la casa».
- Su «para cuántos» de siempre queda marcado.
- Se cambian en Mi cuenta → Mis gustos. Cuando ya tiene pedidos, manda lo que más ha pedido; los gustos completan.

## Referidos y saldo

- **Cada producto tiene botón de compartir** (enchiladas, paquetes, comidas, litros y extras), y Mi cuenta tiene la liga general.
- **Liga bonita** con su código: `elpotaje.capitaltorreon.com/r/ricardo-lopez/enchiladas-verdes-de-pollo`. En WhatsApp se ve «Ricardo te recomienda Enchiladas verdes de pollo de El Potaje».
- **QR por producto:** cuadritos redondeados en azul, esquinas del color del producto y su emoji al centro. Botones: Compartir (manda la imagen), **Descargar QR (PNG, ~200 KB)** y Copiar liga. Se probó con un lector de QR en cada color. Los puntos redondos no se leían, por eso son cuadritos.
- Quien llega por una liga ve «Ricardo te recomendó…» desde el login, y ese producto ya va en su primer pedido.

| Cómo se gana saldo | Cuánto | Cuándo |
|---|---|---|
| Alguien pide por tu liga (para siempre, todos sus pedidos) | **3 %** de lo que compre | al entregarse su pedido |
| Pagas con tarjeta en la app | **2 %** de lo cobrado a la tarjeta | al entregarse |

- **Reglas del servidor:**
  - El referido queda ligado solo en su **primer** pedido y nunca a sí mismo.
  - El saldo se acredita al **entregarse** el pedido: si regresa a «listo», se quita; si se entrega dos veces, no se duplica.
  - **Cancelar devuelve** el saldo usado.
  - Dos pedidos al mismo tiempo no gastan el mismo saldo: al segundo le toca sin saldo.
- **El saldo solo se usa pagando con tarjeta en la app.** Paga parte del pedido y la tarjeta paga la diferencia, así que la ventanilla nunca cobra «menos». **No se cambia por efectivo.**
- Los dos porcentajes se cambian en el tablero (permiso de precios). El tablero muestra:
  - quién trae más clientes: nombre, personas, pedidos, venta que trajo y saldo ganado;
  - el saldo dado, el usado y el pendiente (lo que la casa debe en comida).
- **Pagos:** siguen simulados. La tarjeta es de demostración hasta conectar Orkesta Pay.

## Cuánto cuesta (estimación)

Esto reemplaza la decisión «no hay monedero» de [07-plan-final-2](../menu/07-plan-final-2.md). Aquella era un monedero **prepagado con bono** ($1,000 → $1,100). Este saldo **se gana** comprando o trayendo gente, y no se carga dinero.

- **[E]** Con ventas de ~$1.08 M/mes:
  - si 60 % se paga con tarjeta en la app, el 2 % cuesta ~$13 mil/mes;
  - si 15 % de la venta llega por referidos, el 3 % cuesta ~$4.9 mil/mes;
  - juntos, ~$18 mil/mes antes del saldo que nunca se usa.
- El 2 % es lo caro. Se paga solo si acelera la ventanilla (sin efectivo) y sube la frecuencia. Hay que medirlo con el tablero las primeras semanas. Si no se paga, se baja desde el tablero sin tocar código.

## Técnico

- Migración `migraciones/0003_referidos_y_saldo.sql`: tablas `codigos`, `referidos` y `saldo` (movimientos que no se borran a mano); pedidos lleva `saldo_usado` y `ref`.
- Rutas:
  - `POST /api/saldo` (su código, saldo y movimientos);
  - `GET /api/tablero/referidos`;
  - `PUT /api/tablero/saldo`;
  - `GET /r/<código>/<producto>`, que va por el Worker (`run_worker_first`).
- El QR usa `publico/vendor/qrcode.js` (qrcode-generator, MIT, de Kazuhiko Arase).
