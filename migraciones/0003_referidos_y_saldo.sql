-- RLR · El Potaje · referidos y saldo (13-dic-2026)
-- Saldo: dinero electrónico que solo se gasta en El Potaje. Se gana con 3 % de lo que compran tus referidos
-- y 2 % de lo que pagas con tarjeta en la app (los dos porcentajes se cambian en el tablero → Referidos).
-- El saldo de cada quien es la suma de sus movimientos; ningún movimiento se borra a mano.
ALTER TABLE pedidos ADD COLUMN saldo_usado REAL NOT NULL DEFAULT 0;   -- saldo con el que se pagó parte del pedido
ALTER TABLE pedidos ADD COLUMN ref TEXT;                               -- código de la liga por la que llegó (solo el primer pedido)
CREATE TABLE IF NOT EXISTS codigos (sub TEXT PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, nombre TEXT, correo TEXT, creado INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS referidos (sub TEXT PRIMARY KEY, por TEXT NOT NULL, codigo TEXT NOT NULL, producto TEXT, nombre TEXT, correo TEXT, creado INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS referidos_por ON referidos(por);
-- tipo: referido (+, a quien refirió) · tarjeta (+, a quien pagó) · uso (−, al pedir) · devolucion (+, si se cancela)
CREATE TABLE IF NOT EXISTS saldo (id INTEGER PRIMARY KEY AUTOINCREMENT, sub TEXT NOT NULL, tipo TEXT NOT NULL, monto REAL NOT NULL, pedido TEXT NOT NULL DEFAULT '', de TEXT DEFAULT '', creado INTEGER NOT NULL, UNIQUE(sub, tipo, pedido));
CREATE INDEX IF NOT EXISTS saldo_sub ON saldo(sub);
CREATE INDEX IF NOT EXISTS saldo_pedido ON saldo(pedido);
