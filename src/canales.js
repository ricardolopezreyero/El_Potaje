// RLR · El Potaje · por dónde le llegan mensajes al bot — Ricardo López Reyero
// Todos van al mismo cerebro (src/bot.js) y levantan pedidos con los precios vivos:
//   POST /api/bot/web   {contacto, texto, pase?, donde}  → el chat de la app (/pedir/) y de la página; con pase de Google no pide código
//   GET/POST /api/bot/whatsapp                         → WhatsApp Cloud API de Meta (listo; se prende con los secretos WA_*)
//   correo entrante (Cloudflare Email Routing → este Worker, pedidos@elpotaje.capitaltorreon.com) → responde por Resend
// Secretos de WhatsApp (todavía no existen): WA_TOKEN (token del sistema), WA_NUMERO_ID (id del número),
// WA_VERIFICA (texto que se pone en Meta al registrar el webhook) y WA_SECRETO (App Secret, para revisar la firma).
import { conversar } from "./bot.js";
import { mandarCorreo } from "./agente.js";
import { verificarPase } from "./verificar.js";
import { HOST } from "./menu.js";

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const escH = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// el texto del bot (con *negritas* de WhatsApp) a HTML sencillo
export const aHTML = (t) => escH(t).replace(/\*([^*\n]+)\*/g, "<b>$1</b>").replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, "<br>");

async function quienWeb(pase, env, u) {
  if (!pase) return null;
  if (env.MODO_PRUEBA === "1" && u.hostname === "localhost") { try { let b = String(pase).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); b += "=".repeat((4 - b.length % 4) % 4); return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), (x) => x.charCodeAt(0)))); } catch { return null; } }
  return verificarPase(pase, HOST);
}

export async function canalWeb(req, env, u) {
  const d = await req.json().catch(() => ({}));
  const contacto = String(d.contacto || ""), texto = String(d.texto || "").trim();
  if (!/^[a-z0-9-]{8,40}$/.test(contacto)) return json({ error: "contacto" }, 400);
  if (!texto) return json({ error: "vacío" }, 400);
  const ip = req.headers.get("cf-connecting-ip") || "x", ahora = Date.now();
  const r = await env.DB.prepare("SELECT n, desde FROM limites WHERE k = ?").bind("web:" + ip).first();
  if (r && ahora - r.desde < 36e5 && r.n >= 120) return json({ error: "Demasiados mensajes. Espera un rato." }, 429);
  await env.DB.prepare("INSERT INTO limites (k, n, desde) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ?2 - limites.desde > 3600000 THEN 1 ELSE limites.n + 1 END, desde = CASE WHEN ?2 - limites.desde > 3600000 THEN ?2 ELSE limites.desde END").bind("web:" + ip, ahora).run();
  const q = await quienWeb(d.pase, env, u);
  const canal = d.donde === "app" ? "app" : "web";
  const res = await conversar(env, { canal, contacto, texto, u, ip, cuenta: q && q.email ? { email: q.email, sub: q.sub, name: q.name } : null });
  return json({ respuesta: res.respuesta, html: aHTML(res.respuesta), pedidos: res.estado.pedidos || [] });
}

