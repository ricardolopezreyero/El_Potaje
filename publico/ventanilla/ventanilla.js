// RLR · El Potaje · ventanilla del drive-thru — Ricardo López Reyero
// Para quien llega en persona: se captura el pedido con el mismo menú y los mismos precios y combos que la app
// (catalogo.js) y entra a preparación como 🚗 Drive-thru, con folio V-1, V-2… del día. En «Por entregar» está
// lo que preparación ya empacó (de la app y de la ventanilla), quién ya llegó y qué falta cobrar.
const V = { c: {}, ped: [], turno: [], ag: new Set(), pago: 'tarjeta', tab: 'tomar', vistosListos: null };
const agot = (id) => { const b = id.split('@')[0], c = CAT[b]; return V.ag.has(b) || !!(c && c.sabores && c.sabores.some((s) => V.ag.has(s))); };

// ── menú ──
const pb = (id, t, sub) => `<button class="pb ${agot(id) ? 'off' : ''}" data-add="${id}">${esc(t)}<small>${esc(sub)}</small>${V.c[id] ? `<span class="q">${V.c[id]}</span>` : ''}</button>`;
const enPack = (k) => Object.keys(V.c).filter((id) => id.startsWith(k + '_')).reduce((a, id) => a + V.c[id], 0);
function pintarMenu() {
  $('menu').innerHTML = `<h3>ENCHILADAS</h3><div class="ench">${ENCH.map((e) => `<div class="s"><i style="background:${e.color}"></i>${esc(e.nombre)}</div>${pb(e.id + '_plato', 'Plato', pesos(CAT[e.id + '_plato'].precio) + ' · 3 + arroz y frijoles')}${pb(e.id + '_seis', 'Orden de 6', pesos(CAT[e.id + '_seis'].precio))}`).join('')}</div>
    <h3>PAQUETES Y COMIDAS</h3><div class="grid">${Object.keys(PACK).map((k) => `<button class="pb" data-pack="${k}">${esc(PACK[k].nombre)}<small>desde ${pesos(PACK[k].precio)} · ${PACK[k].charolas > 1 ? 'dos sabores' : 'un sabor'}</small>${enPack(k) ? `<span class="q">${enPack(k)}</span>` : ''}</button>`).join('')}</div>
    <h3>AGUAS, TORTA Y GUARNICIONES</h3><div class="grid">${EXTRA.map((x) => pb(x.id, x.nombre, pesos(x.precio) + ' · ' + x.desc)).join('')}</div>
    <h3>POR LITRO</h3><div class="grid">${LITRO.map((x) => pb(x.id, x.corto, pesos(x.precio))).join('')}</div>
    <h3>COMPLEMENTOS</h3><div class="grid">${COMP.map((x) => pb(x.id, x.corto, pesos(x.precio) + ' · ' + x.desc)).join('')}</div>`;
}
function hojaPack(k) {
  const ids = Object.keys(CAT).filter((id) => new RegExp('^' + k + '_(rojas|verdes|ento|res)(_(rojas|verdes|ento|res))?$').test(id));
  $('hoja').innerHTML = `<h3>${esc(PACK[k].nombre)}</h3><p>${esc(PACK[k].desc)}. ${PACK[k].charolas > 1 ? 'Elige los dos sabores (pueden ser iguales).' : 'Elige el sabor.'}</p>
    <div class="tgs">${ids.map((id) => `<button data-add="${id}" ${agot(id) ? 'disabled style="opacity:.4"' : ''}>${esc(CAT[id].nombre.split(' · ').slice(1).join(' · '))}<small style="color:var(--tx2)">${pesos(CAT[id].precio)}${agot(id) ? ' · se acabó' : ''}</small></button>`).join('')}</div>
    <div style="margin-top:16px;text-align:right"><button class="btn sec" id="hCerrar">Cerrar</button></div>`;
  $('hoja').hidden = $('velo').hidden = false;
  const cerrar = () => { $('hoja').hidden = $('velo').hidden = true; };
  $('hCerrar').onclick = cerrar; $('velo').onclick = cerrar;
  $('hoja').onclick = (e) => { const b = e.target.closest('[data-add]'); if (b) { cambia(b.dataset.add, 1); cerrar(); } };
}

