# 04 · Preparación, ventanilla y usuarios

Tres pantallas comparten los mismos pedidos (D1 `elpotaje`, tabla `pedidos`). Todas se abren en tableta o teléfono, y cada persona entra con su cuenta de Google.

| Pantalla | Liga | Quién | Para qué |
|---|---|---|---|
| App | /pedir/ | Comensales | Piden, pagan (simulado), ven el estado real y reciben el aviso |
| Preparación | /preparar/ | Permiso `preparar` | Toman pedidos, los arman y los marcan empacados |
| Ventanilla | /ventanilla/ | Permiso `ventanilla` | Capturan pedidos de quien llega en persona y entregan |
| Tablero | /tablero/ | Permiso `tablero` | Dueñas: pedidos, corte, usuarios, precios… |

## Estados y canales
`nuevo` → `preparando` (lo tomó alguien) → `listo` (empacado) → `entregado`. También existe `cancelado`.

- **📱 App** (`canal='app'`): folio `#321`. Entra a la cola de preparación 30 min antes de su hora. Si el cliente toca «Llegué», sube al principio.
- **🚗 Drive-thru** (`canal='drive'`): folio `V-1`, `V-2`… del día por sucursal. Se captura en la ventanilla y entra directo a la cola, con prioridad.

Prioridad de la cola: primero quien ya llegó, luego drive-thru, luego por hora de recogida.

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
