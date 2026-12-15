// RLR · El Potaje · pedidos de la app y API del tablero de las dueñas — Ricardo López Reyero
// App (con el pase del login de la casa):
//   POST /api/pedidos         {pase, pedido}   → guarda el pedido (estado «nuevo») y devuelve id, folio y total del servidor.
//     El servidor lo revisa todo con el mismo menú que la app: sucursal abierta, día y hora de servicio, anticipación,
//     productos que existen, agotados y total. El folio es consecutivo por sucursal y día (#101, #102…). pedido.clave
//     (la inventa el teléfono) hace que reenviarlo tras un corte de señal regrese el mismo pedido y nunca lo duplique.
//     El pago en línea todavía no existe: todo pedido de la app queda «por cobrar» y se cobra en la ventanilla.
//   POST /api/pedidos/llegue  {pase, id, bahia} → «Llegué · bahía N» (solo quien hizo el pedido)
//   POST /api/pedidos/estado  {pase, ids}      → cómo van sus pedidos (nuevo · preparando · listo · entregado)
//   POST /api/avisos/suscribir {pase, sub}     → «Avísame cuando esté listo» (Web Push)
//   GET  /api/avisos/llave · POST /api/avisos/ultimo {endpoint} → llave pública y el texto del último aviso (lo lee el service worker)
//   POST /api/saldo           {pase}           → su código de referido (bonito: ricardo-lopez), su saldo, sus movimientos y los porcentajes
//   El pedido puede traer saldo (cuánto usa) y ref {codigo, producto}: la liga por la que llegó. El referido queda ligado
//   a quien lo refirió solo si es su primer pedido. Al entregarse: 3 % de cada pedido del referido a quien lo refirió
//   y 2 % de lo pagado con tarjeta en la app a quien pagó. Cancelar devuelve el saldo usado. Todo se recalcula si el pedido regresa.
// Equipo (cabecera authorization: Bearer <pase>). Cada persona tiene permisos: preparar · ventanilla · disponible · tablero · precios · usuarios.
// Los correos del secreto DUENAS tienen todos y no se pueden quitar.
//   GET  /api/equipo/yo                      → quién es, sus permisos, su sucursal y si ya leyó la filosofía
//   POST /api/equipo/filosofia {v}            → marca que ya leyó «Por qué El Potaje es así» (versión v)
//   Sin leer la versión vigente (FILOSOFIA_V), el resto de la API del equipo contesta 428.
//   GET/PUT/DELETE /api/equipo/usuarios      → agregar, cambiar y quitar personas (permiso usuarios)
//   GET  /api/cocina/pedidos?suc=&donde=     → los pedidos del día y lo pendiente, más quién está en turno
//   POST /api/cocina/{tomar|siguiente|soltar|listo|entregado|regresar|llego|cancelar|no_llego}  → el pedido avanza; «listo» le avisa al comensal.
//     «no_llego» cierra un pedido que nadie recogió (queda cancelado con motivo «no_llego», no cuenta como venta y devuelve el saldo usado).
// Cierre del día (cron, 00:15 de Torreón): lo que quedó abierto de días anteriores se cierra con motivo «cierre» y se borran datos vencidos.
//   POST /api/ventanilla/pedidos             → pedido de quien llega en persona al drive-thru (canal drive)
// Tablero de las dueñas (permiso tablero salvo donde se dice):
//   GET  /api/tablero/yo                     → quién es y si tiene acceso
//   GET  /api/tablero/pedidos?desde=&hasta=  → pedidos por hora de recogida (ms; máximo 120 días)
//   POST /api/tablero/estado  {id, estado}   → nuevo · preparando · listo · entregado · cancelado
//   GET/PUT /api/tablero/ajustes             → recetas, inventario, proveedores y colchón (un JSON)
//   GET/PUT /api/tablero/precios  {precios}  → precios que cobra la app (PUT: permiso precios); vacío = precio base
//   GET/PUT /api/tablero/agotado  {ids}      → lo que se acabó HOY (PUT: permiso disponible); al día siguiente vuelve solo
//   GET  /api/tablero/referidos              → top referidores (personas, pedidos, venta que metieron, saldo ganado) y el saldo de la casa
//   PUT  /api/tablero/saldo  {ref, tarjeta}  → los dos porcentajes (permiso precios)
//   GET/PUT /api/tablero/grupal {grupal}    → descuentos grupales (PUT: permiso precios)
//   GET  /api/tablero/bot · /bot/conv?id= · POST /bot/probar {texto|reiniciar} → canales, conversaciones y el simulador del bot
// Menú: GET /pedir/catalogo.js sale con self.AJUSTES_POTAJE = {precios, precios_suc, agotado, saldo, grupal} antepuesto.
//   GET/PUT /api/tablero/precios_suc {precios_suc: {jardin: {...}}} → precios distintos por sucursal (PUT: permiso precios)
import { verificarPase } from "./verificar.js";
import { avisarListo } from "./avisos.js";
import { vivo, cotizar, enTorreon, sucursalAbierta, nuevoFolio } from "./menu.js";
import { conversar, FORMATO } from "./bot.js";

const HOST = "elpotaje.capitaltorreon.com";
const SUCS = ["jardin", "constitucion", "norte"];
const ESTADOS = ["nuevo", "preparando", "listo", "entregado", "cancelado"];
export const PERMISOS = ["preparar", "ventanilla", "disponible", "tablero", "precios", "usuarios"];
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const limpio = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const correoOk = (s) => /^[^@\s]{1,64}@[^@\s]{1,120}\.[^@\s]{2,}$/.test(s || "");

// Solo para probar en la computadora (wrangler dev con MODO_PRUEBA=1 y en localhost): acepta pases sin firma.
// En elpotaje.capitaltorreon.com nunca aplica: la variable no existe allá y el host no es localhost.
async function quien(pase, env, u) {
  if (env.MODO_PRUEBA === "1" && u.hostname === "localhost") {
    try { let b = String(pase).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); b += "=".repeat((4 - b.length % 4) % 4); const c = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)))); return c.exp > Date.now() / 1000 ? c : null; } catch { return null; }
  }
  return verificarPase(pase, HOST);
}

