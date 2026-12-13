// RLR · El Potaje · correo de bienvenida (sale una sola vez, la primera vez que un cliente entra a la app)
// Blanco, letra negra, Roboto con respaldo Arial. Las ligas abren la app directo donde hace falta.

const APP = "https://elpotaje.capitaltorreon.com/pedir/";
const LOGO = "https://elpotaje.capitaltorreon.com/pedir/icono-192.png";
const C = { tx: "#111827", su: "#4b5563", te: "#6b7280", li: "#e5e7eb", bg: "#f6f7f9", az: "#2B2E83", na: "#E67E22", ok: "#15803d" };
const F = "Roboto,'Helvetica Neue',Arial,sans-serif";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const liga = (hash) => APP + (hash ? "#" + hash : "");

// Bloques
const kicker = (t) => `<p style="margin:0 0 8px;font:800 11px/1.4 ${F};letter-spacing:2px;color:${C.na};text-transform:uppercase">${t}</p>`;
const h2 = (t) => `<h2 style="margin:0 0 12px;font:900 22px/1.25 ${F};color:${C.tx};letter-spacing:-.3px">${t}</h2>`;
const p = (t) => `<p style="margin:0 0 14px;font:400 16px/1.65 ${F};color:${C.su}">${t}</p>`;
const b = (t) => `<b style="color:${C.tx}">${t}</b>`;
const a = (t, hash) => `<a href="${liga(hash)}" style="color:${C.az};font-weight:700;text-decoration:underline">${t}</a>`;
const boton = (t, hash, fondo = C.az) => `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:6px 0 4px"><tr><td style="border-radius:14px;background:${fondo}"><a href="${liga(hash)}" style="display:inline-block;padding:16px 30px;font:800 16px/1 ${F};color:#ffffff;text-decoration:none;border-radius:14px">${t}</a></td></tr></table>`;
const sec = (cuerpo) => `<tr><td style="padding:30px 36px 6px;border-top:1px solid ${C.li}">${cuerpo}</td></tr>`;
const pasos = (lista) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 14px">${lista.map(([n, t, d]) => `<tr><td valign="top" width="44" style="padding:0 0 14px"><div style="width:32px;height:32px;border-radius:16px;background:${C.az};color:#fff;font:800 15px/32px ${F};text-align:center">${n}</div></td><td valign="top" style="padding:3px 0 14px;font:400 15px/1.55 ${F};color:${C.su}"><b style="color:${C.tx};font-size:16px">${t}</b><br>${d}</td></tr>`).join("")}</table>`;
const funcion = (titulo, texto, hash, etiqueta) => `<tr><td style="padding:14px 0;border-bottom:1px solid ${C.li}"><p style="margin:0 0 4px;font:800 16px/1.4 ${F};color:${C.tx}">${titulo}</p><p style="margin:0;font:400 15px/1.6 ${F};color:${C.su}">${texto}${hash ? ` <a href="${liga(hash)}" style="color:${C.az};font-weight:700;text-decoration:none;white-space:nowrap">${etiqueta} &rsaquo;</a>` : ""}</p></td></tr>`;
const precios = (filas) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:2px 0 16px;background:${C.bg};border-radius:14px">${filas.map(([n, d, $], i) => `<tr><td style="padding:12px 16px;${i ? `border-top:1px solid ${C.li};` : ""}font:400 14px/1.45 ${F};color:${C.su}"><b style="color:${C.tx};font-size:15px">${n}</b><br>${d}</td><td align="right" style="padding:12px 16px;${i ? `border-top:1px solid ${C.li};` : ""}font:900 17px/1 ${F};color:${C.tx};white-space:nowrap">${$}</td></tr>`).join("")}</table>`;
const rapidas = (lista) => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 10px">${lista.map(([t, d, hash]) => `<tr><td style="padding:0 0 10px"><a href="${liga(hash)}" style="display:block;padding:14px 16px;border:1.5px solid ${C.li};border-radius:14px;text-decoration:none"><span style="font:800 15px/1.4 ${F};color:${C.az}">${t} &rsaquo;</span><br><span style="font:400 13px/1.5 ${F};color:${C.te}">${d}</span></a></td></tr>`).join("")}</table>`;

