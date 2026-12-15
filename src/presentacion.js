// RLR · El Potaje · «Mandar aplicación»: el correo formal a las dueñas, con la presentación por escrito — Ricardo López Reyero
// Sale UNA sola vez, cuando Ricardo toca dos veces el botón de la lámina 17 de /presentacion/.
// Las destinatarias NO van en el repo: viven en el secreto APP_DUENAS del Worker,
//   JSON [{"trato":"Dolores","nombre":"Dolores López","correo":"…"}, …]
// GET  /api/presentacion/estado  (Bearer pase, permiso usuarios) → si ya salió y a quién va
// POST /api/presentacion/mandar  (Bearer pase, permiso usuarios, {confirmo:"mandar"}) → manda a las tres, una vez, y les da acceso de dueñas
// POST /api/presentacion/prueba  (cabecera x-prueba = secreto PRUEBA, {para}) → «[Prueba]» a un solo correo que NO sea de las destinatarias
// GET  /correo/presentacion      → vista previa sin nombres

const SITIO = "https://elpotaje.capitaltorreon.com";
const REPO = "https://github.com/ricardolopezreyero/El_Potaje";
const IMG = SITIO + "/presentacion/img/correo/";
const REMITENTE = "Ricardo López Reyero · El Potaje <elpotaje@capitaltorreon.com>";
const CLAVE = "presentacion:duenas:v1";
const C = { tx: "#111827", su: "#374151", te: "#6b7280", li: "#e5e7eb", bg: "#f7f5f0", az: "#2B2E83", na: "#E67E22", cr: "#FFF8EE" };
const F = "Roboto,'Helvetica Neue',Arial,sans-serif";
const S = "Georgia,'Times New Roman',serif";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// ── bloques ──
const kicker = (t) => `<p style="margin:0 0 8px;font:800 11px/1.4 ${F};letter-spacing:2.4px;color:${C.na};text-transform:uppercase">${t}</p>`;
const h2 = (t) => `<h2 style="margin:0 0 14px;font:900 24px/1.25 ${F};color:${C.az};letter-spacing:-.3px">${t}</h2>`;
const p = (t, m = 14) => `<p style="margin:0 0 ${m}px;font:400 16px/1.7 ${F};color:${C.su}">${t}</p>`;
const b = (t) => `<b style="color:${C.tx}">${t}</b>`;
const sec = (cuerpo, fondo = "#ffffff") => `<tr><td style="padding:34px 40px 22px;background:${fondo};border-top:1px solid ${C.li}">${cuerpo}</td></tr>`;
const img = (archivo, alt, w = 520, extra = "") => `<img src="${IMG}${archivo}" width="${w}" alt="${esc(alt)}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;border-radius:14px;${extra}">`;
const frase = (t) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:6px 0 20px"><tr><td style="padding:18px 22px;border-left:4px solid ${C.na};background:${C.cr};border-radius:0 14px 14px 0;font:italic 400 20px/1.5 ${S};color:${C.az}">${t}</td></tr></table>`;
const lista = (items) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 16px">${items.map(([t, d]) => `<tr><td valign="top" width="22" style="padding:3px 0 10px;font:900 16px/1.6 ${F};color:${C.na}">&bull;</td><td style="padding:3px 0 10px;font:400 15px/1.6 ${F};color:${C.su}">${b(t)}${d ? ` ${d}` : ""}</td></tr>`).join("")}</table>`;
const pasos = (items) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:2px 0 14px">${items.map(([t, d], i) => `<tr><td valign="top" width="46" style="padding:0 0 14px"><div style="width:32px;height:32px;border-radius:16px;background:${C.na};color:#fff;font:800 15px/32px ${F};text-align:center">${i + 1}</div></td><td valign="top" style="padding:4px 0 14px;font:400 15px/1.6 ${F};color:${C.su}"><b style="color:${C.tx};font-size:16px">${t}</b><br>${d}</td></tr>`).join("")}</table>`;
const tabla = (filas) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:2px 0 16px;background:${C.bg};border-radius:14px">${filas.map(([n, d, v], i) => `<tr><td style="padding:12px 16px;${i ? `border-top:1px solid ${C.li};` : ""}font:400 14px/1.45 ${F};color:${C.te}"><b style="color:${C.tx};font-size:15px">${n}</b>${d ? `<br>${d}` : ""}</td><td align="right" style="padding:12px 16px;${i ? `border-top:1px solid ${C.li};` : ""}font:900 17px/1 ${F};color:${C.az};white-space:nowrap">${v}</td></tr>`).join("")}</table>`;
const liga = (titulo, desc, url, principal) => `<tr><td style="padding:0 0 10px"><a href="${url}" style="display:block;padding:15px 18px;border:1.5px solid ${principal ? C.az : C.li};background:${principal ? "#f3f3fb" : "#ffffff"};border-radius:14px;text-decoration:none"><span style="font:800 16px/1.4 ${F};color:${C.az}">${titulo} &rsaquo;</span><br><span style="font:400 14px/1.5 ${F};color:${C.su}">${desc}</span><br><span style="font:400 13px/1.6 ${F};color:${C.na}">${url.replace(/^https:\/\//, "")}</span></a></td></tr>`;