// «Por qué El Potaje es así»: todo el equipo la lee antes de entrar. Si se cambia el texto, se sube el número y la vuelven a leer.
export const FILOSOFIA_V = 1;
const fijas = (env) => String(env.DUENAS || "").split(",").map((x) => x.trim().toLowerCase()).filter(correoOk);
// quién llama y qué puede hacer
export async function persona(req, env, u) {
  const pase = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const q = await quien(pase, env, u);
  if (!q || !q.email) return { error: json({ error: "sin sesión" }, 401) };
  const email = q.email.toLowerCase();
  const a = { q, email, nombre: limpio(q.name, 80), foto: q.picture || "", permisos: new Set(), suc: "", fija: false };
  if (fijas(env).includes(email)) { PERMISOS.forEach((x) => a.permisos.add(x)); a.fija = true; }
  else {
    const r = await env.DB.prepare("SELECT nombre, permisos, suc FROM usuarios WHERE correo = ?").bind(email).first();
    if (r) { try { JSON.parse(r.permisos).forEach((x) => PERMISOS.includes(x) && a.permisos.add(x)); } catch {} a.suc = SUCS.includes(r.suc) ? r.suc : ""; if (r.nombre) a.nombre = r.nombre; }
  }
  a.filosofia = (await leer(env, "filosofia:" + email, {})).v || 0;
  return a;
}
const puede = (a, ...ps) => ps.some((x) => a.permisos.has(x));
const prohibido = (a) => json({ error: "sin permiso", email: a.email, permisos: [...a.permisos] }, 403);
const torreon0 = (ms = Date.now()) => Math.floor((ms - 6 * 36e5) / 864e5) * 864e5 + 6 * 36e5;   // las 00:00 de Torreón (UTC−6)

// el pedido llega de un teléfono: se revisa todo lo que trae, nada se guarda tal cual
function revisar(p) {
  if (!p || typeof p !== "object") return null;
  const items = {};
  if (!p.items || typeof p.items !== "object") return null;
  const ks = Object.keys(p.items).slice(0, 60);
  for (const k of ks) { const n = Math.floor(Number(p.items[k])); if (/^[a-z0-9_@]{1,60}$/.test(k) && n > 0 && n <= 200) items[k] = n; }
  if (!Object.keys(items).length) return null;
  // el total del teléfono no se usa: lo recalcula el servidor con cotizar(); solo se guarda como referencia si viene bien
  const ahora = Date.now(), recoge = Number(p.recoge), total = Number(p.total) >= 0 && Number(p.total) < 200000 ? Number(p.total) : 0;
  if (!(recoge > ahora - 864e5 && recoge < ahora + 17 * 864e5)) return null;
  if (!SUCS.includes(p.suc)) return null;
  let origen = null; if (p.origen && typeof p.origen === "object") origen = JSON.stringify({ fuente: limpio(p.origen.fuente, 40), campana: limpio(p.origen.campana, 80), anuncio: limpio(p.origen.anuncio, 80) });
  return { recoge, suc: p.suc, items: JSON.stringify(items), total: Math.round(total * 100) / 100, pagado: 0, cubiertos: p.cubiertos ? 1 : 0, recoge_por: limpio(p.recogePor, 40), factura: p.factura ? 1 : 0, origen };
}

