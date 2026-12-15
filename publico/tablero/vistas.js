// RLR · El Potaje · tablero: Hoy, Precios, Disponible hoy, Clientes, Corte del día y Ubicaciones — Ricardo López Reyero
// Usa lo de tablero.js (T, api, pesos, num, esc, d0…) y de datos.js (unidadesDe, aProduccion, aInsumos).

// ═══ HOY ═══
const LISTA = [
  { k: 'equipo', t: 'Las dueñas y el equipo ya entran', s: 'Denlos de alta en Usuarios, cada quien con sus permisos (cocina, ventanilla, encargada o dueña).', ir: 'equipo', auto: () => T.usu && T.usu.usuarios.length > 0 },
  { k: 'pantallas', t: 'Preparación y ventanilla abiertas en el local', s: 'Preparación (elpotaje.capitaltorreon.com/preparar) en la cocina y Ventanilla (/ventanilla) en la caja. Funcionan en tableta o teléfono.' },
  { k: 'precios', t: 'Precios revisados', s: 'Confirmen o cambien lo que cobra la app.', ir: 'precios' },
  { k: 'recetas', t: 'Recetas e insumos con sus números', s: 'Su receta, sus precios y sus proveedores: de ahí salen las compras.', ir: 'recetas' },
  { k: 'falda', t: 'Precio de la falda confirmado con el proveedor', s: 'Las verdes de res se calcularon con ~$220/kg (estimado).', ir: 'recetas' },
  { k: 'sucursal', t: 'Ubicación real de cada sucursal', s: 'Hoy están aproximadas en el mapa de la app (se ajusta en el catálogo).' },
  { k: 'local', t: 'Tablero abierto en el local, con sonido', s: 'Una pantalla o tableta en la cocina con «Pedidos» y la campana prendida.', ir: 'pedidos' },
  { k: 'prueba', t: 'Un pedido de prueba de punta a punta', s: 'Pedir en la app, verlo aquí, moverlo a Entregado.', auto: () => T.ped.length > 0 },
  { k: 'cobro', t: 'Cobro real en la app (Orkesta Pay)', s: 'Hoy el cobro es simulado. Lo conecta Ricardo cuando digan.' },
  { k: 'licencia', t: 'Licencia de funcionamiento y uso de suelo', s: '«Venta de alimentos para llevar»: preguntar en el municipio.' },
];
const trato = (n) => { const p = String(n || '').trim().split(/\s+/); const t = /^(ing|lic|dr|dra|mtro|mtra|arq|cp)\.?$/i; return p[0] && t.test(p[0]) && p[1] ? p[0] + ' ' + p[1] : p[0] || ''; };
async function pintarHoy() {
  const h = new Date().getHours(), sal = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  $('hoyTit').textContent = sal + (T.yo && T.yo.nombre ? ', ' + trato(T.yo.nombre) : '');
  const ps = reales().filter((p) => p.recoge >= d0() && p.recoge < d0(1)), venta = ps.reduce((a, p) => a + p.total, 0);
  const esperando = ps.filter((p) => p.llego && p.estado !== 'entregado'), porHacer = ps.filter((p) => p.estado === 'nuevo');
  const man = reales().filter((p) => p.recoge >= d0(1) && p.recoge < d0(2)).length;
  $('hoyLead').textContent = abierto(d0()) ? 'Cómo va el día y lo que falta para ponerse a vender.' : 'Hoy no hay servicio. Aquí está lo que viene y lo que falta para ponerse a vender.';
  $('hoyKpis').innerHTML = `<div class="kpi"><b>${ps.length}</b><span>pedidos para hoy</span></div><div class="kpi na"><b>${porHacer.length}</b><span>en cola</span></div><div class="kpi ${esperando.length ? 'na' : ''}"><b>${esperando.length}</b><span>ya llegaron y esperan</span></div><div class="kpi"><b>${pesos(venta)}</b><span>venta de hoy</span></div><div class="kpi"><b>${man}</b><span>pedidos para mañana</span></div>`;
  if (!T.usu && (T.yo.permisos || []).includes('usuarios')) { try { T.usu = await api('/api/equipo/usuarios'); } catch (e) {} }
  const L = T.aj.lista || {};
  $('lista').innerHTML = LISTA.map((x) => { const a = x.auto ? x.auto() : null, si = a || !!L[x.k];
    return `<li class="${si ? 'si' : ''}">${x.auto ? `<span class="ck">${si ? '✓' : ''}</span>` : `<button class="ck" data-ck="${x.k}" aria-label="Marcar">${si ? '✓' : ''}</button>`}<div><b>${x.t}</b><span>${x.s}${x.auto ? ' Se marca solo.' : ''}${x.ir ? ` <a data-ir="${x.ir}">Ir →</a>` : ''}</span></div></li>`; }).join('');
  const prox = ps.filter((p) => p.estado !== 'entregado').sort((a, b) => a.recoge - b.recoge).slice(0, 8);
  $('hoyProx').innerHTML = prox.length ? prox.map((p) => `<li class="${p.llego ? 'llego' : ''}"><b>${hm(p.recoge)}</b><span>${p.canal === 'drive' ? '🚗 V-' + esc(p.folio) + ' · ' + esc(p.auto || 'Ventanilla') : '#' + esc(p.folio) + ' · ' + esc(p.cliente || 'Cliente')}${p.llego && p.canal !== 'drive' ? ` · <b style="font-size:13px;color:var(--na)">${p.bahia ? 'bahía ' + p.bahia : 'en la ventanilla'}</b>` : ''}</span><em>${pesos(p.total)}</em></li>`).join('') : '<li><span class="nota" style="margin:0">No hay pedidos pendientes para hoy.</span></li>';
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-ck]'); if (c) { T.aj.lista = { ...(T.aj.lista || {}) }; T.aj.lista[c.dataset.ck] = !T.aj.lista[c.dataset.ck]; guardarAjustes(); pintarHoy(); return; }
  const g = e.target.closest('[data-ir]'); if (g) { const b = document.querySelector(`#nav [data-v="${g.dataset.ir}"]`); if (b) b.click(); }
});

