# El Potaje · Drive-Thru · Proyecto 2026

> **Que comer bien sea más fácil que comer mal.** El Potaje existe porque todos deberíamos poder comer comida de alta calidad, segura y hecha como en casa, de la forma más conveniente posible. ([manifiesto](docs/marca/manifiesto.md))

**En vivo: https://elpotaje.capitaltorreon.com**

El proyecto completo en una sola página: modelo 3D, planos (A-00 a A-05 y la carta), especificaciones, la decisión con la calculadora y la propuesta de **menú simple** (https://elpotaje.capitaltorreon.com/#menu).

## App de pedidos · https://elpotaje.capitaltorreon.com/pedir/

App de navegador instalable (iPhone: Compartir → Agregar a inicio; Android: botón Instalar; la invitación sale al terminar el primer pedido). Sin login no se ve nada: **Login** con Google por el login de la casa (`login.capitaltorreon.com`, que para El Potaje se ve solo con su marca). La primera vez hay un onboarding de siete pantallas animadas que termina eligiendo cómo pagar (tarjeta guardada como token o en el local; efectivo se acepta, pero se pide evitarlo). **Agregar → Ver pedido → Pagar y pedir**. La primera vez que entra, el Worker (`src/index.js`) verifica su pase y le manda **una sola vez** el correo de bienvenida (`src/correo.js`, desde `elpotaje@capitaltorreon.com`, personalizado con su nombre, su foto de Google, el saludo según la hora de Torreón y si hoy está abierto; vista previa en https://elpotaje.capitaltorreon.com/correo/bienvenida; marca en KV `BIENVENIDAS`; necesita el secreto `RESEND_API_KEY`). Ligas directas a la app: `#para-la-casa`, `#comer-ya`, `#volver-a-pedir`, `#para-cuantos`, `#sucursal`, `#mi-cuenta`, `#como-funciona`. Las diez mejoras de esta vuelta están en [docs/app/02-login-onboarding-y-diez-mejoras.md](docs/app/02-login-onboarding-y-diez-mejoras.md): ¿para cuántos?, pedido en curso, voy en camino, avísame cuando esté listo, elegir día, quién recoge, factura, la sucursal más cercana y calificar con una cara.

- **Para la casa primero:** Paquete de 8 ($209, $26 la pieza), Paquete de 16 ($399), «Para la casa» (16 enchiladas + 1 L de arroz + 1 L de frijoles, $529) y litros de frijoles, arroz y salsa. Dos accesos arriba: 🏠 Para la casa / 🍽 Para comer ya. Una Orden de 6 sugiere cambiar a Paquete de 8 por la diferencia real. Modelo en [08-volumen-para-la-casa.md](docs/menu/08-volumen-para-la-casa.md).
- **Mesas después:** Mesa de 2 ($285, $142.50 por persona) y Mesa de 4 ($525), con el sabor en la misma tarjeta. Dos Platos del mismo sabor + dos aguas cobran solos el precio de Mesa de 2; Plato + agua es Naranja y + torta, Morado. La sugerencia dice la diferencia real del carrito.
- **Complementos de un toque:** salsa del sabor, crema y queso extra ($12–$18). Cubiertos apagados («vas a casa»).
- **Volver a pedir:** etiquetas de los últimos tres pedidos de esa sucursal; un toque llena el pedido, a la hora de siempre, y el botón dice «Volver a pedir». Si ya había algo en el carrito, sale «Deshacer».
- **Hora:** de 1:00 a 9:00 pm, lunes a sábado; 15 min mínimo (25 con Mesa de 4). Atajos «Lo antes posible» y «Mi hora». Domingo o de noche ofrece el siguiente día abierto.
- **Al llegar:** «Llegué · bahía 1/2». Recordatorio semanal voluntario, sin cobro automático. Cerrar sesión borra historial, tarjeta y carrito.

**Demostración:** la tarjeta guardada (Visa •••• 4242) y el envío a la cocina son simulados; no se cobra nada. Todo vive en `publico/pedir/` (horario, precios y sucursales arriba del script). Al cambiarla, subir `VERSION` en `sw.js`.

## Menú simple (dic-2026)

Tres enchiladas fijas, dos formatos, dos guarniciones, dos aguas y una torta de elote: 13 cosas en el menú (hoy 21) y 13 preparaciones en el CEDIS (hoy 41). Proceso: borrador de Claude → auditoría de GPT-6.3 Astra → plan final.

- **Segunda vuelta · Dúo:** [plan final 2](docs/menu/07-plan-final-2.md) · [auditoría 2 de Astra](docs/menu/06-auditoria-astra-2.md) · [encargo 2](docs/menu/05-encargo-astra-2.md) · `docs/menu/escenarios-2.json`. Complementos de la app: [docs/app](docs/app/01-complementos-y-pedido.md).
- [Plan final](docs/menu/04-plan-final.md) · [Auditoría de Astra](docs/menu/03-auditoria-astra.md) · [Borrador](docs/menu/01-borrador-claude.md) · [Encargo](docs/menu/02-encargo-astra.md)
- Los escenarios viven en `docs/menu/escenarios.json`; después de cambiarlos: `python3 -I herramientas/menu_datos.py`.

- `publico/index.html` — el proyecto: Inicio (manifiesto y la propuesta en corto), Propuesta, Decisión, Edificio 3D, Planos y Especificaciones. El Edificio 3D va en render realista: sol de tarde con sombras suaves, cielo físico con reflejos, materiales PBR (panel metálico, vidrio entintado, concreto, asfalto), pasto con textura, árboles orgánicos, carros con pintura de laca y una avenida de comercio de 1 y 2 pisos; al quitar el techo se ve el interior (mostrador, hot holding, cámara fría y almacén). Tema claro en Roboto; ligas directas con `#propuesta`, `#decision`, `#edificio`, `#planos`, `#especificaciones`.
- `publico/vendor/` — three.js r128 y Chart.js 4.4.1 servidos desde el mismo dominio para que cargue rápido.
- El botón «Descargar HTML» entrega una copia que funciona sola, apuntando otra vez a las librerías públicas.
- La página no se indexa en buscadores (`noindex`); se comparte por liga.

Publicar:

```bash
env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_ACCOUNT_ID npx wrangler deploy
```

Ricardo López Reyero
