// RLR · El Potaje · cuentas por correo, pedidos del bot y API para agentes de IA — Ricardo López Reyero
// Hecho para que un agente de IA (o una persona por WhatsApp o correo) pida de cero a pedido sin pantallas raras:
//   GET  /api/agente/menu                       → menú vivo con ids, precios, horario, sucursales y descuentos grupales
//   POST /api/agente/cotizar  {items, suc?, recoge?}  → total con combos y descuento grupal, errores en palabras y liga armada
//   POST /api/agente/correo   {correo, nombre?} → manda un código de 6 números (y una liga) a ese correo
//   POST /api/agente/verificar {correo, codigo} → crea la cuenta (si no existe) y da un token de 30 días
//   POST /api/agente/pedido   {items, suc, recoge, recoge_por?, notas?, telefono?, cubiertos?}  (authorization: Bearer <token>)
//                                               → guarda el pedido y devuelve folio, total y la liga del checkout
//   GET  /api/agente/pedido/<id>                → cómo va (con el mismo token)
//   POST /api/agente/cancelar {id}              → cancela si todavía no se empieza (token)
//   GET  /api/agente/pago/<id>                  → lo que muestra el checkout /pagar/<id> (sin datos personales más que el nombre de pila)
//   GET  /verificar/<token>                     → la liga del correo: muestra «Sí, soy yo»; POST /verificar/<token> verifica.
//     (Con GET no se verifica nada: los filtros de correo que abren las ligas solos no pueden verificar a nadie.)
// Seguridad de la verificación: el código siempre se revisa (no hay «ya se verificó hoy»), y la liga solo verifica la
// conversación que pidió el código. Límites: 6 códigos al día por correo, 5 por conversación, 20 por IP y 300 en total.
// recoge: ms o ISO 8601 con zona («2026-12-18T14:30:00-06:00»). items: {id: cantidad} o [{id, cantidad}].
import { vivo, cotizar, menuJSON, ligaArmada, cuandoTx, HOST, nuevoFolio } from "./menu.js";

const REMITENTE = "El Potaje <elpotaje@capitaltorreon.com>";
const json = (d, s = 200) => new Response(JSON.stringify(d, null, 1), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" } });
const limpio = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
export const correoOk = (s) => /^[^@\s]{1,64}@[^@\s]{1,120}\.[^@\s]{2,}$/.test(s || "");
const r2 = (n) => Math.round(n * 100) / 100;
export const huella = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const azar = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join("");
const SUCS = { jardin: "Torreón Jardín", constitucion: "Constitución" };
// Solo en la computadora (wrangler dev con MODO_PRUEBA=1 en localhost): el código regresa en la respuesta para probar sin correo
const prueba = (env, u) => env.MODO_PRUEBA === "1" && u && u.hostname === "localhost";

export async function mandarCorreo(env, { para, asunto, html, text, tipo, responder, cabeceras }) {
  if (!env.RESEND_API_KEY) return { ok: false, error: "correo sin configurar" };
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ from: REMITENTE, reply_to: responder || "pedidos@" + HOST, to: [para], subject: asunto, html, text, headers: cabeceras || undefined, tags: [{ name: "app", value: "elpotaje" }, { name: "tipo", value: tipo || "bot" }] }),
  });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, id: d.id || null, error: r.ok ? null : d.message || String(r.status) };
}

// límite simple por llave (IP, correo): n veces por ventana
async function limite(env, k, n, ventanaMs) {
  const ahora = Date.now(), r = await env.DB.prepare("SELECT n, desde FROM limites WHERE k = ?").bind(k).first();
  if (!r || ahora - r.desde > ventanaMs) { await env.DB.prepare("INSERT INTO limites (k, n, desde) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = 1, desde = excluded.desde").bind(k, ahora).run(); return true; }
  if (r.n >= n) return false;
  await env.DB.prepare("UPDATE limites SET n = n + 1 WHERE k = ?").bind(k).run(); return true;
}

