// RLR · El Potaje · aviso al comensal cuando su pedido queda «empacado y listo para entregar» — Ricardo López Reyero
// 1) Web Push (si tocó «Avísame cuando esté listo»): se manda un push vacío firmado con VAPID; el service worker
//    pregunta el texto a /api/avisos/ultimo con su propio endpoint. Así no hay que cifrar nada y el texto no viaja por terceros.
// 2) Si no tiene avisos en el teléfono, un correo corto (Resend), solo si el Worker tiene RESEND_API_KEY.
// La llave privada vive en el secreto VAPID_PRIVADA (JWK); la pública en la variable VAPID_PUBLICA. Nunca en el repo.

const REMITENTE = "El Potaje <elpotaje@capitaltorreon.com>";
const APP = "https://elpotaje.capitaltorreon.com/pedir/";
const LOGO = "https://elpotaje.capitaltorreon.com/pedir/icono-192.png";
export const NOMBRE_SUC = { jardin: "Torreón Jardín", constitucion: "Constitución", norte: "Drive-thru Zona Norte" };

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const txt = (s) => new TextEncoder().encode(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let llaveCache = null;
async function firmar(env, aud) {
  if (!llaveCache) llaveCache = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_PRIVADA), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const h = b64u(txt(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const c = b64u(txt(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:elpotaje@capitaltorreon.com" })));
  const s = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, llaveCache, txt(h + "." + c));
  return h + "." + c + "." + b64u(s);
}

// push vacío a un teléfono; devuelve true si el servicio lo aceptó. 404/410 = el teléfono ya no existe: se borra
async function empujar(env, endpoint) {
  try {
    const jwt = await firmar(env, new URL(endpoint).origin);
    const r = await fetch(endpoint, { method: "POST", headers: { TTL: "7200", Urgency: "high", Authorization: `vapid t=${jwt}, k=${env.VAPID_PUBLICA}`, "Content-Length": "0" } });
    if (r.status === 404 || r.status === 410) await env.DB.prepare("DELETE FROM avisos WHERE endpoint = ?").bind(endpoint).run();
    return r.ok;
  } catch { return false; }
}

function correoListo({ nombre, folio, suc, llego }) {
  const n = esc(String(nombre || "").trim().split(/\s+/)[0] || "");
  const asunto = `Tu pedido #${folio} está listo en ${suc}`;
  const linea = llego ? "Ya lo sabemos: vamos a tu carro." : "Al llegar, estaciónate en la bahía y toca «Llegué» en la app: te lo llevamos al carro.";
  const F = "Roboto,'Helvetica Neue',Arial,sans-serif";
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(asunto)}</title></head>
<body style="margin:0;background:#f6f7f9"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f6f7f9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background:#ffffff;border-radius:20px"><tr><td style="padding:30px 30px 26px">
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td><img src="${LOGO}" width="40" height="40" alt="El Potaje" style="display:block;border-radius:10px"></td><td style="padding-left:10px;font:900 16px/1 ${F};letter-spacing:3px;color:#2B2E83">EL POTAJE</td></tr></table>
<p style="margin:24px 0 6px;font:800 11px/1.4 ${F};letter-spacing:2px;color:#E67E22">EMPACADO Y LISTO PARA ENTREGAR</p>
<h1 style="margin:0 0 14px;font:900 28px/1.15 ${F};color:#111827">${n ? n + ", tu" : "Tu"} pedido #${esc(folio)} está listo</h1>
<p style="margin:0 0 18px;font:400 16px/1.6 ${F};color:#4b5563">Te espera en <b style="color:#111827">${esc(suc)}</b>. ${linea}</p>
<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="border-radius:14px;background:#2B2E83"><a href="${APP}" style="display:inline-block;padding:15px 26px;font:800 15px/1 ${F};color:#ffffff;text-decoration:none;border-radius:14px">Abrir mi pedido</a></td></tr></table>
<p style="margin:22px 0 0;font:400 12px/1.5 ${F};color:#6b7280">Te llegó porque hiciste este pedido en la app. Si activas «Avísame cuando esté listo», el aviso te llega al teléfono en lugar de por correo.</p>
</td></tr></table></td></tr></table></body></html>`;
  const text = `${n ? n + ", tu" : "Tu"} pedido #${folio} está empacado y listo para entregar en ${suc}. ${linea}\n\nAbrir mi pedido: ${APP}`;
  return { asunto, html, text };
}

// se llama una sola vez por pedido (avisado queda marcado antes de mandar)
export async function avisarListo(env, pedidoId) {
  const r = await env.DB.prepare("UPDATE pedidos SET avisado = ? WHERE id = ? AND avisado IS NULL AND canal = 'app' RETURNING folio, suc, sub, correo, cliente, llego").bind(Date.now(), pedidoId).first();
  if (!r) return { mandado: false };
  const suc = NOMBRE_SUC[r.suc] || r.suc;
  const msg = { t: "Tu pedido está listo", b: `#${r.folio} ya está empacado y listo para entregar en ${suc}. ` + (r.llego ? "Vamos a tu carro." : "Estaciónate en la bahía y toca «Llegué»."), url: "/pedir/", tag: "potaje-" + r.folio };
  let push = 0;
  if (env.VAPID_PRIVADA && env.VAPID_PUBLICA) {
    const subs = await env.DB.prepare("SELECT endpoint FROM avisos WHERE sub = ? ORDER BY creado DESC LIMIT 5").bind(r.sub).all();
    for (const s of subs.results || []) {
      await env.DB.prepare("UPDATE avisos SET ultimo = ? WHERE endpoint = ?").bind(JSON.stringify({ ...msg, t0: Date.now() }), s.endpoint).run();
      if (await empujar(env, s.endpoint)) push++;
    }
  }
  if (push) return { mandado: true, por: "push", n: push };
  if (env.RESEND_API_KEY && r.correo) {
    const c = correoListo({ nombre: r.cliente, folio: r.folio, suc, llego: r.llego });
    const x = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json", "idempotency-key": "listo-" + pedidoId },
      body: JSON.stringify({ from: REMITENTE, reply_to: REMITENTE, to: [r.correo], subject: c.asunto, html: c.html, text: c.text, tags: [{ name: "app", value: "elpotaje" }, { name: "tipo", value: "pedido_listo" }] }),
    }).catch(() => null);
    return { mandado: !!(x && x.ok), por: "correo" };
  }
  return { mandado: false };
}

export { correoListo };
