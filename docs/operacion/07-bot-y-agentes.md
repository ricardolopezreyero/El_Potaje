# 07 · Bot, descuentos grupales y agentes de IA

En el tablero: **Bot y agentes** (grupo Venta) y **Precios → Descuentos grupales**. Hecho el 13-dic-2026.

## Sin cebolla

Las enchiladas llevan crema, queso y cebolla. En la app, cada paquete, plato u orden tiene «Sin cebolla»: se elige cuántas de esa línea van sin cebolla (por ejemplo «1 de 2»). No cuesta. En cocina sale como «🚫 Sin cebolla · 1 de 2».

## Descuentos grupales (cotizador por volumen)

Se cuentan las **enchiladas de todo el pedido** (paquetes, platos y órdenes). Al llegar a cada nivel el descuento se pone solo en la app, en el bot y en la API; la barra del pedido cambia de color y de ícono.

| Nivel | Desde | Descuento | Color |
|---|---|---|---|
| 👥 Descuento grupal | 80 enchiladas | 5 % [E] | azul |
| 🎉 Descuento grupal grande | 160 enchiladas | 8 % [E] | naranja |
| ⭐ Descuento grupal preferencial | 300 enchiladas | 12 % [E] | morado |

- Máximo 500 enchiladas por pedido y con 3 días de anticipación (la app mueve sola el día al primero permitido).
- Los porcentajes son una propuesta inicial [E]: las dueñas los cambian en Precios → Descuentos grupales sin tocar código.
- El servidor recalcula el total siempre; nadie puede mandar un precio inventado.

## Precios por sucursal

En **Precios** hay botones arriba: **General (toda la casa)** y uno por sucursal. En una sucursal se cambian solo los precios que quieran; los demás siguen el general. La app, la ventanilla, el chat, el correo y la API cobran el precio de la sucursal elegida. **Los descuentos grupales no cambian por sucursal.** Se guardan en ajustes `precios_suc`.

## Páginas para clientes (indexables en Google)

- [/pedidos-grupales/](https://elpotaje.capitaltorreon.com/pedidos-grupales/): niveles vivos, calculadora por personas (4 enchiladas por persona, cajitas de 4), cómo llega, para quién, cómo pedir.
- [/referidos/](https://elpotaje.capitaltorreon.com/referidos/): liga con tu nombre, saldo del 3 % de cada pedido del invitado y 2 % por pagar con tarjeta en la app, reglas.
- [/preguntas-frecuentes/](https://elpotaje.capitaltorreon.com/preguntas-frecuentes/): 60 preguntas con buscador y datos estructurados FAQPage. Se editan en `herramientas/preguntas/preguntas.py` y se arman con `python3 herramientas/preguntas/armar.py`.

Los precios y porcentajes de esas páginas salen en vivo del tablero (`/pedir/catalogo.js` + `publico/sitio.js`). robots.txt solo deja indexar esas páginas y la guía de agentes; `sitemap.xml` las lista.

## El bot (un solo bot en todos lados)

Levanta pedidos en: el **chat de la app** (/pedir/), el **chat de la página**, **correo** (pedidos@elpotaje.capitaltorreon.com) y **WhatsApp** (cuando se conecte). Sabe los precios, el horario, lo agotado y los descuentos de este tablero en tiempo real.

Cómo trabaja:
1. La persona escribe como lo diría: «2 paquetes de 16 rojas y verdes, uno sin cebolla, mañana a las 2 en Jardín».
2. El bot contesta al momento con el pedido, el total, los combos, el descuento grupal y lo que falta.
3. **Para aceptar el pedido pide un correo.** Ahí llega un código de 6 números y una liga «Verificar mi correo». Con eso se crea la cuenta (quien ya entró con Google en la app no necesita código).
   - El código siempre se revisa: que alguien se haya verificado hoy no le sirve a otra persona que escriba su correo.
   - La liga abre una página con «Sí, soy yo» y verifica solo al tocarlo, y solo la conversación que pidió el código. Los filtros de correo que abren ligas solos no verifican a nadie.
   - Límites: 6 códigos al día por correo, 5 por conversación, 20 por IP y 300 en total. El correo entrante contesta hasta 20 al día por remitente (400 en total) y no contesta si el remitente no pasa SPF/DMARC.
   - El tablero nunca guarda los códigos: en las conversaciones salen como ••••••.
4. «confirmar» → el pedido entra a preparación con folio y la liga del checkout (/pagar/…).
5. «cancelar pedido» lo cancela mientras no se empiece.

**Formato rápido (onboarding):** la primera vez el bot manda una plantilla para copiar y llenar (correo, sucursal, día y hora, pedido, a nombre de). Es la forma más rápida y con menos errores.

**Liga armada:** el bot siempre manda una liga que abre la app con el pedido ya puesto, por si la persona prefiere revisarlo ahí. También se puede armar a mano:
`/pedir/?lleva=p16_rojas_verdes:2,sin_cebolla@p16_rojas_verdes:1&en=jardin&dia=2026-12-18&hora=14:30`

**Para un grupo:** «somos 30 personas» → calcula 4 enchiladas por persona, los paquetes, el total y el descuento que les toca.

En cocina y en el tablero cada pedido dice por dónde llegó: 📱 App · 💬 Chat · ✉️ Correo · 🟢 WhatsApp · 🤖 Agente IA.

## Agentes de IA de los clientes

Guía en `/agentes/`, resumen en `/llms.txt` y especificación en `/agentes/openapi.json`. Sin captcha, en JSON:
menú vivo → cotizar → código al correo de la persona → token → pedido → checkout → estado o cancelar.

## Correo

Activo desde el 13-dic-2026: Email Routing de Cloudflare solo en el subdominio elpotaje.capitaltorreon.com (3 MX de Cloudflare y su SPF). La regla «Bot de pedidos El Potaje» manda pedidos@elpotaje.capitaltorreon.com al Worker `elpotaje`. El correo de capitaltorreon.com sigue en Google sin cambios.

## Lo que falta conectar

- **WhatsApp:** los 4 datos de Meta como secretos del Worker (WA_TOKEN, WA_NUMERO_ID, WA_VERIFICA, WA_SECRETO). El webhook ya está en /api/bot/whatsapp.
- **Pago en línea:** el checkout ya existe; por ahora se paga al recoger. El cobro se conecta después con Orkesta Pay.

Código: `src/bot.js` (lee pedidos y conversa), `src/canales.js` (chat, correo, WhatsApp), `src/agente.js` (API, códigos, pedidos), `src/menu.js` (menú vivo y cotizador), `publico/chat.js` (el chat), `publico/pagar/` (checkout).