const hoyTorreon = () => new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);   // Torreón: UTC−6 todo el año
const diaTorreon = (ms) => new Date(ms - 6 * 36e5).toISOString().slice(0, 10);
async function leer(env, k, def) { const r = await env.DB.prepare("SELECT v FROM ajustes WHERE k = ?").bind(k).first(); try { return r ? JSON.parse(r.v) : def; } catch { return def; } }
async function escribir(env, k, v) { await env.DB.prepare("INSERT INTO ajustes (k, v, t) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(k, JSON.stringify(v), Date.now()).run(); }
const SABORES = ["rojas", "verdes", "ento", "res"];
// ¿el producto lleva algo agotado? enchiladas por sabor (rojas_plato, p16_rojas_res…) o el producto mismo (torta, l_arroz…)
function llevaAgotado(id, ag) {
  const b = id.split("@")[0];
  if (ag.has(b)) return true;
  const m = b.match(/^(rojas|verdes|ento|res)_(plato|seis)$/) || b.match(/^(?:p8|p16|casa|m2|m4)_(.+)$/);
  if (!m) return false;
  return (m[2] ? [m[1]] : m[1].split("_")).some((s) => SABORES.includes(s) && ag.has(s));
}

// el menú con los ajustes del tablero
export async function catalogo(req, env) {
  const a = await env.ASSETS.fetch(new Request(new URL("/pedir/catalogo.js", req.url)));
  let aj = { precios: {}, agotado: { fecha: "", ids: [] } };
  if (env.DB) { try { aj = { precios: await leer(env, "precios", {}), precios_suc: await leer(env, "precios_suc", {}), agotado: await leer(env, "agotado", { fecha: "", ids: [] }), saldo: await leer(env, "saldo", SALDO_DEF), grupal: await leer(env, "grupal", null) }; } catch {} }
  const js = "self.AJUSTES_POTAJE=" + JSON.stringify(aj).replace(/</g, "\\u003c") + ";\n" + (await a.text());
  return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" } });
}

const fila = (r) => ({ ...r, items: JSON.parse(r.items || "{}"), origen: r.origen ? JSON.parse(r.origen) : null });
const nombreCorto = (a) => (String(a.nombre || a.email).replace(/^(ing|lic|dr|dra|mtro|mtra|arq|cp)\.?\s+/i, "").split(/\s+/)[0] || a.email).slice(0, 30);

// cambiar el estado de un pedido, con su hora y quién; «listo» le avisa al comensal una sola vez
async function mover(env, ctx, a, id, estado, cond = "", motivo = "") {
  const t = Date.now(), set = { preparando: ", prepara = COALESCE(prepara, ?1), prepara_nombre = COALESCE(prepara_nombre, ?2), tomado = COALESCE(tomado, ?3)", listo: ", listo_en = ?3, prepara = COALESCE(prepara, ?1), prepara_nombre = COALESCE(prepara_nombre, ?2)", entregado: ", entregado_en = ?3, entrega = ?1", nuevo: ", prepara = NULL, prepara_nombre = NULL, tomado = NULL", cancelado: "" }[estado];
  // motivo: por qué se canceló (no_llego); al regresar a la cola se borra
  const r = await env.DB.prepare(`UPDATE pedidos SET estado = ?4, cambio = ?3, motivo = CASE WHEN ?4 = 'cancelado' THEN ?7 WHEN ?4 = 'nuevo' THEN '' ELSE motivo END${set} WHERE id = ?5 AND (?6 = '' OR suc = ?6)${cond} RETURNING *`).bind(a.email, nombreCorto(a), t, estado, String(id || ""), a.suc, motivo).first();
  if (r && estado === "listo" && r.canal === "app") ctx.waitUntil(avisarListo(env, r.id));
  if (r) await ajustarSaldo(env, r);
  return r ? fila(r) : null;
}
// ═══ Saldo y referidos ═══
const SALDO_DEF = { ref: 3, tarjeta: 2 };
const r2 = (n) => Math.round(n * 100) / 100;
const saldoDe = async (env, sub) => r2(((await env.DB.prepare("SELECT COALESCE(SUM(monto), 0) s FROM saldo WHERE sub = ?").bind(sub).first()) || {}).s || 0);
// cada vez que un pedido de la app cambia de estado, su saldo queda como debe: idempotente, nada se duplica
async function ajustarSaldo(env, r) {
  if (!r || r.canal !== "app" || !r.sub) return;
  const pc = await leer(env, "saldo", SALDO_DEF), t = Date.now(), st = [];
  if (r.estado === "entregado") {
    const conTarjeta = r.pagado && !r.pago ? r2(r.total - (r.saldo_usado || 0)) : 0;   // pagado en la app (no cobrado en la ventanilla)
    if (conTarjeta > 0 && pc.tarjeta > 0) st.push(env.DB.prepare("INSERT OR IGNORE INTO saldo (sub, tipo, monto, pedido, de, creado) VALUES (?, 'tarjeta', ?, ?, '', ?)").bind(r.sub, r2(conTarjeta * pc.tarjeta / 100), r.id, t));
    const ref = await env.DB.prepare("SELECT por FROM referidos WHERE sub = ?").bind(r.sub).first();
    if (ref && pc.ref > 0) st.push(env.DB.prepare("INSERT OR IGNORE INTO saldo (sub, tipo, monto, pedido, de, creado) VALUES (?, 'referido', ?, ?, ?, ?)").bind(ref.por, r2(r.total * pc.ref / 100), r.id, nombreCorto({ nombre: r.cliente, email: "" }), t));
  } else st.push(env.DB.prepare("DELETE FROM saldo WHERE pedido = ? AND tipo IN ('tarjeta', 'referido')").bind(r.id));
  if (r.estado === "cancelado" && r.saldo_usado > 0) st.push(env.DB.prepare("INSERT OR IGNORE INTO saldo (sub, tipo, monto, pedido, de, creado) VALUES (?, 'devolucion', ?, ?, '', ?)").bind(r.sub, r.saldo_usado, r.id, t));
  else if (r.estado !== "cancelado") st.push(env.DB.prepare("DELETE FROM saldo WHERE pedido = ? AND tipo = 'devolucion'").bind(r.id));
  await env.DB.batch(st);
}
// código bonito: nombre y apellido sin acentos (ricardo-lopez); si ya existe, ricardo-lopez-2
const sinAcentos = (x) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
async function codigoDe(env, q) {
  const c = await env.DB.prepare("SELECT codigo FROM codigos WHERE sub = ?").bind(q.sub).first();
  if (c) return c.codigo;
  const ps = sinAcentos(q.name).replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w && !/^(ing|lic|dr|dra|mtro|mtra|arq|sr|sra|cp)$/.test(w));
  let base = (ps.length ? ps.slice(0, 2).join("-") : sinAcentos(String(q.email).split("@")[0]).replace(/[^a-z0-9]/g, "")).slice(0, 24) || "amigo";
  for (let i = 1; i < 50; i++) {
    const cod = i === 1 ? base : base + "-" + i;
    const r = await env.DB.prepare("INSERT OR IGNORE INTO codigos (sub, codigo, nombre, correo, creado) VALUES (?, ?, ?, ?, ?)").bind(q.sub, cod, limpio(q.name, 80), limpio(q.email, 120), Date.now()).run();
    if (r.meta.changes) return cod;
    const y = await env.DB.prepare("SELECT codigo FROM codigos WHERE sub = ?").bind(q.sub).first(); if (y) return y.codigo;
  }
  return null;
}

// ═══ Cierre del día (cron a las 00:15 de Torreón, ver wrangler.jsonc) ═══
// Lo que quedó abierto de días anteriores (nadie lo marcó como entregado ni como «No llegó») se cierra con motivo «cierre»:
// no encabeza la cola de mañana, no cuenta como venta y el saldo que se usó regresa. Además se borra lo vencido:
// límites de más de 2 días, sesiones de agentes vencidas y verificaciones de correo de más de 30 días.
export async function cierreDelDia(env) {
  if (!env.DB) return { cerrados: 0 };
  const ahora = Date.now();
  const r = await env.DB.prepare("UPDATE pedidos SET estado = 'cancelado', motivo = 'cierre', cambio = ?1 WHERE estado IN ('nuevo','preparando','listo') AND recoge < ?2 RETURNING *").bind(ahora, torreon0(ahora)).all();
  const cerrados = r.results || [];
  for (const x of cerrados) await ajustarSaldo(env, x);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM limites WHERE desde < ?").bind(ahora - 2 * 864e5),
    env.DB.prepare("DELETE FROM sesiones WHERE vence < ?").bind(ahora),
    env.DB.prepare("DELETE FROM verificaciones WHERE ultimo < ?1 AND COALESCE(verificado, 0) < ?1").bind(ahora - 30 * 864e5),
  ]);
  return { cerrados: cerrados.length, folios: cerrados.map((x) => x.suc + " " + x.folio) };
}

const actual = async (env, id) => { const r = await env.DB.prepare("SELECT * FROM pedidos WHERE id = ?").bind(String(id || "")).first(); return r ? fila(r) : null; };