const LIGAS = [
  ["La aplicación de pedidos", "La que usan los clientes desde el celular, sin descargar nada.", SITIO + "/pedir/", true],
  ["El tablero de las dueñas", "Pedidos en vivo, precios por sucursal, lo agotado del día, descuentos y quién entra.", SITIO + "/tablero/", true],
  ["La página del proyecto", "La propuesta completa: el porqué, el menú, el local, los anuncios y la decisión.", SITIO + "/"],
  ["Preparación", "La pantalla de la cocina: cada pedido llega al momento, con su hora.", SITIO + "/preparar/"],
  ["Ventanilla", "Para entregar: busca el folio y avisa «Empacado y listo».", SITIO + "/ventanilla/"],
  ["La presentación", "«Del producto al modelo», la que acabamos de ver.", SITIO + "/presentacion/"],
  ["El repositorio", "Donde vive todo el sistema y los documentos de operación, para editarlo.", REPO],
];

function armar({ tratos = [], prueba = false } = {}) {
  const nombres = tratos.length ? (tratos.length > 1 ? tratos.slice(0, -1).join(", ") + " y " + tratos[tratos.length - 1] : tratos[0]) : "";
  const saludo = nombres ? `Estimadas ${esc(nombres)}:` : "Estimadas dueñas de El Potaje:";
  const asunto = (prueba ? "[Prueba] " : "") + "El Potaje · Del producto al modelo: la aplicación, el tablero y todo lo que platicamos";
  const preheader = "Por escrito y en un solo lugar: sus ligas, cómo entrar, el repositorio y la presentación completa.";

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(asunto)}</title></head>
<body style="margin:0;padding:0;background:${C.bg}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${C.bg}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 2px 14px rgba(17,24,39,.06)">
${prueba ? `<tr><td style="padding:10px 40px;background:#fef3c7;font:700 13px/1.5 ${F};color:#92400e">Prueba: este correo solo te llegó a ti. A las dueñas les llega cuando se toca dos veces «Mandar aplicación» en la presentación.</td></tr>` : ""}
<tr><td style="padding:38px 40px 6px;background:${C.cr}">
  <img src="${IMG}logo.jpg" width="250" alt="El Potaje · Comida casera para llevar" style="display:block;width:250px;max-width:100%;height:auto;border:0">
  <p style="margin:30px 0 6px;font:800 11px/1.4 ${F};letter-spacing:2.4px;color:${C.na};text-transform:uppercase">Del producto al modelo</p>
  <h1 style="margin:0 0 22px;font:900 34px/1.12 ${F};color:${C.az};letter-spacing:-.8px">La aplicación, el tablero y todo lo que platicamos.</h1>