// ── código al correo ──
// nuevoCodigo: crea y guarda el código (solo su huella) con sus límites; mandarCodigo además lo manda por correo.
// El bot de correo usa nuevoCodigo directo: el código va en su misma respuesta.
// conv: la conversación (o el agente) que lo pide; la liga del correo solo verifica esa conversación
export async function nuevoCodigo(env, correo, { ip = "", conv = "" } = {}) {
  correo = String(correo || "").trim().toLowerCase(); conv = String(conv || "").slice(0, 160);
  if (!correoOk(correo)) return { ok: false, error: "Ese correo no se ve bien. Escríbelo completo, como ana@gmail.com." };
  if (ip && !(await limite(env, "ip:" + ip, 20, 864e5))) return { ok: false, error: "Demasiados códigos desde aquí hoy. Intenta mañana." };
  if (conv && !(await limite(env, "codigos:" + conv, 5, 864e5))) return { ok: false, error: "Ya mandamos varios códigos en esta conversación hoy. Intenta mañana." };
  if (!(await limite(env, "codigos:todos", 300, 864e5))) return { ok: false, error: "Hoy ya no podemos mandar más códigos. Intenta mañana o pide en https://" + HOST + "/pedir/." };
  const ahora = Date.now(), v = await env.DB.prepare("SELECT * FROM verificaciones WHERE correo = ?").bind(correo).first();
  if (v && ahora - v.ultimo < 45e3) return { ok: false, error: "Ya te mandamos un código hace un momento. Revisa tu correo (y la carpeta de spam)." };
  const enVentana = v && ahora - v.ventana < 864e5, envios = enVentana ? v.envios : 0;
  if (envios >= 6) return { ok: false, error: "Ya mandamos 6 códigos a ese correo hoy. Intenta mañana." };
  const codigo = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)), token = azar(18);
  await env.DB.prepare("INSERT INTO verificaciones (correo, huella, liga, vence, intentos, envios, ventana, ultimo, verificado, conv) VALUES (?1, ?2, ?3, ?4, 0, ?5, ?6, ?7, NULL, ?8) ON CONFLICT(correo) DO UPDATE SET huella = ?2, liga = ?3, vence = ?4, intentos = 0, envios = ?5, ventana = ?6, ultimo = ?7, verificado = NULL, conv = ?8")
    .bind(correo, await huella(correo + ":" + codigo), await huella(token), ahora + 15 * 6e4, envios + 1, enVentana ? v.ventana : ahora, ahora, conv).run();
  return { ok: true, codigo, token };
}
// el saludo no lleva nombre: quien pide el código podría escribir cualquier cosa y llegaría al correo de otra persona
export async function mandarCodigo(env, correo, { ip = "", conv = "", u } = {}) {
  correo = String(correo || "").trim().toLowerCase();
  const c = await nuevoCodigo(env, correo, { ip, conv });
  if (!c.ok) return c;
  const { codigo, token } = c;
  const liga = "https://" + HOST + "/verificar/" + token, saludo = "Hola:";
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#f6f6fb;font-family:Roboto,Arial,sans-serif;color:#1d1f4f">
<div style="max-width:480px;margin:0 auto;padding:28px 20px"><div style="background:#fff;border-radius:18px;padding:28px 24px;text-align:center">
<div style="font-weight:900;letter-spacing:.14em;color:#2B2E83;font-size:13px">EL POTAJE</div>
<p style="font-size:15px;margin:18px 0 6px">${saludo} este es tu código para pedir en El Potaje:</p>
<div style="font-size:38px;font-weight:900;letter-spacing:.3em;color:#2B2E83;margin:10px 0 16px">${codigo}</div>
<p style="font-size:14px;margin:0 0 18px;color:#555">Escríbelo en el chat donde estás pidiendo, o verifica con un toque:</p>
<a href="${liga}" style="display:inline-block;background:#E67E22;color:#fff;text-decoration:none;font-weight:800;padding:14px 26px;border-radius:12px">Verificar mi correo</a>
<p style="font-size:12px;color:#888;margin:22px 0 0">Vence en 15 minutos. Si tú no lo pediste, ignora este correo: sin el código nadie puede pedir a tu nombre.</p>
</div></div></body></html>`;
  const text = `${saludo} tu código para pedir en El Potaje es ${codigo}.\nEscríbelo en el chat donde estás pidiendo, o verifica con un toque: ${liga}\nVence en 15 minutos. Si no lo pediste, ignora este correo.`;
  if (prueba(env, u)) return { ok: true, prueba_codigo: codigo, prueba_liga: liga };
  const r = await mandarCorreo(env, { para: correo, asunto: "Tu código de El Potaje: " + codigo, html, text, tipo: "codigo", responder: REMITENTE });
  if (!r.ok) { await env.DB.prepare("UPDATE verificaciones SET ultimo = 0, envios = envios - 1 WHERE correo = ?").bind(correo).run(); return { ok: false, error: r.error === "correo sin configurar" ? "El correo todavía no está conectado." : "No salió el correo. Intenta otra vez en un momento." }; }
  return { ok: true };
}

// revisa el código; si está bien, crea la cuenta del cliente
export async function revisarCodigo(env, correo, codigo, { nombre = "", via = "" } = {}) {
  correo = String(correo || "").trim().toLowerCase(); codigo = String(codigo || "").replace(/\D/g, "");
  const v = await env.DB.prepare("SELECT * FROM verificaciones WHERE correo = ?").bind(correo).first();
  if (!v) return { ok: false, error: "Primero pide el código para ese correo." };
  if (Date.now() > v.vence) return { ok: false, error: "Ese código ya venció. Pide otro." };
  if (v.intentos >= 5) return { ok: false, error: "Demasiados intentos. Pide otro código." };
  if ((await huella(correo + ":" + codigo)) !== v.huella) { await env.DB.prepare("UPDATE verificaciones SET intentos = intentos + 1 WHERE correo = ?").bind(correo).run(); return { ok: false, error: "Ese código no es. Revisa los 6 números del correo." }; }
  await env.DB.prepare("UPDATE verificaciones SET verificado = ? WHERE correo = ?").bind(Date.now(), correo).run();
  await alta(env, correo, nombre, via);
  return { ok: true };
}
async function alta(env, correo, nombre, via) {
  await env.DB.prepare("INSERT INTO clientes (correo, nombre, via, creado, verificado) VALUES (?1, ?2, ?3, ?4, ?4) ON CONFLICT(correo) DO UPDATE SET verificado = ?4, nombre = CASE WHEN ?2 <> '' THEN ?2 ELSE clientes.nombre END")
    .bind(correo, limpio(nombre, 80), via || "", Date.now()).run();
}
// ¿esta conversación verificó ese correo (con la liga del correo) en las últimas 24 h? Otra conversación no cuenta:
// escribir el correo de alguien que se verificó hoy ya no basta para pedir a su nombre.
export async function verificadoReciente(env, correo, conv) {
  if (!conv) return false;
  const v = await env.DB.prepare("SELECT verificado, conv FROM verificaciones WHERE correo = ?").bind(String(correo || "").toLowerCase()).first();
  return !!(v && v.verificado && v.conv === conv && Date.now() - v.verificado < 864e5);
}

// ── el pedido: lo usan el bot y la API ──
export async function crearPedido(env, { correo, sub: subG = "", nombre = "", items, suc, recoge, via = "agente", recoge_por = "", notas = "", telefono = "", cubiertos = false }) {
  await vivo(env);
  if (!SUCS[suc]) return { ok: false, errores: ["Sucursal no válida. Usen: " + Object.keys(SUCS).join(" o ") + "."] };
  const q = cotizar(items, recoge, suc);
  if (!q.ok) return { ok: false, errores: q.errores, cotizacion: q };
  const sub = subG || "correo:" + correo;
  const hoy = await env.DB.prepare("SELECT COUNT(*) n FROM pedidos WHERE sub = ? AND creado > ?").bind(sub, Date.now() - 864e5).first();
  if (hoy && hoy.n >= 30) return { ok: false, errores: ["Demasiados pedidos de esta cuenta hoy."] };
  const cli = await env.DB.prepare("SELECT nombre FROM clientes WHERE correo = ?").bind(correo).first();
  const id = crypto.randomUUID(), folio = await nuevoFolio(env, suc, recoge), ahora = Date.now();
  await env.DB.prepare("INSERT INTO pedidos (id, folio, creado, recoge, suc, items, total, pagado, cubiertos, recoge_por, factura, origen, cliente, correo, sub, estado, cambio, canal, via, descuento, nivel, notas, telefono) VALUES (?,?,?,?,?,?,?,0,?,?,0,?,?,?,?,'nuevo',?,'app',?,?,?,?,?)")
    .bind(id, folio, ahora, recoge, suc, JSON.stringify(q.items), q.total, cubiertos ? 1 : 0, limpio(recoge_por, 40), JSON.stringify({ fuente: via, campana: "", anuncio: "" }), limpio(nombre || (cli && cli.nombre) || correo.split("@")[0], 80), correo, sub, ahora, via, q.grupal ? q.grupal.descuento : 0, q.grupal ? q.grupal.nombre : "", limpio(notas, 300), limpio(telefono, 20)).run();
  return { ok: true, id, folio, total: q.total, cotizacion: q, sucursal: SUCS[suc], recoge, cuando: cuandoTx(recoge), checkout: "https://" + HOST + "/pagar/" + id };
}

const deISO = (x) => typeof x === "number" ? x : /^\d{13}$/.test(String(x)) ? Number(x) : Date.parse(String(x || ""));
async function sesion(req, env) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!/^[0-9a-f]{40,80}$/.test(t)) return null;
  const s = await env.DB.prepare("SELECT correo, vence FROM sesiones WHERE huella = ?").bind(await huella(t)).first();
  return s && s.vence > Date.now() ? s.correo : null;
}
const estadoTx = { nuevo: "recibido, en espera", preparando: "preparándose", listo: "listo para recoger", entregado: "entregado", cancelado: "cancelado" };

export async function agente(req, env, u) {
  const p = u.pathname, m = req.method;
  if (m === "OPTIONS") return new Response(null, { headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type, authorization" } });
  if (!env.DB) return json({ error: "sin base" }, 503);
  const d = m === "POST" ? await req.json().catch(() => ({})) : {};
  const ip = req.headers.get("cf-connecting-ip") || "";

  if (p === "/api/agente/menu" && m === "GET") { await vivo(env); const s = u.searchParams.get("suc") || ""; return json(menuJSON(SUCS[s] ? s : "")); }

  if (p === "/api/agente/cotizar" && m === "POST") {
    await vivo(env);
    const recoge = d.recoge !== undefined && d.recoge !== null && d.recoge !== "" ? deISO(d.recoge) : undefined;
    const q = cotizar(d.items, recoge, SUCS[d.suc] ? d.suc : ""); delete q.k;
    return json({ ...q, liga_armada: Object.keys(q.items).length ? ligaArmada(q.items, SUCS[d.suc] ? d.suc : "", recoge) : null });
  }

  if (p === "/api/agente/correo" && m === "POST") {
    if (!correoOk(String(d.correo || "").trim().toLowerCase())) return json({ error: "Ese correo no se ve bien. Escríbelo completo, como ana@gmail.com." }, 400);
    const r = await mandarCodigo(env, d.correo, { ip, u });
    return json(r.ok ? { enviado: true, siguiente: "Pide a la persona los 6 números que le llegaron y mándalos a /api/agente/verificar.", ...(r.prueba_codigo ? { prueba_codigo: r.prueba_codigo, prueba_liga: r.prueba_liga } : {}) } : { error: r.error }, r.ok ? 200 : 429);
  }

  if (p === "/api/agente/verificar" && m === "POST") {
    const correo = String(d.correo || "").trim().toLowerCase();
    const r = await revisarCodigo(env, correo, d.codigo, { nombre: d.nombre, via: "agente" });
    if (!r.ok) return json({ error: r.error }, 400);
    const token = azar(32);
    await env.DB.prepare("INSERT INTO sesiones (huella, correo, creado, vence, via) VALUES (?, ?, ?, ?, 'agente')").bind(await huella(token), correo, Date.now(), Date.now() + 30 * 864e5).run();
    return json({ token, correo, vence_en_dias: 30, siguiente: "Manda el pedido a /api/agente/pedido con la cabecera authorization: Bearer <token>." });
  }

  if (p === "/api/agente/pedido" && m === "POST") {
    const correo = await sesion(req, env); if (!correo) return json({ error: "Falta el token. Verifiquen el correo en /api/agente/correo y /api/agente/verificar." }, 401);
    const r = await crearPedido(env, { correo, nombre: d.nombre, items: d.items, suc: d.suc, recoge: deISO(d.recoge), via: "agente", recoge_por: d.recoge_por, notas: d.notas, telefono: d.telefono, cubiertos: !!d.cubiertos });
    if (!r.ok) { if (r.cotizacion) delete r.cotizacion.k; return json({ error: "No se pudo guardar el pedido.", errores: r.errores, cotizacion: r.cotizacion }, 400); }
    delete r.cotizacion.k;
    return json({ id: r.id, folio: r.folio, total: r.total, sucursal: r.sucursal, recoge: new Date(r.recoge).toISOString(), cuando: r.cuando, checkout: r.checkout, pago: "Se paga al recoger (tarjeta, celular o efectivo). El checkout muestra el pedido; el pago en línea se conecta después.", cotizacion: r.cotizacion });
  }

  let mm = p.match(/^\/api\/agente\/pedido\/([0-9a-f-]{36})$/);
  if (mm && m === "GET") {
    const correo = await sesion(req, env); if (!correo) return json({ error: "Falta el token." }, 401);
    const r = await env.DB.prepare("SELECT id, folio, estado, total, suc, recoge, pagado FROM pedidos WHERE id = ? AND correo = ?").bind(mm[1], correo).first();
    return r ? json({ ...r, estado_tx: estadoTx[r.estado] || r.estado, recoge: new Date(r.recoge).toISOString() }) : json({ error: "No existe ese pedido en esta cuenta." }, 404);
  }

  if (p === "/api/agente/cancelar" && m === "POST") {
    const correo = await sesion(req, env); if (!correo) return json({ error: "Falta el token." }, 401);
    const r = await env.DB.prepare("UPDATE pedidos SET estado = 'cancelado', cambio = ? WHERE id = ? AND correo = ? AND estado = 'nuevo'").bind(Date.now(), String(d.id || ""), correo).run();
    return r.meta.changes ? json({ cancelado: true }) : json({ error: "Ya no se puede cancelar (ya se empezó o no existe). Llamen a la sucursal." }, 409);
  }

  mm = p.match(/^\/api\/agente\/pago\/([0-9a-f-]{36})$/);
  if (mm && m === "GET") {
    await vivo(env);
    const r = await env.DB.prepare("SELECT id, folio, estado, total, suc, recoge, pagado, items, cliente, recoge_por, descuento, nivel, via FROM pedidos WHERE id = ?").bind(mm[1]).first();
    if (!r) return json({ error: "No encontramos ese pedido." }, 404);
    const q = cotizar(JSON.parse(r.items || "{}"), undefined, r.suc);
    return json({ folio: r.folio, estado: r.estado, estado_tx: estadoTx[r.estado], total: r.total, sucursal: SUCS[r.suc] || r.suc, cuando: cuandoTx(r.recoge), pagado: !!r.pagado, nombre: String(r.recoge_por || r.cliente || "").split(/\s+/)[0], lineas: q.lineas, combos: q.combos, descuento: r.descuento, nivel: r.nivel, via: r.via, editar: ligaArmada(q.items, r.suc, r.recoge) });
  }
  if (mm && m === "POST") return json({ error: "El pago en línea todavía no está conectado: se paga al recoger." }, 501);

  return json({ error: "No existe. La guía está en https://" + HOST + "/agentes/" }, 404);
}

// /verificar/<token>: la liga del correo. GET solo muestra «Sí, soy yo» (los filtros que abren ligas solos no verifican nada);
// el botón hace POST y ahí se verifica, solo para la conversación que pidió el código.
export async function verificarLiga(env, token, metodo = "GET") {
  const pag = (t, s, boton = "") => new Response(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>El Potaje · Verificar mi correo</title><meta name="robots" content="noindex"></head><body style="margin:0;background:#f6f6fb;font-family:Roboto,Arial,sans-serif;color:#1d1f4f;display:grid;place-items:center;min-height:100vh;padding:16px;box-sizing:border-box"><div style="background:#fff;border-radius:18px;padding:30px 26px;max-width:380px;text-align:center"><div style="font-weight:900;letter-spacing:.14em;color:#2B2E83;font-size:13px">EL POTAJE</div><h1 style="font-size:22px">${t}</h1><p style="color:#555;line-height:1.5">${s}</p>${boton}</div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" } });
  if (!/^[0-9a-f]{36}$/.test(token || "")) return pag("Esa liga no sirve", "Pide otro código en el chat.");
  const h = await huella(token), v = await env.DB.prepare("SELECT correo, vence FROM verificaciones WHERE liga = ?").bind(h).first();
  if (!v || Date.now() > v.vence) return pag("Esa liga ya venció", "Pide otro código en el chat donde estás pidiendo.");
  if (metodo !== "POST") return pag("¿Eres tú?", `Toca el botón para verificar <b>${v.correo.replace(/[&<>"']/g, "")}</b> y seguir con tu pedido.`,
    `<form method="post" style="margin:20px 0 0"><button style="border:0;background:#E67E22;color:#fff;font-weight:800;font-size:16px;padding:15px 28px;border-radius:12px;cursor:pointer;font-family:inherit">Sí, soy yo · verificar</button></form><p style="font-size:12px;color:#888;margin:18px 0 0">Si tú no pediste este código, cierra esta página: sin tu toque nadie puede pedir a tu nombre.</p>`);
  await env.DB.prepare("UPDATE verificaciones SET verificado = ?, liga = NULL WHERE correo = ?").bind(Date.now(), v.correo).run();
  await alta(env, v.correo, "", "liga");
  return pag("¡Listo! Tu correo quedó verificado", "Regresa al chat (WhatsApp o la página) y escribe cualquier cosa para seguir con tu pedido.");
}
