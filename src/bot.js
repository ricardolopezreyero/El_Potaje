// RLR · El Potaje · el bot de pedidos (WhatsApp, correo y el simulador del tablero) — Ricardo López Reyero
// Un solo cerebro para todos los canales. Lee el pedido como lo escribe la gente («2 paquetes de 16 rojas y verdes, uno sin cebolla,
// 3 aguas de jamaica, mañana a las 2 en Jardín»), lo cotiza con los precios vivos y siempre manda la liga armada para revisarlo.
// Para aceptar un pedido se necesita un correo verificado: por WhatsApp se le manda un código al correo; por correo el código va
// en la misma respuesta (contestar con él prueba que el buzón es suyo). Con correo, sucursal y hora: «confirmar» y queda hecho.
import { vivo, cotizar, ligaArmada, cuandoTx, enTorreon, deTorreon, hm, PREP_MIN, HOST, primerDiaGrupal, ponSucursal } from "./menu.js";
import { mandarCodigo, nuevoCodigo, revisarCodigo, verificadoReciente, crearPedido, correoOk } from "./agente.js";

const sinAc = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const pesos = (n) => "$" + Math.round(n).toLocaleString("en-US");
const SUCS = { jardin: "Torreón Jardín", constitucion: "Constitución" };
const NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500, docena: 12 };
const ORDEN = { rojas: 0, verdes: 1, ento: 2, res: 3 };
const NOMSAB = { rojas: "Rojas", verdes: "Verdes de pollo", ento: "Entomatadas", res: "Verdes de res" };

