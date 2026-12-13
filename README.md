# El Potaje · Drive-Thru · Proyecto 2026

> **Que comer bien sea más fácil que comer mal.** El Potaje existe porque todos deberíamos poder comer comida de alta calidad, segura y hecha como en casa, de la forma más conveniente posible. ([manifiesto](docs/marca/manifiesto.md))

**En vivo: https://elpotaje.capitaltorreon.com**

El proyecto completo en una sola página: modelo 3D, planos (A-00 a A-05 y la carta), especificaciones, la decisión con la calculadora y la propuesta de **menú simple** (https://elpotaje.capitaltorreon.com/#menu).

## Anuncios de Instagram · https://elpotaje.capitaltorreon.com/#anuncios

Seis anuncios verticales, cada uno con una razón para pedir: la familia, sin bajarte del carro, hecha hoy, ingredientes de aquí, menos de $106 por persona y la app de un toque. Vienen en 9:16 (Stories y Reels) y 4:5 (Feed), con todos los textos de Meta listos para copiar. Cada liga trae su `utm_content`, y la app guarda de qué anuncio llegó cada cliente y lo pega a cada pedido (`ped.origen`). No llevan QR porque en Instagram se toca y no se escanea; el QR queda para el letrero, las bolsas y los volantes.

- Fuente única de los textos: `herramientas/anuncios/anuncios.json`.
- Imágenes: `herramientas/anuncios/plantilla.html` (ilustraciones en SVG, sin fotos ni personas). Para sacarlas, servir esa carpeta en el puerto 8850 y correr `node herramientas/anuncios/fotos.mjs publico/anuncios`.
- Pestaña, ZIP y documento: `python3 -I herramientas/anuncios/armar.py` genera `publico/anuncios/el-potaje-anuncios-instagram.zip` y [docs/anuncios/anuncios-instagram.md](docs/anuncios/anuncios-instagram.md).
- **Antes de prender:** la app sigue en demostración. Hay que tomar pedidos y pagos reales primero. También hay que confirmar «sin conservadores añadidos» y los ingredientes de la región con cocina. No se usan «orgánico» ni «saludable» como promesa.

## Solo para llevar (13-dic-2026)

En El Potaje no se come en el lugar: no hay mesas ni meseros, y todo sale en bolsa con folio. Las «Mesas» ahora se llaman **Comida para 2 / 4** (mismos productos y precios). Detalle en [docs/operacion/01-solo-para-llevar.md](docs/operacion/01-solo-para-llevar.md).

## App de pedidos · https://elpotaje.capitaltorreon.com/pedir/

App de navegador instalable (iPhone: Compartir → Agregar a inicio; Android: botón Instalar; la invitación sale al terminar el primer pedido). Sin login no se ve nada: **Login** con Google por el login de la casa (`login.capitaltorreon.com`, que para El Potaje se ve solo con su marca). La primera vez hay un onboarding de siete pantallas animadas que termina eligiendo cómo pagar (tarjeta guardada como token o en el local; efectivo se acepta, pero se pide evitarlo). **Agregar → Ver pedido → Pagar y pedir**. La primera vez que entra, el Worker (`src/index.js`) verifica su pase y le manda **una sola vez** el correo de bienvenida (`src/correo.js`, desde `elpotaje@capitaltorreon.com`, personalizado con su nombre, su foto de Google, el saludo según la hora de Torreón y si hoy está abierto; vista previa en https://elpotaje.capitaltorreon.com/correo/bienvenida; marca en KV `BIENVENIDAS`; necesita el secreto `RESEND_API_KEY`). Ligas directas a la app: `#para-la-casa`, `#comer-ya`, `#volver-a-pedir`, `#para-cuantos`, `#sucursal`, `#mi-cuenta`, `#como-funciona`. Las diez mejoras de esta vuelta están en [docs/app/02-login-onboarding-y-diez-mejoras.md](docs/app/02-login-onboarding-y-diez-mejoras.md): ¿para cuántos?, pedido en curso, voy en camino, avísame cuando esté listo, elegir día, quién recoge, factura, la sucursal más cercana y calificar con una cara.

- **Para la casa primero:** Paquete de 8 ($209, $26 la pieza), Paquete de 16 ($399), «Para la casa» (16 enchiladas + 1 L de arroz + 1 L de frijoles, $529) y litros de frijoles, arroz y salsa. Dos accesos arriba: 🏠 Para la casa / 🍽 Para comer ya. Una Orden de 6 sugiere cambiar a Paquete de 8 por la diferencia real. Modelo en [08-volumen-para-la-casa.md](docs/menu/08-volumen-para-la-casa.md).
- **Comidas para 2 y 4 después:** Comida para 2 ($285, $142.50 por persona) y Comida para 4 ($525), con el sabor en la misma tarjeta. Dos Platos del mismo sabor + dos aguas cobran solos el precio de Comida para 2; Plato + agua es Naranja y + torta, Morado. La sugerencia dice la diferencia real del carrito.
- **Cada paquete por separado (13-dic):** el botón «Agregar» suma el sabor elegido; abajo de la tarjeta queda la lista de lo que ya está en el pedido. Así se piden un Paquete de 8 de rojas, uno de verdes y uno de entomatadas, cada uno con sus propios complementos. Los complementos de una línea se guardan como `crema@p8_rojas`. En «Tu pedido» cada paquete va arriba y sus complementos debajo, recorridos a la derecha. Abajo solo se sugiere lo que todavía no lleva.
- **Complementos de un toque:** salsa del sabor, crema y queso extra ($12–$18). Cubiertos apagados («vas a casa»).
- **Foto de Google:** grande arriba del saludo, en la cabecera y en Mi cuenta. Si el pase no la trae, la app pide entrar otra vez con Google (`LoginCT.entrar(true)`) para traerla. El título se respeta en el saludo («Buenas tardes, Ing. Ricardo») y no cuenta como inicial.
- **Hasta 15 días:** los días abiertos de las próximas dos semanas se deslizan de lado. Los festivos sin servicio van en `HORARIO.cerrado`.
- **Volver a pedir:** etiquetas de los últimos tres pedidos de esa sucursal; un toque llena el pedido, a la hora de siempre, y el botón dice «Volver a pedir». Si ya había algo en el carrito, sale «Deshacer».
- **Hora:** de 1:00 a 9:00 pm, lunes a sábado; 15 min mínimo (25 con Comida para 4). Atajos «Lo antes posible» y «Mi hora». Domingo o de noche ofrece el siguiente día abierto.
- **Al llegar:** «Llegué · bahía 1/2». Recordatorio semanal voluntario, sin cobro automático. Cerrar sesión borra historial, tarjeta y carrito.

**Demostración:** la tarjeta guardada (Visa •••• 4242) y el envío a la cocina son simulados; no se cobra nada. Todo vive en `publico/pedir/` (horario, precios y sucursales arriba del script). Al cambiarla, subir `VERSION` en `sw.js`.

## Menú simple (dic-2026)

Tres enchiladas fijas, dos formatos, dos guarniciones, dos aguas y una torta de elote: 13 cosas en el menú (hoy 21) y 13 preparaciones en el CEDIS (hoy 41). Proceso: borrador de Claude → auditoría de GPT-6.3 Astra → plan final.

- **Segunda vuelta · Dúo:** [plan final 2](docs/menu/07-plan-final-2.md) · [auditoría 2 de Astra](docs/menu/06-auditoria-astra-2.md) · [encargo 2](docs/menu/05-encargo-astra-2.md) · `docs/menu/escenarios-2.json`. Complementos de la app: [docs/app](docs/app/01-complementos-y-pedido.md).
- [Plan final](docs/menu/04-plan-final.md) · [Auditoría de Astra](docs/menu/03-auditoria-astra.md) · [Borrador](docs/menu/01-borrador-claude.md) · [Encargo](docs/menu/02-encargo-astra.md)
- Los escenarios viven en `docs/menu/escenarios.json`; después de cambiarlos: `python3 -I herramientas/menu_datos.py`.

- `publico/index.html` — el proyecto: Inicio (manifiesto y la propuesta en corto), Propuesta, Anuncios, Decisión, Edificio 3D, Planos y Especificaciones. El Edificio 3D va en render realista: sol de tarde con sombras suaves, cielo físico con reflejos, materiales PBR (panel metálico, vidrio entintado, concreto, asfalto), pasto con textura, árboles orgánicos, carros con pintura de laca y una avenida de comercio de 1 y 2 pisos; al quitar el techo se ve el interior (mostrador, hot holding, cámara fría y almacén). Tema claro en Roboto; ligas directas con `#propuesta`, `#anuncios`, `#decision`, `#edificio`, `#planos`, `#especificaciones`.
- `publico/vendor/` — three.js r128 y Chart.js 4.4.1 servidos desde el mismo dominio para que cargue rápido.
- El botón «Descargar HTML» entrega una copia que funciona sola, apuntando otra vez a las librerías públicas.
- La página no se indexa en buscadores (`noindex`); se comparte por liga.

Publicar:

```bash
env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_ACCOUNT_ID npx wrangler deploy
```

Ricardo López Reyero
