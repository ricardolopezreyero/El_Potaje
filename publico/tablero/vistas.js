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
  $('hoyKpis').innerHTML = `<div class="kpi"><b>${ps.length}</b><span>pedidos para hoy</span></div><div class="kpi na"><b>${porHacer.length}</b><span>por preparar</span></div><div class="kpi ${esperando.length ? 'na' : ''}"><b>${esperando.length}</b><span>ya llegaron y esperan</span></div><div class="kpi"><b>${pesos(venta)}</b><span>venta de hoy</span></div><div class="kpi"><b>${man}</b><span>pedidos para mañana</span></div>`;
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
async function pintarPrecios() {
  if (!PRE) { try { PRE = (await api('/api/tablero/precios')).precios || {}; } catch (e) { PRE = {}; } }
  $('tPrecios').innerHTML = '<tr><th>Producto</th><th>Precio base</th><th>Precio que cobra</th><th>Costo estimado</th><th>Costo / precio sin IVA</th><th>Queda por unidad</th><th>Por pieza</th></tr>' +
    filasPrecio().map((r) => r.g ? `<tr class="grupo"><td colspan="7">${r.g}</td></tr>` : `<tr data-fila="${r.k}"><td>${esc(r.nombre)}</td><td>${pesos(r.base)}</td><td><input type="number" min="1" step="1" data-pr="${r.k}" value="${PRE[r.k] ?? r.base}"></td><td class="cos"></td><td class="pct"></td><td class="que"></td><td class="pza"></td></tr>`).join('');
  recalcPrecios();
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
    const dif = v !== r.base; tr.querySelector('td:nth-child(2)').className = dif ? 'dif' : ''; if (dif) cambios++;
  });
  $('prEst').textContent = cambios ? `${cambios} precio${cambios > 1 ? 's' : ''} distinto${cambios > 1 ? 's' : ''} al base.` : 'Todos en su precio base.';
}
$('tPrecios').addEventListener('input', recalcPrecios);
$('bGuardarPrecios').onclick = async () => {
  const out = {}; filasPrecio().forEach((r) => { if (r.g) return; const v = +document.querySelector(`[data-pr="${r.k}"]`).value; if (v > 0 && v !== r.base) out[r.k] = v; });
  try { PRE = (await api('/api/tablero/precios', { method: 'PUT', body: JSON.stringify({ precios: out }) })).precios; toast('Guardado: la app ya cobra estos precios.'); setTimeout(() => location.reload(), 900); } catch (e) { toast('No se guardó: revisa tu internet.'); }
};
$('bPreciosBase').onclick = () => { if (!confirm('¿Volver todos los precios a su precio base?')) return; document.querySelectorAll('[data-pr]').forEach((i) => { const r = filasPrecio().find((x) => x.k === i.dataset.pr); i.value = r.base; }); recalcPrecios(); toast('Listo. Toca «Guardar precios» para que la app los cobre.'); };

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
  $('coKpis').innerHTML = `<div class="kpi"><b>${todos.length}</b><span>pedidos (${ent.length} entregados)</span></div><div class="kpi"><b>${pesos(venta)}</b><span>venta</span></div><div class="kpi ok"><b>${pesos(app)}</b><span>ya cobrado</span></div><div class="kpi na"><b>${pesos(venta - app)}</b><span>por cobrar</span></div><div class="kpi"><b>${todos.length - nDr} · ${nDr}</b><span>📱 app · 🚗 drive-thru</span></div><div class="kpi"><b>${todos.length ? pesos(venta / todos.length) : '—'}</b><span>ticket promedio</span></div><div class="kpi"><b>${canc.length}</b><span>cancelados (${pesos(canc.reduce((a, p) => a + p.total, 0))})</span></div>`;
  const pr = {}; todos.forEach((p) => { for (const id in p.items) { const x = reg(id) || CAT[id]; if (!x) continue; const r = pr[x.nombre] = pr[x.nombre] || { q: 0, v: 0 }; r.q += p.items[id]; r.v += x.precio * p.items[id]; } });
  $('tCoProd').innerHTML = '<tr><th>Producto</th><th>Unidades</th><th>Venta (precio de lista)</th></tr>' + (Object.entries(pr).sort((a, b) => b[1].v - a[1].v).map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.q}</td><td>${pesos(r.v)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Sin pedidos este día.</td></tr>');
  const su = {}; todos.forEach((p) => { const k = p.suc + '|' + (p.canal || 'app'), s = su[k] = su[k] || { n: 0, app: 0, ef: 0, ta: 0, loc: 0 }; s.n++;
    if (p.canal === 'drive') { if (p.pago === 'efectivo') s.ef += p.total; else if (p.pagado) s.ta += p.total; else s.loc += p.total; } else if (p.pagado) s.app += p.total; else s.loc += p.total; });
  $('tCoSuc').innerHTML = '<tr><th>Sucursal y canal</th><th>Pedidos</th><th>En la app</th><th>Efectivo</th><th>Tarjeta</th><th>Por cobrar</th><th>Total</th></tr>' + (Object.entries(su).map(([k, s]) => { const [sc, cn] = k.split('|'); return `<tr><td>${esc((SUC.find((x) => x.id === sc) || {}).nombre || sc)}<span class="pq">${cn === 'drive' ? '🚗 Drive-thru' : '📱 App'}</span></td><td>${s.n}</td><td>${pesos(s.app)}</td><td>${pesos(s.ef)}</td><td>${pesos(s.ta)}</td><td>${pesos(s.loc)}</td><td class="fuerte">${pesos(s.app + s.ef + s.ta + s.loc)}</td></tr>`; }).join('') || '<tr><td colspan="7" class="vacio">Sin pedidos este día.</td></tr>');
  const pp = {}; todos.filter((p) => p.prepara_nombre && p.listo_en).forEach((p) => { const r = pp[p.prepara_nombre] = pp[p.prepara_nombre] || { n: 0, min: 0 }; r.n++; r.min += (p.listo_en - (p.tomado || p.listo_en)) / 60000; });
  $('tCoPrep').innerHTML = '<tr><th>Quién preparó</th><th>Pedidos</th><th>Minutos en promedio</th></tr>' + (Object.entries(pp).sort((a, b) => b[1].n - a[1].n).map(([n, r]) => `<tr><td>${esc(n)}</td><td>${r.n}</td><td>${(r.min / r.n).toFixed(1)}</td></tr>`).join('') || '<tr><td colspan="3" class="vacio">Todavía nadie marca pedidos en Preparación este día.</td></tr>');
}
$('coDias').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; coDia = +b.dataset.o; pintarCorte(); };

