// RLR · El Potaje · el menú del lado del servidor — Ricardo López Reyero
// Usa el MISMO archivo que la app (publico/pedir/catalogo.js): precios, combos, sin cebolla y descuentos grupales salen
// iguales en la app, la ventanilla, el bot y la API para agentes. Antes de cotizar se aplican los ajustes vivos del tablero.
import "../publico/pedir/catalogo.js";

const M = globalThis.MENU_POTAJE;
const TZ = 6 * 36e5;   // Torreón: UTC−6 todo el año
export const HOST = "elpotaje.capitaltorreon.com";
export const PREP_MIN = 30;          // un pedido normal se puede recoger desde 30 min después
const r2 = (n) => Math.round(n * 100) / 100;

async function leer(env, k, def) { try { const r = await env.DB.prepare("SELECT v FROM ajustes WHERE k = ?").bind(k).first(); return r ? JSON.parse(r.v) : def; } catch { return def; } }

// pone los precios, lo agotado de hoy y los descuentos grupales que están en el tablero ahora mismo
// (los precios pueden cambiar por sucursal: cotizar(items, recoge, suc) los vuelve a poner para esa sucursal)
let AJ_VIVO = {};
export async function vivo(env, suc = "") {
  const [precios, precios_suc, agotado, grupal] = await Promise.all([leer(env, "precios", {}), leer(env, "precios_suc", {}), leer(env, "agotado", { fecha: "", ids: [] }), leer(env, "grupal", null)]);
  AJ_VIVO = { precios, precios_suc, agotado, grupal };
  M.aplicar(AJ_VIVO, suc);
  return { M, agotado };
}

// folio consecutivo por sucursal y día de recogida: #101, #102… (app, bot y agentes) y V-1, V-2… (ventanilla).
// Lo da la base en un solo paso (INSERT … RETURNING): dos pedidos al mismo tiempo nunca reciben el mismo número.
export async function nuevoFolio(env, suc, recoge, drive = false) {
  const k = (drive ? "drive:" : "") + suc + ":" + enTorreon(recoge).dia;
  const r = await env.DB.prepare("INSERT INTO folios (k, n) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k, drive ? 1 : 101).first();
  return String(r.n);
}

// fecha y hora de Torreón de un instante
export const enTorreon = (ms) => { const d = new Date(ms - TZ); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), dow: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes(), dia: d.toISOString().slice(0, 10) }; };
export const deTorreon = (dia, min) => Date.parse(dia + "T00:00:00Z") + min * 6e4 + TZ;   // «2026-12-18», 870 → ms
const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const hm = (min) => { const h = Math.floor(min / 60), mi = min % 60; return ((h + 11) % 12 + 1) + ":" + String(mi).padStart(2, "0") + " " + (h >= 12 ? "pm" : "am"); };
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export function cuandoTx(ms) {
  const t = enTorreon(ms), h = enTorreon(Date.now()), n = diasEntre(h.dia, t.dia);
  return (n === 0 ? "hoy" : n === 1 ? "mañana" : "el " + DIAS[t.dow] + " " + t.d + " de " + MESES[t.m - 1]) + " a las " + hm(t.min);
}
const abiertoDia = (t) => M.HORARIO.dias.includes(t.dow) && !M.HORARIO.cerrado.includes(String(t.m).padStart(2, "0") + "-" + String(t.d).padStart(2, "0"));

// ¿se puede recoger a esa hora? grupal: con anticipación
// minimo: minutos de preparación que se exigen (el bot y los agentes, 30; la app, los suyos); dice: los que se le dicen a la persona
export function revisarHora(recoge, grupal, minimo = PREP_MIN, dice = minimo) {
  const G = M.grupal(), ahora = Date.now();
  if (!(recoge > 0)) return "Falta el día y la hora en que pasan.";
  const t = enTorreon(recoge), h = enTorreon(ahora), dias = diasEntre(h.dia, t.dia);
  if (recoge < ahora + minimo * 6e4) return "Esa hora ya no alcanza: se necesitan al menos " + dice + " minutos para tenerlo listo.";
  if (dias > 15) return "Se puede pedir hasta con 15 días de anticipación.";
  if (M.HORARIO.cerrado.includes(String(t.m).padStart(2, "0") + "-" + String(t.d).padStart(2, "0"))) return "El " + t.d + " de " + MESES[t.m - 1] + " no abrimos: es día festivo. Elige otro día.";
  if (!abiertoDia(t)) return "Ese día no abrimos: lunes a sábado, de " + hm(M.HORARIO.abre) + " a " + hm(M.HORARIO.cierra) + ".";
  if (t.min < M.HORARIO.abre || t.min > M.HORARIO.cierra) return "A esa hora está cerrado: se recoge de " + hm(M.HORARIO.abre) + " a " + hm(M.HORARIO.cierra) + ".";
  if (grupal && dias < G.dias) return "Los pedidos grupales se piden con " + G.dias + " días de anticipación: desde el " + primerDiaGrupal() + ".";
  return null;
}
export function primerDiaGrupal() {
  const G = M.grupal(), h = enTorreon(Date.now());
  for (let i = G.dias; i <= 15; i++) { const t = enTorreon(Date.parse(h.dia + "T12:00:00Z") + i * 864e5 + TZ); if (abiertoDia(t)) return DIAS[t.dow] + " " + t.d + " de " + MESES[t.m - 1]; }
  return "";
}