// ── ticket ──
function cambia(id, d) { if (d > 0 && agot(id)) return toast('Hoy se acabó.'); V.c[id] = (V.c[id] || 0) + d; if (V.c[id] <= 0) delete V.c[id]; pintarMenu(); pintarTicket(); }
function pintarTicket() {
  const ids = Object.keys(V.c), k = cuentaDe(V.c);
  $('tLineas').innerHTML = ids.length ? ids.map((id) => { const c = CAT[id]; return `<div class="tl"><div class="n">${esc(c.nombre)}<small>${pesos(c.precio)} c/u</small></div><div class="st"><button data-m="${id}">−</button><b>${V.c[id]}</b><button data-p="${id}">+</button></div><div class="pr">${pesos(c.precio * V.c[id])}</div></div>`; }).join('')
    : '<div class="tvacio">Toca lo que pide el cliente.<br>Los combos se aplican solos, igual que en la app.</div>';
  $('tTot').textContent = pesos(k.total); $('tPzas').textContent = k.piezas ? k.piezas + ' producto' + (k.piezas > 1 ? 's' : '') : '';
  const ah = k.sub - k.total; $('tAhorro').textContent = ah > 0 ? `Combo aplicado: −${pesos(ah)}` : '';
  $('tMandar').disabled = !ids.length; $('tMandar').textContent = ids.length ? `Mandar a preparación · ${pesos(k.total)}` : 'Mandar a preparación';
}
$('tLineas').onclick = (e) => { const m = e.target.closest('[data-m]'), p = e.target.closest('[data-p]'); if (m) cambia(m.dataset.m, -1); if (p) cambia(p.dataset.p, 1); };
$('menu').onclick = (e) => { const a = e.target.closest('[data-add]'), k = e.target.closest('[data-pack]'); if (a) cambia(a.dataset.add, 1); if (k) hojaPack(k.dataset.pack); };
$('tChips').innerHTML = ['Blanco', 'Negro', 'Gris', 'Rojo', 'Azul', 'Sedán', 'Camioneta', 'A pie'].map((t) => `<button data-ch="${t}">${t}</button>`).join('');
$('tChips').onclick = (e) => { const b = e.target.closest('[data-ch]'); if (!b) return; const v = $('tAuto').value.trim(); $('tAuto').value = (v ? v + ' · ' : '') + b.dataset.ch.toLowerCase(); $('tAuto').focus(); };
$('tPago').onclick = (e) => { const b = e.target.closest('[data-p]'); if (!b) return; V.pago = b.dataset.p; [...$('tPago').children].forEach((x) => x.classList.toggle('on', x === b)); };
// antes de mandarlo, se le lee al cliente: lo que lleva, extras, cubiertos, cómo paga y el total
$('tMandar').onclick = () => {
  const ids = Object.keys(V.c); if (!ids.length) return;
  const k = cuentaDe(V.c), cub = $('tCub').checked, pago = { efectivo: 'Paga en efectivo', tarjeta: 'Paga con tarjeta', 'por cobrar': 'Paga al entregar' }[V.pago];
  $('hoja').innerHTML = `<h3>Léeselo al cliente</h3><p>Repite el pedido en voz alta antes de mandarlo. Si algo no es, corrígelo aquí.</p>
    <ul class="lineas">${ids.map((id) => `<li><b>${V.c[id]}×</b><span>${esc(CAT[id].nombre)}</span></li>`).join('')}${cub ? '<li class="sub"><b>+</b> Cubiertos y servilletas</li>' : ''}</ul>
    <div class="tot" style="margin-top:10px"><span>${esc(pago)}${$('tAuto').value.trim() ? ' · ' + esc($('tAuto').value.trim()) : ''}</span><b>${pesos(k.total)}</b></div>
    <label class="ent-ck" style="margin-top:12px"><input type="checkbox" id="lcOk"><span>Se lo leí y me dijo que <b>sí es su pedido</b></span></label>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn sec" id="hCerrar">Corregir</button><button class="btn na" id="lcMandar" style="flex:1" disabled>Mandar a preparación</button></div>`;
  $('hoja').hidden = $('velo').hidden = false;
  const cerrar = () => { $('hoja').hidden = $('velo').hidden = true; };
  $('hCerrar').onclick = cerrar; $('velo').onclick = cerrar; $('hoja').onclick = null;
  $('lcOk').onchange = () => { $('lcMandar').disabled = !$('lcOk').checked; };
  $('lcMandar').onclick = () => { cerrar(); mandar(); };
};
async function mandar() {
  $('tMandar').disabled = true;
  try {
    const r = await post('/api/ventanilla/pedidos', { suc: EQ.suc, items: V.c, total: cuentaDe(V.c).total, auto: $('tAuto').value.trim(), pago: V.pago, cubiertos: $('tCub').checked });
    V.c = {}; $('tAuto').value = ''; $('tCub').checked = false; pintarMenu(); pintarTicket();
    $('folio').innerHTML = `<div><small>FOLIO DEL CLIENTE</small><b>${folioDe(r.pedido)}</b><p>Ya está en preparación.<br>Dile su folio y que avance a la ventanilla de entrega.</p><button class="btn na" id="fOk">Tomar otro pedido</button></div>`;
    $('folio').hidden = false; $('fOk').onclick = () => { $('folio').hidden = true; }; clearTimeout(V.tf); V.tf = setTimeout(() => { $('folio').hidden = true; }, 8000);
    cargar();
  } catch (e) {
    if (e.s === 409 && e.d && e.d.ids) toast('Se acaba de terminar: ' + e.d.ids.map((id) => (CAT[id.split('@')[0]] || {}).nombre || id).join(', ') + '. Quítalo del pedido.');
    else toast(e.s === 403 ? 'No tienes permiso de ventanilla.' : 'No se mandó: revisa el internet.');
    pintarTicket();
  }
}