// ═══ PRECIOS ═══
// costo de hacer una unidad (comida y empaque, con las recetas e insumos del tablero)
function costoDe(items) {
  const u = unidadesDe(items); delete u.bolsa;
  const ins = aInsumos(aProduccion(u, T.aj), T.aj); let c = 0;
  for (const k in ins) c += ins[k] * (+(T.aj.ins[k] || {}).p || 0);
  return c;
}
function filasPrecio() {
  const F = [], g = (t) => F.push({ g: t });
  const f = (k, nombre, base, items, piezas, extra) => F.push({ k, nombre, base, items, piezas, extra });
  g('ENCHILADAS (MISMO PRECIO EN LOS TRES SABORES; EL COSTO ES CON ROJAS DE QUESO)');
  f('form.plato', 'Plato · 3 enchiladas + arroz + frijoles', PRECIO_BASE['form.plato'], { rojas_plato: 1 }, 3);
  f('form.seis', 'Orden de 6', PRECIO_BASE['form.seis'], { rojas_seis: 1 }, 6);
  g('PAQUETES POR VOLUMEN');
  for (const k in PACK) { const ch = PACK[k].charolas > 1 ? '_rojas_rojas' : '_rojas'; f('pack.' + k, PACK[k].nombre + ' · ' + (PACK[k].desc || ''), PRECIO_BASE['pack.' + k], { [k + ch]: 1 }, PACK[k].piezas || (k === 'm2' ? 6 : 12)); }
  g('VERDES DE RES: LO QUE SE SUMA (POR CHAROLA EN LOS DE DOS)');
  const resItem = { plato: ['res_plato', 'verdes_plato'], seis: ['res_seis', 'verdes_seis'], p8: ['p8_res', 'p8_verdes'], p16: ['p16_verdes_res', 'p16_verdes_verdes'], casa: ['casa_verdes_res', 'casa_verdes_verdes'], m2: ['m2_res', 'm2_verdes'], m4: ['m4_verdes_res', 'm4_verdes_verdes'] };
  for (const k in RES) f('res.' + k, '+ Res en ' + ({ plato: 'Plato', seis: 'Orden de 6' }[k] || PACK[k].nombre), PRECIO_BASE['res.' + k], null, 0, resItem[k]);
  g('LITROS');
  LITRO.forEach((x) => f('litro.' + x.id, x.nombre + ' · 1 litro', PRECIO_BASE['litro.' + x.id], { [x.id]: 1 }));
  g('AGUAS, GUARNICIONES Y POSTRE');
  EXTRA.forEach((x) => f('extra.' + x.id, x.nombre + ' · ' + x.desc, PRECIO_BASE['extra.' + x.id], { [x.id]: 1 }));
  g('COMPLEMENTOS');
  COMP.forEach((x) => f('comp.' + x.id, x.nombre + ' · ' + x.desc, PRECIO_BASE['comp.' + x.id], { [x.id]: 1 }));
  g('COMBOS (SE APLICAN SOLOS EN LA APP)');
  f('combo.naranja', 'Combo Naranja · Plato + agua', PRECIO_BASE['combo.naranja'], { rojas_plato: 1, jamaica: 1 });
  f('combo.morado', 'Combo Morado · Plato + agua + torta', PRECIO_BASE['combo.morado'], { rojas_plato: 1, jamaica: 1, torta: 1 });
  return F;
}
let PRE = null;   // precios guardados en el servidor
// precios por sucursal: «General» es lo que cobra toda la casa; cada sucursal puede cambiar los que quiera (vacío = general)
let PRSUC = '', PSUC = null;
const refDe = (r) => PRSUC ? (PRE[r.k] ?? r.base) : r.base;            // contra qué se compara
const valDe = (r) => PRSUC ? ((PSUC[PRSUC] || {})[r.k] ?? PRE[r.k] ?? r.base) : (PRE[r.k] ?? r.base);
async function pintarPrecios() {
  if (!PRE) { try { PRE = (await api('/api/tablero/precios')).precios || {}; } catch (e) { PRE = {}; } }
  if (!PSUC) { try { PSUC = (await api('/api/tablero/precios_suc')).precios_suc || {}; } catch (e) { PSUC = {}; } }
  const sucs = SUC.filter((s) => !s.off), n = (id) => Object.keys(PSUC[id] || {}).length;
  $('prSucs').innerHTML = `<button class="btn ${PRSUC ? 'sec' : ''}" data-prs="">General (toda la casa)</button>` + sucs.map((s) => `<button class="btn ${PRSUC === s.id ? '' : 'sec'}" data-prs="${s.id}">${esc(s.nombre)}${n(s.id) ? ' · ' + n(s.id) + ' distinto' + (n(s.id) > 1 ? 's' : '') : ''}</button>`).join('');
  $('bPreciosBase').textContent = PRSUC ? 'Volver a los precios generales' : 'Volver a los precios base';
  $('prSucNota').innerHTML = PRSUC ? `Editando los precios de <b>${esc(sucs.find((s) => s.id === PRSUC).nombre)}</b>. La segunda columna es el precio general; si un precio queda igual al general, esta sucursal cobra el general. Los descuentos grupales no cambian por sucursal.` : 'Editando el precio <b>general</b>. Cada sucursal puede tener sus propios precios encima de estos (toquen su nombre arriba). Los descuentos grupales son iguales en todas.';
  $('tPrecios').innerHTML = `<tr><th>Producto</th><th>${PRSUC ? 'Precio general' : 'Precio base'}</th><th>${PRSUC ? 'Precio en esta sucursal' : 'Precio que cobra'}</th><th>Costo estimado</th><th>Costo / precio sin IVA</th><th>Queda por unidad</th><th>Por pieza</th></tr>` +
    filasPrecio().map((r) => r.g ? `<tr class="grupo"><td colspan="7">${r.g}</td></tr>` : `<tr data-fila="${r.k}"><td>${esc(r.nombre)}</td><td>${pesos(refDe(r))}</td><td><input type="number" min="1" step="1" data-pr="${r.k}" value="${valDe(r)}"></td><td class="cos"></td><td class="pct"></td><td class="que"></td><td class="pza"></td></tr>`).join('');
  recalcPrecios();
  if (window.pintarGrupal) pintarGrupal();
}
function recalcPrecios() {
  let cambios = 0;
  filasPrecio().forEach((r) => {
    if (r.g) return; const tr = document.querySelector(`[data-fila="${r.k}"]`), v = +tr.querySelector('input').value || 0;
    const costo = r.items ? costoDe(r.items) : costoDe({ [r.extra[0]]: 1 }) - costoDe({ [r.extra[1]]: 1 });
    const sin = v / 1.16, pct = sin ? costo / sin * 100 : 0;
    tr.querySelector('.cos').textContent = pesos(costo);
    tr.querySelector('.pct').textContent = num(pct) + ' %'; tr.querySelector('.pct').className = 'pct ' + (pct > 40 ? 'mal' : pct < 32 ? 'bien' : '');
    tr.querySelector('.que').textContent = sin - costo < 0 ? '−' + pesos(costo - sin) : pesos(sin - costo);
    tr.querySelector('.pza').textContent = r.piezas ? '$' + (v / r.piezas).toFixed(2) : '';
    const dif = v !== refDe(r); tr.querySelector('td:nth-child(2)').className = dif ? 'dif' : ''; if (dif) cambios++;
  });
  $('prEst').textContent = cambios ? `${cambios} precio${cambios > 1 ? 's' : ''} distinto${cambios > 1 ? 's' : ''} al ${PRSUC ? 'general' : 'base'}.` : PRSUC ? 'Esta sucursal cobra los precios generales.' : 'Todos en su precio base.';
}
$('tPrecios').addEventListener('input', recalcPrecios);
$('prSucs').onclick = (e) => { const b = e.target.closest('[data-prs]'); if (!b) return; PRSUC = b.dataset.prs; pintarPrecios(); };
$('bGuardarPrecios').onclick = async () => {
  const out = {}; filasPrecio().forEach((r) => { if (r.g) return; const v = +document.querySelector(`[data-pr="${r.k}"]`).value; if (v > 0 && v !== refDe(r)) out[r.k] = v; });
  if (PRSUC) { const todo = { ...PSUC, [PRSUC]: out }; try { PSUC = (await api('/api/tablero/precios_suc', { method: 'PUT', body: JSON.stringify({ precios_suc: todo }) })).precios_suc; toast('Guardado: ' + SUC.find((s) => s.id === PRSUC).nombre + ' ya cobra estos precios.'); pintarPrecios(); } catch (e) { toast(e.s === 403 ? 'Para cambiar precios se necesita el permiso de precios.' : 'No se guardó.'); } return; }
  try { PRE = (await api('/api/tablero/precios', { method: 'PUT', body: JSON.stringify({ precios: out }) })).precios; toast('Guardado: la app ya cobra estos precios.'); setTimeout(() => location.reload(), 900); } catch (e) { toast('No se guardó: revisa tu internet.'); }
};
$('bPreciosBase').onclick = () => { if (!confirm('¿Volver todos los precios a su precio base?')) return; document.querySelectorAll('[data-pr]').forEach((i) => { const r = filasPrecio().find((x) => x.k === i.dataset.pr); i.value = refDe(r); }); recalcPrecios(); toast('Listo. Toca «Guardar precios» para que la app los cobre.'); };

// ═══ DISPONIBLE HOY ═══
let AG = null;
async function pintarAgotado() {
  if (!AG) { try { AG = await api('/api/tablero/agotado'); } catch (e) { AG = { ids: [] }; } }
  const off = new Set(AG.ids), tg = (id, n, s) => `<button class="tg ${off.has(id) ? 'off' : ''}" data-ag="${id}"><span class="sw"></span><span><b>${esc(n)}</b><span>${off.has(id) ? 'Se acabó hoy' : esc(s)}</span></span></button>`;
  const grupo = (t, xs) => `<div class="tgh">${t}</div><div class="toggles">${xs.join('')}</div>`;
  $('agotList').innerHTML =
    grupo('ENCHILADAS (APAGA EL SABOR EN PLATOS, ÓRDENES Y PAQUETES)', ENCH.map((e) => tg(e.id, e.nombre, 'Disponible'))) +
    grupo('LITROS', LITRO.map((x) => tg(x.id, x.nombre + ' · 1 L', 'Disponible'))) +
    grupo('AGUAS, GUARNICIONES Y POSTRE', EXTRA.map((x) => tg(x.id, x.nombre, 'Disponible'))) +
    grupo('COMPLEMENTOS', COMP.map((x) => tg(x.id, x.nombre, 'Disponible')));
}
$('agotList').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-ag]'); if (!b) return; const s = new Set(AG.ids), id = b.dataset.ag;
  if (s.has(id)) s.delete(id); else s.add(id);
  const antes = AG.ids; AG.ids = [...s]; pintarAgotado();
  try { AG = await api('/api/tablero/agotado', { method: 'PUT', body: JSON.stringify({ ids: AG.ids }) }); toast(s.has(id) ? 'Listo: la app avisa que hoy se acabó.' : 'Listo: ya se puede pedir otra vez.'); } catch (er) { AG.ids = antes; pintarAgotado(); toast('No se guardó: revisa tu internet.'); }
});

