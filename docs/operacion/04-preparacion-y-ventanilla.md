# 04 · Preparación, ventanilla y usuarios

Tres pantallas comparten los mismos pedidos (D1 `elpotaje`, tabla `pedidos`). Todas se abren en tableta o teléfono, y cada persona entra con su cuenta de Google.

| Pantalla | Liga | Quién | Para qué |
|---|---|---|---|
| App | /pedir/ | Comensales | Piden (se paga al recoger), ven el estado real y reciben el aviso |
| Preparación | /preparar/ | Permiso `preparar` | Toman pedidos, los arman y los marcan empacados |
| Ventanilla | /ventanilla/ | Permiso `ventanilla` | Capturan pedidos de quien llega en persona y entregan |
| Tablero | /tablero/ | Permiso `tablero` | Dueñas: pedidos, corte, usuarios, precios… |

## Antes de entrar: «Por qué El Potaje es así»
Todo el equipo (dueñas, encargadas, cocina y ventanilla) la ve antes de entrar por primera vez a Preparación, Ventanilla o el Tablero. No es para los comensales.

1. **Seis láminas:** la frase, comida de verdad hecha hoy, fácil de pedir, rápido, simple (de 21 a 13 en el menú y de 41 a 13 en la cocina) y enfoque (enchiladas, arroz, frijoles, aguas y torta).
2. **Un texto de dos minutos:** lo que queremos; por qué eso obliga a ser simples; por qué enchiladas, arroz, frijoles y lo demás; qué nos da ser simples; y lo que le pedimos a cada quien.
3. La casilla «Lo leí y entiendo» se activa solo al llegar al final del texto. Hay que marcarla para entrar.

No se puede saltar. No hay botón para cerrar, y el servidor contesta 428 a todo lo del equipo hasta que la persona la lee (`POST /api/equipo/filosofia`, guardado en `ajustes` como `filosofia:<correo>`). En «Usuarios y permisos» se ve quién ya la leyó y quién la tiene pendiente, y hay un botón para volver a verla.

El texto vive en `publico/equipo/filosofia.js`. Si se cambia, se sube `FILOSOFIA_V` en `src/pedidos.js` y todos la vuelven a leer.

Lo que no lleva, a propósito: el porcentaje de la venta que son enchiladas. Todavía no tenemos ese dato. Cuando las dueñas lo saquen de sus números, se agrega.

## Estados y canales
`nuevo` → `preparando` (lo tomó alguien) → `listo` (empacado) → `entregado`. También existe `cancelado`, con su motivo: vacío (lo canceló alguien), `no_llego` (nadie pasó por él) o `cierre` (se cerró solo al terminar el día).

## «No llegó» y el cierre del día
- **«No llegó»** aparece en Ventanilla, Preparación y el Tablero en los pedidos de la app que nadie recogió 15 min después de su hora. Pide confirmar, saca el pedido de la cola, no cuenta como venta y regresa el saldo que se usó. Tiene «Deshacer».
- **Cierre del día** (cron a las 00:15 de Torreón): lo que quedó abierto de días anteriores se cierra solo con motivo `cierre`. Así un pedido de ayer nunca encabeza la cola de hoy, y «Tomar el siguiente» solo toma pedidos de hoy. También borra lo vencido: límites de más de 2 días, sesiones de agentes vencidas y verificaciones de más de 30 días.
- En el corte, los cancelados dicen cuántos fueron «no llegaron».

## Pantallas que no se duermen
- **☀️ Pantalla prendida:** Preparación y Ventanilla piden al navegador que la pantalla no se apague mientras estén abiertas. Si no se puede, el botón dice «🌙 Se puede apagar» en rojo: tocarlo lo vuelve a intentar (o hay que quitar el bloqueo automático en la tableta).
- **Sonido:** el navegador no deja sonar nada hasta el primer toque. Mientras tanto aparece un aviso naranja grande, «Toca aquí para prender el sonido», también después de recargar.
- **Llegó un cliente:** cuando alguien de la app toca «Llegué», suena tres veces y sale «🚗 #162 llegó a la bahía 2». Mientras siga esperando, suena otra vez cada 45 s.
- **Sin internet:** después de dos intentos fallidos sale una franja roja abajo, «Sin internet · los pedidos no se están actualizando desde las 9:54 pm». Se quita sola cuando regresa.

