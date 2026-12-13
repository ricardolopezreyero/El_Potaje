// RLR · El Potaje · pedidos de la app y API del tablero de las dueñas — Ricardo López Reyero
// App (con el pase del login de la casa):
//   POST /api/pedidos         {pase, pedido}   → guarda el pedido (estado «nuevo») y devuelve su id
//   POST /api/pedidos/llegue  {pase, id, bahia} → «Llegué · bahía N» (solo quien hizo el pedido)
// Tablero (cabecera authorization: Bearer <pase>; solo correos de dueñas):
//   GET  /api/tablero/yo                     → quién es y si tiene acceso
//   GET  /api/tablero/pedidos?desde=&hasta=  → pedidos por hora de recogida (ms; máximo 120 días)
//   POST /api/tablero/estado  {id, estado}   → nuevo · preparando · listo · entregado · cancelado
//   GET/PUT /api/tablero/ajustes             → recetas, inventario, proveedores y colchón (un JSON)
//   GET/PUT /api/tablero/duenas              → correos con acceso (los del secreto DUENAS no se pueden quitar)
//   GET/PUT /api/tablero/precios  {precios}  → precios que cobra la app (clave como 'pack.p8': número); vacío = precio base
//   GET/PUT /api/tablero/agotado  {ids}      → lo que se acabó HOY (sabores o productos); al día siguiente vuelve solo
// Menú: GET /pedir/catalogo.js sale con self.AJUSTES_POTAJE = {precios, agotado} antepuesto.
import { verificarPase } from "./verificar.js";

const HOST = "elpotaje.capitaltorreon.com";
const SUCS = ["jardin", "constitucion", "norte"];
const ESTADOS = ["nuevo", "preparando", "listo", "entregado", "cancelado"];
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

async function duenas(env) {
  const fijas = String(env.DUENAS || "").split(",").map((s) => s.trim().toLowerCase()).filter(correoOk);
  const r = await env.DB.prepare("SELECT v FROM ajustes WHERE k = 'duenas'").first();
  let extra = []; try { extra = JSON.parse(r ? r.v : "[]"); } catch {}
  return { fijas, extra: extra.filter((e) => correoOk(e) && !fijas.includes(e)) };
}

async function duena(req, env, u) {
  const pase = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const q = await quien(pase, env, u);
  if (!q || !q.email) return { error: json({ error: "sin sesión" }, 401) };
  const d = await duenas(env), email = q.email.toLowerCase();
  if (!d.fijas.includes(email) && !d.extra.includes(email)) return { error: json({ error: "sin acceso", email }, 403), q };
  return { q, d };
}

// el pedido llega de un teléfono: se revisa todo lo que trae, nada se guarda tal cual
function revisar(p) {
  if (!p || typeof p !== "object") return null;
  const items = {};
  if (!p.items || typeof p.items !== "object") return null;
  const ks = Object.keys(p.items).slice(0, 60);
  for (const k of ks) { const n = Math.floor(Number(p.items[k])); if (/^[a-z0-9_@]{1,48}$/.test(k) && n > 0 && n <= 50) items[k] = n; }
  if (!Object.keys(items).length) return null;
  const ahora = Date.now(), recoge = Number(p.recoge), total = Number(p.total);
  if (!(recoge > ahora - 864e5 && recoge < ahora + 17 * 864e5)) return null;
  if (!(total >= 0 && total < 50000)) return null;
  if (!SUCS.includes(p.suc)) return null;
  let origen = null; if (p.origen && typeof p.origen === "object") origen = JSON.stringify({ fuente: limpio(p.origen.fuente, 40), campana: limpio(p.origen.campana, 80), anuncio: limpio(p.origen.anuncio, 80) });
  return { folio: limpio(p.folio, 8).replace(/\D/g, "") || "0", recoge, suc: p.suc, items: JSON.stringify(items), total: Math.round(total * 100) / 100, pagado: p.pagado ? 1 : 0, cubiertos: p.cubiertos ? 1 : 0, recoge_por: limpio(p.recogePor, 40), factura: p.factura ? 1 : 0, origen };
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
  if (env.DB) { try { aj = { precios: await leer(env, "precios", {}), agotado: await leer(env, "agotado", { fecha: "", ids: [] }) }; } catch {} }
  const js = "self.AJUSTES_POTAJE=" + JSON.stringify(aj).replace(/</g, "\\u003c") + ";\n" + (await a.text());
  return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" } });
}

const fila = (r) => ({ ...r, items: JSON.parse(r.items || "{}"), origen: r.origen ? JSON.parse(r.origen) : null });