// items: {id: cantidad} o [{id, cantidad}]. Devuelve el pedido limpio y su cuenta, con los errores en palabras.
export const ponSucursal = (suc) => M.aplicar(AJ_VIVO, suc || "");
// ¿esa sucursal ya recibe pedidos? («Próximamente» no)
export const sucursalAbierta = (id) => M.SUC.some((s) => s.id === id && !s.off);
// op.minimo / op.dice: la anticipación que se exige y la que se le dice a la persona (ver revisarHora)
export function cotizar(items, recoge, suc = "", op = {}) {
  M.aplicar(AJ_VIVO, suc || "");
  const lista = Array.isArray(items) ? items.map((x) => [x && x.id, x && (x.cantidad ?? x.n)]) : Object.entries(items || {});
  const c = {}, errores = [];
  for (const [id0, n0] of lista.slice(0, 80)) {
    const id = String(id0 || "").trim(), n = Math.floor(Number(n0));
    if (!/^[a-z0-9_@]{1,60}$/.test(id) || !M.reg(id) || !M.CAT[id]) { errores.push("No existe en el menú: «" + id + "». Los ids están en /api/agente/menu."); continue; }
    if (!(n > 0 && n <= 200)) { errores.push("Cantidad no válida para " + id + " (1 a 200)."); continue; }
    c[id] = (c[id] || 0) + n;
  }
  for (const id in c) {
    const pa = M.padreDe(id);
    if (pa && !c[pa]) { errores.push("«" + id + "» va colgado de «" + pa + "», que no está en el pedido."); delete c[id]; continue; }
    if (pa && M.CAT[id].mod && c[id] > c[pa]) c[id] = c[pa];
  }
  const k = M.cuentaDe(c);
  if (!Object.keys(c).length) errores.push("El pedido está vacío.");
  if (k.excede) errores.push("Hasta " + M.grupal().max + " enchiladas por pedido (lleva " + k.enc + "). Para más, divídanlo en dos pedidos.");
  const ag = Object.keys(c).filter((id) => M.agotadoEn(id));
  if (ag.length && recoge && enTorreon(recoge).dia === enTorreon(Date.now()).dia) errores.push("Hoy se acabó: " + ag.map((id) => M.CAT[id.split("@")[0]].nombre).join(", ") + ". Quítenlo o pidan para otro día.");
  if (recoge !== undefined) { const e = revisarHora(recoge, !!k.grupal, op.minimo ?? PREP_MIN, op.dice ?? op.minimo ?? PREP_MIN); if (e) errores.push(e); }
  const lineas = Object.keys(c).map((id) => ({ id, nombre: M.CAT[id].mod ? "Sin cebolla (" + M.CAT[M.padreDe(id)].nombre + ")" : M.CAT[id].nombre, cantidad: c[id], precio: M.CAT[id].precio, importe: r2(M.CAT[id].precio * c[id]) }));
  const combos = [];
  if (k.mor) combos.push({ nombre: k.mor + " × Combo Morado", ahorro: r2(k.ahM) });
  if (k.nar) combos.push({ nombre: k.nar + " × Combo Naranja", ahorro: r2(k.ahN) });
  if (k.m2) combos.push({ nombre: k.m2 + " × precio de Comida para 2", ahorro: r2(k.ahD) });
  return {
    items: c, lineas, combos, subtotal: r2(k.sub), total: r2(k.total), enchiladas: k.enc,
    grupal: k.grupal ? { nombre: k.grupal.nombre, porcentaje: k.grupal.pc, icono: k.grupal.icono, descuento: k.dg } : null,
    siguiente_nivel: k.sig ? { nombre: k.sig.nombre, porcentaje: k.sig.pc, faltan_enchiladas: k.falta } : null,
    errores, ok: !errores.length, k,
  };
}

