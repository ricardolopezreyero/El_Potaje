-- RLR · El Potaje · pedido confirmado por el servidor, «No llegó», cierre del día y verificación atada a su conversación (14-dic-2026)

-- folio consecutivo que da el servidor: uno por sucursal y día de recogida (app y bot: #101, #102…; ventanilla: V-1, V-2…)
CREATE TABLE IF NOT EXISTS folios (k TEXT PRIMARY KEY, n INTEGER NOT NULL);

-- la clave que inventa el teléfono para cada pedido: si lo reenvía (se cortó la señal), el servidor regresa el mismo y no lo duplica
ALTER TABLE pedidos ADD COLUMN clave TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS pedidos_clave ON pedidos (sub, clave) WHERE clave IS NOT NULL;

-- por qué se cerró un pedido cancelado: '' (lo canceló alguien) · 'no_llego' (no pasó por él) · 'cierre' (se cerró solo al terminar el día)
ALTER TABLE pedidos ADD COLUMN motivo TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS pedidos_estado ON pedidos (estado, recoge);

-- quién pidió el código: la liga «verificar con un toque» solo verifica esa conversación, nunca el correo para cualquiera
ALTER TABLE verificaciones ADD COLUMN conv TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS verificaciones_liga ON verificaciones (liga);
