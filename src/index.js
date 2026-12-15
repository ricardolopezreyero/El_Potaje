// RLR · El Potaje · Worker: la página y la app salen de ./publico; aquí solo vive el correo de bienvenida.
// POST /api/bienvenida  {pase}  → verifica el pase del login de la casa y manda la bienvenida UNA vez por cuenta de Google.
// GET  /correo/bienvenida       → vista previa del correo (con «Ana» de ejemplo, sin datos de nadie).
// POST /api/bienvenida/prueba   → manda una prueba a quien diga; solo con el secreto PRUEBA en la cabecera x-prueba.
// /api/pedidos*, /api/tablero/*, /api/equipo/*, /api/cocina/*, /api/ventanilla/*, /api/avisos/* → src/pedidos.js
//   (la app, preparación, ventanilla, usuarios y el tablero de las dueñas). El aviso de «listo» sale de src/avisos.js.
// GET /r/<código>/<producto> → liga de referido: tarjeta para WhatsApp con el nombre de quien la manda y el producto, y de ahí a la app
// GET /pedir/catalogo.js → el menú con los precios del tablero y lo agotado del día antepuestos (src/pedidos.js).
// /api/agente/* → API para agentes de IA (src/agente.js) · /verificar/<token> → la liga del código por correo
// /api/bot/web · /api/bot/whatsapp · correo entrante (email) → el bot de pedidos (src/canales.js, src/bot.js)
// /api/presentacion/* y /correo/presentacion → «Mandar aplicación» de la lámina 17: correo formal a las dueñas, una sola vez (src/presentacion.js)
// cron 06:15 UTC (00:15 de Torreón) → cierre del día: pedidos abiertos de días anteriores y datos vencidos (src/pedidos.js)
// /pagar/<id> → checkout del pedido (publico/pagar/) · /agentes/ y /llms.txt → la guía para agentes de IA
import { verificarPase } from "./verificar.js";
import { bienvenida } from "./correo.js";
import { pedidos, catalogo } from "./pedidos.js";
import { agente, verificarLiga } from "./agente.js";
import { canalWeb, canalWhatsApp, correoEntrante } from "./canales.js";
import { presentacion, vistaPrevia } from "./presentacion.js";
import { persona, cierreDelDia } from "./pedidos.js";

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

// liga de referido bonita: /r/ricardo-lopez/plato-verdes-de-pollo
const escH = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
async function liga(u, env) {
  const [, , cod = "", prod = ""] = u.pathname.split("/").map((x) => decodeURIComponent(x || "").toLowerCase());
  const codigo = /^[a-z0-9-]{2,40}$/.test(cod) ? cod : "", producto = /^[a-z0-9-]{2,60}$/.test(prod) ? prod : "";
  let quien = "";
  if (codigo && env.DB) { try { const r = await env.DB.prepare("SELECT nombre FROM codigos WHERE codigo = ?").bind(codigo).first(); if (r && r.nombre) quien = String(r.nombre).replace(/^(ing|lic|dr|dra|mtro|mtra|arq|cp)\.?\s+/i, "").split(/\s+/)[0]; } catch {} }
  const nomProd = producto ? producto.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()) : "";
  const destino = "/pedir/?" + new URLSearchParams({ ...(codigo ? { de: codigo } : {}), ...(producto ? { p: producto } : {}) });
  const titulo = (quien ? quien + " te recomienda " : "Te recomiendan ") + (nomProd ? nomProd + " de El Potaje" : "El Potaje");
  const desc = "Comida casera para llevar: la pides en tres toques y pasas por ella sin bajarte.";
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escH(titulo)}</title>
<meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:title" content="${escH(titulo)}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="https://${HOST}/pedir/og.jpg"><meta property="og:url" content="https://${HOST}${escH(u.pathname)}"><meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0;url=${escH(destino)}"></head><body style="font-family:Roboto,Arial,sans-serif;text-align:center;padding:40px">
<p>${escH(titulo)}</p><p><a href="${escH(destino)}">Abrir El Potaje</a></p><script>location.replace(${JSON.stringify(destino)})</script></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname === "/pedir/catalogo.js") return catalogo(req, env);
    if (u.pathname.startsWith("/r/")) return liga(u, env);
    if (u.pathname.startsWith("/api/agente/")) return agente(req, env, u);
    if (u.pathname.startsWith("/verificar/")) return verificarLiga(env, u.pathname.split("/")[2], req.method);
    if (u.pathname === "/api/bot/web" && req.method === "POST") return canalWeb(req, env, u);
    if (u.pathname === "/api/bot/whatsapp") return canalWhatsApp(req, env, u, ctx);
    if (u.pathname.startsWith("/api/presentacion/")) return presentacion(req, env, u, persona);
    if (u.pathname === "/correo/presentacion") return vistaPrevia();
    if (u.pathname.startsWith("/pagar/")) return env.ASSETS.fetch(new Request(new URL("/pagar/", req.url)));
    if (/^\/api\/(pedidos|saldo$|tablero\/|equipo\/|cocina\/|ventanilla\/|avisos\/)/.test(u.pathname)) { const r = await pedidos(req, env, u, ctx); if (r) return r; }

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
  // pedidos@elpotaje.capitaltorreon.com (Cloudflare Email Routing → este Worker): lo contesta el bot
  async email(message, env, ctx) { await correoEntrante(message, env, ctx); },
  // cierre del día, todos los días a las 00:15 de Torreón (06:15 UTC): cierra lo que quedó abierto y borra lo vencido (src/pedidos.js)
  async scheduled(evento, env, ctx) { ctx.waitUntil(cierreDelDia(env).then((r) => console.log("cierre del día", JSON.stringify(r)))); },
};
