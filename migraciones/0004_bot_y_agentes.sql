-- RLR · El Potaje · bot de pedidos (WhatsApp y correo), API para agentes de IA y descuentos grupales (13-dic-2026)

-- de dónde llegó el pedido. canal sigue siendo 'app' o 'drive' (así lo leen preparación y ventanilla);
-- via dice el camino: app · whatsapp · correo · agente (un agente de IA por la API) · liga (liga armada)
ALTER TABLE pedidos ADD COLUMN via TEXT NOT NULL DEFAULT 'app';
ALTER TABLE pedidos ADD COLUMN descuento REAL NOT NULL DEFAULT 0;   -- descuento grupal en pesos
ALTER TABLE pedidos ADD COLUMN nivel TEXT DEFAULT '';               -- «Descuento grupal grande», etc.
ALTER TABLE pedidos ADD COLUMN notas TEXT DEFAULT '';
ALTER TABLE pedidos ADD COLUMN telefono TEXT DEFAULT '';

-- clientes que entran por correo verificado (bot y agentes). Su cuenta es su correo: sub = 'correo:<correo>'
CREATE TABLE IF NOT EXISTS clientes (correo TEXT PRIMARY KEY, nombre TEXT DEFAULT '', telefono TEXT DEFAULT '', via TEXT DEFAULT '', creado INTEGER NOT NULL, verificado INTEGER);

-- código de 6 números (y liga) que llega al correo. Se guarda solo su huella (SHA-256), nunca el código.
CREATE TABLE IF NOT EXISTS verificaciones (
  correo TEXT PRIMARY KEY,
  huella TEXT NOT NULL,          -- sha256(correo:código)
  liga TEXT,                     -- sha256 del token de la liga «verificar con un toque»
  vence INTEGER NOT NULL,        -- ms
  intentos INTEGER NOT NULL DEFAULT 0,
  envios INTEGER NOT NULL DEFAULT 0,     -- cuántos códigos en la ventana de 24 h
  ventana INTEGER NOT NULL DEFAULT 0,    -- ms: inicio de esa ventana
  ultimo INTEGER NOT NULL DEFAULT 0,     -- ms: último envío
  verificado INTEGER                     -- ms: cuándo se verificó (código o liga)
);

-- sesiones de la API para agentes: el token se da al verificar el correo; se guarda su huella
CREATE TABLE IF NOT EXISTS sesiones (huella TEXT PRIMARY KEY, correo TEXT NOT NULL, creado INTEGER NOT NULL, vence INTEGER NOT NULL, via TEXT DEFAULT 'agente');
CREATE INDEX IF NOT EXISTS sesiones_correo ON sesiones(correo);

-- conversaciones del bot: una por canal y contacto (whatsapp:+52871…, correo:ana@…, prueba:…)
CREATE TABLE IF NOT EXISTS conversaciones (id TEXT PRIMARY KEY, canal TEXT NOT NULL, contacto TEXT NOT NULL, correo TEXT DEFAULT '', estado TEXT NOT NULL DEFAULT '{}', creado INTEGER NOT NULL, actualizado INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS conversaciones_act ON conversaciones(actualizado);
CREATE TABLE IF NOT EXISTS mensajes_bot (id INTEGER PRIMARY KEY AUTOINCREMENT, conv TEXT NOT NULL, de TEXT NOT NULL, texto TEXT NOT NULL, creado INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS mensajes_bot_conv ON mensajes_bot(conv, creado);

-- límite de envíos por IP (códigos al correo)
CREATE TABLE IF NOT EXISTS limites (k TEXT PRIMARY KEY, n INTEGER NOT NULL, desde INTEGER NOT NULL);