// ── por entregar ──
async function cargar() {
  try {
    const d = await api(`/api/cocina/pedidos?suc=${EQ.suc}&donde=ventanilla`);
    V.ped = d.pedidos.filter((p) => p.estado !== 'cancelado'); V.turno = d.turno;
    const ag = new Set(d.agotado), cambioAg = [...ag].join() !== [...V.ag].join(); V.ag = ag; if (cambioAg) pintarMenu();
    const listos = V.ped.filter((p) => p.estado === 'listo').map((p) => p.id);
    if (V.vistosListos && listos.some((id) => !V.vistosListos.has(id))) campana(1);
    V.vistosListos = new Set(listos);
    $('turno').innerHTML = turnoHTML(V.turno); pintarEntregar();
    vigilaLlegadas(d.pedidos); enLinea(true);
  } catch (e) { if (e.s === 401) location.reload(); else enLinea(false); }
}
const cobra = porCobrar;
function card(p, tipo) {
  const est = p.estado === 'listo' ? `<div class="est ok">Empacado por ${esc(p.prepara_nombre || '')} a las ${hm(p.listo_en)}</div>` : p.estado === 'preparando' ? `<div class="est prep">Lo está preparando ${esc(p.prepara_nombre || '')}</div>` : p.estado === 'entregado' ? `<div class="est">Entregado a las ${hm(p.entregado_en)}</div>` : '<div class="est">En cola de preparación</div>';
  const llego = p.canal === 'app' ? (p.llego ? `<div class="est rojo">Ya llegó${p.bahia ? ' · bahía ' + p.bahia : ''}</div>` : `<div class="est">Pasa a las ${hm(p.recoge)}</div>`) : '';
  let acc = '';
  const noLlego = puedeNoLlego(p) ? '<button class="btn mal chico" data-a="no_llego">No llegó</button>' : '';
  if (tipo === 'listo') acc = `<button class="btn ok" data-a="entregar">${cobra(p) ? 'Cobrar ' + pesos2(aCobrar(p)) + ' y entregar' : 'Entregar'}</button>` + (p.canal === 'app' && !p.llego ? '<button class="btn sec chico" data-a="llego">Llegó</button>' : '') + noLlego;
  if (tipo === 'app') acc = '<button class="btn" data-a="llego">Llegó</button>' + noLlego;
  if (tipo === 'prep' && p.canal === 'drive' && p.estado === 'nuevo') acc = '<button class="btn mal chico" data-a="cancelar">Cancelar</button>';
  if (tipo === 'hecho') acc = '<button class="btn sec chico" data-a="regresar">Deshacer</button>';
  const al = tipo === 'hecho' ? null : alertaDe(p);
  return `<article class="ped ${p.canal} ${p.estado === 'listo' ? 'listo' : ''} ${p.llego && p.estado === 'listo' ? 'llego' : ''} ${alertaClase(al)}" data-id="${p.id}">${alertaHTML(al)}<div class="cab"><span class="fo">${folioDe(p)}</span>${canalHTML(p)}</div>
    <div class="quien">${esc(nombreDe(p))}</div>${llego}${est}${cobra(p) && tipo !== 'hecho' ? `<span class="cobrar">Por cobrar ${pesos2(aCobrar(p))}</span>` : ''}
    <details><summary>Ver lo que lleva</summary>${lineasHTML(p.items)}</details>${acc ? `<div class="acc">${acc}</div>` : ''}</article>`;
}
function pintarEntregar() {
  const q = ($('eBusca').value || '').toLowerCase().replace('#', '').replace('v-', ''), ok = (p) => !q || String(p.folio) === q || (p.cliente + ' ' + p.auto + ' ' + p.recoge_por).toLowerCase().includes(q);
  const ps = V.ped.filter(ok), orden = (a, b) => (!!b.llego - !!a.llego) || (a.listo_en || a.recoge) - (b.listo_en || b.recoge);
  const listos = ps.filter((p) => p.estado === 'listo').sort(orden);
  const app = ps.filter((p) => p.canal === 'app' && !p.llego && ['nuevo', 'preparando'].includes(p.estado)).sort((a, b) => a.recoge - b.recoge);
  const prep = ps.filter((p) => ['nuevo', 'preparando'].includes(p.estado) && !(p.canal === 'app' && !p.llego)).sort(orden);
  const hechos = ps.filter((p) => p.estado === 'entregado').sort((a, b) => b.entregado_en - a.entregado_en).slice(0, 12);
  const vacio = (t) => `<div class="vacio">${t}</div>`, t = (xs, tipo) => xs.map((p) => ({ id: p.id, html: card(p, tipo) }));
  pintarVivo($('eListos'), t(listos, 'listo'), vacio('Nada empacado todavía. Suena la campana cuando preparación termine uno.'));
  pintarVivo($('eApp'), t(app, 'app'), vacio('Nadie de la app está por llegar.'));
  pintarVivo($('ePrep'), t(prep, 'prep'), vacio('Nada en preparación.'));
  pintarVivo($('eHechos'), t(hechos, 'hecho'), vacio('Todavía no se entrega nada hoy.'));
  $('nEnt').textContent = listos.length || '';
}
$('eBusca').addEventListener('input', pintarEntregar);
function hojaBahia(id) {
  $('hoja').innerHTML = `<h3>¿Dónde está?</h3><p>Preparación lo ve como prioridad y, si ya está empacado, se lo llevan.</p><div class="tgs"><button data-b="1">Bahía 1</button><button data-b="2">Bahía 2</button><button data-b="0">En la ventanilla</button></div><div style="margin-top:16px;text-align:right"><button class="btn sec" id="hCerrar">Cerrar</button></div>`;
  $('hoja').hidden = $('velo').hidden = false; const cerrar = () => { $('hoja').hidden = $('velo').hidden = true; };
  $('hCerrar').onclick = cerrar; $('velo').onclick = cerrar;
  $('hoja').onclick = (e) => { const b = e.target.closest('[data-b]'); if (b) { cerrar(); accion('llego', id, { bahia: +b.dataset.b }); } };
}
async function accion(a, id, extra = {}) {
  try {
    const r = await post('/api/cocina/' + a, { id, ...extra });
    const i = V.ped.findIndex((x) => x.id === id); if (i >= 0 && r.pedido) V.ped[i] = r.pedido; pintarEntregar();
    if (a === 'entregado') toast(`${folioDe(r.pedido)} entregado.`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 7000);
    if (a === 'llego') toast(`Listo: preparación ya sabe que ${folioDe(r.pedido)} llegó.`);
    if (a === 'cancelar') toast(`${folioDe(r.pedido)} cancelado.`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 7000);
    if (a === 'no_llego') toast(`${folioDe(r.pedido)} cerrado: no llegó.`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 9000);
  } catch (e) { toast(e.s === 409 ? 'Alguien más lo movió. Ya se actualizó.' : e.s === 403 ? 'No tienes permiso para esto.' : 'No se pudo: revisa el internet.'); cargar(); }
}
$('vEntregar').onclick = (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const id = b.closest('[data-id]').dataset.id;
  if (b.dataset.a === 'llego') return hojaBahia(id);
  if (b.dataset.a === 'entregar') { const p = V.ped.find((x) => x.id === id); if (p) hojaEntrega(p, (cobrado) => accion('entregado', id, cobrado ? { cobrado } : {})); return; }
  if (b.dataset.a === 'cancelar' && !confirm('¿Cancelar este pedido de la ventanilla?')) return;
  if (b.dataset.a === 'no_llego') { const p = V.ped.find((x) => x.id === id); if (!p || !confirmaNoLlego(p)) return; }
  b.disabled = true; accion(b.dataset.a, id);
};
$('tabs').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; V.tab = b.dataset.t; [...$('tabs').children].forEach((x) => x.classList.toggle('on', x === b)); $('vTomar').hidden = V.tab !== 'tomar'; $('vEntregar').hidden = V.tab !== 'entregar'; scrollTo(0, 0); };

addEventListener('load', () => setTimeout(() => entrar('Ventanilla', ['ventanilla', 'preparar', 'tablero'], (cambio) => { if (cambio) V.vistosListos = null; aplicar(self.AJUSTES_POTAJE || {}, EQ.suc); pintarMenu(); pintarTicket(); cargar(); if (!V.reloj) V.reloj = setInterval(() => { if (!document.hidden) cargar(); }, 3000); }), 50));
document.addEventListener('visibilitychange', () => { if (!document.hidden && EQ.yo) cargar(); });