// Hora de Torreón al momento de mandar: saludo y «hoy» de verdad (abrimos lunes a sábado de 1:00 a 9:00 pm)
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
function torreon(ahora = new Date()) {
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "America/Monterrey", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(ahora);
  const h = +f.find((x) => x.type === "hour").value, d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(f.find((x) => x.type === "weekday").value);
  const saludo = h < 5 ? "Buenas noches" : h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
  let hoy;
  if (d >= 1 && d <= 6 && h < 13) hoy = `Hoy ${DIAS[d]} abrimos a la 1:00 pm. Puedes dejar tu pedido listo desde ahora y pasar a la hora que elijas.`;
  else if (d >= 1 && d <= 6 && h < 21) hoy = `Hoy ${DIAS[d]} estamos abiertos hasta las 9:00 pm: si pides ahora, comes hoy mismo.`;
  else if (d === 0) hoy = "Los domingos descansamos. Mañana lunes abrimos a la 1:00 pm, y tu pedido puede quedar listo desde hoy.";
  else if (d === 6) hoy = "Por hoy ya cerramos y el domingo descansamos. El lunes abrimos a la 1:00 pm; tu pedido puede quedar listo desde ahora.";
  else hoy = `Por hoy ya cerramos. Mañana ${DIAS[d + 1]} abrimos a la 1:00 pm, y tu pedido puede quedar listo desde ahora.`;
  return { saludo, hoy };
}
const tarjeta = (nombre, correo, foto) => {
  const ini = esc(((nombre || "").split(/\s+/).find((w) => w && !TIT.test(w)) || correo || "?").charAt(0).toUpperCase());
  const img = foto && /^https:\/\//.test(foto) ? `<img src="${esc(foto)}" width="44" height="44" alt="" style="display:block;border-radius:22px">` : `<div style="width:44px;height:44px;border-radius:22px;background:${C.az};color:#fff;font:800 19px/44px ${F};text-align:center">${ini}</div>`;
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;background:${C.bg};border-radius:16px"><tr><td width="60" style="padding:14px 0 14px 16px">${img}</td><td style="padding:14px 16px 14px 4px;font:400 13px/1.45 ${F};color:${C.te};word-break:break-word"><b style="font:800 15px/1.4 ${F};color:${C.tx}">${esc(nombre || "Tu cuenta")}</b><br>${esc(correo || "")}<br><span style="font:800 12px/1.6 ${F};color:${C.ok}">&#10003; Tu cuenta de El Potaje está lista</span></td></tr></table>`;
};

const TIT = /^(ing|lic|dr|dra|mtro|mtra|arq|sr|sra|cp|c\.p)\.?$/i;