export async function pedidos(req, env, u) {
  const p = u.pathname, m = req.method;
  if (!env.DB) return json({ error: "sin base" }, 503);

  if (p === "/api/pedidos" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const x = revisar(d.pedido); if (!x) return json({ error: "pedido" }, 400);
    const ag = await leer(env, "agotado", { fecha: "", ids: [] });
    if (ag.fecha === diaTorreon(x.recoge)) { const s_ = new Set(ag.ids), malos = Object.keys(JSON.parse(x.items)).filter((k) => llevaAgotado(k, s_)); if (malos.length) return json({ error: "agotado", ids: malos }, 409); }
    const hoy = await env.DB.prepare("SELECT COUNT(*) n FROM pedidos WHERE sub = ? AND creado > ?").bind(q.sub, Date.now() - 864e5).first();
    if (hoy && hoy.n >= 30) return json({ error: "demasiados" }, 429);
    const id = crypto.randomUUID(), ahora = Date.now();
    await env.DB.prepare("INSERT INTO pedidos (id, folio, creado, recoge, suc, items, total, pagado, cubiertos, recoge_por, factura, origen, cliente, correo, sub, estado, cambio) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'nuevo', ?)")
      .bind(id, x.folio, ahora, x.recoge, x.suc, x.items, x.total, x.pagado, x.cubiertos, x.recoge_por, x.factura, x.origen, limpio(q.name, 80), limpio(q.email, 120), q.sub, ahora).run();
    return json({ id });
  }

  if (p === "/api/pedidos/llegue" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    const q = await quien(d.pase, env, u); if (!q || !q.sub) return json({ error: "sin sesión" }, 401);
    const b = Math.floor(Number(d.bahia)); if (!(b >= 1 && b <= 4)) return json({ error: "bahía" }, 400);
    const r = await env.DB.prepare("UPDATE pedidos SET llego = ?, bahia = ? WHERE id = ? AND sub = ?").bind(Date.now(), b, String(d.id || ""), q.sub).run();
    return json({ ok: r.meta.changes > 0 });
  }

  if (!p.startsWith("/api/tablero/")) return null;
  const a = await duena(req, env, u);
  if (p === "/api/tablero/yo") return a.error && !a.q ? a.error : json({ email: (a.q || {}).email, nombre: (a.q || {}).name, foto: (a.q || {}).picture || "", duena: !a.error });
  if (a.error) return a.error;

  if (p === "/api/tablero/pedidos" && m === "GET") {
    const desde = Number(u.searchParams.get("desde")), hasta = Number(u.searchParams.get("hasta"));
    if (!(desde > 0 && hasta > desde && hasta - desde <= 121 * 864e5)) return json({ error: "fechas" }, 400);
    const r = await env.DB.prepare("SELECT * FROM pedidos WHERE recoge >= ? AND recoge < ? ORDER BY recoge LIMIT 20000").bind(desde, hasta).all();
    return json({ pedidos: (r.results || []).map(fila) });
  }

  if (p === "/api/tablero/estado" && m === "POST") {
    const d = await req.json().catch(() => ({}));
    if (!ESTADOS.includes(d.estado)) return json({ error: "estado" }, 400);
    const r = await env.DB.prepare("UPDATE pedidos SET estado = ?, cambio = ? WHERE id = ?").bind(d.estado, Date.now(), String(d.id || "")).run();
    return json({ ok: r.meta.changes > 0 });
  }

  if (p === "/api/tablero/ajustes") {
    if (m === "GET") { const r = await env.DB.prepare("SELECT v, t FROM ajustes WHERE k = 'tablero'").first(); return json(r ? { ajustes: JSON.parse(r.v), t: r.t } : { ajustes: null }); }
    if (m === "PUT") {
      const txt = await req.text(); if (txt.length > 200000) return json({ error: "grande" }, 413);
      let d; try { d = JSON.parse(txt); } catch { return json({ error: "json" }, 400); }
      if (!d || typeof d.ajustes !== "object") return json({ error: "ajustes" }, 400);
      await env.DB.prepare("INSERT INTO ajustes (k, v, t) VALUES ('tablero', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(JSON.stringify(d.ajustes), Date.now()).run();
      return json({ ok: true });
    }
  }

  if (p === "/api/tablero/duenas") {
    if (m === "GET") return json(a.d);
    if (m === "PUT") {
      const d = await req.json().catch(() => ({}));
      const lista = [...new Set((Array.isArray(d.duenas) ? d.duenas : []).map((s) => String(s).trim().toLowerCase()).filter(correoOk))].filter((e) => !a.d.fijas.includes(e)).slice(0, 30);
      await env.DB.prepare("INSERT INTO ajustes (k, v, t) VALUES ('duenas', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t").bind(JSON.stringify(lista), Date.now()).run();
      return json({ fijas: a.d.fijas, extra: lista });
    }
  }
  if (p === "/api/tablero/precios") {
    if (m === "GET") return json({ precios: await leer(env, "precios", {}) });
    if (m === "PUT") {
      const d = await req.json().catch(() => ({})), out = {};
      for (const [k, v] of Object.entries(d.precios || {}).slice(0, 120)) { const n = Math.round(Number(v) * 100) / 100; if (/^(form|pack|litro|extra|comp|res|combo)\.[a-z0-9_]{1,30}$/.test(k) && n > 0 && n <= 5000) out[k] = n; }
      await escribir(env, "precios", out); return json({ precios: out });
    }
  }

  if (p === "/api/tablero/agotado") {
    if (m === "GET") { const a_ = await leer(env, "agotado", { fecha: "", ids: [] }); return json({ hoy: hoyTorreon(), ids: a_.fecha === hoyTorreon() ? a_.ids : [] }); }
    if (m === "PUT") {
      const d = await req.json().catch(() => ({}));
      const ids = [...new Set((Array.isArray(d.ids) ? d.ids : []).map(String).filter((s) => /^[a-z0-9_]{1,30}$/.test(s)))].slice(0, 40);
      await escribir(env, "agotado", { fecha: hoyTorreon(), ids }); return json({ hoy: hoyTorreon(), ids });
    }
  }
  return json({ error: "no existe" }, 404);
}