// ═══ UBICACIONES ═══
const pesosS = (v) => v < 0 ? '−' + pesos(-v) : pesos(v);
let UB = null, MAPA = null, CAPAS = {};
const colorFlujo = (v, max) => { const t = Math.min(1, Math.sqrt(v / max)); return t < .33 ? '#fcd34d' : t < .55 ? '#f59e0b' : t < .78 ? '#dc2626' : '#7f1d1d'; };
function calcPunto(F, hog, factor, renta, cap) {
  const S = UB.supuestos, ord = Math.min((cap * F + S.cap_local * hog) * factor, S.tope_ordenes);
  const util = ord * S.dias * S.contribucion - (S.fijos - S.renta_plan + renta);
  return { ord, util, meses: util > 0 ? S.inversion / util : Infinity };
}
async function pintarUbicaciones() {
  if (!UB) { try { UB = await fetch('ubicaciones.json').then((r) => r.json()); } catch (e) { $('ubLead').textContent = 'No se pudo cargar el análisis.'; return; } }
  const cap = +$('ubCap').value / 100, S = UB.supuestos;
  $('ubCapTx').innerHTML = `<b>${(cap * 100).toFixed(1)} %</b> de los autos que pasan rumbo a su casa del lado correcto, más ${(S.cap_local * 100).toFixed(2)} % de los hogares a 2 km cada día.`;
  const pts = UB.puntos.map((p) => ({ lat: p[0], lng: p[1], ...calcPunto(p[2], p[3], p[4], p[5], cap) }));
  const viables = pts.filter((p) => p.util > 0), rec24 = pts.filter((p) => p.meses <= 24);
  const mej = UB.mejores.map((m) => ({ ...m, ...calcPunto(m.paso, m.hogares_2km, m.factor, m.renta, cap) }));
  $('ubKpis').innerHTML = `<div class="kpi"><b>${num(UB.puntos_analizados)}</b><span>puntos analizados (uno cada ${UB.paso_m} m de avenida, de cada lado)</span></div><div class="kpi na"><b>${num(viables.length)}</b><span>zonas de 300 m con utilidad, con esta captura</span></div><div class="kpi ok"><b>${num(rec24.length)}</b><span>recuperan la inversión en 24 meses o menos</span></div><div class="kpi"><b>${num(S.viajes_tarde)}</b><span>viajes en auto de regreso a casa por la tarde (supuesto)</span></div>`;
  $('ubTres').innerHTML = mej.slice(0, 3).map((m, i) => `<button class="lug" data-lug="${i}"><div class="nn">${i + 1}</div><h3>${esc(m.calle)}</h3><div class="s">Del lado de quien va al ${m.sentido} · ${m.lat.toFixed(4)}, ${m.lng.toFixed(4)}</div>
    <dl><dt>Pasan rumbo a casa (1 a 9 pm)</dt><dd>${num(m.paso)}</dd><dt>Hogares a 2 km</dt><dd>${num(m.hogares_2km)}</dd><dt>Órdenes al día (estimado)</dt><dd>${num(m.ord)}</dd><dt>Utilidad al mes</dt><dd>${pesosS(m.util)}</dd><dt>Recupera la inversión</dt><dd>${isFinite(m.meses) ? num(m.meses, 1) + ' meses' : 'no recupera'}</dd></dl>
    <div class="ojo">${m.clase.startsWith('trunk') ? 'Carretera: solo sirve con lateral y entrada legal. ' : ''}${m.competencia ? m.competencia + ' de comida rápida a 400 m. ' : ''}${m.cerca_sucursal ? 'A menos de 2.5 km de una sucursal actual (aproximada). ' : ''}Antes de firmar: contar autos dos semanas, de 11 a 9, por sentido.</div></button>`).join('');
  $('tUb').innerHTML = '<tr><th>#</th><th style="text-align:left">Avenida y sentido</th><th>Pasan</th><th>Hogares 2 km</th><th>Órdenes/día</th><th>Renta (est.)</th><th>Utilidad/mes</th><th>Meses</th></tr>' +
    mej.map((m, i) => `<tr class="clic" data-lug="${i}"><td>${i + 1}</td><td style="text-align:left;white-space:normal"><b>${esc(m.calle)}</b><span class="pq">hacia el ${m.sentido}${m.clase.startsWith('trunk') ? ' · carretera (lateral)' : ''}</span></td><td>${num(m.paso)}</td><td>${num(m.hogares_2km)}</td><td>${num(m.ord)}</td><td>${pesos(m.renta)}</td><td class="${m.util > 0 ? 'bien' : 'mal'}">${pesosS(m.util)}</td><td>${isFinite(m.meses) ? num(m.meses, 1) : '—'}</td></tr>`).join('');
  const sct = UB.sct;
  $('ubMetodo').innerHTML = `<p><b>Qué se hizo.</b> Con el mapa abierto de Torreón (${esc(UB.fuente)}):</p><ul>
    <li><b>Dónde vive la gente:</b> el largo de calles residenciales en cuadros de 250 m, repartido entre ${num(S.hogares)} hogares (${num(S.habitantes)} habitantes del Censo 2020 ÷ ${S.por_hogar} por hogar).</li>
    <li><b>De dónde regresan:</b> 60 % del trabajo (comercios, oficinas, escuelas, hospitales y zonas industriales y comerciales del mapa) y 40 % de la actividad general según la densidad de calles.</li>
    <li><b>Viajes:</b> ${num(S.viajes_tarde)} regresos a casa en auto por la tarde (supuesto: ~0.7 por hogar), repartidos por gravedad (entre más lejos, menos viajes; ${S.beta_km} km).</li>
    <li><b>Rutas:</b> cada viaje toma la ruta más rápida en las calles reales, respetando sentidos; cuando una avenida se satura se vuelve lenta y parte del tráfico toma las alternas.</li>
    <li><b>Los ${num(UB.puntos_analizados)} puntos:</b> uno cada ${UB.paso_m} m sobre avenidas, carreteras y bulevares, siempre del lado derecho del sentido que va a las casas, para entrar sin vuelta izquierda ni retorno.</li>
    <li><b>Órdenes:</b> el porcentaje que eligen arriba de quienes pasan, más ${(S.cap_local * 100).toFixed(2)} % de los hogares a 2 km por día; tope de ${S.tope_ordenes} por la capacidad de un carril. Se descuenta si es carretera (necesita lateral), si hay comida rápida a 400 m y si está a menos de 2.5 km de una sucursal actual.</li>
    <li><b>Dinero:</b> los números del plan Dúo: ${pesos(S.contribucion)} de contribución por orden, ${pesos(S.fijos)} de fijos al mes, ${S.dias} días y ${pesos(S.inversion)} de inversión. La renta cambia con el comercio alrededor (estimado: más comercio, más cara).</li></ul>
    <p><b>Contraste con un aforo real.</b> La SCT midió ${num(sct.tdpa)} vehículos al día por sentido en ${esc(sct.nombre)} (${sct.anio}, todo el día y todos los motivos). El modelo da ${num(sct.modelo || 0)} regresos a casa por la tarde en ese tramo, unos ${sct.modelo ? num(sct.modelo / sct.tdpa * 100) : '—'} % del total. Es razonable, pero es un solo punto de contraste.</p>
    <p><b>Qué tan confiable es.</b> Sirve para ordenar dónde buscar, no para firmar. No ve terrenos en venta ni precios reales, no sabe de retornos ni accesos, el mapa abierto tiene pocos comercios registrados en el centro y no incluye Gómez Palacio ni Lerdo. Las sucursales actuales están en ubicaciones aproximadas. Antes de firmar, lo que pidió la auditoría: contar autos dos semanas, de lunes a sábado de 11 a 9, por sentido y por acceso, y revisar entrada y salida legales.</p>`;
  await mapa(pts, mej);
}
async function mapa(pts, mej) {
  for (let i = 0; !window.L && i < 40; i++) await new Promise((r) => setTimeout(r, 100));
  if (!window.L) return;
  if (!MAPA) {
    MAPA = L.map('mapa', { zoomControl: true, preferCanvas: true }).setView([25.535, -103.40], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>' }).addTo(MAPA);
    const max = Math.max(...UB.tramos.map((t) => t[4]));
    CAPAS.traf = L.layerGroup(UB.tramos.sort((a, b) => a[4] - b[4]).map((t) => L.polyline([[t[0], t[1]], [t[2], t[3]]], { color: colorFlujo(t[4], max), weight: 1.5 + 6 * Math.sqrt(t[4] / max), opacity: .85, interactive: false })));
    const hmax = Math.max(...UB.hogares.map((x) => x[2]));
    CAPAS.hog = L.layerGroup(UB.hogares.map((x) => L.rectangle([[x[0] - .00113, x[1] - .00124], [x[0] + .00113, x[1] + .00124]], { stroke: false, fillColor: '#2B2E83', fillOpacity: .08 + .5 * x[2] / hmax, interactive: false })));
    CAPAS.com = L.layerGroup(UB.comida.map((c) => L.circleMarker([c[0], c[1]], { radius: 4, color: '#374151', weight: 1, fillColor: '#9ca3af', fillOpacity: .9 }).bindTooltip(c[2] || 'Comida rápida')));
    CAPAS.suc = L.layerGroup(UB.sucursales.map((s) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', html: '<div class="pin suc">EP</div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).bindTooltip(s.nombre + ' (ubicación aproximada)'))).addTo(MAPA);
    CAPAS.traf.addTo(MAPA);
    ['Traf', 'Hog', 'Com'].forEach((k) => $('ly' + k).onchange = (e) => e.target.checked ? CAPAS[k.toLowerCase()].addTo(MAPA) : CAPAS[k.toLowerCase()].remove());
    $('lyPts').onchange = (e) => e.target.checked ? CAPAS.pts.addTo(MAPA) : CAPAS.pts.remove();
    $('ubCap').oninput = () => pintarUbicaciones();
    document.querySelector('[data-vista="ubicaciones"]').addEventListener('click', (e) => { const b = e.target.closest('[data-lug]'); if (!b) return; const m = UB.mejores[+b.dataset.lug]; MAPA.setView([m.lat, m.lng], 16); document.getElementById('mapa').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }
  setTimeout(() => MAPA.invalidateSize(), 50);
  if (CAPAS.pts) CAPAS.pts.remove(); if (CAPAS.top) CAPAS.top.remove();
  CAPAS.pts = L.layerGroup(pts.filter((p) => p.util > 0).map((p) => L.circleMarker([p.lat, p.lng], { radius: 5, color: '#fff', weight: 1.5, fillColor: p.meses <= 24 ? '#15803d' : '#86efac', fillOpacity: .95 }).bindTooltip(`${num(p.ord)} órdenes al día · ${isFinite(p.meses) ? num(p.meses, 1) + ' meses' : ''}`)));
  if ($('lyPts').checked) CAPAS.pts.addTo(MAPA);
  CAPAS.top = L.layerGroup(mej.map((m, i) => L.marker([m.lat, m.lng], { zIndexOffset: 1000 - i, icon: L.divIcon({ className: '', html: `<div class="pin" style="${i > 2 ? 'background:#fff;color:#E67E22;width:24px;height:24px;font-size:11px' : ''}">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) })
    .bindPopup(`<b>${i + 1}. ${esc(m.calle)}</b><br>Hacia el ${m.sentido}<br>Pasan rumbo a casa: <b>${num(m.paso)}</b><br>Órdenes al día: <b>${num(m.ord)}</b><br>Utilidad al mes: <b>${pesosS(m.util)}</b><br>${isFinite(m.meses) ? 'Recupera en <b>' + num(m.meses, 1) + ' meses</b>' : 'No recupera con esta captura'}`))).addTo(MAPA);
}