// ═══ CLIENTES ═══
function clientes() {
  const m = {};
  T.ped.filter((p) => p.estado !== 'cancelado').forEach((p) => {
    const k = p.correo || p.sub; const c = m[k] = m[k] || { nombre: p.cliente, correo: p.correo, n: 0, total: 0, primero: p.creado, ultimo: 0, gusta: {} };
    c.n++; c.total += p.total; c.primero = Math.min(c.primero, p.creado); c.ultimo = Math.max(c.ultimo, p.recoge); if (p.cliente) c.nombre = p.cliente;
    for (const id in p.items) { const x = reg(id) || CAT[id]; if (x && !padreDe(id)) c.gusta[x.nombre] = (c.gusta[x.nombre] || 0) + p.items[id]; }
  });
  return Object.values(m).map((c) => ({ ...c, fav: Object.entries(c.gusta).sort((a, b) => b[1] - a[1])[0]?.[0] || '' })).sort((a, b) => b.ultimo - a.ultimo);
}
const fechaL = (t) => { const d = new Date(t); return d.getDate() + ' ' + MES[d.getMonth()]; };
function pintarClientes() {
  const cs = clientes(), q = ($('clBusca').value || '').toLowerCase(), vis = cs.filter((c) => !q || (c.nombre + ' ' + c.correo).toLowerCase().includes(q));
  const rec = cs.filter((c) => c.n > 1).length, tot = cs.reduce((a, c) => a + c.total, 0), np = cs.reduce((a, c) => a + c.n, 0);
  $('clKpis').innerHTML = `<div class="kpi"><b>${cs.length}</b><span>clientes</span></div><div class="kpi ok"><b>${rec}</b><span>ya volvieron a pedir (${cs.length ? num(rec / cs.length * 100) : 0} %)</span></div><div class="kpi"><b>${np ? pesos(tot / np) : '—'}</b><span>ticket promedio</span></div><div class="kpi"><b>${cs.length ? num(np / cs.length, 1) : '—'}</b><span>pedidos por cliente</span></div>`;
  $('tClientes').innerHTML = '<tr><th>Cliente</th><th>Pedidos</th><th>Gastó</th><th>Ticket</th><th>Último</th><th>Desde</th><th style="text-align:left">Lo que más pide</th></tr>' +
    (vis.map((c) => `<tr><td><b>${esc(c.nombre || 'Sin nombre')}</b><span class="pq">${esc(c.correo || '')}</span></td><td>${c.n}</td><td>${pesos(c.total)}</td><td>${pesos(c.total / c.n)}</td><td>${fechaL(c.ultimo)}</td><td>${fechaL(c.primero)}</td><td style="text-align:left;white-space:normal">${esc(c.fav)}</td></tr>`).join('') || '<tr><td colspan="7" class="vacio">Todavía no hay clientes: aparecen con el primer pedido de la app.</td></tr>');
  const csv = csvClientes(cs), kb = Math.max(1, Math.round(new Blob([csv]).size / 1024));
  $('clCsv').textContent = `Descargar lista · CSV · ${kb} KB`;
  const f = new File([csv], 'el-potaje-clientes.csv', { type: 'text/csv' });
  $('clComp').hidden = !(navigator.canShare && navigator.canShare({ files: [f] })); $('clComp').textContent = `Compartir lista · CSV · ${kb} KB`;
}
function csvClientes(cs) { const e = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"'; return '﻿Cliente,Correo,Pedidos,Gastó,Ticket,Último pedido,Primer pedido,Lo que más pide\n' + cs.map((c) => [c.nombre, c.correo, c.n, Math.round(c.total), Math.round(c.total / c.n), new Date(c.ultimo).toLocaleDateString('es-MX'), new Date(c.primero).toLocaleDateString('es-MX'), c.fav].map(e).join(',')).join('\n'); }
$('clBusca').addEventListener('input', pintarClientes);

// ═══ REFERIDOS Y SALDO ═══
// 3 % de lo que compran los referidos y 2 % de lo pagado con tarjeta en la app (se cambian aquí). Sale de /api/tablero/referidos.
let RF = null;
async function pintarReferidos() {
  try { RF = await api('/api/tablero/referidos'); } catch (e) { $('rfKpis').innerHTML = '<div class="kpi"><b>—</b><span>No se pudo leer: ' + esc(e.message) + '</span></div>'; return; }
  const t = RF.totales || {}, pc = RF.pc || { ref: 3, tarjeta: 2 }, venta = RF.top.reduce((a, x) => a + x.venta, 0);
  $('rfKpis').innerHTML = `<div class="kpi"><b>${RF.top.length}</b><span>comensales que ya trajeron a alguien (de ${RF.ligas} con liga)</span></div>`
    + `<div class="kpi ok"><b>${pesos(venta)}</b><span>vendido a referidos</span></div>`
    + `<div class="kpi"><b>${pesos2(t.referido + t.tarjeta)}</b><span>saldo dado · ${pesos2(t.referido)} por referir, ${pesos2(t.tarjeta)} por tarjeta</span></div>`
    + `<div class="kpi"><b>${pesos2(t.usado)}</b><span>saldo ya usado en pedidos</span></div>`
    + `<div class="kpi"><b>${pesos2(t.pendiente)}</b><span>saldo por usar (lo que la casa debe en comida)</span></div>`;
  $('tReferidos').innerHTML = '<tr><th>#</th><th>Comensal</th><th>Personas</th><th>Pedidos</th><th>Venta que trajo</th><th>Saldo ganado</th><th>Saldo hoy</th><th>Liga</th></tr>'
    + (RF.top.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.nombre || 'Sin nombre')}</b><span class="pq">${esc(x.correo || '')}</span></td><td>${x.personas}</td><td>${x.pedidos}</td><td><b>${pesos(x.venta)}</b></td><td>${pesos2(x.ganado)}</td><td>${pesos2(x.saldo)}</td><td class="pq">/r/${esc(x.codigo)}</td></tr>`).join('')
      || '<tr><td colspan="8" class="vacio">Todavía nadie ha traído a alguien. Cada producto de la app tiene su botón de compartir con QR.</td></tr>');
  $('tNuevosRef').innerHTML = '<tr><th>Quién llegó</th><th>Lo invitó</th><th>Por</th><th>Cuándo</th></tr>'
    + (RF.nuevos.map((x) => `<tr><td>${esc(x.nombre || '—')}</td><td>${esc(x.por || '—')}</td><td class="pq">${esc((x.producto || 'la liga general').replace(/-/g, ' '))}</td><td>${fechaL(x.creado)}</td></tr>`).join('') || '<tr><td colspan="4" class="vacio">Aquí aparecen conforme lleguen.</td></tr>');
  $('rfRef').value = pc.ref; $('rfTarj').value = pc.tarjeta; ejemploRf();
}
const pesos2 = (v) => '$' + (+v || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function ejemploRf() { const r = +$('rfRef').value || 0, k = +$('rfTarj').value || 0; $('rfEj').innerHTML = `Ejemplo con una Comida para 4 de $525: quien la refirió gana <b>${pesos2(525 * r / 100)}</b>; quien la pagó con tarjeta en la app gana <b>${pesos2(525 * k / 100)}</b>. Juntos, ${num(r + k, 1)} % de la venta regresa como comida.`; }
$('rfRef').addEventListener('input', ejemploRf); $('rfTarj').addEventListener('input', ejemploRf);
$('rfGuardar').onclick = async () => {
  try { const d = await api('/api/tablero/saldo', { method: 'PUT', body: JSON.stringify({ ref: +$('rfRef').value, tarjeta: +$('rfTarj').value }) }); $('rfRef').value = d.pc.ref; $('rfTarj').value = d.pc.tarjeta; $('rfMsg').textContent = ' Guardado: ' + d.pc.ref + ' % y ' + d.pc.tarjeta + ' %.'; ejemploRf(); }
  catch (e) { $('rfMsg').textContent = e.s === 403 ? ' Para cambiarlos se necesita el permiso de precios.' : ' No se guardó: ' + e.message; }
};
$('clCsv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csvClientes(clientes())], { type: 'text/csv' })); a.download = 'el-potaje-clientes.csv'; a.click(); };
$('clComp').onclick = () => navigator.share({ files: [new File([csvClientes(clientes())], 'el-potaje-clientes.csv', { type: 'text/csv' })], title: 'Clientes de El Potaje' }).catch(() => {});

// ═══ CORTE DEL DÍA ═══
let coDia = 0;
function pintarCorte() {
  const dias = []; for (let o = -7; o <= 1; o++) if (abierto(d0(o)) || o === 0) dias.push(o);
  $('coDias').innerHTML = dias.map((o) => { const n = reales().filter((p) => p.recoge >= d0(o) && p.recoge < d0(o + 1)).length; return `<button data-o="${o}" class="${o === coDia ? 'on' : ''}"><small>${o === 0 ? 'HOY' : o === -1 ? 'AYER' : o === 1 ? 'MAÑANA' : DIAS[new Date(d0(o)).getDay()].toUpperCase()}</small><b>${fechaC(o)}</b><i>${n ? n + ' pedidos' : '—'}</i></button>`; }).join('');
  const todos = reales().filter((p) => p.recoge >= d0(coDia) && p.recoge < d0(coDia + 1));
  const ps = T.ped.filter((p) => p.recoge >= d0(coDia) && p.recoge < d0(coDia + 1) && (!T.suc || p.suc === T.suc));
  const canc = ps.filter((p) => p.estado === 'cancelado'), ent = todos.filter((p) => p.estado === 'entregado');
  const venta = todos.reduce((a, p) => a + p.total, 0), app = todos.filter((p) => p.pagado).reduce((a, p) => a + p.total, 0), nDr = todos.filter((p) => p.canal === 'drive').length;
  $('coKpis').innerHTML = `<div class="kpi"><b>${todos.length}</b><span>pedidos (${ent.length} entregados)</span></div><div class="kpi"><b>${pesos(venta)}</b><span>venta</span></div><div class="kpi ok"><b>${pesos(app)}</b><span>ya cobrado</span></div><div class="kpi na"><b>${pesos(venta - app)}</b><span>por cobrar</span></div><div class="kpi"><b>${todos.length - nDr} · ${nDr}</b><span>📱 app · 🚗 drive-thru</span></div><div class="kpi"><b>${todos.length ? pesos(venta / todos.length) : '—'}</b><span>ticket promedio</span></div><div class="kpi"><b>${canc.length}</b><span>cancelados (${pesos(canc.reduce((a, p) => a + p.total, 0))})${canc.filter((p) => p.motivo === 'no_llego' || p.motivo === 'cierre').length ? ` · ${canc.filter((p) => p.motivo === 'no_llego' || p.motivo === 'cierre').length} no llegaron` : ''}</span></div>`;
  const pr = {}; todos.forEach((p) => { for (const id in p.items) { const x = reg(id) || CAT[id]; if (!x) continue; const r = pr[x.nombre] = pr[x.nombre] || { q: 0, v: 0 }; r.q += p.items[id]; r.v += x.precio * p.items[id]; } });
  $('tCoProd').innerHTML = '<tr><th>Producto</th><th>Unidades</th><th>Venta (precio de lista)</th></tr>' + (Object.entries(pr).sort((a, b) => b[1].v - a[1].v).map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.q}</td><td>${pesos(r.v)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Sin pedidos este día.</td></tr>');
  const su = {}; todos.forEach((p) => { const k = p.suc + '|' + (p.canal || 'app'), s = su[k] = su[k] || { n: 0, app: 0, ef: 0, ta: 0, loc: 0 }; s.n++;
    // cómo se cobró de verdad: lo que se cobró en la ventanilla va a efectivo o tarjeta aunque el pedido haya llegado por la app
    if (p.pago === 'efectivo') s.ef += p.total; else if (p.pago === 'tarjeta') s.ta += p.total; else if (p.pagado) s.app += p.total; else s.loc += p.total; });
  $('tCoSuc').innerHTML = '<tr><th>Sucursal y canal</th><th>Pedidos</th><th>En la app</th><th>Efectivo</th><th>Tarjeta</th><th>Por cobrar</th><th>Total</th></tr>' + (Object.entries(su).map(([k, s]) => { const [sc, cn] = k.split('|'); return `<tr><td>${esc((SUC.find((x) => x.id === sc) || {}).nombre || sc)}<span class="pq">${cn === 'drive' ? '🚗 Drive-thru' : '📱 App'}</span></td><td>${s.n}</td><td>${pesos(s.app)}</td><td>${pesos(s.ef)}</td><td>${pesos(s.ta)}</td><td>${pesos(s.loc)}</td><td class="fuerte">${pesos(s.app + s.ef + s.ta + s.loc)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="vacio">Sin pedidos este día.</td></tr>');
  const pp = {}; todos.filter((p) => p.prepara_nombre && p.listo_en).forEach((p) => { const r = pp[p.prepara_nombre] = pp[p.prepara_nombre] || { n: 0, min: 0 }; r.n++; r.min += (p.listo_en - (p.tomado || p.listo_en)) / 60000; });
  $('tCoPrep').innerHTML = '<tr><th>Quién preparó</th><th>Pedidos</th><th>Minutos en promedio</th></tr>' + (Object.entries(pp).sort((a, b) => b[1].n - a[1].n).map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.n}</td><td>${(r.min / r.n).toFixed(1)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Todavía nadie marca pedidos en Preparación este día.</td></tr>');
}
$('coDias').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; coDia = +b.dataset.o; pintarCorte(); };

// ═══ UBICACIONES · varias ciudades y la red de puntos de cada una ═══
const pesosS = (v) => v < 0 ? '−' + pesos(-v) : pesos(v);
let UB = null, UBI = null, MAPA = null, CAPAS = {}, UBC = localStorage.ep_ciudad || 'torreon';
const colorFlujo = (v, max) => { const t = Math.min(1, Math.sqrt(v / max)); return t < .33 ? '#fcd34d' : t < .55 ? '#f59e0b' : t < .78 ? '#dc2626' : '#7f1d1d'; };
const KM = (a, b) => Math.hypot((a.lng - b.lng) * 111.32 * Math.cos(a.lat * Math.PI / 180), (a.lat - b.lat) * 110.54);
const LETRA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((x) => x + x));
const TIPO = { industrial: 'Industria', commercial: 'Comercio', retail: 'Comercio', university: 'Universidad', hospital: 'Hospital' };
function calcPunto(F, hog, factor, renta, cap, C = UB) {
  const S = C.supuestos, ord = Math.min((cap * F + S.cap_local * hog) * factor, S.tope_ordenes);
  const util = ord * S.dias * S.contribucion - (S.fijos - S.renta_plan + renta);
  return { ord, util, meses: util > 0 ? S.inversion / util : Infinity };
}
// La red: se eligen los puntos uno por uno. Cada punto nuevo le quita a los que ya están:
// −20 % si están a menos de 2.5 km (comparten casas) y la mitad de los autos si está en la misma avenida y sentido a menos de 4 km.
function evalRed(set, cap, C = UB) {
  const S = C.supuestos;
  return set.map((p) => {
    let pf = 1, hf = 1;
    for (const q of set) {
      if (q === p) continue; const d = KM(p, q);
      if (d < 2.5) hf *= 0.8;
      if (q.calle === p.calle && d < 4 && Math.abs(((p.rumbo - q.rumbo + 540) % 360) - 180) > 135) pf *= 0.5;
    }
    const ord = Math.min((cap * p.F * pf + S.cap_local * p.hog) * p.factor * hf, S.tope_ordenes);
    return { ...p, ord, util: ord * S.dias * S.contribucion - (S.fijos - S.renta_plan + p.renta) };
  });
}
const RED_CACHE = new Map();
function redDe(cap, nmax, C = UB) {
  const key = C.id + '|' + cap + '|' + nmax; if (RED_CACHE.has(key)) return RED_CACHE.get(key);
  const cand = C.puntos.map((p) => ({ lat: p[0], lng: p[1], F: p[2], hog: p[3], factor: p[4], renta: p[5], calle: p[6], rumbo: p[7], paso: p[8] ?? p[2], precio: p[9] ?? p[5] * 150, muni: p[10] ?? -1, solo: calcPunto(p[2], p[3], p[4], p[5], cap, C).util }))
    .sort((a, b) => b.solo - a.solo).slice(0, C.puntos.length > 5000 ? 2500 : 1500);
  // incremental: por cada candidato solo se recalcula lo que cambia (él y los puntos con los que comparte casas o avenida)
  const S = C.supuestos, fijo = S.fijos - S.renta_plan;
  const ut = (p, pf, hf) => Math.min((cap * p.F * pf + S.cap_local * p.hog) * p.factor * hf, S.tope_ordenes) * S.dias * S.contribucion - (fijo + p.renta);
  const choca = (p, q) => { const d = KM(p, q); return [d < 2.5, q.calle === p.calle && d < 4 && Math.abs(((p.rumbo - q.rumbo + 540) % 360) - 180) > 135, d]; };
  const set = [], filas = [], pf = [], hf = [], u = [];
  for (let n = 1; n <= nmax; n++) {
    let mejor = null, mt = -Infinity;
    for (const c of cand) {
      if (c.solo < -150000 || c._en) continue;
      let pfc = 1, hfc = 1, dl = 0, cerca = false;
      for (let i = 0; i < set.length; i++) {
        const [a, b, d] = choca(c, set[i]); if (d < 1) { cerca = true; break; }
        if (a) hfc *= 0.8; if (b) pfc *= 0.5;
        if (a || b) dl += ut(set[i], pf[i] * (b ? 0.5 : 1), hf[i] * (a ? 0.8 : 1)) - u[i];
      }
      if (cerca) continue;
      const t = dl + ut(c, pfc, hfc);
      if (t > mt) { mt = t; mejor = c; }
    }
    if (!mejor) break;
    let pfm = 1, hfm = 1;
    for (let i = 0; i < set.length; i++) { const [a, b] = choca(mejor, set[i]); if (a) { hfm *= 0.8; hf[i] *= 0.8; } if (b) { pfm *= 0.5; pf[i] *= 0.5; } u[i] = ut(set[i], pf[i], hf[i]); }
    mejor._en = true; set.push(mejor); pf.push(pfm); hf.push(hfm); u.push(ut(mejor, pfm, hfm));
    filas.push({ n, pts: evalRed(set, cap, C) });
  }
  RED_CACHE.set(key, filas);
  return filas;
}
function abastoDe(C = UB) {
  const A = C.abasto || {}, g = C._desde ? {} : JSON.parse(localStorage['ep_abasto_' + C.id] || '{}');
  return { ...A, camion_mes: g.camion_mes ?? A.camion_mes, cocina_inversion: g.cocina_inversion ?? A.cocina_inversion, cocina_fijos: g.cocina_fijos ?? A.cocina_fijos };
}
// Lo que más dinero deja: la red y el surtido que más dejan en 24 meses, ya pagada la inversión (24 × neto − inversión).
// Así el siguiente punto solo entra si se paga solo en dos años: no se exagera en la cantidad de puntos.
const HORIZONTE = 24;
const valor24 = (o) => HORIZONTE * o.neto - o.inv;
function filaRed(f, C = UB) {
  const S = C.supuestos, A = abastoDe(C), u = f.pts.reduce((s, p) => s + p.util, 0), ord = f.pts.reduce((s, p) => s + p.ord, 0), inv = f.n * S.inversion;
  const ops = [];
  if (A.tipo === 'nuevo') {
    if (A.camion_mes) { const k = Math.ceil(f.n / (A.camion_puntos || 4)); ops.push({ modo: (k > 1 ? k + ' camiones diarios' : 'Camión diario') + ' desde ' + (A.camion_desde || 'Torreón'), neto: u - k * A.camion_mes, inv }); }
    if (A.cocina_fijos) { const k = Math.ceil(f.n / (A.cocina_puntos || 99)); ops.push({ modo: k > 1 ? k + ' cocinas propias en la ciudad' : 'Cocina propia en la ciudad', neto: u - k * A.cocina_fijos, inv: inv + k * A.cocina_inversion, cocinas: k }); }
  } else ops.push({ modo: 'CEDIS actual', neto: u, inv });
  ops.forEach((o) => o.meses = o.neto > 0 ? o.inv / o.neto : Infinity);
  const o = ops.sort((a, b) => valor24(b) - valor24(a))[0];
  return { ...f, u, ord, ...o, otros: ops.slice(1) };
}
// No exagerar: la red más chica que logra al menos 95 % de lo máximo que se puede dejar en 24 meses.
const SUFICIENTE = 0.95;
function mejorRed(filas) {
  const ok = filas.filter((f) => isFinite(f.meses) && f.meses <= HORIZONTE);
  if (!ok.length) return null;
  const max = ok.reduce((a, b) => (valor24(b) > valor24(a) ? b : a));
  const b = ok.find((f) => valor24(f) >= SUFICIENTE * valor24(max)) || max;
  b._max = max; return b;
}
async function pintarUbicaciones() {
  if (!UBI) { try { UBI = await fetch('ciudades/indice.json', { cache: 'no-cache' }).then((r) => r.json()); } catch (e) { $('ubLead').textContent = 'No se pudo cargar el análisis.'; return; } }
  if (!UBI.some((c) => c.id === UBC)) UBC = UBI[0].id;
  if (!UB || UB.id !== UBC) { UB = await fetch('ciudades/' + UBC + '.json', { cache: 'no-cache' }).then((r) => r.json()); UB._nueva = true; }
  const cap = +$('ubCap').value / 100, S = UB.supuestos;
  $('ubCiudades').innerHTML = UBI.map((c) => `<button class="ciu${c.id === UBC ? ' on' : ''}" data-ciu="${c.id}"><b>${esc(c.nombre)}</b><span>${num(c.habitantes)} habitantes · ${c.abasto === 'cedis' ? 'CEDIS y ' + c.sucursales + ' sucursales' : 'ciudad nueva'}</span></button>`).join('') +
    '<div class="ciuMas">Otra ciudad se agrega con el mismo método y aparece aquí.</div>';
  $('ubLead').innerHTML = `Mapa de ${esc(UB.nombre)} para decidir dónde abrir. ${num(UB.puntos_analizados)} puntos calificados por el tráfico de regreso a casa que pasa del lado correcto de la avenida. Es un modelo con datos abiertos: dice <b>dónde ir a contar autos</b>, no dónde firmar.`;
  $('ubCapTx').innerHTML = `<b>${(cap * 100).toFixed(1)} %</b> de los autos que pasan rumbo a su casa del lado correcto, más ${(S.cap_local * 100).toFixed(2)} % de los hogares a 2 km cada día.`;
  const pts = UB.puntos.map((p) => ({ lat: p[0], lng: p[1], ...calcPunto(p[2], p[3], p[4], p[5], cap) }));
  const viables = pts.filter((p) => p.util > 0), rec24 = pts.filter((p) => p.meses <= 24);
  const mej = UB.mejores.map((m) => ({ ...m, ...calcPunto(m.paso_util ?? m.paso, m.hogares_2km, m.factor, m.renta, cap) }));
  $('ubKpis').innerHTML = `<div class="kpi"><b>${num(UB.puntos_analizados)}</b><span>puntos analizados (uno cada ${UB.paso_m} m de avenida, de cada lado)</span></div><div class="kpi na"><b>${num(viables.length)}</b><span>zonas de ${UB.rejilla_m || 300} m con utilidad, con esta captura</span></div><div class="kpi ok"><b>${num(rec24.length)}</b><span>recuperan la inversión en 24 meses o menos${UB.abasto && UB.abasto.tipo === 'nuevo' ? ' (sin contar el surtido)' : ''}</span></div><div class="kpi"><b>${num(S.viajes_tarde)}</b><span>viajes en auto de regreso a casa por la tarde (supuesto)</span></div>`;
  $('ubTres').innerHTML = mej.slice(0, 3).map((m, i) => `<button class="lug" data-lug="${i}"><div class="nn">${i + 1}</div><h3>${esc(m.calle)}</h3><div class="s">Del lado de quien va al ${m.sentido} · ${m.lat.toFixed(4)}, ${m.lng.toFixed(4)}</div>
    <dl><dt>Pasan rumbo a casa (1 a 9 pm)</dt><dd>${num(m.paso)}</dd>${m.paso_util != null ? `<dt>Cuentan: van cerca de su casa</dt><dd>${num(m.paso_util)}</dd>` : ''}<dt>Hogares a 2 km</dt><dd>${num(m.hogares_2km)}</dd><dt>Órdenes al día (estimado)</dt><dd>${num(m.ord)}</dd><dt>Utilidad al mes</dt><dd>${pesosS(m.util)}</dd><dt>Recupera la inversión</dt><dd>${isFinite(m.meses) ? num(m.meses, 1) + ' meses' : 'no recupera'}</dd></dl>
    <div class="ojo">${UB.abasto && UB.abasto.tipo === 'nuevo' ? '<b>Sin contar cómo se surte:</b> aquí no hay CEDIS; lo real está en «La red», abajo. ' : ''}${m.clase.startsWith('trunk') ? (m.lateral ? 'Troncal con lateral: se entra por la lateral. ' : 'Troncal sin lateral en el mapa: casi nadie se para. ') : ''}${m.competencia ? m.competencia + ' de comida rápida a 400 m. ' : ''}${m.cerca_sucursal ? 'A menos de 2.5 km de una sucursal actual (aproximada). ' : ''}Antes de firmar: contar autos dos semanas, de 11 a 9, por sentido.</div></button>`).join('');
  $('tUb').innerHTML = '<tr><th>#</th><th style="text-align:left">Avenida y sentido</th><th>Pasan</th><th>Hogares 2 km</th><th>Órdenes/día</th><th>Renta (est.)</th><th>Utilidad/mes</th><th>Meses</th></tr>' +
    mej.map((m, i) => `<tr class="clic" data-lug="${i}"><td>${i + 1}</td><td style="text-align:left;white-space:normal"><b>${esc(m.calle)}</b><span class="pq">hacia el ${m.sentido}${m.clase.startsWith('trunk') ? ' · carretera (lateral)' : ''}</span></td><td>${num(m.paso)}</td><td>${num(m.hogares_2km)}</td><td>${num(m.ord)}</td><td>${pesos(m.renta)}</td><td class="${m.util > 0 ? 'bien' : 'mal'}">${pesosS(m.util)}</td><td>${isFinite(m.meses) ? num(m.meses, 1) : '—'}</td></tr>`).join('');
  // la red
  const A = abastoDe(), filas = redDe(cap, UB.red_max || 8).map((f) => filaRed(f)), ok = filas.filter((f) => isFinite(f.meses));
  const best = mejorRed(filas);
  // hub y rayos: si lo mejor pide cocina propia y hay camión, se arranca con camión y la cocina llega cuando la red ya probó
  const etapa = best && /cocina/i.test(best.modo) ? filas.flatMap((f) => [f, ...f.otros.map((o) => ({ ...f, ...o }))]).filter((f) => /cami/i.test(f.modo) && f.meses <= HORIZONTE).reduce((a, b) => (!a || valor24(b) > valor24(a) ? b : a), null) : null;
  const sig = best && filas[best.n], mx = best && best._max;
  // primera ola: si la red pide varias cocinas, se arranca con la primera (lo mejor que se logra con una sola)
  const ola = best && best.cocinas > 1 ? filas.filter((f) => f.cocinas === 1 && f.meses <= HORIZONTE).reduce((a, b) => (!a || valor24(b) > valor24(a) ? b : a), null) : null;
  $('ubRedSub').innerHTML = `Los puntos se eligen uno por uno: cada uno nuevo es el que más suma a la red, ya descontando lo que le quita a los demás. Se marca la cantidad que <b>más dinero deja en ${HORIZONTE} meses ya pagada la inversión</b>: un punto más solo entra si se paga solo en ese tiempo. ${A.tipo === 'nuevo' ? (A.camion_mes ? `Aquí no hay CEDIS: se compara surtir con un camión diario desde ${esc(A.camion_desde || 'Torreón')} (${num(A.distancia_km)} km) contra poner cocina propia en la ciudad.` : `Aquí no hay CEDIS y ${esc(A.camion_desde || 'Torreón')} queda lejos (${num(A.distancia_km)} km): se surte con cocina propia, una por cada ${A.cocina_puntos || 99} puntos.`) : esc(A.texto || '')}`;
  $('ubRedCtl').innerHTML = A.tipo === 'nuevo' ? `${A.camion_mes ? `<label>Camión diario desde ${esc(A.camion_desde || 'Torreón')}, al mes<input type="number" step="5000" data-ab="camion_mes" value="${A.camion_mes}"></label>` : ''}<label>Cocina propia: inversión<input type="number" step="100000" data-ab="cocina_inversion" value="${A.cocina_inversion}"></label><label>Cocina propia: fijos al mes<input type="number" step="5000" data-ab="cocina_fijos" value="${A.cocina_fijos}"></label><span class="tag na">supuestos: muévanlos</span>` : '';
  $('tRed').innerHTML = '<tr><th>Puntos</th><th style="text-align:left">El que se suma</th><th>Órdenes/día de la red</th><th>Utilidad de los puntos</th><th style="text-align:left">Cómo se surte</th><th>Utilidad neta/mes</th><th>Inversión</th><th>Recupera</th><th>Deja en 24 meses, ya pagada</th></tr>' +
    filas.map((f) => { const p = f.pts[f.n - 1]; return `<tr class="clic${f === best ? ' mejor' : ''}" data-red="${f.n - 1}"><td><b>${f.n}</b></td><td style="text-align:left;white-space:normal"><span class="letra">${LETRA[f.n - 1]}</span> <b>${esc(UB.calles[p.calle])}</b>${p.muni >= 0 && UB.municipios.length > 1 ? `<span class="pq">${esc(UB.municipios[p.muni].nombre)}</span>` : ''}</td><td>${num(f.ord)}</td><td class="${f.u > 0 ? 'bien' : 'mal'}">${pesosS(f.u)}</td><td style="text-align:left">${f.modo}</td><td class="${f.neto > 0 ? 'bien' : 'mal'}">${pesosS(f.neto)}</td><td>${pesos(f.inv)}</td><td>${isFinite(f.meses) ? num(f.meses, 1) + ' meses' : 'no recupera'}</td><td class="${valor24(f) > 0 ? 'bien' : 'mal'}">${pesosS(valor24(f))}</td></tr>`; }).join('');
  $('ubRedTx').innerHTML = best ? `<p><b>Lo que conviene con ${(cap * 100).toFixed(1)} %: ${best.n} punto${best.n > 1 ? 's' : ''}</b> (${best.pts.map((p, i) => LETRA[i] + ' · ' + esc(UB.calles[p.calle])).join(', ')}), surtido con ${best.modo.replace(/^CEDIS/, "el CEDIS").replace(/^Camión/, "camión").replace(/^Cocina/, "cocina")}. Dejan ${pesosS(best.neto)} al mes y recuperan ${pesos(best.inv)} en ${num(best.meses, 1)} meses. ${mx && mx.n > best.n ? `Se podría llegar a ${mx.n} puntos, pero dejarían solo ${num((valor24(mx) / valor24(best) - 1) * 100, 0)} % más en ${HORIZONTE} meses por ${pesos(mx.inv - best.inv)} más de inversión: no vale la pena estirarse.` : best.n === filas.length ? 'Con ' + best.n + ' puntos todavía suma: la ciudad da para más.' : sig ? `El punto ${best.n + 1} (${esc(UB.calles[sig.pts[best.n].calle])}) ya no suma: por eso la red se queda en ${best.n}.` : ''}</p>${ola ? `<p><b>Primera ola, con una sola cocina:</b> los primeros ${ola.n} puntos (${ola.pts.map((p, i) => LETRA[i]).join(', ')}) recuperan ${pesos(ola.inv)} en ${num(ola.meses, 1)} meses y dejan ${pesosS(ola.neto)} al mes. La segunda cocina se pone cuando esos ${ola.n} ya probaron la captura.</p>` : ''}${etapa && etapa.n < best.n ? `<p><b>Para arrancar sin cocina:</b> los primeros ${etapa.n} con ${etapa.modo.replace(/^Camión/, 'camión')} (recuperan ${pesos(etapa.inv)} en ${num(etapa.meses, 1)} meses y dejan ${pesosS(etapa.neto)} al mes). La cocina propia se pone cuando esos puntos ya probaron la captura.</p>` : ''}` : `<p><b>Con ${(cap * 100).toFixed(1)} % ninguna red recupera la inversión en ${HORIZONTE} meses.</b> Muevan la captura o los costos para ver desde dónde funciona.</p>`;
  pintarInmueble(best);
  pintarPlan(cap);
  // cómo se mueve la ciudad
  const maxC = Math.max(1, ...UB.corredores.map((c) => c[1]));
  $('ubMueve').innerHTML = UB.corredores.map((c) => `<div class="barra"><span>${esc(c[0])}</span><i style="width:${c[1] / maxC * 100}%"></i><b>${num(c[1])}</b></div>`).join('');
  $('ubPolos').innerHTML = UB.polos.length ? '<table><tr><th style="text-align:left">Lugar</th><th style="text-align:left">Tipo</th><th>Hectáreas</th><th>Salen por la tarde</th></tr>' + UB.polos.map((p) => `<tr><td style="text-align:left;white-space:normal">${esc(p[0])}</td><td style="text-align:left">${TIPO[p[1]] || p[1]}</td><td>${num(p[2])}</td><td>${num(p[3])}</td></tr>`).join('') + '</table>' : '<p class="sub">El mapa abierto no tiene nombres de zonas de trabajo en esta ciudad.</p>';
  const ms = UB.municipios.map((m) => `${esc(m.nombre)} (${num(m.habitantes)})`).join(', ');
  $('ubMetodo').innerHTML = `<p><b>Qué se hizo.</b> Con el mapa abierto (${esc(UB.fuente)}) de ${ms}:</p><ul>
    <li><b>Dónde vive la gente:</b> el largo de calles residenciales en cuadros de 250 m, repartido entre ${num(S.hogares)} hogares (${num(S.habitantes)} habitantes del Censo 2020 ÷ ${S.por_hogar} por hogar).</li>
    <li><b>De dónde regresan:</b> 60 % del trabajo (comercios, oficinas, escuelas, hospitales y zonas industriales y comerciales del mapa) y 40 % de la actividad general según la densidad de calles.</li>
    <li><b>Viajes:</b> ${num(S.viajes_tarde)} regresos a casa en auto por la tarde (supuesto: ~${num(S.viajes_tarde / S.hogares, 2)} por hogar), repartidos por gravedad (entre más lejos, menos viajes; ${S.beta_km} km).</li>
    <li><b>Rutas:</b> cada viaje toma la ruta más rápida en las calles reales, respetando sentidos; cuando una avenida se satura se vuelve lenta y parte del tráfico toma las alternas.</li>
    <li><b>Los ${num(UB.puntos_analizados)} puntos:</b> uno cada ${UB.paso_m} m sobre avenidas, carreteras y bulevares, siempre del lado derecho del sentido que va a las casas, para entrar sin vuelta izquierda ni retorno.</li>
    <li><b>Órdenes:</b> el porcentaje que eligen arriba de quienes pasan, más ${(S.cap_local * 100).toFixed(2)} % de los hogares a 2 km por día; tope de ${S.tope_ordenes} por la capacidad de un carril. Se descuenta si es carretera (necesita lateral), si hay comida rápida a 400 m y si está a menos de 2.5 km de una sucursal o de otro punto de la red.</li>
    <li><b>Dinero:</b> los números del plan Dúo: ${pesos(S.contribucion)} de contribución por orden, ${pesos(S.fijos)} de fijos al mes, ${S.dias} días y ${pesos(S.inversion)} de inversión por punto. La renta cambia con el comercio alrededor (estimado: más comercio, más cara).</li></ul>
    <p><b>Contraste con aforos reales.</b> ${UB.sct.length ? UB.sct.map((a) => `${esc(a.nombre)}: ${num(a.tdpa)} vehículos al día por sentido (${a.anio}, todo el día y todos los motivos); el modelo da ${a.modelo ? num(a.modelo) + ' regresos a casa por la tarde, ' + num(a.modelo / a.tdpa * 100) + ' %' : 'sin tramo en el mapa'}.`).join(' ') + ' En Torreón la referencia fue ≈ 20 %; un tramo muy lejos de eso pide revisar el modelo ahí.' : 'Sin aforos para contrastar.'}</p>
    <p><b>Qué tan confiable es.</b> Sirve para ordenar dónde buscar, no para firmar. No ve terrenos en venta ni precios reales, no sabe de retornos ni accesos y el mapa abierto tiene pocos comercios y poca comida rápida registrados. ${(UB.notas || []).map(esc).join(' ')} Antes de firmar: contar autos dos semanas, de lunes a sábado de 11 a 9, por sentido y por acceso, y revisar entrada y salida legales.</p>`;
  await mapa(pts, mej, best || filas[0]);
}
// ¿Rentar o comprar el terreno? Para la red que conviene: el dinero metido en terreno contra lo que rinde abrir puntos.
function inmDe(C = UB) {
  const I = C.inmueble || {}, g = JSON.parse(localStorage['ep_inm_' + C.id] || '{}');
  return { lote_m2: I.lote_m2 || 800, tasa: g.tasa ?? I.tasa ?? 14.5, plusvalia: g.plusvalia ?? I.plusvalia ?? 6, gastos: g.gastos ?? I.gastos ?? 7, enganche: I.enganche ?? 30, plazo: I.plazo_meses ?? 120 };
}
function pintarInmueble(best) {
  const el = $('ubInm'); if (!el) return;
  if (!best) { el.innerHTML = '<p class="sub">Primero tiene que haber una red que recupere la inversión.</p>'; return; }
  const I = inmDe(), renta = best.pts.reduce((s, p) => s + p.renta, 0), precio = best.pts.reduce((s, p) => s + p.precio, 0), compra = precio * (1 + I.gastos / 100);
  const i = I.tasa / 1200, pres = precio * (1 - I.enganche / 100), mens = pres * i / (1 - Math.pow(1 + i, -I.plazo));
  const filas = [
    { t: 'Rentar el terreno', inv: best.inv, mes: renta, neto: best.neto },
    { t: `Comprar con crédito (${I.enganche} % de enganche, ${I.plazo / 12} años al ${num(I.tasa, 1)} %)`, inv: best.inv + precio * I.enganche / 100 + precio * I.gastos / 100, mes: mens, neto: best.neto + renta - mens },
    { t: 'Comprar con dinero propio', inv: best.inv + compra, mes: 0, neto: best.neto + renta },
  ];
  filas.forEach((f) => { f.meses = f.neto > 0 ? f.inv / f.neto : Infinity; f.v = valor24(f); });
  const rT = renta * 12 / precio * 100, rN = best.neto * 12 / best.inv * 100, masPuntos = Math.floor(compra / (best.inv / best.n));
  const gana = filas.reduce((a, b) => (b.v > a.v ? b : a));
  el.innerHTML = `<div class="sub">Para la red que conviene (${best.n} punto${best.n > 1 ? 's' : ''}), con un lote de ${num(I.lote_m2)} m² por punto: un carril con fila para 8 autos, la cocina y la ventanilla. Renta y precio estimados por municipio y por el comercio alrededor.</div>
    <div class="redCtl"><label>Tasa del crédito, % al año<input type="number" step="0.5" data-inm="tasa" value="${I.tasa}"></label><label>Plusvalía del terreno, % al año<input type="number" step="0.5" data-inm="plusvalia" value="${I.plusvalia}"></label><label>Gastos de compra, % del precio<input type="number" step="0.5" data-inm="gastos" value="${I.gastos}"></label><span class="tag na">supuestos: muévanlos</span></div>
    <div class="scroll"><table><tr><th style="text-align:left">Cómo</th><th>Inversión</th><th>Sale al mes por el terreno</th><th>Utilidad neta/mes</th><th>Recupera</th><th>Deja en 24 meses, ya pagada</th></tr>${filas.map((f) => `<tr class="${f === gana ? 'mejor' : ''}"><td style="text-align:left;white-space:normal"><b>${f.t}</b></td><td>${pesos(f.inv)}</td><td>${pesos(f.mes)}</td><td class="${f.neto > 0 ? 'bien' : 'mal'}">${pesosS(f.neto)}</td><td>${isFinite(f.meses) ? num(f.meses, 1) + ' meses' : 'no recupera'}</td><td class="${f.v > 0 ? 'bien' : 'mal'}">${pesosS(f.v)}</td></tr>`).join('')}</table></div>
    <div class="metodo"><p><b>${gana === filas[0] ? 'Conviene rentar.' : gana === filas[1] ? 'Conviene comprar con crédito.' : 'Conviene comprar.'}</b> Los ${best.n} terrenos costarían ${pesos(compra)} con gastos; su renta (${pesos(renta)} al mes) es ${num(rT, 1)} % al año de lo que valen, más ${num(I.plusvalia, 1)} % de plusvalía. El mismo dinero metido en puntos rinde ${num(rN, 0)} % al año${masPuntos ? ` y alcanza para ${masPuntos} punto${masPuntos > 1 ? 's' : ''} más` : ''}. ${gana === filas[0] ? 'Lo que conviene: renta a 10 años con opción a compra y un local desmontable, para llevárselo si el punto no da. Comprar se piensa después, cuando el punto ya probó y sobra dinero.' : 'Aun así, conviene firmar primero renta con opción a compra para probar el punto.'}</p></div>`;
}
// El plan de las ciudades, en orden (Torreón → Saltillo → Monterrey): cada una con su red y su surtido, a la captura de arriba.
const CIUDADES = {};
async function ciudad(id) { return CIUDADES[id] || (CIUDADES[id] = await fetch('ciudades/' + id + '.json', { cache: 'no-cache' }).then((r) => r.json())); }
let PLAN_N = 0;
async function pintarPlan(cap) {
  const el = $('ubPlan'); if (!el) return;
  const yo = ++PLAN_N; CIUDADES[UB.id] = UB;
  if (!el.dataset.cap || el.dataset.cap !== String(cap)) el.innerHTML = '<p class="sub">Calculando el plan de las ciudades…</p>';
  await new Promise((r) => setTimeout(r, 350)); if (yo !== PLAN_N) return;   // espera a que suelten la barra
  el.dataset.cap = cap;
  const fases = UBI.slice().sort((a, b) => (a.fase || 9) - (b.fase || 9)), filas = [];
  for (const c of fases) {
    let C = await ciudad(c.id); if (yo !== PLAN_N) return;
    // ¿una ciudad anterior ya abrió cocina y puede surtir a esta? (p. ej. una cocina en Monterrey surtiría Saltillo a 88 km, si Monterrey fuera antes)
    const prov = filas.find((f) => f.b && f.b.cocinas && (f.C.abasto.surte_a || []).some((s) => s.ciudad === c.id));
    let b0 = mejorRed(redDe(cap, C.red_max || 8, C).map((f) => filaRed(f, C))), b = b0, desde = null;
    if (prov) {
      const s_ = prov.C.abasto.surte_a.find((s) => s.ciudad === c.id), C2 = { ...C, _desde: prov.c.nombre, abasto: { ...C.abasto, camion_mes: s_.camion_mes, camion_desde: prov.c.nombre, distancia_km: s_.km } };
      const b2 = mejorRed(redDe(cap, C.red_max || 8, C).map((f) => filaRed(f, C2)));
      if (b2 && (!b0 || valor24(b2) > valor24(b0))) { b = b2; desde = { ...s_, de: prov.c.nombre, antes: b0 }; }
    }
    filas.push({ c, C, b, desde }); await new Promise((r) => setTimeout(r, 0));
  }
  const tot = filas.filter((f) => f.b).reduce((s, f) => ({ n: s.n + f.b.n, inv: s.inv + f.b.inv, neto: s.neto + f.b.neto }), { n: 0, inv: 0, neto: 0 });
  el.innerHTML = `<div class="planCap">${[1, 1.5, 2].map((v) => `<button class="${Math.abs(cap * 100 - v) < .05 ? 'on' : ''}" data-plancap="${v}">${v} %</button>`).join('')}<span>de captura: es el número que hay que medir en el primer punto</span></div>
    <div class="scroll"><table><tr><th>Fase</th><th style="text-align:left">Ciudad</th><th>Puntos</th><th style="text-align:left">Cómo se surte</th><th>Inversión</th><th>Utilidad neta/mes</th><th>Recupera</th></tr>
    ${filas.map((f, i) => `<tr class="clic" data-ciu="${f.c.id}"><td><b>${i + 1}</b></td><td style="text-align:left"><b>${esc(f.c.nombre)}</b></td>${f.b ? `<td>${f.b.n}</td><td style="text-align:left">${f.b.modo}</td><td>${pesos(f.b.inv)}</td><td class="bien">${pesosS(f.b.neto)}</td><td>${num(f.b.meses, 1)} meses</td>` : `<td>—</td><td style="text-align:left" colspan="4">Todavía no: con ${(cap * 100).toFixed(1)} % no recupera en ${HORIZONTE} meses</td>`}</tr>`).join('')}
    ${tot.n ? `<tr class="mejor"><td></td><td style="text-align:left"><b>${filas.filter((f) => f.b).length > 1 ? 'Las ' + filas.filter((f) => f.b).length + ' ciudades' : 'Lo que ya conviene'}</b></td><td><b>${tot.n}</b></td><td></td><td><b>${pesos(tot.inv)}</b></td><td class="bien"><b>${pesosS(tot.neto)}</b></td><td><b>${num(tot.inv / tot.neto, 1)} meses</b></td></tr>` : ''}</table></div>
    <div class="metodo"><p><b>El orden y cuándo se pasa a la siguiente:</b></p><ol>
    ${filas.map((f, i) => `<li><b>${esc(f.c.nombre)}.</b> ${f.b ? `${f.b.n} punto${f.b.n > 1 ? 's' : ''} (${f.b.pts.slice(0, 6).map((p, k) => LETRA[k] + ' · ' + esc(f.C.calles[p.calle])).join(', ')}${f.b.n > 6 ? '…' : ''}), surtido con ${f.b.modo.replace(/^CEDIS/, 'el CEDIS').replace(/^Camión/, 'camión').replace(/^Cocina/, 'cocina')}.` : 'Con esta captura todavía no conviene.'} ${i === 0 ? 'Primero se abre el punto A y se mide la captura real tres meses: ese número decide todo lo demás.' : (() => { const j = filas.slice(0, i).map((x, k) => (x.b ? k : -1)).filter((k) => k >= 0).pop(); return f.b ? `Arranca cuando ${j === undefined ? 'la fase anterior' : 'la fase ' + (j + 1) + ' (' + esc(filas[j].c.nombre) + ')'} ya recuperó su primer punto y la captura medida es igual o mayor a la de este plan.` : 'Espera a que la captura medida sea más alta; mientras, sigue la ciudad siguiente.'; })()}</li>`).join('')}</ol>
    ${filas.filter((f) => f.desde).map((f) => `<p><b>${esc(f.c.nombre)} se surte desde la cocina de ${esc(f.desde.de)}</b> (${num(f.desde.km)} km, un camión de ≈ ${pesos(f.desde.camion_mes)} al mes por cada ${f.C.abasto.camion_puntos || 4} puntos), no desde Torreón (${num(f.C.abasto.distancia_km)} km, ${pesos(f.C.abasto.camion_mes)}) ni con cocina propia. ${f.desde.antes ? `Sola, ${esc(f.c.nombre)} pediría ${f.desde.antes.modo.replace(/^Cocina/, 'cocina').replace(/^Camión/, 'camión')}: ${pesos(f.desde.antes.inv)} y ${num(f.desde.antes.meses, 1)} meses para recuperar; surtida desde ${esc(f.desde.de)} son ${pesos(f.b.inv)} y ${num(f.b.meses, 1)} meses, sin arriesgar una cocina.` : `Sola no recuperaría en ${HORIZONTE} meses; surtida desde ${esc(f.desde.de)} sí.`} Por eso ${esc(f.desde.de)} va antes.</p>`).join('')}</div>`;
}
function capasCiudad() {
  Object.values(CAPAS).forEach((c) => c && typeof c.remove === "function" && c.remove()); CAPAS = {};   // CAPAS._red es una lista, no una capa
  MAPA.setView(UB.centro, UB.zoom || 12);
  const max = Math.max(...UB.tramos.map((t) => t[4]));
  CAPAS.traf = L.layerGroup(UB.tramos.slice().sort((a, b) => a[4] - b[4]).map((t) => L.polyline([[t[0], t[1]], [t[2], t[3]]], { color: colorFlujo(t[4], max), weight: 1.5 + 6 * Math.sqrt(t[4] / max), opacity: .85, interactive: false })));
  const hmax = Math.max(...UB.hogares.map((x) => x[2]));
  CAPAS.hog = L.layerGroup(UB.hogares.map((x) => L.rectangle([[x[0] - .00113, x[1] - .00124], [x[0] + .00113, x[1] + .00124]], { stroke: false, fillColor: '#2B2E83', fillOpacity: .08 + .5 * x[2] / hmax, interactive: false })));
  const smax = Math.max(1, ...UB.salidas.map((x) => x[2]));
  CAPAS.sal = L.layerGroup(UB.salidas.map((x) => L.circleMarker([x[0], x[1]], { radius: 3 + 14 * Math.sqrt(x[2] / smax), stroke: false, fillColor: '#E67E22', fillOpacity: .35 }).bindTooltip(`Salen ≈ ${num(x[2])} viajes a casa por la tarde`)));
  CAPAS.com = L.layerGroup(UB.comida.map((c) => L.circleMarker([c[0], c[1]], { radius: 4, color: '#374151', weight: 1, fillColor: '#9ca3af', fillOpacity: .9 }).bindTooltip(c[2] || 'Comida rápida')));
  CAPAS.suc = L.layerGroup(UB.sucursales.map((s) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: '<div class="pin suc">EP</div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).bindTooltip(s.nombre + ' (ubicación aproximada)'))).addTo(MAPA);
  [['Traf', 'traf'], ['Hog', 'hog'], ['Sal', 'sal'], ['Com', 'com']].forEach(([k, c]) => { if ($('ly' + k).checked) CAPAS[c].addTo(MAPA); });
}
async function mapa(pts, mej, red) {
  for (let i = 0; !window.L && i < 40; i++) await new Promise((r) => setTimeout(r, 100));
  if (!window.L) return;
  if (!MAPA) {
    MAPA = L.map('mapa', { zoomControl: true, preferCanvas: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>' }).addTo(MAPA);
    [['Traf', 'traf'], ['Hog', 'hog'], ['Sal', 'sal'], ['Com', 'com'], ['Pts', 'pts'], ['Red', 'red']].forEach(([k, c]) => $('ly' + k).onchange = (e) => e.target.checked ? CAPAS[c].addTo(MAPA) : CAPAS[c].remove());
    $('ubCap').oninput = () => pintarUbicaciones();
    const sec = document.querySelector('[data-vista="ubicaciones"]');
    sec.addEventListener('click', (e) => {
      const c = e.target.closest('[data-ciu]'); if (c) { UBC = localStorage.ep_ciudad = c.dataset.ciu; pintarUbicaciones(); return; }
      const b = e.target.closest('[data-lug]'), r = e.target.closest('[data-red]');
      const m = b ? UB.mejores[+b.dataset.lug] : r ? CAPAS._red[+r.dataset.red] : null; if (!m) return;
      MAPA.setView([m.lat, m.lng], 16); $('mapa').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    sec.addEventListener('click', (e) => { const b = e.target.closest('[data-plancap]'); if (!b) return; $('ubCap').value = b.dataset.plancap; pintarUbicaciones(); });
    sec.addEventListener('change', (e) => { const m = e.target.closest('[data-inm]'); if (!m) return; const g = JSON.parse(localStorage['ep_inm_' + UB.id] || '{}'); g[m.dataset.inm] = +m.value; localStorage['ep_inm_' + UB.id] = JSON.stringify(g); pintarUbicaciones(); });
    sec.addEventListener('change', (e) => { const i = e.target.closest('[data-ab]'); if (!i) return; RED_CACHE.clear(); const g = JSON.parse(localStorage['ep_abasto_' + UB.id] || '{}'); g[i.dataset.ab] = +i.value; localStorage['ep_abasto_' + UB.id] = JSON.stringify(g); pintarUbicaciones(); });
  }
  if (UB._nueva) { capasCiudad(); UB._nueva = false; }
  setTimeout(() => MAPA.invalidateSize(), 50);
  ['pts', 'top', 'red'].forEach((k) => CAPAS[k] && CAPAS[k].remove());
  CAPAS.pts = L.layerGroup(pts.filter((p) => p.util > 0).map((p) => L.circleMarker([p.lat, p.lng], { radius: 5, color: '#fff', weight: 1.5, fillColor: p.meses <= 24 ? '#15803d' : '#86efac', fillOpacity: .95 }).bindTooltip(`${num(p.ord)} órdenes al día · ${isFinite(p.meses) ? num(p.meses, 1) + ' meses' : ''}`)));
  if ($('lyPts').checked) CAPAS.pts.addTo(MAPA);
  CAPAS.top = L.layerGroup(mej.map((m, i) => L.marker([m.lat, m.lng], { zIndexOffset: 1000 - i, icon: L.divIcon({ className: '', html: `<div class="pin" style="${i > 2 ? 'background:#fff;color:#E67E22;width:24px;height:24px;font-size:11px' : ''}">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) })
    .bindPopup(`<b>${i + 1}. ${esc(m.calle)}</b><br>Hacia el ${m.sentido}<br>Pasan rumbo a casa: <b>${num(m.paso)}</b><br>Órdenes al día: <b>${num(m.ord)}</b><br>Utilidad al mes: <b>${pesosS(m.util)}</b><br>${isFinite(m.meses) ? 'Recupera en <b>' + num(m.meses, 1) + ' meses</b>' : 'No recupera con esta captura'}`))).addTo(MAPA);
  CAPAS._red = red ? red.pts : [];
  CAPAS.red = L.layerGroup(CAPAS._red.map((p, i) => L.marker([p.lat, p.lng], { zIndexOffset: 2000, icon: L.divIcon({ className: '', html: `<div class="pin red">${LETRA[i]}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) })
    .bindPopup(`<b>Red · ${LETRA[i]}. ${esc(UB.calles[p.calle])}</b><br>Órdenes al día en la red: <b>${num(p.ord)}</b><br>Utilidad al mes: <b>${pesosS(p.util)}</b>`)));
  if ($('lyRed').checked) CAPAS.red.addTo(MAPA);
}
