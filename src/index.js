// RLR · El Potaje · Worker: la página y la app salen de ./publico; aquí solo vive el correo de bienvenida.
// POST /api/bienvenida  {pase}  → verifica el pase del login de la casa y manda la bienvenida UNA vez por cuenta de Google.
// GET  /correo/bienvenida       → vista previa del correo (con «Ana» de ejemplo, sin datos de nadie).
// POST /api/bienvenida/prueba   → manda una prueba a quien diga; solo con el secreto PRUEBA en la cabecera x-prueba.
// /api/pedidos*, /api/tablero/*, /api/equipo/*, /api/cocina/*, /api/ventanilla/*, /api/avisos/* → src/pedidos.js
//   (la app, preparación, ventanilla, usuarios y el tablero de las dueñas). El aviso de «listo» sale de src/avisos.js.
// GET /pedir/catalogo.js → el menú con los precios del tablero y lo agotado del día antepuestos (src/pedidos.js).
import { verificarPase } from "./verificar.js";
import { bienvenida } from "./correo.js";
import { pedidos, catalogo } from "./pedidos.js";

const HOST = "elpotaje.capitaltorreon.com";
const REMITENTE = "El Potaje <elpotaje@capitaltorreon.com>";
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

async function mandar(env, para, nombre, { prueba = false, llave, foto = "" } = {}) {
  const c = bienvenida({ nombre, correo: para, foto });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json", ...(llave ? { "idempotency-key": llave } : {}) },
    body: JSON.stringify({ from: REMITENTE, reply_to: REMITENTE, to: [para], subject: (prueba ? "[Prueba] " : "") + c.asunto, html: c.html, text: c.text, tags: [{ name: "app", value: "elpotaje" }, { name: "tipo", value: prueba ? "bienvenida_prueba" : "bienvenida" }] }),
  });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, id: d.id || null, error: r.ok ? null : d.message || String(r.status) };
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname === "/pedir/catalogo.js") return catalogo(req, env);
    if (/^\/api\/(pedidos|tablero\/|equipo\/|cocina\/|ventanilla\/|avisos\/)/.test(u.pathname)) { const r = await pedidos(req, env, u, ctx); if (r) return r; }

    // sin llave de Resend todavía: la app sigue igual y el correo espera (no se marca como enviado)
    if (u.pathname.startsWith("/api/bienvenida") && !env.RESEND_API_KEY) return json({ error: "correo sin configurar" }, 503);

    if (u.pathname === "/api/bienvenida" && req.method === "POST") {
      let pase = ""; try { pase = (await req.json()).pase; } catch {}
      const q = await verificarPase(pase, HOST);
      if (!q || !q.email) return json({ error: "sin sesión" }, 401);
      const clave = "bienvenida:" + q.sub;
      if (await env.BIENVENIDAS.get(clave)) return json({ ya: true });
      // se aparta antes de mandar: dos pestañas al mismo tiempo no mandan dos correos
      await env.BIENVENIDAS.put(clave, JSON.stringify({ estado: "mandando", t: Date.now() }));
      const r = await mandar(env, q.email, q.name, { llave: clave, foto: q.picture });
      if (!r.ok) { await env.BIENVENIDAS.delete(clave); return json({ error: "no salió", detalle: r.error }, 502); }
      await env.BIENVENIDAS.put(clave, JSON.stringify({ estado: "enviado", t: Date.now(), id: r.id }));
      return json({ enviado: true });
    }

    if (u.pathname === "/api/bienvenida/prueba" && req.method === "POST") {
      if (!env.PRUEBA || req.headers.get("x-prueba") !== env.PRUEBA) return json({ error: "no" }, 403);
      const { para, nombre } = await req.json().catch(() => ({}));
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(para || "")) return json({ error: "correo" }, 400);
      return json(await mandar(env, para, nombre, { prueba: true }));
    }

    if (u.pathname === "/correo/bienvenida") {
      return new Response(bienvenida({ nombre: u.searchParams.get("nombre") || "Ana Martínez", correo: "ana@ejemplo.com" }).html, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
    }

    return env.ASSETS.fetch(req);
  },
};