// ── leer el pedido escrito ──
function sabores(s) {
  const out = [];
  s = s.replace(/\bverdes? de res\b|\bde res\b|\bres\b|\bcarne\b/g, (x, i) => { out.push([i, "res"]); return " ".repeat(x.length); });
  for (const [re, id] of [[/\broj[ao]s?\b/g, "rojas"], [/\bentomatad[ao]s?\b|\bjitomate\b|\bento\b/g, "ento"], [/\bverdes?\b|\bpollo\b/g, "verdes"]]) { let m; while ((m = re.exec(s))) out.push([m.index, id]); }
  return [...new Set(out.sort((a, b) => a[0] - b[0]).map((x) => x[1]))];
}
const FORMATOS = [
  ["casa", /\bpara la casa\b|\bpaquetes? familiar(es)?\b|\bfamiliar(es)?\b/],
  ["m2", /\bcomidas? para (2|dos)( personas)?\b|\bpara (2|dos) personas\b/],
  ["m4", /\bcomidas? para (4|cuatro)( personas)?\b|\bpara (4|cuatro) personas\b/],
  ["p16", /\b(paquetes?|charolas?) de (16|dieciseis)\b|\bde 16\b|\bpaquetes? grandes?\b/],
  ["p8", /\b(paquetes?|charolas?) de (8|ocho)\b|\bde 8\b|\bpaquetes? chicos?\b|\bpaquetes?\b/],
  ["seis", /\bordene?s? de (6|seis)\b|\bmedia docena\b|\bordene?s?\b/],
  ["plato", /\bplat(o|os|illo|illos)\b/],
];
function leerSegmento(s0) {
  let s = " " + s0 + " ";
  const sinCeb = /\bsin cebolla\b/.test(s); s = s.replace(/\b(sin|con) cebolla\b/g, " ");
  let fmt = null;
  for (const [k, re] of FORMATOS) if (re.test(s)) { fmt = k; s = s.replace(re, " "); break; }
  const qm = s.match(/\b(\d{1,3})\b/), n = qm ? Math.max(1, +qm[1]) : 1;
  const sab = sabores(s), lineas = [], dudas = [];
  const add = (id, q) => { if (q > 0) lineas.push([id, q]); };
  if (fmt === "plato" || fmt === "seis" || fmt === "p8" || fmt === "m2") {
    if (!sab.length) dudas.push(`¿De qué sabor ${fmt === "plato" ? "el plato" : fmt === "seis" ? "la orden de 6" : fmt === "p8" ? "el paquete de 8" : "la comida para 2"}? Rojas, verdes de pollo, entomatadas o verdes de res.`);
    else sab.forEach((x, i) => { const q = Math.floor(n / sab.length) + (i < n % sab.length ? 1 : 0); add(fmt === "plato" ? x + "_plato" : fmt === "seis" ? x + "_seis" : fmt + "_" + x, q); });
  } else if (fmt === "p16" || fmt === "casa" || fmt === "m4") {
    if (!sab.length) dudas.push(`¿De qué sabores ${fmt === "p16" ? "el paquete de 16" : fmt === "casa" ? "el de Para la casa" : "la comida para 4"}? Van 2 charolas: del mismo sabor o de dos.`);
    else { const [a, b] = [sab[0], sab[1] || sab[0]].sort((x, y) => ORDEN[x] - ORDEN[y]); add(fmt + "_" + a + "_" + b, n); }
  } else if (/\blitros?\b|\b\d+ ?l\b/.test(s0)) {
    if (/arroz/.test(s)) add("l_arroz", n); else if (/frijol/.test(s)) add("l_frijoles", n);
    else if (/salsa/.test(s)) { const x = sab[0]; if (x) add("l_salsa_" + (x === "res" ? "verdes" : x), n); else dudas.push("¿Qué salsa por litro? Roja, verde o de jitomate."); }
    else dudas.push("¿Litro de qué? Frijoles, arroz o salsa.");
  } else if (/\bjamaica\b/.test(s)) add("jamaica", n);
  else if (/\blimon\b/.test(s)) add("limon", n);
  else if (/\baguas?\b/.test(s)) dudas.push("¿Las aguas de jamaica o de limón?");
  else if (/\btortas?\b|\belote\b/.test(s)) add("torta", n);
  else if (/\bsalsa\b/.test(s)) { const x = sab[0]; if (x) add("salsa_" + (x === "res" ? "verdes" : x), n); else dudas.push("¿Qué salsa extra? Roja, verde o de jitomate."); }
  else if (/\bcrema\b/.test(s)) add("crema", n);
  else if (/\bqueso\b/.test(s)) add("queso", n);
  else if (/\barroz\b/.test(s)) add("arroz", n);
  else if (/\bfrijol(es)?\b/.test(s)) add("frijoles", n);
  else if (/\benchiladas?\b/.test(s) || (sab.length && qm)) {
    // «120 enchiladas verdes»: se arma en paquetes de 16 y de 8 (se redondea hacia arriba a múltiplos de 8)
    if (!sab.length) dudas.push(`¿De qué sabor las ${n} enchiladas? Rojas, verdes de pollo, entomatadas o verdes de res.`);
    else sab.forEach((x, i) => {
      const q = Math.floor(n / sab.length) + (i < n % sab.length ? 1 : 0), d16 = Math.floor(q / 16), r = q % 16;
      add("p16_" + x + "_" + x, d16 + (r > 8 ? 1 : 0)); if (r > 0 && r <= 8) add("p8_" + x, 1);
      if (q % 8) dudas.push(`Las ${NOMSAB[x].toLowerCase()} van en charolas de 8: quedaron ${Math.ceil(q / 8) * 8} en lugar de ${q}.`);
    });
  } else if (sinCeb) return { lineas, dudas, todoSinCeb: !qm || /\b(todo|todos|todas)\b/.test(s0), cebN: qm ? n : 0 };
  if (sinCeb) for (const [id, q] of [...lineas]) if (/^(rojas|verdes|ento|res)_|^(p8|p16|casa|m2|m4)_/.test(id)) lineas.push(["sin_cebolla@" + id, q]);
  return { lineas, dudas, todoSinCeb: false };
}
export function leerPedido(texto) {
  let t = sinAc(texto).replace(/\bpedido\s*:/g, " ").replace(/[•·*\-–]\s/g, ", ");
  t = t.replace(/\b(un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|veinte|veinticinco|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|doscientos|trescientos|cuatrocientos|quinientos)\b(?!\s*(?:personas|de la|:))/g, (w, x, i, all) => {
    // «comida para dos», «orden de seis», «paquete de ocho» se quedan como están (los lee el formato)
    const antes = all.slice(Math.max(0, i - 12), i);
    if (/(para|de)\s*$/.test(antes) && ["dos", "cuatro", "seis", "ocho", "dieciseis"].includes(x)) return w;
    return String(NUM[x]);
  });
  const segs = t.split(/[\n;,+]|\s+y\s+(?=\d)|\s+mas\s+(?=\d)|\s+tambien\s+/).map((x) => x.trim()).filter(Boolean);
  const items = {}, dudas = [], quitar = {};
  let todoSinCeb = false;
  for (const seg of segs) {
    const q = /^(quita|quitar|quitale|elimina|borra|sin el|sin la|ya no)\b/.test(seg);
    const r = leerSegmento(seg.replace(/^(quita|quitar|quitale|elimina|borra|sin el|sin la|ya no)\b/, " "));
    // «…, uno sin cebolla»: va con la línea de enchiladas que se acaba de escribir
    if (r.cebN && !r.todoSinCeb) { const ult = Object.keys(items).filter((k) => !k.includes("@") && /^(rojas|verdes|ento|res)_|^(p8|p16|casa|m2|m4)_/.test(k)).pop(); if (ult) items["sin_cebolla@" + ult] = Math.min(items[ult], (items["sin_cebolla@" + ult] || 0) + r.cebN); }
    else if (r.todoSinCeb) todoSinCeb = true;
    dudas.push(...r.dudas);
    for (const [id, n] of r.lineas) (q ? quitar : items)[id] = ((q ? quitar : items)[id] || 0) + n;
  }
  return { items, quitar, dudas, todoSinCeb };
}