</td></tr>
<tr><td style="padding:28px 40px 12px">
  ${p(`<span style="color:${C.tx};font-weight:700">${saludo}</span>`)}
  ${p("Les escribo para dejarles por escrito, y en un solo lugar, todo lo que acabamos de ver en la presentación: la aplicación, el tablero, las ligas para entrar y el repositorio donde vive el sistema completo. Desde hoy, todo esto es de ustedes.")}
  ${p("Esta idea no es mía. Nació de más de 30 años de trabajo, de amor y de todas sus pláticas sobre El Potaje. Ustedes la atrajeron; a mí me tocó traérsela de regreso.")}
  ${frase("Para que comer bien sea más fácil que comer mal.")}
</td></tr>

${sec(`${kicker("Sus ligas")}${h2("Todo lo que necesitan tener a la mano")}
  ${p("Les sugiero guardar este correo. Cada liga abre directo en el celular o en la computadora.")}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${LIGAS.map((l) => liga(...l)).join("")}</table>`)}

${sec(`${kicker("Cómo entrar")}${h2("Con su cuenta de Google, sin contraseñas nuevas")}
  ${p(`El tablero, la preparación y la ventanilla se abren con una cuenta de Google. ${b("Con este correo, las tres quedan dadas de alta como dueñas, con todos los permisos")}, con la dirección a la que les llegó este mensaje.`)}
  ${lista([
    ["Si su correo es de Hotmail", "y todavía no tiene cuenta de Google, se puede crear una con ese mismo correo, sin abrir un Gmail, en accounts.google.com."],
    ["Si prefieren entrar con otra cuenta", "me dicen cuál y la cambio en un minuto."],
    ["La primera vez", "el tablero les pide leer «Por qué El Potaje es así». Son unos minutos y es la misma para todo el equipo."],
    ["Desde «Usuarios»", "ustedes mismas pueden dar acceso a la cocina, a la ventanilla o al tablero a quien decidan."],
  ])}`, C.bg)}

${sec(`${kicker("La presentación, por escrito")}${h2("Lo que ya construyeron")}
  ${p(`Más de 30 años poniendo comida casera en las mesas de Torreón. ${b("El producto ya está:")} un sabor de casa que la gente busca, una cocina central que funciona y dos sucursales abiertas todos los días. Y son trabajadoras. Punto.`)}
  ${p(`Producto y modelo de negocio son dos cosas distintas. El producto responde «¿qué tan rico es?», y ahí ya llegaron muy lejos. El modelo responde «¿cómo llega a más gente, con el mismo esfuerzo?». De eso se trata esta propuesta.`)}
  ${frase("Con un buen modelo, el mismo esfuerzo llega mucho más lejos.")}`)}

${sec(`${kicker("La simpleza")}${h2("Para que sea fácil, tiene que ser simple")}
  ${p("Pocas cosas, muy bien hechas, siempre iguales y siempre listas. Hoy el menú es enorme y cambia todos los días: es amor por el cliente, pero cada platillo es más compras, más trabajo y más espera.")}
  ${img("menu-hoy.jpg", "El menú de hoy de El Potaje")}
  <div style="height:18px"></div>
  ${p(`De todo eso, lo que más se vende son ${b("las enchiladas")}. Por cuatro razones: son muy mexicanas, a todo mundo le gustan, se entienden en un segundo y nadie las ha hecho su marca.`)}
  ${img("charolas.jpg", "Charolas de enchiladas de El Potaje")}
  <div style="height:18px"></div>
  ${lista([
    ["Cuatro sabores, siempre los mismos:", "rojas de queso, verdes de pollo, entomatadas de queso y verdes de res (falda deshebrada). Con crema, queso y cebolla, o sin cebolla."],
    ["De 41 a 13 preparaciones", "en la cocina central para el drive-thru: menos compras, menos errores y más rapidez. Los guisos de siempre se quedan en las sucursales."],
  ])}`)}