export function bienvenida({ nombre, correo = "", foto = "", ahora } = {}) {
  const completo = (nombre || "").trim();
  // «Ing. Ricardo López» → trato «Ing. Ricardo»: el título se respeta, pero el nombre es la primera palabra que no es título
  const ps = completo.split(/\s+/).filter(Boolean), i = ps.findIndex((w) => !TIT.test(w));
  const n = esc(i < 0 ? "" : ps.slice(0, i + 1).join(" "));
  const { saludo, hoy } = torreon(ahora);
  const hola = n ? `${saludo}, ${n}:` : `${saludo}:`;
  const asunto = n ? `${n}, tu cuenta de El Potaje está lista: así funciona` : "Tu cuenta de El Potaje está lista: así funciona";
  const preheader = "Pides en tres toques, pasas de camino a casa y te lo llevamos al carro. Todo lo que hace la app por ti, en un solo correo.";

  const cuerpo = `
<tr><td style="padding:36px 36px 8px">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td><img src="${LOGO}" width="48" height="48" alt="El Potaje" style="display:block;border-radius:12px"></td><td style="padding-left:12px;font:900 18px/1 ${F};letter-spacing:3px;color:${C.az}">EL POTAJE</td></tr></table>
  <h1 style="margin:28px 0 18px;font:900 32px/1.12 ${F};color:${C.tx};letter-spacing:-.8px">Que comer bien sea más fácil que comer mal.</h1>
  ${tarjeta(completo, correo, foto)}
  ${p(`${hola} gracias por entrar a la app de El Potaje. Te escribimos una sola vez, con calma, para contarte cómo funciona y todo lo que puede hacer por ti. Léelo cuando tengas cinco minutos: después de esto, pedir te va a tomar menos que leer este párrafo.`)}
  ${p(`El Potaje existe por una idea sencilla: todos deberíamos poder comer comida de alta calidad, segura y hecha como en casa, de la forma más conveniente posible. Si comer bien es lo más fácil, todos comemos mejor. La app es la parte de esa idea que cabe en tu teléfono.`)}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 18px"><tr><td style="padding:14px 16px;border-left:4px solid ${C.na};background:#fff7ed;border-radius:0 12px 12px 0;font:400 15px/1.55 ${F};color:${C.tx}">${hoy}</td></tr></table>
  ${boton(n ? `Abrir mi app, ${n}` : "Abrir la app", "")}
  <p style="margin:8px 0 26px;font:400 13px/1.5 ${F};color:${C.te}">Entras con tu cuenta de Google. No hay contraseñas ni registro.</p>
</td></tr>

${sec(`${kicker("Lo simple")}${h2("Pides en tres toques")}
  ${p("Diseñamos la app para que no tengas que pensar. No hay menús larguísimos ni pantallas de más: pocas cosas, todas bien hechas, y un camino corto para pedirlas.")}
  ${pasos([
    ["1", "Agregar", "Eliges lo que quieres con el botón «Agregar». Si es para la familia, empieza por «Para la casa»."],
    ["2", "Ver pedido", "Revisas, eliges a qué hora pasas y, si quieres, agregas crema, queso o salsa extra."],
    ["3", "Pagar y pedir", "Un toque y listo. Te damos un folio y la cocina empieza a preparar tu pedido para tu hora."],
  ])}
  ${p(`La segunda vez es todavía más corta: la app recuerda ${b("lo de siempre")} y lo pone hasta arriba. Un toque en «Pedir otra vez» y está hecho, a la hora de siempre.`)}`)}

${sec(`${kicker("Lo elegante")}${h2("Lo que la app hace por ti")}
  ${p("Cada función está ahí para ahorrarte un paso, una llamada o una espera. Ninguna te estorba si no la usas.")}
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px">
    ${funcion("¿Para cuántos?", "Tocas 1, 2, 4 o 5+ y la app te arma el pedido con tu sabor favorito: un Plato con agua, una Comida para 2, una Comida para 4 o el paquete Para la casa. Lo cambias como quieras.", "para-cuantos", "Probarlo")}
    ${funcion("Elige día y hora", "Hoy, mañana o pasado mañana, y la hora exacta en que pasas, de 5 en 5 minutos. Deja resuelta la comida de mañana desde hoy.", "", "")}
    ${funcion("Voy en camino", "Ya que tienes tu folio, avisas si llegas en 5, 10, 15 o 20 minutos. La cocina lo sabe y lo tiene listo para cuando llegues.", "", "")}
    ${funcion("Avísame cuando esté listo", "Te llega un aviso al teléfono cuando la cocina termina tu pedido. No tienes que estar revisando.", "", "")}
    ${funcion("Llegas y no te bajas", "Te estacionas en una bahía, tocas «Llegué» con su número y te llevamos el pedido al carro. Sin fila y sin bajarte.", "", "")}
    ${funcion("Recoge otra persona", "Si va alguien más, pones su nombre y le mandas el folio por WhatsApp desde la misma app.", "", "")}
    ${funcion("Factura sin volver a capturar", "Tu RFC, razón social y código postal se guardan la primera vez. Después solo prendes «Quiero factura».", "mi-cuenta", "Tus datos")}
    ${funcion("La sucursal más cercana", "Con tu ubicación, la app elige la sucursal más cerca de ti y te dice a cuántos kilómetros está.", "sucursal", "Elegir sucursal")}
    ${funcion("Un recordatorio, si tú quieres", "Al terminar un pedido puedes pedir que te lo recordemos cada semana, el mismo día. Es solo un aviso: nunca cobramos nada solos.", "", "")}
    ${funcion("Cuéntanos cómo estuvo", "Al recibir, tocas una carita: 😋 🙂 😕. Si algo salió mal, nos dices qué fue en un toque y lo revisamos con la cocina.", "", "")}
  </table>`)}

${sec(`${kicker("Para la casa, primero")}${h2("La comida de toda la familia, en un solo pedido")}
  ${p("Lo primero que vas a ver en la app son los paquetes para la casa: charolas de enchiladas de un sabor y litros de lo que acompaña. Rinden más, cuestan menos por persona y resuelven la comida o la cena de todos de una vez.")}
  ${precios([
    ["Paquete de 8", "8 enchiladas de un sabor, con crema, queso y cebolla", "$209"],
    ["Paquete de 16", "2 charolas de 8, del mismo sabor o de dos", "$399"],
    ["Para la casa", "16 enchiladas + 1 litro de arroz + 1 litro de frijoles · comida para 5", "$529"],
    ["Por litro", "Frijoles $79 · Arroz $69 · Salsa roja, verde o de jitomate $79", "desde $69"],
  ])}
  ${p(`¿Vas a comer tú solo o en pareja? Para eso están los ${b("Platos")} (3 enchiladas, arroz y frijoles) y las ${b("Comidas para 2 y para 4")}, con sus aguas incluidas.`)}
  ${boton("Ver Para la casa", "para-la-casa", C.na)}
  <p style="margin:10px 0 24px;font:400 14px/1.5 ${F};color:${C.te}">O ve directo a ${a("Para comer ya", "comer-ya")}.</p>`)}

${sec(`${kicker("Segura")}${h2("Comida segura de principio a fin")}
  ${p("Toda la comida se prepara en una sola cocina central, con las mismas recetas todos los días. Se mantiene caliente hasta que la recoges y cada pedido sale cerrado con tu folio: nadie lo abre en el camino.")}
  ${p("Por eso el menú es corto. Hacer pocas cosas nos permite hacerlas bien, siempre igual, y entregártelas rápido.")}`)}

${sec(`${kicker("Cómo pagas")}${h2("Paga sin sacar la cartera")}
  ${p(`${b("Tarjeta guardada.")} La guardas una sola vez y queda como un token: un código seguro que sirve para cobrar sin que nadie vea su número, ni nosotros. Llegas, dices tu nombre y te vas. Ya está pagado.`)}
  ${p(`${b("En el local.")} Si prefieres, pagas al recoger con tarjeta o con tu celular.`)}
  ${p(`${b("Efectivo.")} Lo aceptamos, pero te pedimos evitarlo: contar billetes y dar cambio hace la fila más lenta para todos, también para ti.`)}
  ${p(`Puedes cambiar tu forma de pago cuando quieras en ${a("tu cuenta", "mi-cuenta")}.`)}`)}

${sec(`${kicker("Cuándo")}${h2("De lunes a sábado, de 1:00 a 9:00 pm")}
  ${p("La comida y la cena, resueltas. Puedes pedir a cualquier hora para pasar dentro de ese horario: si pides en la noche o en domingo, la app te ofrece el siguiente día.")}`)}

${sec(`${kicker("Un toque más corto")}${h2("Ponla en tu pantalla de inicio")}
  ${p(`La app vive en el navegador: no ocupa espacio ni hay que descargarla de una tienda. Para tenerla a un toque, ábrela en ${a("elpotaje.capitaltorreon.com/pedir", "")} y:`)}
  ${pasos([
    ["", "En iPhone", "Toca el botón Compartir de Safari y luego «Agregar a inicio»."],
    ["", "En Android", "Toca «Instalar» cuando la app te lo ofrezca, o el menú ⋮ de Chrome y «Agregar a la pantalla principal»."],
  ]).replace(/<div style="width:32px[^>]*><\/div>/g, `<div style="width:32px;height:32px;border-radius:16px;background:${C.bg};font:800 15px/32px ${F};text-align:center">📱</div>`)}`)}

${sec(`${kicker("A la mano")}${h2("Las ligas que más vas a usar")}
  ${p("Guarda este correo: cada liga abre la app justo donde la necesitas.")}
  ${rapidas([
    ["Pedir para la casa", "Paquetes de 8 y 16, Para la casa y litros", "para-la-casa"],
    ["Para comer ya", "Platos, combos y Comidas para 2 y para 4", "comer-ya"],
    ["Volver a pedir lo de siempre", "Tu último pedido, listo para repetirlo en un toque", "volver-a-pedir"],
    ["¿Para cuántos?", "La app te arma el pedido según cuántos van a comer", "para-cuantos"],
    ["Elegir mi sucursal", "La más cercana a ti, con la distancia", "sucursal"],
    ["Mi cuenta", "Tarjeta, datos de factura, recordatorios y tus pedidos", "mi-cuenta"],
    ["Ver otra vez cómo funciona", "Las siete pantallas del principio", "como-funciona"],
  ])}`)}

<tr><td style="padding:30px 36px 34px;border-top:1px solid ${C.li}">
  ${p(`Gracias por darnos la oportunidad de darte de comer${n ? `, ${n}` : ""}. Nos vemos en la bahía.`)}
  ${p(`Si algo no está claro o se te ocurre cómo hacer la app mejor, contesta este correo: lo lee una persona del equipo.`)}
  <p style="margin:0 0 4px;font:800 16px/1.5 ${F};color:${C.tx}">El equipo de El Potaje</p>
  <p style="margin:0;font:900 15px/1.5 ${F};color:${C.az}">Que comer bien sea más fácil que comer mal.</p>
</td></tr>`;

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(asunto)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}${"&nbsp;&zwnj;".repeat(40)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff"><tr><td align="center" style="padding:12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid ${C.li};border-radius:20px">
${cuerpo}
</table>
<p style="max-width:560px;margin:18px auto 6px;font:400 12px/1.6 ${F};color:#9ca3af;text-align:center">Te llegó este correo porque entraste a la app de El Potaje con ${esc(correo || "tu cuenta de Google")}. Es el único correo de bienvenida: no te vamos a llenar la bandeja. La app está en etapa de prueba; mientras tanto, los pagos y los pedidos son de demostración.</p>
</td></tr></table>
</body></html>`;

  const text = `${hola}

Que comer bien sea más fácil que comer mal.

Tu cuenta está lista${correo ? ": " + correo : ""}.
${hoy}

Gracias por entrar a la app de El Potaje. Te escribimos una sola vez para contarte cómo funciona y todo lo que puede hacer por ti.

El Potaje existe porque todos deberíamos poder comer comida de alta calidad, segura y hecha como en casa, de la forma más conveniente posible.

Abrir la app: ${APP}

PIDES EN TRES TOQUES
1. Agregar: eliges lo que quieres. Si es para la familia, empieza por «Para la casa».
2. Ver pedido: revisas, eliges a qué hora pasas y agregas crema, queso o salsa extra si quieres.
3. Pagar y pedir: un toque y listo. Te damos un folio.
La segunda vez, la app recuerda lo de siempre: un toque en «Pedir otra vez».

LO QUE LA APP HACE POR TI
- ¿Para cuántos?: 1, 2, 4 o 5+ y te arma el pedido con tu sabor favorito.
- Elige día y hora: hoy, mañana o pasado mañana.
- Voy en camino: avisas si llegas en 5, 10, 15 o 20 minutos.
- Avísame cuando esté listo: te llega un aviso al teléfono.
- Llegas y no te bajas: te estacionas en la bahía, tocas «Llegué» y te lo llevamos al carro.
- Recoge otra persona: le mandas el folio por WhatsApp.
- Factura: tus datos se guardan la primera vez.
- La sucursal más cercana, con la distancia.
- Un recordatorio semanal, solo si tú quieres. Nunca cobramos solos.
- Califica con una carita al recibir.

PARA LA CASA, PRIMERO
Paquete de 8: $209 · Paquete de 16: $399 · Para la casa (16 enchiladas + 1 L de arroz + 1 L de frijoles): $529 · Litros desde $69.
Platos y Comidas para 2 y para 4 para comer ya.

SEGURA
Una sola cocina central, caliente hasta que la recoges y cada pedido cerrado con tu folio.

CÓMO PAGAS
Tarjeta guardada como token (nadie ve su número), o en el local con tarjeta o celular. Aceptamos efectivo, pero te pedimos evitarlo: hace la fila más lenta para todos.

HORARIO
Lunes a sábado, de 1:00 a 9:00 pm.

PONLA EN TU PANTALLA
iPhone: Compartir → «Agregar a inicio». Android: «Instalar» o menú ⋮ → «Agregar a la pantalla principal».

LIGAS
Para la casa: ${liga("para-la-casa")}
Para comer ya: ${liga("comer-ya")}
Volver a pedir: ${liga("volver-a-pedir")}
¿Para cuántos?: ${liga("para-cuantos")}
Mi sucursal: ${liga("sucursal")}
Mi cuenta: ${liga("mi-cuenta")}
Cómo funciona: ${liga("como-funciona")}

Gracias por darnos la oportunidad de darte de comer. Nos vemos en la bahía.
El equipo de El Potaje

Te llegó porque entraste a la app con esta cuenta de Google. Es el único correo de bienvenida. La app está en etapa de prueba: los pagos y pedidos son de demostración.`;

  return { asunto, html, text };
}
