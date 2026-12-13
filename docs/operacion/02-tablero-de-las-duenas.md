# 02 · Tablero de las dueñas

*RLR · El Potaje · 13 de diciembre de 2026*

**En vivo:** https://elpotaje.capitaltorreon.com/tablero/ (se entra con Google; solo correos con acceso)

## Cómo llegan los pedidos
1. La app (`/pedir/`) guarda el pedido en el teléfono, como siempre, y además lo manda con `POST /api/pedidos` junto con el pase del login de la casa.
2. El Worker revisa todo lo que trae el pedido: productos del catálogo, cantidades de 1 a 50, sucursal, total y hora de recogida dentro de los próximos 17 días. Cada cuenta puede mandar hasta 30 pedidos al día. El pedido se guarda en D1 (`pedidos`) con estado «nuevo».
3. Cuando el cliente toca «Llegué · bahía N», se llama a `POST /api/pedidos/llegue`.
4. El tablero pide los pedidos cada 15 segundos (`GET /api/tablero/pedidos`) y las dueñas los mueven de estado (`POST /api/tablero/estado`).

## Quién entra
- **Fijas:** los correos del secreto `DUENAS` del Worker, separados por coma (`wrangler secret put DUENAS`). No van en el repo.
- **Usuarios:** las personas que se dan de alta en «Usuarios y permisos», cada una con sus permisos (D1, tabla `usuarios`). Entra al tablero quien tiene `tablero`. Detalle en [04-preparacion-y-ventanilla.md](04-preparacion-y-ventanilla.md).

## Secciones (barra a la izquierda)
- **Hoy:** el día en números y la lista «Para ponerse a vender» (`ajustes.tablero.lista`). Se marcan solas: equipo dado de alta y primer pedido. Las demás las marcan ellas.
- **Precios:** cada precio de `catalogo.js` (formatos, paquetes, res, litros, aguas, complementos y combos) con su precio base, el que cobra, el costo estimado (recetas e insumos del tablero), el costo entre precio sin IVA y lo que queda. Se guarda con `PUT /api/tablero/precios` en `ajustes.precios`. El Worker sirve `/pedir/catalogo.js` con `self.AJUSTES_POTAJE = {precios, agotado}` al principio, así que la app y el tablero cobran lo mismo sin volver a desplegar. El service worker pide ese archivo primero a la red.
- **Disponible hoy:** `PUT /api/tablero/agotado` guarda `{fecha, ids}` con la fecha de Torreón. La app avisa y no deja pedir eso para hoy. El servidor contesta 409 si llega un pedido para hoy con un sabor o producto agotado (por ejemplo, rojas apaga también `p16_rojas_verdes`). Si alguien tenía la app abierta, se le avisa que su pedido no llegó.
- **Clientes:** se arma en el navegador con los pedidos reales (sin los de ejemplo). Descarga CSV y, en el celular, compartir.
- **Corte del día:** pedidos, venta, cobrado y por cobrar, app contra drive-thru, cancelados, por producto, por sucursal y canal, y quién preparó.
- **Ubicaciones:** ver [03-ubicaciones.md](03-ubicaciones.md).
- **Pedidos:** las columnas del día, con el canal (📱 app o 🚗 drive-thru) y quién lo preparó, con la bahía cuando el cliente ya llegó, quién recoge, si pide factura o cubiertos y de qué anuncio vino.
- **Cuánto producir:** producir = el mayor entre lo ya pedido y lo esperado (promedio de los últimos 4 días iguales), más un colchón del 0 al 20 %. Se divide en comida y cena.
- **Compras:** de las recetas a los insumos, con merma. Se resta lo que ya se tiene y la lista se agrupa por proveedor, lista para WhatsApp.
- **Historial:** pedidos por día, ticket promedio, lo más vendido, día y franja, y el porcentaje de verdes de res.
- **Recetas e insumos:** la base estimada (`publico/tablero/datos.js`), editable. Se guarda en D1, `ajustes.tablero`.

## Historia de ejemplo
Mientras no haya 14 días de pedidos reales, «esperado», compras e historial usan 8 semanas de ejemplo calibradas al plan Dúo: hasta 148 pedidos al día y ≈ $230 por pedido. El tablero lo avisa arriba y se puede apagar.

## Probar en local
`.dev.vars` (no se sube al repo) con `MODO_PRUEBA=1` y `DUENAS=duena@prueba.mx`, y luego `npx wrangler dev --local --local-upstream localhost:8787`. Con eso, en localhost se aceptan pases sin firma. En producción no aplica: la variable no existe y el host no es localhost.