export async function pedidos(req, env, u, ctx = { waitUntil() {} }) {
  const p = u.pathname, m = req.method;
  if (!env.DB) return json({ error: "sin base" }, 503);

  if (p === "/api/pedidos" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const P0 = d.pedido && typeof d.pedido === "object" ? d.pedido : {};
    // ¿ya llegó este mismo pedido? (el teléfono lo reenvía con la misma clave si se cortó la señal): se regresa el que ya está
    const clave = /^[a-z0-9-]{8,48}$/.test(String(P0.clave || "")) ? String(P0.clave) : null;
    const yaEsta = async () => { if (!clave) return null; const y = await env.DB.prepare("SELECT id, folio, total, saldo_usado, ref FROM pedidos WHERE sub = ? AND clave = ?").bind(q.sub, clave).first(); return y ? json({ id: y.id, folio: y.folio, total: y.total, saldo_usado: y.saldo_usado, referido: !!y.ref, saldo: await saldoDe(env, q.sub), repetido: true }) : null; };
    const repetido = await yaEsta(); if (repetido) return repetido;
    const x = revisar(P0); if (!x) return json({ error: "pedido", detalle: "El pedido llegó incompleto. Vuelve a armarlo." }, 400);
    await vivo(env);
    if (!sucursalAbierta(x.suc)) return json({ error: "sucursal", detalle: "Esa sucursal todavía no recibe pedidos. Elige otra." }, 400);
    // el total y las reglas los pone el servidor con el mismo catálogo y los precios vivos (combos, sin cebolla y descuento grupal).
    // Anticipación: la de la app (15 min; 25 con Comida para 4), con 2 min de gracia por lo que tarda en llegar.
    const prep = Object.keys(JSON.parse(x.items)).some((k) => k.startsWith("m4_")) ? 25 : 15;
    const cq = cotizar(JSON.parse(x.items), x.recoge, x.suc, { minimo: prep - 2, dice: prep });
    const ag = await leer(env, "agotado", { fecha: "", ids: [] });
    if (ag.fecha === diaTorreon(x.recoge)) { const s_ = new Set(ag.ids), malos = Object.keys(cq.items).filter((k) => llevaAgotado(k, s_)); if (malos.length) return json({ error: "agotado", ids: malos }, 409); }
    if (!cq.ok) return json({ error: cq.k.excede || cq.k.grupal ? "grupal" : "pedido", detalle: cq.errores.join(" ") }, 400);
    x.items = JSON.stringify(cq.items); x.total = cq.total; x.descuento = cq.grupal ? cq.grupal.descuento : 0; x.nivel = cq.grupal ? cq.grupal.nombre : "";
    const hoy = await env.DB.prepare("SELECT COUNT(*) n FROM pedidos WHERE sub = ? AND creado > ?").bind(q.sub, Date.now() - 864e5).first();
    if (hoy && hoy.n >= 30) return json({ error: "demasiados", detalle: "Ya hiciste muchos pedidos hoy. Si necesitas más, escríbenos." }, 429);
    x.folio = await nuevoFolio(env, x.suc, x.recoge);
    const id = crypto.randomUUID(), ahora = Date.now(), st = [];
    // saldo: lo que pide usar, sin pasar de lo que tiene ni del total
    let usar = r2(Math.max(0, Number(d.pedido.saldo) || 0));
    if (usar) usar = Math.min(usar, await saldoDe(env, q.sub), x.total);
    // liga de referido: solo cuenta en su primer pedido y si no es su propia liga
    let ref = null;
    const rc = d.pedido.ref && typeof d.pedido.ref === "object" ? String(d.pedido.ref.codigo || "").toLowerCase() : "";
    if (/^[a-z0-9-]{2,40}$/.test(rc)) {
      const c = await env.DB.prepare("SELECT sub FROM codigos WHERE codigo = ?").bind(rc).first();
      const ya = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM referidos WHERE sub = ?1) r, (SELECT COUNT(*) FROM pedidos WHERE sub = ?1) p").bind(q.sub).first();
      if (c && c.sub !== q.sub && !ya.r && !ya.p) {
        ref = rc;
        st.push(env.DB.prepare("INSERT OR IGNORE INTO referidos (sub, por, codigo, producto, nombre, correo, creado) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(q.sub, c.sub, rc, limpio(d.pedido.ref.producto, 60), limpio(q.name, 80), limpio(q.email, 120), ahora));
      }
    }
    // el saldo se descuenta solo si todavía alcanza en ese instante (el lote es una transacción):
    // dos pedidos al mismo tiempo no gastan el mismo saldo; al segundo le toca sin saldo
    if (usar > 0) st.unshift(env.DB.prepare("INSERT INTO saldo (sub, tipo, monto, pedido, de, creado) SELECT ?1, 'uso', ?2, ?3, '', ?4 WHERE (SELECT COALESCE(SUM(monto), 0) FROM saldo WHERE sub = ?1) >= ?5").bind(q.sub, -usar, id, ahora, usar - 0.001));
    st.splice(usar > 0 ? 1 : 0, 0, env.DB.prepare("INSERT INTO pedidos (id, folio, creado, recoge, suc, items, total, pagado, cubiertos, recoge_por, factura, origen, cliente, correo, sub, estado, cambio, saldo_usado, ref, descuento, nivel, clave) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'nuevo', ?, COALESCE((SELECT -monto FROM saldo WHERE pedido = ? AND tipo = 'uso'), 0), ?, ?, ?, ?)")
      .bind(id, x.folio, ahora, x.recoge, x.suc, x.items, x.total, x.pagado, x.cubiertos, x.recoge_por, x.factura, x.origen, limpio(q.name, 80), limpio(q.email, 120), q.sub, ahora, id, ref, x.descuento, x.nivel, clave));
    // si el mismo pedido entró al mismo tiempo por otro lado (dos reenvíos), la clave única lo frena y se regresa el que quedó
    try { await env.DB.batch(st); } catch (e) { const y = await yaEsta(); if (y) return y; throw e; }
    const hecho = await env.DB.prepare("SELECT saldo_usado FROM pedidos WHERE id = ?").bind(id).first();
    return json({ id, folio: x.folio, total: x.total, saldo_usado: hecho ? hecho.saldo_usado : 0, referido: !!ref, saldo: await saldoDe(env, q.sub) });
  }

  if (p === "/api/saldo" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const codigo = await codigoDe(env, q);
    const movs = (await env.DB.prepare("SELECT tipo, monto, de, creado FROM saldo WHERE sub = ? ORDER BY creado DESC LIMIT 30").bind(q.sub).all()).results || [];
    const g = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM referidos WHERE por = ?1) personas, (SELECT COALESCE(SUM(monto), 0) FROM saldo WHERE sub = ?1 AND tipo = 'referido') ganado, (SELECT COALESCE(SUM(monto), 0) FROM saldo WHERE sub = ?1 AND tipo = 'tarjeta') tarjeta").bind(q.sub).first();
    const por = await env.DB.prepare("SELECT c.nombre FROM referidos r JOIN codigos c ON c.sub = r.por WHERE r.sub = ?").bind(q.sub).first();
    return json({ codigo, saldo: await saldoDe(env, q.sub), movs, personas: g.personas, ganado: r2(g.ganado), tarjeta: r2(g.tarjeta), te_refirio: por ? nombreCorto({ nombre: por.nombre, email: "" }) : null, pc: await leer(env, "saldo", SALDO_DEF) });
  }

  if (p === "/api/pedidos/llegue" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const b = Math.floor(Number(d.bahia)); if (!(b >= 1 && b <= 4)) return json({ error: "bahía" }, 400);
    const r = await env.DB.prepare("UPDATE pedidos SET llego = ?, bahia = ? WHERE id = ? AND sub = ? AND estado IN ('nuevo','preparando','listo')").bind(Date.now(), b, String(d.id || ""), q.sub).run();
    return r.meta.changes > 0 ? json({ ok: true }) : json({ ok: false, error: "cerrado" }, 409);
  }

  if (p === "/api/pedidos/estado" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const ids = (Array.isArray(d.ids) ? d.ids : []).map(String).filter((x) => /^[0-9a-f-]{36}$/.test(x)).slice(0, 10);
    if (!ids.length) return json({ pedidos: [] });
    const r = await env.DB.prepare(`SELECT id, folio, estado, motivo, suc, total, saldo_usado, listo_en, entregado_en, llego, bahia, tomado FROM pedidos WHERE sub = ? AND id IN (${ids.map(() => "?").join(",")})`).bind(q.sub, ...ids).all();
    return json({ pedidos: r.results || [] });
  }

  if (p === "/api/avisos/llave" && m === "GET") return json({ llave: env.VAPID_PUBLICA || "" });
  if (p === "/api/avisos/suscribir" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const ep = String((d.sub || {}).endpoint || "");
    if (!/^https:\/\/[^\s]{10,900}$/.test(ep)) return json({ error: "suscripción" }, 400);
    await env.DB.prepare("INSERT INTO avisos (endpoint, sub, creado) VALUES (?, ?, ?) ON CONFLICT(endpoint) DO UPDATE SET sub = excluded.sub, creado = excluded.creado").bind(ep, q.sub, Date.now()).run();
    return json({ ok: true });
  }
  if (p === "/api/avisos/ultimo" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const r = await env.DB.prepare("SELECT ultimo FROM avisos WHERE endpoint = ?").bind(String(d.endpoint || "").slice(0, 1000)).first();
    return json(r && r.ultimo ? JSON.parse(r.ultimo) : {});
  }

  if (!/^\/api\/(tablero|equipo|cocina|ventanilla)\//.test(p)) return null;
  const a = await persona(req, env, u);
  if (a.error) return a.error;
  const yo = { email: a.email, nombre: a.nombre, foto: a.foto, permisos: [...a.permisos], suc: a.suc, fija: a.fija, filosofia: a.filosofia, filosofiaV: FILOSOFIA_V };
  if (p === "/api/equipo/yo") return json(yo);
  if (p === "/api/tablero/yo") return json({ ...yo, duena: puede(a, "tablero") });
  if (p === "/api/equipo/filosofia" && m === "POST") {
    if (!a.permisos.size) return prohibido(a);
    const d = await req.json().catch(() => ({}));
    if (Number(d.v) !== FILOSOFIA_V) return json({ error: "versión", v: FILOSOFIA_V }, 409);
    await escribir(env, "filosofia:" + a.email, { v: FILOSOFIA_V, t: Date.now(), nombre: a.nombre });
    return json({ ok: true, v: FILOSOFIA_V });
  }
  // no se la pueden saltar: sin leerla, nada más del equipo responde
  if (a.permisos.size && a.filosofia < FILOSOFIA_V) return json({ error: "filosofia", v: FILOSOFIA_V }, 428);

  // ═══ Usuarios y permisos ═══
  if (p === "/api/equipo/usuarios") {
    if (!puede(a, "usuarios")) return prohibido(a);
    if (m === "GET") {
      const r = await env.DB.prepare("SELECT correo, nombre, permisos, suc, alta, por, visto, visto_donde FROM usuarios ORDER BY alta").all();
      const fl = {}; ((await env.DB.prepare("SELECT k, v FROM ajustes WHERE k LIKE 'filosofia:%'").all()).results || []).forEach((x) => { try { const o = JSON.parse(x.v); fl[x.k.slice(10)] = o.v >= FILOSOFIA_V ? o.t : 0; } catch {} });
      return json({ fijas: fijas(env), filosofia: fl, usuarios: (r.results || []).filter((x) => !fijas(env).includes(x.correo)).map((x) => ({ ...x, permisos: JSON.parse(x.permisos || "[]"), filosofia: fl[x.correo] || 0 })) });
    }
    if (m === "PUT") {
      const d = await req.json().catch(() => ({}));
      const correo = String(d.correo || "").trim().toLowerCase();
      if (!correoOk(correo)) return json({ error: "correo" }, 400);
      if (fijas(env).includes(correo)) return json({ error: "fija" }, 400);
      let permisos = [...new Set((Array.isArray(d.permisos) ? d.permisos : []).filter((x) => PERMISOS.includes(x)))];
      if (correo === a.email && !permisos.includes("usuarios")) permisos.push("usuarios");   // nadie se quita a sí misma la llave
      const suc = SUCS.includes(d.suc) ? d.suc : "";
      const n = await env.DB.prepare("SELECT COUNT(*) n FROM usuarios").first();
      if (n && n.n >= 60) return json({ error: "demasiados" }, 400);
      await env.DB.prepare("INSERT INTO usuarios (correo, nombre, permisos, suc, alta, por) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(correo) DO UPDATE SET nombre = excluded.nombre, permisos = excluded.permisos, suc = excluded.suc")
        .bind(correo, limpio(d.nombre, 60), JSON.stringify(permisos), suc, Date.now(), a.email).run();
      return json({ ok: true });
    }
    if (m === "DELETE") {
      const correo = String(u.searchParams.get("correo") || "").toLowerCase();
      if (correo === a.email) return json({ error: "a ti misma no" }, 400);
      await env.DB.prepare("DELETE FROM usuarios WHERE correo = ?").bind(correo).run();
      return json({ ok: true });
    }
  }

  // ═══ Preparación y ventanilla ═══
  if (p === "/api/cocina/pedidos" && m === "GET") {
    if (!puede(a, "preparar", "ventanilla", "tablero")) return prohibido(a);
    const suc = a.suc || (SUCS.includes(u.searchParams.get("suc")) ? u.searchParams.get("suc") : ""), h0 = torreon0(), donde = u.searchParams.get("donde");
    if (["preparar", "ventanilla"].includes(donde) && !a.fija) ctx.waitUntil(env.DB.prepare("UPDATE usuarios SET visto = ?, visto_suc = ?, visto_donde = ?, nombre = CASE WHEN nombre IS NULL OR nombre = '' THEN ? ELSE nombre END WHERE correo = ?").bind(Date.now(), suc, donde, a.nombre, a.email).run());
    // las dueñas fijas no están en la tabla: su «en turno» va en ajustes
    if (["preparar", "ventanilla"].includes(donde) && a.fija) ctx.waitUntil(escribir(env, "turno:" + a.email, { nombre: a.nombre, suc, donde, t: Date.now() }));
    const r = await env.DB.prepare("SELECT * FROM pedidos WHERE (?1 = '' OR suc = ?1) AND ((recoge >= ?2 AND recoge < ?3) OR (estado IN ('nuevo','preparando','listo') AND recoge >= ?4 AND recoge < ?2)) ORDER BY recoge LIMIT 2000")
      .bind(suc, h0, h0 + 864e5, h0 - 2 * 864e5).all();
    const hace = Date.now() - 3 * 60e3;
    const t1 = await env.DB.prepare("SELECT correo, nombre, visto_suc suc, visto_donde donde, visto FROM usuarios WHERE visto > ?").bind(hace).all();
    const t2 = await env.DB.prepare("SELECT k, v FROM ajustes WHERE k LIKE 'turno:%'").all();
    const turno = [...(t1.results || []), ...(t2.results || []).map((x) => { const v = JSON.parse(x.v); return { correo: x.k.slice(6), nombre: v.nombre, suc: v.suc, donde: v.donde, visto: v.t }; }).filter((x) => x.visto > hace)]
      .filter((x) => !suc || !x.suc || x.suc === suc).map((x) => ({ ...x, nombre: nombreCorto({ nombre: x.nombre, email: x.correo }) }));
    const ag = await leer(env, "agotado", { fecha: "", ids: [] });
    return json({ ahora: Date.now(), suc, yo, turno, agotado: ag.fecha === hoyTorreon() ? ag.ids : [], pedidos: (r.results || []).map(fila) });
  }

  if (p.startsWith("/api/cocina/") && m === "POST") {
    const d = await req.json().catch(() => ({})), accion = p.slice(12);
    const cocina = puede(a, "preparar", "tablero"), frente = puede(a, "ventanilla", "preparar", "tablero");
    let r = null;
    if (accion === "tomar") { if (!cocina) return prohibido(a); r = await mover(env, ctx, a, d.id, "preparando", " AND estado = 'nuevo'"); if (!r) return json({ error: "ya lo tomaron", pedido: await actual(env, d.id) }, 409); }
    else if (accion === "siguiente") {
      if (!cocina) return prohibido(a);
      const suc = a.suc || (SUCS.includes(d.suc) ? d.suc : "");
      // el más urgente: quien ya llegó, luego drive-thru (está esperando en la ventanilla), luego por hora de recogida
      for (let i = 0; i < 4 && !r; i++) {
        const c = await env.DB.prepare("SELECT id FROM pedidos WHERE estado = 'nuevo' AND (?1 = '' OR suc = ?1) AND recoge >= ?3 AND recoge < ?2 ORDER BY (llego IS NULL), (canal <> 'drive'), recoge LIMIT 1").bind(suc, torreon0() + 864e5, torreon0()).first();
        if (!c) return json({ error: "no hay" }, 404);
        r = await mover(env, ctx, a, c.id, "preparando", " AND estado = 'nuevo'");
      }
    }
    else if (accion === "soltar") { if (!cocina) return prohibido(a); r = await mover(env, ctx, a, d.id, "nuevo", puede(a, "tablero") ? " AND estado = 'preparando'" : " AND estado = 'preparando' AND prepara = ?1"); }
    else if (accion === "listo") { if (!cocina) return prohibido(a); r = await mover(env, ctx, a, d.id, "listo", " AND estado IN ('nuevo','preparando')"); }
    else if (accion === "entregado") {
      if (!frente) return prohibido(a);
      r = await mover(env, ctx, a, d.id, "entregado", puede(a, "tablero") ? " AND estado IN ('listo','preparando','nuevo')" : " AND estado = 'listo'");
      if (r && d.cobrado) { await env.DB.prepare("UPDATE pedidos SET pagado = 1, pago = CASE WHEN pago IS NULL OR pago IN ('', 'por cobrar') THEN ?1 ELSE pago END WHERE id = ?2").bind(["efectivo", "tarjeta"].includes(d.cobrado) ? d.cobrado : "tarjeta", r.id).run(); r.pagado = 1; r.pago = r.pago && r.pago !== 'por cobrar' ? r.pago : d.cobrado; }
    }
    else if (accion === "regresar") {
      if (!frente) return prohibido(a);
      const x = await actual(env, d.id); if (!x) return json({ error: "no existe" }, 404);
      const atras = { listo: "preparando", entregado: "listo", cancelado: "nuevo", preparando: "nuevo" }[x.estado]; if (!atras) return json({ error: "estado" }, 400);
      r = await mover(env, ctx, a, d.id, atras, ` AND estado = '${x.estado}'`);
      if (r && atras === "preparando") await env.DB.prepare("UPDATE pedidos SET listo_en = NULL WHERE id = ?").bind(r.id).run();
    }
    else if (accion === "llego") {
      if (!frente) return prohibido(a);
      const b = Math.floor(Number(d.bahia)) || 0;
      const x = await env.DB.prepare("UPDATE pedidos SET llego = ?, bahia = ? WHERE id = ? AND (? = '' OR suc = ?) RETURNING *").bind(Date.now(), b >= 1 && b <= 4 ? b : null, String(d.id || ""), a.suc, a.suc).first();
      r = x ? fila(x) : null;
    }
    else if (accion === "cancelar") { if (!frente) return prohibido(a); r = await mover(env, ctx, a, d.id, "cancelado", " AND estado IN ('nuevo','preparando','listo')"); }
    // «No llegó»: nadie pasó por él. Se cierra (no cuenta como venta ni encabeza la cola de mañana); «Deshacer» lo regresa
    else if (accion === "no_llego") { if (!frente) return prohibido(a); r = await mover(env, ctx, a, d.id, "cancelado", " AND estado IN ('nuevo','preparando','listo')", "no_llego"); }
    else return json({ error: "no existe" }, 404);
    return r ? json({ pedido: r }) : json({ error: "no cambió", pedido: await actual(env, d.id) }, 409);
  }

  if (p === "/api/ventanilla/pedidos" && m === "POST") {
    if (!puede(a, "ventanilla", "preparar", "tablero")) return prohibido(a);
    const d = await req.json().catch(() => ({}));
    const suc = a.suc || d.suc;
    const x = revisar({ ...d, suc, recoge: Date.now(), total: 0 }); if (!x) return json({ error: "pedido" }, 400);
    await vivo(env);
    if (!sucursalAbierta(x.suc)) return json({ error: "sucursal" }, 400);
    const ag = await leer(env, "agotado", { fecha: "", ids: [] });
    if (ag.fecha === hoyTorreon()) { const s_ = new Set(ag.ids), malos = Object.keys(JSON.parse(x.items)).filter((k) => llevaAgotado(k, s_)); if (malos.length) return json({ error: "agotado", ids: malos }, 409); }
    // el total lo pone el servidor con los precios vivos de esa sucursal (si cambió un precio, se cobra el nuevo aunque la pantalla no haya recargado)
    const cq = cotizar(JSON.parse(x.items), undefined, x.suc);
    if (!cq.ok) return json({ error: "pedido", detalle: cq.errores.join(" ") }, 400);
    const id = crypto.randomUUID(), ahora = Date.now(), pago = ["efectivo", "tarjeta", "por cobrar"].includes(d.pago) ? d.pago : "por cobrar";
    const folio = await nuevoFolio(env, suc, ahora, true);
    await env.DB.prepare("INSERT INTO pedidos (id, folio, creado, recoge, suc, items, total, pagado, cubiertos, recoge_por, factura, origen, cliente, correo, sub, estado, cambio, canal, auto, pago, llego, descuento, nivel) VALUES (?1, ?11, ?2, ?2, ?3, ?4, ?5, ?6, ?7, '', 0, NULL, ?8, '', ?9, 'nuevo', ?2, 'drive', ?8, ?10, ?2, ?12, ?13)")
      .bind(id, ahora, suc, JSON.stringify(cq.items), cq.total, pago === "por cobrar" ? 0 : 1, x.cubiertos, limpio(d.auto, 60), "drive:" + a.email, pago, folio, cq.grupal ? cq.grupal.descuento : 0, cq.grupal ? cq.grupal.nombre : "").run();
    return json({ pedido: await actual(env, id) });
  }

  if (!puede(a, "tablero") && !(p === "/api/tablero/agotado" && puede(a, "disponible", "preparar", "ventanilla")) && !((p === "/api/tablero/precios" || p === "/api/tablero/precios_suc") && puede(a, "precios")) && !(p === "/api/tablero/saldo" && puede(a, "precios")) && !(p === "/api/tablero/grupal" && puede(a, "precios"))) return prohibido(a);

  if (p === "/api/tablero/pedidos" && m === "GET") {
    const desde = Number(u.searchParams.get("desde")), hasta = Number(u.searchParams.get("hasta"));
    if (!(desde > 0 && hasta > desde && hasta - desde <= 121 * 864e5)) return json({ error: "fechas" }, 400);
    const r = await env.DB.prepare("SELECT * FROM pedidos WHERE recoge >= ? AND recoge < ? ORDER BY recoge LIMIT 20000").bind(desde, hasta).all();
    return json({ pedidos: (r.results || []).map(fila) });
  }

  if (p === "/api/tablero/estado" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    if (!ESTADOS.includes(d.estado)) return json({ error: "estado" }, 400);
    const r = await mover(env, ctx, a, d.id, d.estado, ESTADOS.includes(d.de) ? ` AND estado = '${d.de}'` : "", d.estado === "cancelado" && d.motivo === "no_llego" ? "no_llego" : "");
    if (!r) return json({ error: "ya cambió", pedido: await actual(env, d.id) }, 409);
    return json({ ok: true, pedido: r });
  }

  if (p === "/api/tablero/ajustes") {
    if (!puede(a, "tablero")) return prohibido(a);
    if (m === "GET") { const r = await env.DB.prepare("SELECT v, t FROM ajustes WHERE k = 'tablero'").first(); return json(r ? { ajustes: JSON.parse(r.v), t: r.t } : { ajustes: null }); }
    if (m === "PUT") {
      const txt = await req.text(); if (txt.length > 200000) return json({ error: "grande" }, 413);
      let d; try { d = JSON.parse(txt); } catch { return json({ error: "json" }, 400); }
      if (!d || typeof d.ajustes !== "object") return json({ error: "ajustes" }, 400);
      await env.DB.prepare("INSERT INTO ajustes (k, v, t) VALUES ('tablero', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(JSON.stringify(d.ajustes), Date.now()).run();
      return json({ ok: true });
    }
  }

  // precios por sucursal: encima de los generales; vacío = el general. Los descuentos grupales no cambian por sucursal.
  if (p === "/api/tablero/precios_suc") {
    if (m === "GET") return json({ precios_suc: await leer(env, "precios_suc", {}) });
    if (m === "PUT") {
      if (!puede(a, "precios")) return prohibido(a);
      const d = await req.json().catch(() => ({})), out = {};
      for (const [s, lista] of Object.entries(d.precios_suc || {}).slice(0, 10)) {
        if (!/^[a-z0-9_]{2,30}$/.test(s) || !lista || typeof lista !== "object") continue;
        const o = {};
        for (const [k, v] of Object.entries(lista).slice(0, 120)) { const n = Math.round(Number(v) * 100) / 100; if (/^(form|pack|litro|extra|comp|res|combo)\.[a-z0-9_]{1,30}$/.test(k) && n > 0 && n <= 5000) o[k] = n; }
        if (Object.keys(o).length) out[s] = o;
      }
      await escribir(env, "precios_suc", out); return json({ precios_suc: out });
    }
  }
  if (p === "/api/tablero/precios") {
    if (m === "GET") return json({ precios: await leer(env, "precios", {}) });
    if (m === "PUT") {
      if (!puede(a, "precios")) return prohibido(a);
      const d = await req.json().catch(() => ({})), out = {};
      for (const [k, v] of Object.entries(d.precios || {}).slice(0, 120)) { const n = Math.round(Number(v) * 100) / 100; if (/^(form|pack|litro|extra|comp|res|combo)\.[a-z0-9_]{1,30}$/.test(k) && n > 0 && n <= 5000) out[k] = n; }
      await escribir(env, "precios", out); return json({ precios: out });
    }
  }

  // descuentos grupales: niveles (desde cuántas enchiladas y qué %), máximo por pedido y días de anticipación
  if (p === "/api/tablero/grupal") {
    if (m === "GET") return json({ grupal: await leer(env, "grupal", null) });
    if (m === "PUT") {
      if (!puede(a, "precios")) return prohibido(a);
      const d = await req.json().catch(() => ({})), g = d.grupal || {}, n = (x, lo, hi) => Math.round(Math.min(hi, Math.max(lo, Number(x) || 0)) * 10) / 10;
      const niveles = (Array.isArray(g.niveles) ? g.niveles : []).slice(0, 3).map((x) => ({ desde: Math.round(n(x.desde, 1, 5000)), pc: n(x.pc, 0, 50) }));
      if (niveles.length !== 3 || !(niveles[0].desde < niveles[1].desde && niveles[1].desde < niveles[2].desde)) return json({ error: "Los niveles van de menos a más enchiladas." }, 400);
      const out = { niveles, max: Math.round(n(g.max, niveles[2].desde, 5000)), dias: Math.round(n(g.dias, 0, 15)) };
      await escribir(env, "grupal", out); return json({ grupal: out });
    }
  }

  // el bot: cómo están los canales, las conversaciones y probarlo desde el tablero
  if (p === "/api/tablero/bot" && m === "GET") {
    const conv = (await env.DB.prepare("SELECT c.id, c.canal, c.contacto, c.correo, c.actualizado, (SELECT texto FROM mensajes_bot WHERE conv = c.id AND de = 'cliente' ORDER BY creado DESC LIMIT 1) ultimo, (SELECT COUNT(*) FROM mensajes_bot WHERE conv = c.id AND de = 'cliente') n FROM conversaciones c WHERE c.canal <> 'prueba' ORDER BY c.actualizado DESC LIMIT 40").all()).results || [];
    const vias = (await env.DB.prepare("SELECT via, COUNT(*) n, COALESCE(SUM(total), 0) venta FROM pedidos WHERE creado > ? AND estado <> 'cancelado' GROUP BY via").bind(Date.now() - 30 * 864e5).all()).results || [];
    const g = await env.DB.prepare("SELECT COUNT(*) n, COALESCE(SUM(descuento), 0) d FROM pedidos WHERE descuento > 0 AND creado > ? AND estado <> 'cancelado'").bind(Date.now() - 30 * 864e5).first();
    const cl = await env.DB.prepare("SELECT COUNT(*) n FROM clientes").first();
    return json({ canales: { correo_saliente: !!env.RESEND_API_KEY, whatsapp: !!(env.WA_TOKEN && env.WA_NUMERO_ID && env.WA_SECRETO) }, conversaciones: conv.map((c) => ({ ...c, contacto: c.canal === "whatsapp" ? c.contacto.slice(0, -4).replace(/\d/g, "•") + c.contacto.slice(-4) : c.canal === "web" || c.canal === "app" ? "" : c.contacto })), vias, grupales: g, clientes_correo: cl.n, formato: FORMATO });
  }
  if (p === "/api/tablero/bot/conv" && m === "GET") {
    const id = String(u.searchParams.get("id") || "").slice(0, 200);
    return json({ mensajes: (await env.DB.prepare("SELECT de, texto, creado FROM mensajes_bot WHERE conv = ? ORDER BY creado DESC LIMIT 60").bind(id).all()).results.reverse() });
  }
  if (p === "/api/tablero/bot/probar" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    if (d.reiniciar) { await env.DB.prepare("DELETE FROM conversaciones WHERE id = ?").bind("prueba:" + a.email).run(); return json({ ok: true }); }
    const r = await conversar(env, { canal: "prueba", contacto: a.email, texto: limpio(d.texto, 3000), u });
    return json({ respuesta: r.respuesta });
  }

  if (p === "/api/tablero/referidos" && m === "GET") {
    const top = (await env.DB.prepare(`SELECT c.codigo, c.nombre, c.correo,
        (SELECT COUNT(*) FROM referidos r WHERE r.por = c.sub) personas,
        (SELECT COUNT(*) FROM pedidos x JOIN referidos r ON x.sub = r.sub WHERE r.por = c.sub AND x.estado <> 'cancelado') pedidos,
        (SELECT COALESCE(SUM(x.total), 0) FROM pedidos x JOIN referidos r ON x.sub = r.sub WHERE r.por = c.sub AND x.estado <> 'cancelado') venta,
        (SELECT COALESCE(SUM(s.monto), 0) FROM saldo s WHERE s.sub = c.sub AND s.tipo = 'referido') ganado,
        (SELECT COALESCE(SUM(s.monto), 0) FROM saldo s WHERE s.sub = c.sub) saldo
      FROM codigos c ORDER BY venta DESC, personas DESC LIMIT 200`).all()).results || [];
    const tot = await env.DB.prepare(`SELECT COALESCE(SUM(CASE WHEN tipo = 'referido' THEN monto END), 0) referido, COALESCE(SUM(CASE WHEN tipo = 'tarjeta' THEN monto END), 0) tarjeta,
      COALESCE(-SUM(CASE WHEN tipo = 'uso' THEN monto END), 0) - COALESCE(SUM(CASE WHEN tipo = 'devolucion' THEN monto END), 0) usado, COALESCE(SUM(monto), 0) pendiente FROM saldo`).first();
    const nuevos = (await env.DB.prepare("SELECT r.nombre, r.producto, r.creado, c.nombre por FROM referidos r LEFT JOIN codigos c ON c.sub = r.por ORDER BY r.creado DESC LIMIT 20").all()).results || [];
    return json({ top: top.filter((x) => x.personas > 0), ligas: top.length, totales: tot, nuevos, pc: await leer(env, "saldo", SALDO_DEF) });
  }
  if (p === "/api/tablero/saldo" && m === "PUT") {
    if (!puede(a, "precios")) return prohibido(a);
    const d = await req.json().catch(() => ({})), v = (n) => Math.round(Math.min(10, Math.max(0, Number(n) || 0)) * 10) / 10;
    const pc = { ref: v(d.ref), tarjeta: v(d.tarjeta) }; await escribir(env, "saldo", pc); return json({ pc });
  }

  if (p === "/api/tablero/agotado") {
    if (m === "GET") { const a_ = await leer(env, "agotado", { fecha: "", ids: [] }); return json({ hoy: hoyTorreon(), ids: a_.fecha === hoyTorreon() ? a_.ids : [] }); }
    if (m === "PUT") {
      if (!puede(a, "disponible")) return prohibido(a);
      const d = await req.json().catch(() => ({}));
      const ids = [...new Set((Array.isArray(d.ids) ? d.ids : []).map(String).filter((s) => /^[a-z0-9_]{1,30}$/.test(s)))].slice(0, 40);
      await escribir(env, "agotado", { fecha: hoyTorreon(), ids }); return json({ hoy: hoyTorreon(), ids });
    }
  }
  return json({ error: "no existe" }, 404);
}
