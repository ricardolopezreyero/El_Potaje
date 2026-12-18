# El Potaje · Drive-Thru · Proyecto 2026

> **Que comer bien sea más fácil que comer mal.** El Potaje existe porque todos deberíamos poder comer comida de alta calidad, segura y hecha como en casa, de la forma más conveniente posible. ([manifiesto](docs/marca/manifiesto.md))

**En vivo: https://elpotaje.capitaltorreon.com**

El proyecto completo en una sola página: modelo 3D, planos (A-00 a A-05 y la carta), especificaciones, la decisión con la calculadora y la propuesta de **menú simple** (https://elpotaje.capitaltorreon.com/#menu).

## Anuncios de Instagram · https://elpotaje.capitaltorreon.com/#anuncios

Seis anuncios verticales, cada uno con una razón para pedir: la familia, sin bajarte del carro, hecha hoy, ingredientes de aquí, menos de $106 por persona y la app de un toque. Vienen en 9:16 (Stories y Reels) y 4:5 (Feed), con todos los textos de Meta listos para copiar. Cada liga trae su `utm_content`, y la app guarda de qué anuncio llegó cada cliente y lo pega a cada pedido (`ped.origen`). No llevan QR porque en Instagram se toca y no se escanea; el QR queda para el letrero, las bolsas y los volantes.

- Fuente única de los textos: `herramientas/anuncios/anuncios.json`.
- Imágenes: `herramientas/anuncios/plantilla.html` (ilustraciones en SVG, sin fotos ni personas). Para sacarlas, servir esa carpeta en el puerto 8850 y correr `node herramientas/anuncios/fotos.mjs publico/anuncios`.
- Pestaña, ZIP y documento: `python3 -I herramientas/anuncios/armar.py` genera `publico/anuncios/el-potaje-anuncios-instagram.zip` y [docs/anuncios/anuncios-instagram.md](docs/anuncios/anuncios-instagram.md).
- **Antes de prender:** los pedidos ya llegan al tablero, pero el cobro sigue simulado. Hay que cobrar de verdad primero. También hay que confirmar «sin conservadores añadidos» y los ingredientes de la región con cocina. No se usan «orgánico» ni «saludable» como promesa.

## Por qué El Potaje es así (equipo)

Antes de entrar por primera vez a Preparación, Ventanilla o el Tablero, cada persona del equipo ve seis láminas y lee un texto de dos minutos: comida de verdad, fácil y rápida, y por eso simple, con las enchiladas al centro. No se puede saltar, y en «Usuarios y permisos» se ve quién ya lo leyó.

## Preparación · https://elpotaje.capitaltorreon.com/preparar/

La pantalla de la cocina. De 1 a 5 personas toman pedidos («Tomar el siguiente» o «Lo tomo»), palomean cada línea y tocan **«Empacado y listo para entregar»**. Al comensal de la app le llega el aviso al teléfono: «#321 ya está empacado y listo para entregar en Torreón Jardín». Si no tiene avisos activados, le llega por correo. Nadie puede tomar un pedido que ya tiene otra persona. Los de la app (📱) y los del drive-thru (🚗) se distinguen por color y se pueden filtrar.

## Ventanilla · https://elpotaje.capitaltorreon.com/ventanilla/

Para quien llega en persona: se captura el pedido con el mismo menú, precios y combos que la app, y entra a preparación como 🚗 Drive-thru con folio V-1, V-2… En «Por entregar» está lo empacado, quién ya llegó y qué falta cobrar. Las tres pantallas se actualizan solas cada pocos segundos. Las tarjetas entran y salen con animación y se pintan de rojo, ámbar o naranja cuando algo urge. Antes de mandar, empacar o entregar, se confirma lo que lleva cada pedido (crema extra, cubiertos, cobro). Detalle en [docs/operacion/04-preparacion-y-ventanilla.md](docs/operacion/04-preparacion-y-ventanilla.md). Empaques: [docs/operacion/05-empaques.md](docs/operacion/05-empaques.md).

## Tablero de las dueñas · https://elpotaje.capitaltorreon.com/tablero/

Se entra con Google. Pasan los correos del secreto `DUENAS` del Worker y las personas con permiso `tablero` en «Usuarios y permisos». Los pedidos de la app llegan al servidor (`POST /api/pedidos`, D1 `elpotaje`) y aparecen al momento.

Todo el menú está en una **barra a la izquierda** (en el celular se abre con ☰), en cuatro grupos: Operación, Venta, Planear y Cuenta.

- **Hoy:** lo del día (pedidos, por preparar, quién ya llegó, venta) y la lista «Para ponerse a vender». Lo que el tablero puede revisar se marca solo.
- **Pedidos:** las columnas de cada día (por preparar, preparando, listo, entregado). Muestra la bahía cuando el cliente toca «Llegué» y puede sonar con cada pedido nuevo.
- **Precios:** lo que cobra la app, editable. Al lado de cada precio: costo estimado, costo entre precio sin IVA y lo que queda. Al guardar, la app lo cobra desde el siguiente pedido. No hay precios dinámicos: los paquetes van por volumen.
- **Disponible hoy:** se apaga lo que se acabó (un sabor o un producto). La app avisa «Hoy se acabó» y el servidor no acepta pedidos para hoy con eso. Al día siguiente vuelve solo.
- **Clientes:** quién pide, cuántas veces, cuánto gasta y qué le gusta. Se descarga en CSV.
- **Corte del día:** venta, cobrado en la app y por cobrar al recoger, por producto y por sucursal. Se imprime.
- **Ubicaciones (por ciudad) y el plan de crecimiento:** Torreón → Saltillo → Monterrey, cada una con el tráfico de regreso a casa, de 50,000 a 150,000 puntos calificados (solo donde la gente sí se para), **la red** que más deja sin exagerar, cómo surtirla (CEDIS, cocina propia o camión desde otra ciudad) y si conviene rentar o comprar el terreno. Resumen en [docs/operacion/06-ciudades.md](docs/operacion/06-ciudades.md) · [Torreón](docs/operacion/03-ubicaciones.md) · [Monterrey](docs/operacion/ciudades/monterrey.md) · [Saltillo](docs/operacion/ciudades/saltillo.md). Otra ciudad se agrega con la skill `potaje-ciudad` (`herramientas/ubicaciones/SKILL.md`).
- **Cuánto producir:** lo ya pedido más lo esperado (el promedio de los últimos 4 días iguales) más un colchón. Sale por sabor, kilos de relleno y litros de salsa y guarniciones, dividido en comida y cena.
- **Compras:** de la producción salen los insumos, con merma. Se resta lo que ya se tiene y la lista queda por proveedor, lista para WhatsApp.
- **Usuarios y permisos:** las dueñas agregan y quitan personas y les dan permisos: Cocina, Ventanilla, Encargada o Dueña, o casilla por casilla, con sucursal.
- **Historial, Recetas e insumos.** Las recetas y los precios de los insumos son una base estimada que se edita y se guarda en D1.
- Hasta tener 14 días de pedidos reales usa una historia de ejemplo calibrada al plan (hasta 148 pedidos al día, ≈ $230 por pedido). Lo avisa arriba.
- **Bot, descuentos grupales y agentes de IA:** las enchiladas pueden ir sin cebolla; arriba de 80 enchiladas el descuento grupal se pone solo (👥 5 %, 🎉 8 %, ⭐ 12 %, editables en Precios; hasta 500 con 3 días de anticipación). Un solo bot levanta pedidos en el chat de la app y de la página, por correo y (pronto) WhatsApp: verifica el correo con un código, crea la cuenta y manda el checkout. Los agentes de IA compran por API sin captcha ([/agentes/](https://elpotaje.capitaltorreon.com/agentes/) · [/llms.txt](https://elpotaje.capitaltorreon.com/llms.txt)). Detalle en [docs/operacion/07-bot-y-agentes.md](docs/operacion/07-bot-y-agentes.md).
- **Precios por sucursal y páginas para clientes:** cada sucursal puede tener precios propios (Precios → botón de la sucursal); los descuentos grupales son iguales en todas. Páginas indexables: [pedidos grupales](https://elpotaje.capitaltorreon.com/pedidos-grupales/) con calculadora, [invita y gana](https://elpotaje.capitaltorreon.com/referidos/) y [60 preguntas frecuentes](https://elpotaje.capitaltorreon.com/preguntas-frecuentes/).
- Código: `src/pedidos.js` (API), `migraciones/`, `publico/tablero/`. El menú vive en un solo lugar, `publico/pedir/catalogo.js`, que comparten la app y el tablero. Detalle en [docs/operacion/02-tablero-de-las-duenas.md](docs/operacion/02-tablero-de-las-duenas.md).

## Verdes de res (13-dic-2026)

En las verdes se elige 🐔 Pollo o 🥩 Res (falda deshebrada). El sobreprecio está en `RES`: Plato +$25 ($144), Orden de 6 +$45 ($214), Paquete de 8 +$60 ($269) y +$60 por cada charola de res en los paquetes de dos charolas. Costo estimado: +$5.36 por pieza (el precio de la falda está por confirmar con el proveedor). Efecto en el ticket, sin exagerar: +$2 a $5 por pedido si 35 % de las verdes se piden de res; lo demás depende de los clientes nuevos y se mide en el tablero. Detalle en [docs/menu/09-verdes-de-res.md](docs/menu/09-verdes-de-res.md).

## Solo para llevar (13-dic-2026)

En El Potaje no se come en el lugar: no hay mesas ni meseros, y todo sale en bolsa con folio. Las «Mesas» ahora se llaman **Comida para 2 / 4** (mismos productos y precios). Detalle en [docs/operacion/01-solo-para-llevar.md](docs/operacion/01-solo-para-llevar.md).

## App de pedidos · https://elpotaje.capitaltorreon.com/pedir/

App de navegador instalable (iPhone: Compartir → Agregar a inicio; Android: botón Instalar; la invitación sale al terminar el primer pedido). Sin login no se ve nada: **Login** con Google por el login de la casa (`login.capitaltorreon.com`, que para El Potaje se ve solo con su marca). La primera vez hay un onboarding de cuatro pantallas (bienvenida, **tus gustos**, **para cuántos comes** y cómo pagas) y luego **«Tu primer pedido»**: una sola pantalla con el pedido armado con sus gustos y un botón (7 toques desde la liga hasta el pedido; antes 11). Cada producto se comparte con liga bonita (`/r/<código>/<producto>`) y **QR por producto**; quien refiere gana **3 %** de lo que compren sus referidos y quien paga con tarjeta en la app **2 %**, como saldo para pedir. Todo en [docs/app/03-referidos-gustos-y-primer-pedido.md](docs/app/03-referidos-gustos-y-primer-pedido.md). **Agregar → Ver pedido → Pagar y pedir**. La primera vez que entra, el Worker (`src/index.js`) verifica su pase y le manda **una sola vez** el correo de bienvenida (`src/correo.js`, desde `elpotaje@capitaltorreon.com`, personalizado con su nombre, su foto de Google, el saludo según la hora de Torreón y si hoy está abierto; vista previa en https://elpotaje.capitaltorreon.com/correo/bienvenida; marca en KV `BIENVENIDAS`; necesita el secreto `RESEND_API_KEY`). Ligas directas a la app: `#para-la-casa`, `#comer-ya`, `#volver-a-pedir`, `#para-cuantos`, `#sucursal`, `#mi-cuenta`, `#como-funciona`. Las diez mejoras de esta vuelta están en [docs/app/02-login-onboarding-y-diez-mejoras.md](docs/app/02-login-onboarding-y-diez-mejoras.md): ¿para cuántos?, pedido en curso, voy en camino, avísame cuando esté listo, elegir día, quién recoge, factura, la sucursal más cercana y calificar con una cara.

- **Para la casa primero:** Paquete de 8 ($209, $26 la pieza), Paquete de 16 ($399), «Para la casa» (16 enchiladas + 1 L de arroz + 1 L de frijoles, $529) y litros de frijoles, arroz y salsa. Dos accesos arriba: 🏠 Para la casa / 🍽 Para comer ya. Una Orden de 6 sugiere cambiar a Paquete de 8 por la diferencia real. Modelo en [08-volumen-para-la-casa.md](docs/menu/08-volumen-para-la-casa.md).
- **Comidas para 2 y 4 después:** Comida para 2 ($285, $142.50 por persona) y Comida para 4 ($525), con el sabor en la misma tarjeta. Dos Platos del mismo sabor + dos aguas cobran solos el precio de Comida para 2; Plato + agua es Naranja y + torta, Morado. La sugerencia dice la diferencia real del carrito.
- **Cada paquete por separado (13-dic):** el botón «Agregar» suma el sabor elegido; abajo de la tarjeta queda la lista de lo que ya está en el pedido. Así se piden un Paquete de 8 de rojas, uno de verdes y uno de entomatadas, cada uno con sus propios complementos. Los complementos de una línea se guardan como `crema@p8_rojas`. En «Tu pedido» cada paquete va arriba y sus complementos debajo, recorridos a la derecha. Abajo solo se sugiere lo que todavía no lleva.
- **Complementos de un toque:** salsa del sabor, crema y queso extra ($12–$18). Cubiertos apagados («vas a casa»).
- **Foto de Google:** grande arriba del saludo, en la cabecera y en Mi cuenta. Si el pase no la trae, la app pide entrar otra vez con Google (`LoginCT.entrar(true)`) para traerla. El título se respeta en el saludo («Buenas tardes, Ing. Ricardo») y no cuenta como inicial.
- **Hasta 15 días:** los días abiertos de las próximas dos semanas se deslizan de lado. Los festivos sin servicio van en `HORARIO.cerrado`.
- **Volver a pedir:** etiquetas de los últimos tres pedidos de esa sucursal; un toque llena el pedido, a la hora de siempre, y el botón dice «Volver a pedir». Si ya había algo en el carrito, sale «Deshacer».
- **Hora:** de 1:00 a 9:00 pm, lunes a sábado; 15 min mínimo (25 con Comida para 4). Atajos «Lo antes posible» y «Mi hora». Domingo o de noche ofrece el siguiente día abierto.
- **Al llegar:** «Llegué · bahía 1/2». Recordatorio semanal voluntario, sin cobro automático. Cerrar sesión borra historial, tarjeta y carrito.

**Pago:** por ahora todo se paga al recoger (tarjeta, celular o efectivo). El pago en la app llega con Orkesta Pay: se prende con `PAGO_EN_LINEA` en `publico/pedir/index.html`, y el servidor nunca le cree a la app que algo está pagado. El pedido solo dice «Listo» cuando el servidor lo guardó: folio consecutivo por sucursal y día (#101, #102…), y si se corta la señal se reintenta sin duplicarse. Todo vive en `publico/pedir/`; el horario, los precios y las sucursales están en `publico/pedir/catalogo.js`. Al cambiarla, subir `VERSION` en `sw.js`.

## Menú simple (dic-2026)

Tres enchiladas fijas, dos formatos, dos guarniciones, dos aguas y una torta de elote: 13 cosas en el menú (hoy 21) y 13 preparaciones en el CEDIS (hoy 41). Proceso: borrador de Claude → auditoría de GPT-6.3 Astra → plan final.

- **Segunda vuelta · Dúo:** [plan final 2](docs/menu/07-plan-final-2.md) · [auditoría 2 de Astra](docs/menu/06-auditoria-astra-2.md) · [encargo 2](docs/menu/05-encargo-astra-2.md) · `docs/menu/escenarios-2.json`. Complementos de la app: [docs/app](docs/app/01-complementos-y-pedido.md).
- [Plan final](docs/menu/04-plan-final.md) · [Auditoría de Astra](docs/menu/03-auditoria-astra.md) · [Borrador](docs/menu/01-borrador-claude.md) · [Encargo](docs/menu/02-encargo-astra.md)
- Los escenarios viven en `docs/menu/escenarios.json`; después de cambiarlos: `python3 -I herramientas/menu_datos.py`.

- `publico/index.html` — el proyecto: Inicio (manifiesto y la propuesta en corto), Propuesta, Anuncios, Decisión, Edificio 3D, Planos y Especificaciones. El Edificio 3D va en render realista: sol de tarde con sombras suaves, cielo físico con reflejos, materiales PBR (panel metálico, vidrio entintado, concreto, asfalto), pasto con textura, árboles orgánicos, carros con pintura de laca y una avenida de comercio de 1 y 2 pisos; al quitar el techo se ve el interior (mostrador, hot holding, cámara fría y almacén). Tema claro en Roboto; ligas directas con `#propuesta`, `#anuncios`, `#decision`, `#edificio`, `#planos`, `#especificaciones`.
- `publico/vendor/` — three.js r128 y Chart.js 4.4.1 servidos desde el mismo dominio para que cargue rápido.
- El botón «Descargar HTML» entrega una copia que funciona sola, apuntando otra vez a las librerías públicas.
- Se indexa en Google (desde el 18-dic-2026): inicio, pedir, presentación, agentes, preguntas, pedidos grupales y referidos están en `sitemap.xml`; las pantallas de operación (pagar, preparar, tablero, ventanilla) siguen con `noindex` y en `Disallow`.

Publicar:

```bash
env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_ACCOUNT_ID npx wrangler deploy
```

Ricardo López Reyero