- **📱 App** (`canal='app'`): folio `#321`. Entra a la cola de preparación 30 min antes de su hora. Si el cliente toca «Llegué», sube al principio.
- **🚗 Drive-thru** (`canal='drive'`): folio `V-1`, `V-2`… del día por sucursal. Se captura en la ventanilla y entra directo a la cola, con prioridad.

Prioridad de la cola: primero quien ya llegó, luego drive-thru, luego por hora de recogida.

## En vivo y con colores
Las tres pantallas se actualizan solas:
- Preparación y Ventanilla, cada 3 segundos.
- Tablero, cada 5 s en Pedidos y Hoy; en las demás secciones, cada 30 s.
- App del comensal, cada 4 s en su pantalla de estado.
- Con la pestaña escondida no se pide nada, y al volver se actualiza al momento.

En las tres, lo nuevo entra con un brillo naranja, lo que avanza sale de lado, y una tarjeta que no cambió no se toca.

Las tres usan los mismos colores (`publico/equipo/vivo.js`, tiempos en `VIVO`):

| Color | Cuándo |
|---|---|
| Rojo (late) | Ya llegó y no está listo · ya pasó su hora · drive-thru esperando más de 8 min |
| Ámbar | Pasa en menos de 5 min y nadie lo ha tomado · lleva más de 12 min preparándose · drive-thru esperando más de 4 min · listo y no ha llegado 15 min después de su hora |
| Naranja | Empacado y el cliente ya llegó: llévaselo · drive-thru empacado hace más de 2 min |

## Confirmar para no equivocarse
- **Al tomar el pedido en la ventanilla:** «Léeselo al cliente». Se repiten en voz alta las líneas, los cubiertos, la forma de pago y el total. Hay que marcar «Se lo leí y me dijo que sí» para mandarlo.
- **Al empacar en preparación:** cada producto se palomea, y cada extra (crema, salsa, queso) y los cubiertos piden **«Confirmar»**. «Empacado y listo para entregar» no se prende hasta que todo está confirmado: «Confirma todo para empacar · 3 de 5».
- **Al entregar** (ventanilla o preparación):
  - Que sea el pedido correcto: se pregunta el nombre y se revisa el folio.
  - Que vayan los extras y los cubiertos.
  - Si falta cobrar: «Cobré en efectivo» o «Cobré con tarjeta».
  - Sin eso, no se puede tocar «Confirmar entrega».

## Reglas del servidor para que todo cuadre
- La ventanilla y la cocina solo pueden entregar lo **empacado**. Las dueñas, desde el tablero, sí pueden saltarse pasos.
- El tablero mueve un pedido solo si sigue en el estado en que lo vio (`de`). Si alguien ya lo movió, contesta 409 y la tarjeta se pone al día.
- Los folios los da el servidor en un solo paso (tabla `folios`): #101, #102… por sucursal y día de recogida para la app, el bot y los agentes, y V-1, V-2… para la ventanilla. Dos pedidos al mismo tiempo nunca repiten folio.
- El total lo calcula el servidor con los precios vivos de esa sucursal, también en la ventanilla. El teléfono no puede marcar un pedido como pagado: se cobra en la ventanilla el total menos el saldo que ya usó.
- La app solo dice «Listo» cuando el servidor guardó el pedido. Si se corta la señal, el cliente ve «Tu pedido no llegó» y vuelve a tocar; la clave del pedido hace que no se duplique.
- El servidor rechaza, con el motivo en palabras: domingos, festivos, fuera de horario, menos de 15 min (25 con Comida para 4), sucursales «Próximamente», productos que no existen y pedidos vacíos.
- Los estados se llaman igual en todas partes: En cola → Preparando → Empacado y listo → Entregado.