${sec(`${kicker("Para la casa, primero")}${h2("Cada carro se lleva la comida de toda la familia")}
  ${tabla([
    ["Paquete de 8", "Una charola", "$209"],
    ["Paquete de 16", "Dos charolas", "$399"],
    ["Para la casa", "Comida para 5: 16 enchiladas, arroz y frijoles", "$529"],
  ])}
  ${p(`${b("Lo que se suma al pedido:")} arroz por litro $69, frijoles por litro $79, agua de jamaica o limón $32 y torta de elote $35. Las enchiladas abren la puerta; lo demás se suma solo.`)}
  <p style="margin:0 0 10px;font:400 13px/1.5 ${F};color:${C.te}">Son los precios de hoy. Se cambian desde el tablero, por sucursal, sin tocar código.</p>`)}

${sec(`${kicker("La aplicación")}${h2("Hecha a la medida de El Potaje")}
  ${p("Se abre en el celular, sin descargar nada. Esto es lo que hace:")}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
    <td valign="top" width="200" style="padding:0 20px 10px 0"><img src="${IMG}app.jpg" width="200" alt="La aplicación de El Potaje en el celular" style="display:block;width:200px;height:auto;border:0;border-radius:18px;border:6px solid #1f2147"></td>
    <td valign="top">${lista([
      ["Recuerda lo de siempre.", "Saluda por nombre y repite el último pedido con «Pedir otra vez»."],
      ["Pedir para otro día.", "Hoy, mañana o hasta 15 días antes, con la hora en que pasan. La cocina sabe desde antes cuánto preparar."],
      ["Pedidos grupales.", "Para oficinas, colegios y posadas: 5 % desde 80, 8 % desde 160 y 12 % desde 300, solo."],
      ["Invita y gana.", "Cada cliente comparte su liga o su QR; del pedido de quien invitó le queda 3 % en saldo para comer."],
      ["Un bot que levanta pedidos.", "Escriben como hablan y el bot hace la cuenta: en la app, en la página y por correo. Pronto, por WhatsApp."],
      ["Pagos.", "Hoy, al recoger. La tarjeta es el siguiente paso."],
    ])}</td></tr></table>`)}

${sec(`${kicker("El tablero")}${h2("No es rentado. Es suyo.")}
  ${p(`Desde el tablero cambian ${b("los precios por sucursal")}, marcan ${b("lo que se agotó hoy")} (al día siguiente vuelve solo), ajustan ${b("los descuentos")} y deciden ${b("quién entra")} y a qué.`)}
  ${img("tablero.jpg", "El tablero de las dueñas con los pedidos del día")}
  <div style="height:18px"></div>
  ${p("Cada pedido le llega a la cocina al momento: en cola, preparando, empacado y listo, entregado, con la hora a la que pasa el cliente. Cuando lo empacan, al cliente le llega el aviso «Tu pedido está empacado y listo».")}`)}

${sec(`${kicker("Cómo crecer")}${h2("Si no agregamos productos, quedan dos caminos")}
  ${p(`${b("1. Ser más rápidos.")} Pides y pasas, sin bajarte del carro:`)}
  ${pasos([
    ["Pides en la app", "En tres toques, o con «Pedir otra vez»."],
    ["Eliges la hora", "Hoy o hasta 15 días antes."],
    ["Te avisa: «Empacado y listo»", "Justo cuando sale de la cocina."],
    ["Llegas y te lo llevan al carro", "Sin fila y sin bajarte."],
  ])}
  ${img("carro.jpg", "Un carro recogiendo su pedido en la bahía")}
  <div style="height:22px"></div>
  ${p(`${b("2. Estar en más lugares,")} de camino a casa: donde más gente regresa por la tarde, del lado correcto de la calle.`)}
  ${pasos([
    ["Torreón", "Primero, el piloto, surtido por el CEDIS que ya tienen."],
    ["Saltillo", "Al principio, desde la cocina central de Torreón."],
    ["Monterrey", "Con su propia cocina."],
  ])}`)}

