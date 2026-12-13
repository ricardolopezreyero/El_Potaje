-- RLR · El Potaje · pedidos que llegan de la app y ajustes del tablero de las dueñas
CREATE TABLE IF NOT EXISTS pedidos (
  id TEXT PRIMARY KEY,          -- uuid del servidor
  folio TEXT NOT NULL,
  creado INTEGER NOT NULL,      -- ms: cuándo se hizo el pedido
  recoge INTEGER NOT NULL,      -- ms: a qué hora pasa
  suc TEXT NOT NULL,
  items TEXT NOT NULL,          -- JSON {id del catálogo: cantidad}
  total REAL NOT NULL,
  pagado INTEGER DEFAULT 0,
  cubiertos INTEGER DEFAULT 0,
  recoge_por TEXT DEFAULT '',
  factura INTEGER DEFAULT 0,
  origen TEXT,                  -- JSON de qué anuncio vino
  cliente TEXT DEFAULT '',
  correo TEXT DEFAULT '',
  sub TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'nuevo',   -- nuevo · preparando · listo · entregado · cancelado
  llego INTEGER,                -- ms: tocó «Llegué»
  bahia INTEGER,
  cambio INTEGER                -- ms: último cambio de estado
);
CREATE INDEX IF NOT EXISTS i_pedidos_recoge ON pedidos(recoge);
CREATE INDEX IF NOT EXISTS i_pedidos_sub ON pedidos(sub, creado);
CREATE TABLE IF NOT EXISTS ajustes (k TEXT PRIMARY KEY, v TEXT NOT NULL, t INTEGER NOT NULL);