// ── WhatsApp (Meta Cloud API) ──
async function firmaOk(req, cuerpo, secreto) {
  const f = (req.headers.get("x-hub-signature-256") || "").replace(/^sha256=/, "");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const h = [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(cuerpo)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return f.length === h.length && f === h;
}
export async function canalWhatsApp(req, env, u, ctx) {
  if (req.method === "GET") {
    if (env.WA_VERIFICA && u.searchParams.get("hub.mode") === "subscribe" && u.searchParams.get("hub.verify_token") === env.WA_VERIFICA) return new Response(u.searchParams.get("hub.challenge") || "", { headers: { "content-type": "text/plain" } });
    return new Response("no", { status: 403 });
  }
  if (!env.WA_TOKEN || !env.WA_NUMERO_ID || !env.WA_SECRETO) return json({ error: "WhatsApp todavía no está conectado" }, 503);
  const cuerpo = await req.text();
  if (!(await firmaOk(req, cuerpo, env.WA_SECRETO))) return new Response("firma", { status: 401 });
  let d = {}; try { d = JSON.parse(cuerpo); } catch {}
  const trabajos = [];
  for (const e of d.entry || []) for (const c of e.changes || []) {
    const v = c.value || {}, nombre = ((v.contacts || [])[0] || {}).profile?.name || "";
    for (const m of v.messages || []) {
      const texto = m.type === "text" ? m.text?.body : m.type === "button" ? m.button?.text : m.type === "interactive" ? (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title) : "";
      if (!texto || !m.from) continue;
      trabajos.push((async () => {
        const r = await conversar(env, { canal: "whatsapp", contacto: "+" + m.from, texto, nombre, u });
        for (const parte of trozos(r.respuesta, 3800)) await fetch(`https://graph.facebook.com/v21.0/${env.WA_NUMERO_ID}/messages`, { method: "POST", headers: { authorization: "Bearer " + env.WA_TOKEN, "content-type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: m.from, type: "text", text: { body: parte, preview_url: true } }) });
      })());
    }
  }
  ctx.waitUntil(Promise.all(trabajos).catch(() => {}));
  return json({ ok: true });   // Meta pide contestar rápido; la respuesta sale por la API
}
const trozos = (t, n) => { const out = []; let x = t; while (x.length > n) { let i = x.lastIndexOf("\n\n", n); if (i < n / 2) i = n; out.push(x.slice(0, i)); x = x.slice(i).trimStart(); } out.push(x); return out; };

// ── correo entrante ──
// Lee el texto del correo (MIME sencillo), quita lo citado de correos anteriores y contesta en el mismo hilo.
function decodificar(cuerpo, cte) {
  cte = (cte || "").toLowerCase();
  let bytes;
  if (cte.includes("base64")) { try { bytes = Uint8Array.from(atob(cuerpo.replace(/\s+/g, "")), (c) => c.charCodeAt(0)); } catch { return cuerpo; } }
  else if (cte.includes("quoted-printable")) { const s = cuerpo.replace(/=\r?\n/g, ""); bytes = new Uint8Array([...s.matchAll(/=([0-9A-F]{2})|([\s\S])/gi)].map((m) => m[1] ? parseInt(m[1], 16) : m[2].charCodeAt(0) & 255)); }
  else bytes = Uint8Array.from(cuerpo, (c) => c.charCodeAt(0) & 255);
  return new TextDecoder("utf-8").decode(bytes);
}
function partes(raw) {
  const i = raw.search(/\r?\n\r?\n/), cab = raw.slice(0, i), cuerpo = raw.slice(i).replace(/^\r?\n\r?\n/, "");
  const H = {}; cab.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/).forEach((l) => { const j = l.indexOf(":"); if (j > 0) H[l.slice(0, j).trim().toLowerCase()] = l.slice(j + 1).trim(); });
  return { H, cuerpo };
}
export function textoDeCorreo(raw) {
  const { H, cuerpo } = partes(raw), ct = H["content-type"] || "text/plain";
  let texto;
  // para las partes, el content-transfer-encoding viene en su propia cabecera
  const busca2 = (ct_, cuerpo_, cte_) => {
    const b = ct_.match(/boundary="?([^";]+)"?/i);
    if (/multipart\//i.test(ct_) && b) { let html = ""; for (const p of cuerpo_.split("--" + b[1]).slice(1)) { if (p.startsWith("--")) break; const x = partes(p.replace(/^\r?\n/, "")); const t = x.H["content-type"] || "text/plain"; if (/multipart\//i.test(t)) { const r = busca2(t, x.cuerpo, ""); if (r) return r; } else if (/text\/plain/i.test(t)) return decodificar(x.cuerpo, x.H["content-transfer-encoding"]); else if (/text\/html/i.test(t) && !html) html = decodificar(x.cuerpo, x.H["content-transfer-encoding"]).replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&"); } return html; }
    if (/text\/html/i.test(ct_)) return decodificar(cuerpo_, cte_).replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
    return decodificar(cuerpo_, cte_);
  };
  texto = busca2(ct, cuerpo, H["content-transfer-encoding"]);
  // lo que viene citado de la respuesta anterior se queda fuera
  const lineas = [];
  for (const l of texto.split(/\r?\n/)) { if (/^(El|On) .{4,200}(escribió|wrote):?\s*$/i.test(l.trim()) || /^-{2,}\s*(Original|Mensaje original)/i.test(l.trim()) || /^De:\s|^From:\s/.test(l.trim())) break; if (!l.trim().startsWith(">")) lineas.push(l); }
  return { texto: lineas.join("\n").trim().slice(0, 3000), asunto: H.subject || "", id: H["message-id"] || "", auto: /auto-(replied|generated)/i.test(H["auto-submitted"] || "") || /bulk|list|junk/i.test(H.precedence || "") };
}
export async function correoEntrante(message, env, ctx) {
  const de = String(message.from || "").toLowerCase();
  if (!de || de.endsWith("@capitaltorreon.com") || /no-?reply|mailer-daemon|postmaster/.test(de)) return;   // sin ciclos
  const raw = await new Response(message.raw).text();
  const c = textoDeCorreo(raw);
  if (c.auto || !c.texto) return;
  // remitente falsificado: si el correo no pasa DMARC (o SPF), no se contesta (si no, el bot le escribiría a quien no escribió)
  const aut = (raw.slice(0, 20000).match(/^Authentication-Results:[^\n]*(\n[ \t][^\n]*)*/gim) || []).join(" ").toLowerCase();
  if (/dmarc=fail|spf=fail/.test(aut)) return;
  // a lo más 20 correos al día por remitente y 400 en total: el bot no puede usarse para mandar correos a montones
  const hoy = Date.now(), cuenta = async (k, n) => { const r = await env.DB.prepare("INSERT INTO limites (k, n, desde) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ?2 - limites.desde > 86400000 THEN 1 ELSE limites.n + 1 END, desde = CASE WHEN ?2 - limites.desde > 86400000 THEN ?2 ELSE limites.desde END RETURNING n").bind(k, hoy).first(); return r && r.n <= n; };
  if (!(await cuenta("correo:" + de, 20)) || !(await cuenta("correo:todos", 400))) return;
  const r = await conversar(env, { canal: "correo", contacto: de, texto: (c.asunto && !/^re:/i.test(c.asunto) ? c.asunto + "\n" : "") + c.texto, u: new URL("https://" + HOST) });
  const html = `<!DOCTYPE html><html lang="es"><body style="margin:0;background:#f6f6fb;font-family:Roboto,Arial,sans-serif;color:#1d1f4f"><div style="max-width:560px;margin:0 auto;padding:24px 16px"><div style="background:#fff;border-radius:16px;padding:22px 20px;font-size:15px;line-height:1.5"><div style="font-weight:900;letter-spacing:.14em;color:#2B2E83;font-size:12px;margin-bottom:12px">EL POTAJE · PEDIDOS</div>${aHTML(r.respuesta)}</div><p style="font-size:12px;color:#888;text-align:center">Responde a este correo para seguir con tu pedido.</p></div></body></html>`;
  await mandarCorreo(env, { para: de, asunto: c.asunto ? (/^re:/i.test(c.asunto) ? c.asunto : "Re: " + c.asunto) : "Tu pedido en El Potaje", html, text: r.respuesta, tipo: "bot_correo", cabeceras: c.id ? { "In-Reply-To": c.id, References: c.id } : undefined });
}