${sec(`${kicker("Los números, en corto")}${h2("Lo que dicen las cuentas")}
  ${tabla([
    ["Utilidad de operación al mes", "En el escenario conservador", "~$136 mil"],
    ["Lo que deja un pedido para la casa", "Contra $231 del pedido promedio", "$370"],
    ["Piloto antes de construir nada", "En un punto temporal", "4 semanas"],
  ])}
  ${p("Son estimaciones de un local nuevo, no ventas reales. Por eso, primero se prueba.")}`, C.bg)}

${sec(`${kicker("Qué sigue")}${h2("Decidir con números, no con corazonadas")}
  ${pasos([
    ["Los tickets", "Ocho semanas de ventas de Constitución y Torreón Jardín."],
    ["El piloto", "Cuatro semanas en un punto temporal, con el menú simple y la aplicación."],
    ["La decisión", "Si se cumple la meta, se diseña el local. Si no, se ajusta antes de invertir."],
  ])}`)}

${sec(`${kicker("Para editarlo")}${h2("Todo se puede cambiar")}
  ${lista([
    ["Desde el tablero, sin código:", "precios por sucursal, lo agotado del día, descuentos grupales, el saldo de referidos y quién entra."],
    ["En el repositorio,", `<a href="${REPO}" style="color:${C.az};font-weight:700">github.com/ricardolopezreyero/El_Potaje</a>, vive todo lo demás: la aplicación, el tablero, esta presentación y los documentos de operación (carpeta <i>docs/operacion</i>: el menú, el tablero, las ubicaciones, las ciudades y el plan). Se puede leer sin cuenta. Para editarlo, cada una abre una cuenta de GitHub y me comparte su usuario para darle acceso.`],
    ["La forma más fácil de cambiar algo", "es pedirlo en español a Claude, la inteligencia artificial con la que se hizo todo, con el repositorio abierto. Por ejemplo: «cambia el horario a las 2:00 pm» o «agrega una sucursal»."],
  ])}`)}

${sec(`${kicker("Importante")}${lista([
    ["La aplicación está en etapa de prueba:", "los pagos son de demostración y todavía no se cobra nada."],
    ["Las capturas de pantalla", "de la presentación usan datos de prueba, con nombres inventados."],
  ])}`, C.bg)}

<tr><td style="padding:36px 40px 40px;border-top:1px solid ${C.li}">
  <p style="margin:0 0 18px;font:italic 400 21px/1.5 ${S};color:${C.az}">Ustedes ya hicieron lo más difícil: una comida deliciosa. Ahora hagamos que llegue a muchas más mesas.</p>
  ${p("Quedo a sus órdenes para lo que necesiten, y con mucho gusto les explico cualquier parte con calma, en persona.")}
  <p style="margin:22px 0 2px;font:400 16px/1.6 ${F};color:${C.su}">Con cariño y respeto,</p>
  <p style="margin:0;font:800 18px/1.5 ${F};color:${C.tx}">Ricardo López Reyero</p>
</td></tr>
</table>
<p style="margin:18px 0 0;font:400 12px/1.6 ${F};color:${C.te};text-align:center">El Potaje · Comida casera para llevar · Torreón, Coahuila<br>Este correo se mandó una sola vez, desde la presentación «Del producto al modelo».</p>
</td></tr></table></body></html>`;

  const text = `${prueba ? "[PRUEBA: solo te llegó a ti]\n\n" : ""}${nombres ? `Estimadas ${nombres}:` : "Estimadas dueñas de El Potaje:"}

Les escribo para dejarles por escrito, y en un solo lugar, todo lo que acabamos de ver en la presentación: la aplicación, el tablero, las ligas para entrar y el repositorio donde vive el sistema completo. Desde hoy, todo esto es de ustedes.

Esta idea no es mía. Nació de más de 30 años de trabajo, de amor y de todas sus pláticas sobre El Potaje. Ustedes la atrajeron; a mí me tocó traérsela de regreso.

«Para que comer bien sea más fácil que comer mal.»

SUS LIGAS
${LIGAS.map(([t, d, u]) => `- ${t}: ${u}\n  ${d}`).join("\n")}