// ── día, hora, sucursal y nombre ──
const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function leerCuando(t, previo) {
  const hoy = enTorreon(Date.now()), base = Date.parse(hoy.dia + "T00:00:00Z");
  let dia = null, min = null, asap = false, quita = [];
  const marca = (re, f) => { const m = t.match(re); if (m) { f(m); quita.push(m[0]); } return !!m; };
  marca(/\bpasado manana\b/, () => { dia = 2; }) || marca(/\bmanana\b(?! en la manana)/, () => { dia = 1; }) || marca(/\bhoy\b/, () => { dia = 0; });
  if (dia === null) marca(/\b(\d{1,2}) de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/, (m) => {
    let y = hoy.y; const mes = MESES.indexOf(m[2]) + 1; if (mes < hoy.m - 1) y++;
    dia = Math.round((Date.parse(y + "-" + String(mes).padStart(2, "0") + "-" + String(+m[1]).padStart(2, "0") + "T00:00:00Z") - base) / 864e5);
  });
  if (dia === null) marca(/\b(\d{1,2})\/(\d{1,2})\b/, (m) => { let y = hoy.y; if (+m[2] < hoy.m - 1) y++; dia = Math.round((Date.parse(y + "-" + String(+m[2]).padStart(2, "0") + "-" + String(+m[1]).padStart(2, "0") + "T00:00:00Z") - base) / 864e5); });
  if (dia === null) marca(/\b(el )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/, (m) => { dia = (DIAS.indexOf(m[2]) - hoy.dow + 7) % 7; });
  if (!marca(/\b(?:a las|a la|para las|como a las|tipo|sobre las)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|de la tarde|de la noche|hrs|h)?\b/, (m) => { min = hora(m[1], m[2], m[3]); }))
    if (!marca(/\b(\d{1,2}):(\d{2})\s*(am|pm|hrs|h)?\b/, (m) => { min = hora(m[1], m[2], m[3]); }))
      marca(/\b(\d{1,2})\s*(am|pm)\b/, (m) => { min = hora(m[1], "0", m[2]); });
  if (marca(/\blo antes posible\b|\bahorita\b|\bya mismo\b|\blo mas pronto\b/, () => {})) asap = true;
  if (dia === null && min === null && !asap) return { quita };
  if (asap) { const m0 = hoy.min + PREP_MIN; min = Math.max(13 * 60, Math.ceil(m0 / 15) * 15); dia = dia ?? 0; }
  const pd = previo ? enTorreon(previo) : null;
  if (dia === null) dia = pd ? Math.round((Date.parse(pd.dia + "T00:00:00Z") - base) / 864e5) : 0;
  if (min === null) min = pd ? pd.min : null;
  if (min === null) return { quita, diaSolo: dia };
  const fecha = new Date(base + dia * 864e5).toISOString().slice(0, 10);
  return { recoge: deTorreon(fecha, min), quita };
}
function hora(h, mi, ap) { h = +h; mi = +(mi || 0); ap = ap || ""; if (/pm|tarde|noche/.test(ap) && h < 12) h += 12; else if (!ap && h >= 1 && h <= 9) h += 12; if (/am/.test(ap) && h === 12) h = 0; return h * 60 + mi; }