// liga armada: abre la app con el pedido puesto
export function ligaArmada(items, suc, recoge) {
  const q = new URLSearchParams();
  q.set("lleva", Object.entries(items).map(([id, n]) => id + ":" + n).join(","));
  if (suc) q.set("en", suc);
  if (recoge) { const t = enTorreon(recoge); q.set("dia", t.dia); q.set("hora", String(Math.floor(t.min / 60)).padStart(2, "0") + ":" + String(t.min % 60).padStart(2, "0")); }
  return "https://" + HOST + "/pedir/?" + q.toString().replace(/%3A/g, ":").replace(/%2C/g, ",").replace(/%40/g, "@");
}

// el menú completo para un agente de IA o para el bot: todo con ids, precios vivos y reglas
export function menuJSON(suc = "") {
  M.aplicar(AJ_VIVO, suc || "");
  const G = M.grupal(), hoy = enTorreon(Date.now()).dia;
  const prod = [];
  for (const id in M.CAT) {
    if (id.includes("@") || id === "sin_cebolla") continue;
    const p = M.CAT[id], tipo = p.plato ? "plato" : /_seis$/.test(id) ? "orden_de_6" : p.mesa ? (p.vol ? "para_la_casa" : "para_comer_ya") : p.litro ? "litro" : p.comp ? "complemento" : "acompañamiento";
    prod.push({ id, nombre: p.nombre, tipo, precio: p.precio, enchiladas: Object.entries(p.u || {}).filter(([k]) => k.startsWith("enc_")).reduce((a, [, v]) => a + v, 0), sabores: p.sabores || [], agotado_hoy: M.agotadoEn(id) });
  }
  return {
    negocio: "El Potaje · comida casera para llevar (enchiladas) en Torreón, Coahuila. Se recoge en sucursal o en el drive-thru.",
    actualizado: new Date().toISOString(), moneda: "MXN", precios_con_iva: true,
    horario: { dias: "lunes a sábado", abre: hm(M.HORARIO.abre), cierra: hm(M.HORARIO.cierra), cerrado: M.HORARIO.cerrado.map((x) => x.split("-").reverse().join("/")), zona: "America/Monterrey (UTC−6)", anticipacion_minima_min: PREP_MIN, dias_hacia_adelante: 15 },
    sucursales: M.SUC.filter((s) => !s.off).map((s) => ({ id: s.id, nombre: s.nombre, como: s.desc })),
    sabores: M.ENCH.map((e) => ({ id: e.id, nombre: e.nombre })),
    productos: prod,
    complementos: {
      como: "Un complemento va colgado de una línea de enchiladas: «<complemento>@<id de la línea>». Ej.: crema@p8_rojas: 1.",
      lista: M.COMP.map((x) => ({ id: x.id, nombre: x.nombre, precio: x.precio })),
      sin_cebolla: "Las enchiladas llevan crema, queso y cebolla. Para que vayan sin cebolla: «sin_cebolla@<id de la línea>» con cuántas de esa línea van sin cebolla (no cuesta). Ej.: {\"p16_rojas_verdes\": 2, \"sin_cebolla@p16_rojas_verdes\": 1}.",
    },
    combos: "Se aplican solos: Combo Naranja (plato + agua), Combo Morado (plato + agua + torta) y precio de Comida para 2 en pares de platos del mismo sabor.",
    precios: (suc ? "Precios de " + (M.SUC.find((s) => s.id === suc) || {}).nombre + ". " : "Precios generales. ") + "Cada sucursal puede tener precios distintos: pidan /api/agente/menu?suc=<id> o manden suc al cotizar. Los descuentos grupales son iguales en todas.",
    precios_por_sucursal: Object.fromEntries(Object.entries(AJ_VIVO.precios_suc || {}).filter(([, v]) => v && Object.keys(v).length).map(([k, v]) => [k, Object.keys(v).length + " precios distintos"])),
    descuentos_grupales: { iguales_en_todas_las_sucursales: true, se_cuentan: "enchiladas de todo el pedido", maximo_por_pedido: G.max, anticipacion_dias: G.dias, niveles: G.niveles.map((x) => ({ nombre: x.nombre, desde_enchiladas: x.desde, porcentaje: x.pc })) },
    agotado_hoy: { fecha: hoy, ids: [...M.AGOTADO] },
    pago: "Por ahora se paga al recoger (tarjeta, celular o efectivo). El pago en línea se conecta después.",
  };
}