CÓMO ENTRAR
El tablero, la preparación y la ventanilla se abren con una cuenta de Google. Con este correo, las tres quedan dadas de alta como dueñas, con todos los permisos, con la dirección a la que les llegó este mensaje.
- Si su correo es de Hotmail y todavía no tiene cuenta de Google, se puede crear una con ese mismo correo en accounts.google.com.
- Si prefieren entrar con otra cuenta, me dicen cuál y la cambio.
- La primera vez, el tablero les pide leer «Por qué El Potaje es así».
- Desde «Usuarios» ustedes mismas dan acceso a quien decidan.

LO QUE YA CONSTRUYERON
Más de 30 años poniendo comida casera en las mesas de Torreón. El producto ya está: sabor de casa, una cocina central que funciona y dos sucursales todos los días. Y son trabajadoras. Punto.
Producto y modelo de negocio son dos cosas distintas. Con un buen modelo, el mismo esfuerzo llega mucho más lejos.

LA SIMPLEZA
Pocas cosas, muy bien hechas, siempre iguales y siempre listas. Lo que más se vende son las enchiladas: muy mexicanas, a todos les gustan, se entienden en un segundo y nadie las ha hecho su marca.
Cuatro sabores: rojas de queso, verdes de pollo, entomatadas de queso y verdes de res. De 41 a 13 preparaciones en la cocina central.

PARA LA CASA, PRIMERO
Paquete de 8: $209 · Paquete de 16: $399 · Para la casa (comida para 5): $529
Se suman: arroz $69/L, frijoles $79/L, agua $32, torta de elote $35. Precios de hoy; se cambian desde el tablero.

LA APLICACIÓN
Recuerda lo de siempre · pedir hasta 15 días antes · pedidos grupales con 5/8/12 % · invita y gana (3 % en saldo) · un bot que levanta pedidos · pagos al recoger (tarjeta, el siguiente paso).

EL TABLERO: NO ES RENTADO, ES SUYO
Precios por sucursal, lo agotado del día, descuentos y quién entra. Cada pedido llega a la cocina al momento y al cliente le llega el aviso «Empacado y listo».

CÓMO CRECER
1. Ser más rápidos: pides, eliges la hora, te avisa y te lo llevan al carro.
2. Estar en más lugares: Torreón (piloto), Saltillo (desde la cocina central de Torreón) y Monterrey (con su propia cocina).

LOS NÚMEROS (estimaciones de un local nuevo, no ventas reales)
~$136 mil al mes de utilidad de operación en el escenario conservador · $370 deja un pedido para la casa, contra $231 del promedio · 4 semanas de piloto antes de construir nada.

QUÉ SIGUE
1. Los tickets: ocho semanas de ventas de Constitución y Torreón Jardín.
2. El piloto: cuatro semanas en un punto temporal.
3. La decisión: si se cumple la meta, se diseña el local; si no, se ajusta antes de invertir.

PARA EDITARLO
Desde el tablero, sin código. Lo demás en ${REPO} (documentos en docs/operacion). Para editarlo, abran una cuenta de GitHub y me comparten su usuario.

IMPORTANTE
La aplicación está en etapa de prueba: los pagos son de demostración. Las capturas usan datos de prueba.

Ustedes ya hicieron lo más difícil: una comida deliciosa. Ahora hagamos que llegue a muchas más mesas.

