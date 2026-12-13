-- RLR · El Potaje · preparación (quién toma cada pedido), canal (app o drive-thru), avisos al comensal y usuarios con permisos

-- canal: 'app' (pedido desde la app) o 'drive' (lo tomaron en la ventanilla del drive-thru)
ALTER TABLE pedidos ADD COLUMN canal TEXT NOT NULL DEFAULT 'app';
ALTER TABLE pedidos ADD COLUMN auto TEXT DEFAULT '';          -- drive-thru: nombre o cómo es el auto
ALTER TABLE pedidos ADD COLUMN pago TEXT DEFAULT '';          -- drive-thru: efectivo · tarjeta · por cobrar
ALTER TABLE pedidos ADD COLUMN prepara TEXT;                  -- correo de quien lo tomó en preparación
ALTER TABLE pedidos ADD COLUMN prepara_nombre TEXT;
ALTER TABLE pedidos ADD COLUMN tomado INTEGER;                -- ms: cuándo lo tomó
ALTER TABLE pedidos ADD COLUMN listo_en INTEGER;              -- ms: «empacado y listo para entregar»
ALTER TABLE pedidos ADD COLUMN entregado_en INTEGER;
ALTER TABLE pedidos ADD COLUMN entrega TEXT;                  -- correo de quien lo entregó
ALTER TABLE pedidos ADD COLUMN avisado INTEGER;               -- ms: cuándo se le avisó al comensal (una sola vez)
CREATE INDEX IF NOT EXISTS pedidos_suc_recoge ON pedidos (suc, recoge);

-- quién entra y qué puede hacer. permisos: JSON con preparar · ventanilla · disponible · tablero · precios · usuarios
-- (los correos del secreto DUENAS tienen todo y no se pueden quitar desde aquí)
CREATE TABLE IF NOT EXISTS usuarios (
  correo TEXT PRIMARY KEY,
  nombre TEXT DEFAULT '',
  permisos TEXT NOT NULL DEFAULT '[]',
  suc TEXT NOT NULL DEFAULT '',  -- '' = todas las sucursales
  alta INTEGER,
  por TEXT,                      -- quién lo dio de alta
  visto INTEGER,                 -- ms: última vez que abrió preparación o ventanilla (para «en turno»)
  visto_suc TEXT,
  visto_donde TEXT
);
-- las dueñas que ya estaban en «Equipo» pasan con todos los permisos
INSERT OR IGNORE INTO usuarios (correo, permisos, alta, por)
  SELECT lower(value), '["preparar","ventanilla","disponible","tablero","precios","usuarios"]', CAST(strftime('%s','now') AS INTEGER) * 1000, 'equipo anterior'
  FROM ajustes, json_each(ajustes.v) WHERE ajustes.k = 'duenas';

-- teléfonos que pidieron «avísame cuando esté listo» (Web Push). ultimo = el último aviso, lo lee el service worker
CREATE TABLE IF NOT EXISTS avisos (
  endpoint TEXT PRIMARY KEY,
  sub TEXT NOT NULL,             -- cuenta de Google del comensal
  creado INTEGER,
  ultimo TEXT
);
CREATE INDEX IF NOT EXISTS avisos_sub ON avisos (sub);