// ── textos ──
const TPL = `Correo:
Sucursal: Jardín o Constitución
Día y hora: hoy a las 2:30 pm
Pedido:
- 2 paquetes de 16 rojas y verdes, 1 sin cebolla
- 3 platos de verdes
- 3 aguas de jamaica
A nombre de: `;
export const FORMATO = TPL;
function resumen(q, estado) {
  const L = q.lineas.filter((l) => !l.id.startsWith("sin_cebolla@")), sc = Object.fromEntries(q.lineas.filter((l) => l.id.startsWith("sin_cebolla@")).map((l) => [l.id.split("@")[1], l.cantidad]));
  let t = "*Tu pedido*\n" + L.map((l) => `• ${l.cantidad} × ${l.nombre} — ${pesos(l.importe)}` + (sc[l.id] ? `\n   ${sc[l.id] === l.cantidad ? (l.cantidad > 1 ? "todos" : "") : sc[l.id] + " de " + l.cantidad} sin cebolla`.replace("   todos sin", "   todos sin").replace(/^\n {3} sin/, "\n   sin") : "")).join("\n");
  for (const c of q.combos) t += `\n${c.nombre}: −${pesos(c.ahorro)}`;
  if (q.grupal) t += `\n${q.grupal.icono} ${q.grupal.nombre} (${q.grupal.porcentaje} %, ${q.enchiladas} enchiladas): −${pesos(q.grupal.descuento)}`;
  t += `\n*Total: ${pesos(q.total)}*`;
  if (q.siguiente_nivel && q.enchiladas >= q.siguiente_nivel.faltan_enchiladas) t += `\nCon ${q.siguiente_nivel.faltan_enchiladas} enchiladas más se pone solo el ${q.siguiente_nivel.nombre.toLowerCase()} (${q.siguiente_nivel.porcentaje} %).`;
  return t;
}