## De 1 a 5 personas en preparación
- «Tomar el siguiente» o «Lo tomo» en cualquier tarjeta. El servidor solo deja tomar un pedido que siga `nuevo` (`UPDATE … WHERE estado='nuevo'`). Si dos personas lo tocan al mismo tiempo, a la segunda le dice «Ya lo tomó Ana».
- Cada quien ve primero lo suyo, con casillas para palomear cada línea, y lo de los demás en corto («Lo tiene Beto · hace 4 min»).
- Si hay una sola persona, toma varios y los arma por tandas. La tira «Por hacer» suma piezas por sabor, litros de arroz y frijoles, aguas y tortas.
- «Soltar» regresa el pedido a la cola. Solo puede soltarlo quien lo tiene, o alguien con permiso de tablero.
- Arriba aparece quién está en turno: quien abrió la pantalla en los últimos 3 minutos.
- Suena una campana con cada pedido nuevo. Cada acción tiene «Deshacer» por unos segundos.

## Aviso al comensal
Al tocar «Empacado y listo para entregar» en un pedido de la app:
1. Se envía un Web Push firmado con VAPID a los teléfonos donde el cliente activó avisos, hasta 5. El texto es «#321 ya está empacado y listo para entregar en Torreón Jardín». El service worker lo pide a `/api/avisos/ultimo`, así que el push viaja vacío.
2. Si ningún push llega y el cliente tiene correo, se manda un correo por Resend, con clave de idempotencia `listo-<id>`.
3. Solo se avisa una vez (`pedidos.avisado`), aunque se regrese y se vuelva a marcar.
4. La app consulta `/api/pedidos/estado` cada 10–20 s y muestra el paso real: en cola, lo están preparando, empacado y listo, entregado.

Secretos: `VAPID_PRIVADA` (JWK) y `RESEND_API_KEY` en el Worker. La llave pública está en `wrangler.jsonc` (`VAPID_PUBLICA`). Nada de esto va en el repo.

## Ventanilla
- **Tomar pedido:** el mismo menú, los mismos precios y los mismos combos que la app (`cuentaDe` en `catalogo.js`). Lo agotado sale gris. Se capturan el nombre o el auto, el pago (efectivo, tarjeta o al entregar) y los cubiertos. «Mandar a preparación» muestra el folio en grande.
- **Por entregar:** lo empacado de los dos canales, con campana. «Llegó» marca la bahía de un cliente de la app. «Cobré efectivo / tarjeta» sale si falta cobrar. Se busca por folio o por nombre.
- El pago sigue simulado: solo se anota cómo pagó.

## Usuarios y permisos (tablero → Usuarios y permisos)
Permisos: `preparar`, `ventanilla`, `disponible` (se acabó), `tablero`, `precios`, `usuarios`.

Perfiles para empezar:

| Perfil | Permisos |
|---|---|
| Cocina | preparar, disponible |
| Ventanilla | ventanilla |
| Encargada | preparar, ventanilla, disponible, tablero |
| Dueña | todos |

- Se puede fijar una sucursal: la persona solo ve y opera esa.
- Las dueñas del secreto `DUENAS` tienen todo y no se pueden quitar desde la pantalla. Nadie puede quitarse a sí misma el permiso de usuarios.
- Se guarda en D1, tabla `usuarios`. La migración `0002` pasó las dueñas agregadas antes a esta tabla con todos los permisos.
- Quien no tiene `tablero` y entra a /tablero/ ve los botones para abrir Preparación o Ventanilla.

## Corte
El corte separa por sucursal y canal (app, drive-thru) y por pago (app, efectivo, tarjeta, por cobrar), y agrega «Quién preparó»: pedidos por persona y minutos promedio de «Lo tomo» a «Empacado».

## API (resumen)
- Comensal: `POST /api/pedidos/estado`, `GET /api/avisos/llave`, `POST /api/avisos/suscribir`, `POST /api/avisos/ultimo`.
- Equipo (Bearer): `GET /api/equipo/yo`, `GET|PUT|DELETE /api/equipo/usuarios`, `GET /api/cocina/pedidos`, `POST /api/cocina/{tomar|siguiente|soltar|listo|entregado|regresar|llego|cancelar}`, `POST /api/ventanilla/pedidos`.