Quedo a sus órdenes.
Con cariño y respeto,
Ricardo López Reyero`;
  return { asunto, html, text };
}

// ── destinatarias (secreto APP_DUENAS) ──
function destinatarias(env) {
  try {
    const l = JSON.parse(env.APP_DUENAS || "[]");
    return l.filter((x) => x && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.correo || "")).map((x) => ({ trato: String(x.trato || "").slice(0, 40), nombre: String(x.nombre || x.trato || "").slice(0, 80), correo: String(x.correo).trim().toLowerCase() }));
  } catch { return []; }
}

async function resend(env, cuerpo, llave) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json", ...(llave ? { "idempotency-key": llave } : {}) },
    body: JSON.stringify(cuerpo),
  });
  const d = await r.json().catch(() => ({}));
  return { ok: r.ok, id: d.id || null, error: r.ok ? null : d.message || String(r.status) };
}

export function vistaPrevia() {
  return new Response(armar({}).html, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}

// persona(req, env, u) y PERMISOS vienen de pedidos.js (la misma sesión del tablero)
export async function presentacion(req, env, u, persona) {
  const ruta = u.pathname;
  if (!env.RESEND_API_KEY) return json({ error: "correo sin configurar" }, 503);
  const lista = destinatarias(env);

  if (ruta === "/api/presentacion/prueba" && req.method === "POST") {
    if (!env.PRUEBA || req.headers.get("x-prueba") !== env.PRUEBA) return json({ error: "no" }, 403);
    const { para } = await req.json().catch(() => ({}));
    const a = String(para || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a)) return json({ error: "correo" }, 400);
    // la prueba nunca puede ir a las destinatarias
    if (lista.some((x) => x.correo === a)) return json({ error: "la prueba no va a las destinatarias" }, 409);
    const c = armar({ tratos: lista.map((x) => x.trato), prueba: true });
    return json(await resend(env, { from: REMITENTE, to: [a], subject: c.asunto, html: c.html, text: c.text, tags: [{ name: "app", value: "elpotaje" }, { name: "tipo", value: "presentacion_prueba" }] }));
  }

  const yo = await persona(req, env, u);
  if (yo.error) return yo.error;
  if (!yo.permisos.has("usuarios")) return json({ error: "sin permiso" }, 403);
  const hecho = JSON.parse((await env.BIENVENIDAS.get(CLAVE)) || "null");

  if (ruta === "/api/presentacion/estado" && req.method === "GET") {
    return json({ listas: lista.length, tratos: lista.map((x) => x.trato), enviado: hecho && hecho.estado === "enviado" ? { t: hecho.t, por: hecho.por } : null });
  }

  if (ruta === "/api/presentacion/mandar" && req.method === "POST") {
    const d = await req.json().catch(() => ({}));
    if (d.confirmo !== "mandar") return json({ error: "falta confirmar" }, 400);
    if (!lista.length) return json({ error: "sin destinatarias" }, 503);
    if (hecho) return json({ ya: true, enviado: hecho });
    // se aparta antes de mandar: dos toques o dos pestañas no mandan dos veces
    await env.BIENVENIDAS.put(CLAVE, JSON.stringify({ estado: "mandando", t: Date.now(), por: yo.email }));
    const c = armar({ tratos: lista.map((x) => x.trato) });
    const r = await resend(env, {
      from: REMITENTE, reply_to: yo.email, to: lista.map((x) => `${x.nombre} <${x.correo}>`), cc: [yo.email],
      subject: c.asunto, html: c.html, text: c.text, tags: [{ name: "app", value: "elpotaje" }, { name: "tipo", value: "presentacion_duenas" }],
    }, CLAVE);
    if (!r.ok) { await env.BIENVENIDAS.delete(CLAVE); return json({ error: "no salió", detalle: r.error }, 502); }
    // las tres quedan como dueñas en «Usuarios» (si ya estaban, no se toca nada)
    try {
      for (const x of lista) await env.DB.prepare("INSERT INTO usuarios (correo, nombre, permisos, suc, alta, por) VALUES (?, ?, ?, '', ?, ?) ON CONFLICT(correo) DO NOTHING")
        .bind(x.correo, x.nombre, JSON.stringify(["preparar", "ventanilla", "disponible", "tablero", "precios", "usuarios"]), Date.now(), yo.email).run();
    } catch {}
    const fin = { estado: "enviado", t: Date.now(), por: yo.email, id: r.id };
    await env.BIENVENIDAS.put(CLAVE, JSON.stringify(fin));
    return json({ enviado: fin, tratos: lista.map((x) => x.trato) });
  }
  return json({ error: "no existe" }, 404);
}