// ── la conversación ──
const VACIO = { carrito: {}, correo: "", verificado: false, espera: "", suc: "", recoge: 0, recoge_por: "", pedidos: [], visto: false };
// cuenta: {email, sub, name} cuando la persona ya entró con Google en la app o la página: no se le pide código
export async function conversar(env, { canal, contacto, texto, nombre = "", u, cuenta = null, ip = "" }) {
  await vivo(env);
  canal = String(canal); contacto = String(contacto).slice(0, 120); texto = String(texto || "").slice(0, 3000);
  const id = canal + ":" + contacto, ahora = Date.now();
  const fila = await env.DB.prepare("SELECT estado FROM conversaciones WHERE id = ?").bind(id).first();
  const E = { ...VACIO, carrito: {}, pedidos: [], ...(fila ? JSON.parse(fila.estado || "{}") : {}) };   // carrito propio: nunca el del molde
  const salida = [], t = sinAc(texto);
  let resto = t;

  if (cuenta && cuenta.email) { E.correo = cuenta.email.toLowerCase(); E.verificado = true; E.sub = cuenta.sub || ""; if (!E.recoge_por && cuenta.name) E.recoge_por = String(cuenta.name).replace(/^(ing|lic|dr|dra|mtro|mtra|arq|cp)\.?\s+/i, "").split(/\s+/)[0]; }
  // correo: por el canal de correo es el remitente; en los demás, lo escribe
  if (canal === "correo" && !E.correo && correoOk(contacto)) E.correo = contacto.toLowerCase();
  const em = texto.match(/[^\s@<>()":;,]{1,64}@[^\s@<>()":;,]{1,120}\.[a-z]{2,}/i);
  if (em) resto = resto.replace(sinAc(em[0]), " ").replace(/\bcorreo\s*:?/g, " ");
  if (em && canal !== "correo" && !(cuenta && cuenta.email) && em[0].toLowerCase() !== E.correo) {
    E.correo = em[0].toLowerCase(); E.verificado = false;
    if (await verificadoReciente(env, E.correo, id)) E.verificado = true;
    else { const r = await mandarCodigo(env, E.correo, { conv: id, ip, u }); if (r.ok) { E.espera = "codigo"; salida.push(`Te mandé un código de 6 números a *${E.correo}*. Escríbelo aquí para seguir (o toca «Verificar mi correo» en ese correo).` + (r.prueba_codigo ? ` [prueba: ${r.prueba_codigo} · ${r.prueba_liga}]` : "")); } else salida.push(r.error); }
  }
  // el código
  const cm = resto.match(/(?:^|\D)(\d{6})(?:\D|$)/);
  if (cm && E.correo && !E.verificado) {
    resto = resto.replace(cm[1], " ");
    const r = await revisarCodigo(env, E.correo, cm[1], { nombre: E.recoge_por || nombre, via: canal });
    if (r.ok) { E.verificado = true; E.espera = ""; salida.push(`✅ Correo verificado: ${E.correo}. Tu cuenta de El Potaje ya quedó.`); } else salida.push(r.error);
  }
  if (E.correo && !E.verificado && await verificadoReciente(env, E.correo, id)) { E.verificado = true; E.espera = ""; salida.push(`✅ Correo verificado: ${E.correo}.`); }

  // comandos
  if (/\b(empezar de nuevo|borra(r)? todo|borrar (el )?pedido|reiniciar|nuevo pedido)\b/.test(t)) { E.carrito = {}; E.recoge = 0; salida.push("Listo, empezamos de cero. ¿Qué te preparamos?"); resto = ""; }
  // cancelar el último pedido hecho en esta conversación (si todavía no se empieza)
  if (/\bcancela(r)? (mi |el )?(ultimo )?pedido\b/.test(t) && (E.pedidos || []).length) {
    const ult = E.pedidos[0];
    const r = canal === "prueba" ? { meta: { changes: 1 } } : await env.DB.prepare("UPDATE pedidos SET estado = 'cancelado', cambio = ? WHERE id = ? AND estado = 'nuevo' AND correo = ?").bind(ahora, ult.id, E.correo).run();
    salida.push(r.meta.changes ? `Listo: cancelé el pedido #${ult.folio}. Si quieres, escríbeme el nuevo.` : `El pedido #${ult.folio} ya se empezó a preparar y no se puede cancelar desde aquí. Llama a la sucursal.`);
    if (r.meta.changes) E.pedidos = E.pedidos.slice(1);
    resto = "";
  }
  const pideMenu = /\b(menu|carta|precios?|que (tienen|venden|hay))\b/.test(t), pideHorario = /\b(horario|a que hora (abren|cierran)|abren hoy)\b/.test(t);
  const sucM = resto.match(/\bjardin\b|\bconstitucion\b/); if (sucM) { E.suc = sucM[0]; resto = resto.replace(/\bsucursal\s*:?/g, " ").replace(sucM[0], " "); }
  const nm = texto.match(/(?:a nombre de|lo recoge|la recoge|recoge|pasa por (?:el|ella))\s*:?\s*([A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{1,38})/i);
  if (nm && nm[1].trim()) { E.recoge_por = nm[1].trim().replace(/\s+/g, " ").split(/\s+/).filter((w) => !/^(mi|y|en|el|la|para|correo|a|las|hoy|manana|mañana)$/i.test(w)).slice(0, 3).join(" "); resto = resto.replace(sinAc(nm[0]), " ").replace(/\ba nombre de\s*:?/g, " "); }
  const cu = leerCuando(resto.replace(/\bdia y hora\s*:?/g, " "), E.recoge);
  for (const x of cu.quita) resto = resto.replace(x, " ");
  if (cu.recoge) E.recoge = cu.recoge;
  resto = resto.replace(/\bdia y hora\s*:?|\bsucursal\s*:?|\bcorreo\s*:?/g, " ");
  const confirma = /^\s*(confirmar|confirmo|confirma|si|si,? confirmo|si,? pidelo|dale|va|ok,? confirmo|listo,? pidelo|hazlo)\s*[.!]*\s*$/.test(t);

  // el pedido
  const P = leerPedido(resto);
  for (const k in P.items) E.carrito[k] = (E.carrito[k] || 0) + P.items[k];
  for (const k in P.quitar) { for (const c in E.carrito) if (c === k || c.endsWith("@" + k)) delete E.carrito[c]; }
  if (P.todoSinCeb) for (const k in E.carrito) if (!k.includes("@") && /^(rojas|verdes|ento|res)_|^(p8|p16|casa|m2|m4)_/.test(k)) E.carrito["sin_cebolla@" + k] = E.carrito[k];
  const cambioPedido = Object.keys(P.items).length || Object.keys(P.quitar).length || P.todoSinCeb;

  // «somos 30 personas»: cuántas enchiladas, en qué paquetes y qué descuento les toca
  const gm = t.match(/\b(\d{1,4})\s*(personas|invitados|gente|comensales|colaboradores|empleados)\b/) || t.match(/\bgrupo de (\d{1,4})\b/);
  if (gm && !cambioPedido) {
    const per = +gm[1], enc = per * 4, M_ = globalThis.MENU_POTAJE, G = M_.grupal(), p16 = Math.ceil(enc / 16), q2 = cotizar({ p16_rojas_verdes: p16 }, undefined, E.suc || "");
    salida.push(`Para *${per} personas* calculamos 4 enchiladas por persona: unas *${enc} enchiladas*, o sea *${p16} paquetes de 16* (2 charolas cada uno).\n` +
      `Con rojas y verdes saldría en *${pesos(q2.total)}*` + (q2.grupal ? ` ya con ${q2.grupal.icono} ${q2.grupal.nombre.toLowerCase()} (${q2.grupal.porcentaje} %, −${pesos(q2.grupal.descuento)})` : "") + `.\n` +
      `Descuentos grupales: ${G.niveles.map((x) => x.icono + " desde " + x.desde + " enchiladas, " + x.pc + " %").join(" · ")}. Hasta ${G.max} enchiladas, con ${G.dias} días de anticipación (desde el ${primerDiaGrupal()}).\n` +
      `Cómo llega y para qué eventos: https://${HOST}/pedidos-grupales/\n` +
      `Dime los sabores y el día, por ejemplo: «${p16} paquetes de 16 rojas y verdes el ${primerDiaGrupal().split(" ")[0]} a las 2».`);
  }
  if (pideHorario) salida.push(`Abrimos de lunes a sábado, de ${hm(13 * 60)} a ${hm(21 * 60)}. Puedes pedir para hoy o hasta 15 días antes.`);
  if (pideMenu) { ponSucursal(E.suc); salida.push(menuCorto() + (E.suc ? "" : "\n(Precios generales; cada sucursal puede variar un poco. Dime la sucursal y te doy los suyos.)")); }

  const q = cotizar(E.carrito, E.recoge || undefined, E.suc || ""), tiene = Object.keys(q.items).length;
  E.carrito = q.items;
  const listo = tiene && E.verificado && E.suc && E.recoge && q.ok;

  if (confirma && listo) {
    // en el simulador del tablero no se guarda nada: así se vería
    const r = canal === "prueba" ? { ok: true, folio: "000", sucursal: SUCS[E.suc], cuando: cuandoTx(E.recoge), total: q.total, checkout: "https://" + HOST + "/pagar/ (en la prueba no se guarda el pedido)", id: "prueba" } : await crearPedido(env, { correo: E.correo, sub: E.sub || "", nombre: E.recoge_por || nombre, items: E.carrito, suc: E.suc, recoge: E.recoge, via: canal === "app" ? "web" : canal /* el chat de la app y el de la página cuentan como «chat» */, recoge_por: E.recoge_por, telefono: canal === "whatsapp" ? contacto : "" });
    if (r.ok) {
      salida.push(`✅ *Pedido #${r.folio} hecho.*\nRecoges en *${r.sucursal}* ${r.cuando}${E.recoge_por ? ", a nombre de " + E.recoge_por : ""}.\nTotal: *${pesos(r.total)}*. Se paga al recoger: tarjeta, celular o efectivo.\n\nTu pedido: ${r.checkout}\n\n¿Algo más? Escribe otro pedido cuando quieras.`);
      E.pedidos = [{ id: r.id, folio: r.folio, t: ahora }, ...(E.pedidos || [])].slice(0, 5);
      E.carrito = {}; E.recoge = 0;
    } else salida.push("No se pudo hacer el pedido: " + r.errores.join(" "));
  } else if (tiene) {
    if (cambioPedido || confirma || salida.length === 0 || cu.recoge || sucM || nm) {
      salida.push(resumen(q, E));
      const falta = [];
      if (!E.correo) falta.push("tu correo (ahí te llega un código para confirmar que es tuyo)");
      else if (!E.verificado) falta.push(canal === "correo" ? "el código de verificación" : `el código que te mandé a ${E.correo}`);
      if (!E.suc) falta.push("la sucursal: Jardín o Constitución");
      if (!E.recoge) falta.push(cu.diaSolo !== undefined ? "la hora (de 1 a 9 pm)" : "el día y la hora en que pasas");
      const err = q.errores.filter((x) => !/^Falta el día/.test(x));
      if (err.length) salida.push("⚠️ " + err.join("\n⚠️ "));
      if (q.grupal && !E.recoge) falta.push(`el día (los grupales se piden con anticipación: desde el ${primerDiaGrupal()})`);
      if (falta.length) salida.push("Para hacerlo me falta: " + falta.join(" · ") + ".");
      else if (!err.length) salida.push(`Todo listo: recoges en *${SUCS[E.suc]}* ${cuandoTx(E.recoge)}${E.recoge_por ? ", a nombre de " + E.recoge_por : ""}.\nEscribe *confirmar* para hacer el pedido.`);
      salida.push("Si prefieres revisarlo tú, ya está armado aquí: " + ligaArmada(q.items, E.suc, E.recoge));
    }
  } else if (confirma) salida.push("Todavía no tengo un pedido. Escríbeme qué te preparamos, por ejemplo: «2 paquetes de 16 rojas y verdes».");
  if (P.dudas.length) salida.push(P.dudas.join("\n"));

  // primera vez o sin entender nada: el formato rápido
  if (!salida.length) salida.push(E.visto ? "No te entendí bien. Escribe tu pedido así (o copia, llena y manda):\n\n" + TPL + "\n\nTambién puedes armarlo aquí: https://" + HOST + "/pedir/"
    : `¡Hola! Soy el asistente de pedidos de *El Potaje*. Para pedir rápido, copia esto, llénalo y mándalo:\n\n${TPL}\n\nO arma tu pedido aquí: https://${HOST}/pedir/\nEscribe *menú* para ver precios.`);
  // por correo: el código va en la respuesta
  if (canal === "correo" && E.correo && !E.verificado && tiene) {
    const c = await nuevoCodigo(env, E.correo, { conv: id, u });
    if (c.ok) { E.espera = "codigo"; salida.push(`Para confirmar que este correo es tuyo, respóndenos con este código: *${c.codigo}*`); }
  }
  E.visto = true;
  const respuesta = salida.join("\n\n");
  // lo que se guarda para el tablero nunca lleva los códigos de 6 números (ni el que escribe la persona ni el que manda el bot)
  const sinCodigo = (x) => String(x).replace(/(^|\D)\d{6}(?!\d)/g, "$1••••••");
  await env.DB.batch([
    env.DB.prepare("INSERT INTO conversaciones (id, canal, contacto, correo, estado, creado, actualizado) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6) ON CONFLICT(id) DO UPDATE SET correo = ?4, estado = ?5, actualizado = ?6").bind(id, canal, contacto, E.correo, JSON.stringify(E), ahora),
    env.DB.prepare("INSERT INTO mensajes_bot (conv, de, texto, creado) VALUES (?, 'cliente', ?, ?)").bind(id, sinCodigo(texto), ahora),
    env.DB.prepare("INSERT INTO mensajes_bot (conv, de, texto, creado) VALUES (?, 'bot', ?, ?)").bind(id, sinCodigo(respuesta), ahora + 1),
  ]);
  return { respuesta, estado: E };
}

function menuCorto() {
  const M = globalThis.MENU_POTAJE, G = M.grupal(), C = M.CAT, P = M.PACK, F = M.FORM;
  return `*Menú de hoy* (enchiladas con crema, queso y cebolla, o sin cebolla)
Sabores: rojas de queso, verdes de pollo, entomatadas de queso y verdes de res.
*Para la casa*
• Paquete de 8 — ${pesos(P.p8.precio)}
• Paquete de 16 (2 charolas) — ${pesos(P.p16.precio)}
• Para la casa: 16 + 1 L de arroz + 1 L de frijoles — ${pesos(P.casa.precio)}
*Para comer ya*
• Plato: 3 enchiladas + arroz + frijoles — ${pesos(F.plato.precio)}
• Orden de 6 — ${pesos(F.seis.precio)}
• Comida para 2 — ${pesos(P.m2.precio)} · Comida para 4 — ${pesos(P.m4.precio)}
*Por litro*: frijoles ${pesos(C.l_frijoles.precio)}, arroz ${pesos(C.l_arroz.precio)}, salsas ${pesos(C.l_salsa_rojas.precio)}
*Aguas* ${pesos(C.jamaica.precio)} · *Torta de elote* ${pesos(C.torta.precio)}
Las verdes de res cuestan un poco más.
*Para grupos*: desde ${G.niveles[0].desde} enchiladas el descuento se pone solo (${G.niveles.map((x) => x.pc + " %").join(", ")}), hasta ${G.max} con ${G.dias} días de anticipación.`;
}
