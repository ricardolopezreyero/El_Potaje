// RLR · El Potaje · tablero de preparación — Ricardo López Reyero
// Pensado para 1 a 5 personas al mismo tiempo, cada quien en su teléfono o en la tableta de la cocina:
// cada quien toma pedidos («Lo tomo» o «Tomar el siguiente»), confirma cada línea, cada extra y los cubiertos,
// y solo entonces se prende «Empacado y listo para entregar»: al comensal de la app le llega el aviso.
// Nadie puede tomar un pedido que ya tomó otra persona (lo decide el servidor). Si hay una sola persona, toma varios.
// Las columnas se pintan en vivo (vivo.js): lo nuevo entra con brillo, lo que avanza sale de lado, y el color avisa.
const P = { ped: [], turno: [], agotado: [], ahora: Date.now(), filtro: 'todos', col: 'cola', vistos: null, cargando: false, ventana: +(localStorage.ep_prep_ventana || 30), hechas: JSON.parse(localStorage.ep_prep_hechas || '{}') };
const guardaHechas = () => { const viejo = Date.now() - 864e5; for (const k in P.hechas) if (P.hechas[k].t < viejo) delete P.hechas[k]; localStorage.ep_prep_hechas = JSON.stringify(P.hechas); };
const CADA = 3000;

async function cargar() {
  if (P.cargando) return; P.cargando = true;
  try {
    const d = await api(`/api/cocina/pedidos?suc=${EQ.suc}&donde=preparar`);
    P.ped = d.pedidos.filter((p) => p.estado !== 'cancelado'); P.turno = d.turno; P.agotado = d.agotado; P.ahora = d.ahora;
    // campana: pedido nuevo en la cola que no se había visto
    const nuevos = P.ped.filter((p) => p.estado === 'nuevo').map((p) => p.id);
    if (P.vistos && nuevos.some((id) => !P.vistos.has(id))) campana(2);
    P.vistos = new Set([...(P.vistos || []), ...nuevos]);
    pintar(); $('stats').classList.remove('mal');
    vigilaLlegadas(d.pedidos); enLinea(true);
  } catch (e) { if (e.s === 401) location.reload(); else { $('stats').textContent = 'Sin conexión: reintentando…'; $('stats').classList.add('mal'); enLinea(false); } }
  P.cargando = false;
}

const yoSoy = (p) => p.prepara === EQ.yo.email;
const pasa = (p) => p.canal === 'drive' || p.llego || p.recoge <= Date.now() + P.ventana * 60e3;
// prioridad: quien ya llegó, luego quien está en la ventanilla, luego por hora de recogida
const prioridad = (a, b) => (!!b.llego - !!a.llego) || ((b.canal === 'drive') - (a.canal === 'drive')) || (a.llego && b.llego ? a.llego - b.llego : a.recoge - b.recoge);
const filtrar = (ps) => P.filtro === 'todos' ? ps : ps.filter((p) => p.canal === P.filtro);

function cuandoHTML(p) {
  const t = Date.now();
  if (p.canal === 'drive') return `<div class="cuando na">En la ventanilla · hace ${minTx(t - p.creado)}</div>`;
  if (p.llego) return `<div class="cuando rojo">Ya llegó${p.bahia ? ' · bahía ' + p.bahia : ''} · hace ${minTx(t - p.llego)}</div>`;
  const f = p.recoge - t;
  return f >= 0 ? `<div class="cuando">Pasa a las ${hm(p.recoge)} · en ${minTx(f)}</div>` : `<div class="cuando rojo">Su hora era ${hm(p.recoge)} · hace ${minTx(f)}</div>`;
}
function notasHTML(p) {
  const n = [], ex = confirmables(p).filter((x) => x.extra && x.k !== 'cubiertos');
  if (ex.length) n.push(`<span class="co">Extras: ${ex.map((x) => (x.n > 1 ? x.n + '× ' : '') + esc(x.t.replace(' extra', ''))).join(', ')}</span>`);
  if (p.cubiertos) n.push('<span class="co">Con cubiertos</span>');
  if (p.nivel) n.push('<span>' + esc(p.nivel) + '</span>');
  if (p.notas) n.push('<span class="co">Nota: ' + esc(p.notas) + '</span>');
  if (p.factura) n.push('<span>Factura</span>');
  if (porCobrar(p)) n.push('<span class="cobrar">Por cobrar ' + pesos2(aCobrar(p)) + '</span>');
  return n.length ? `<div class="notas">${n.join('')}</div>` : '';
}
// la lista para confirmar al empacar: los extras y los cubiertos piden «Confirmar»
function confirmarHTML(p, h) {
  return '<ul class="conf">' + confirmables(p).map((x) => `<li class="${x.extra ? 'extra' : ''} ${h[x.k] ? 'ok' : ''}" data-ln="${esc(x.k)}"><span class="cb">${h[x.k] ? '✓' : ''}</span><b>${x.n}×</b><span class="t">${x.col ? `<i class="sab" style="background:${x.col}"></i> ` : ''}${esc(x.t)}${x.de ? `<small>para ${esc(x.de)}</small>` : ''}</span>${x.extra ? `<em>${h[x.k] ? '✓ CONFIRMADO' : 'CONFIRMAR'}</em>` : ''}</li>`).join('') + '</ul>';
}

function tarjeta(p, modo) {
  const al = alertaDe(p), cl = `ped ${p.canal} ${alertaClase(al)}`;
  const cab = `${alertaHTML(al)}<div class="cab"><span class="fo">${folioDe(p)}</span>${canalHTML(p)}</div><div class="quien">${esc(nombreDe(p))}</div>`;
  if (modo === 'cola') return `<article class="${cl}" data-id="${p.id}">${cab}${cuandoHTML(p)}${lineasHTML(p.items)}${notasHTML(p)}
    <div class="acc"><button class="btn" data-a="tomar">Lo tomo</button>${puedeNoLlego(p) ? '<button class="btn mal chico" data-a="no_llego">No llegó</button>' : ''}</div></article>`;
  if (modo === 'tarde') return `<article class="${cl}" data-id="${p.id}">${cab}${cuandoHTML(p)}${lineasHTML(p.items)}
    <div class="acc"><button class="btn sec" data-a="tomar">Adelantarlo</button></div></article>`;
  if (modo === 'mio') {
    const h = (P.hechas[p.id] || {}).l || {}, cs = confirmables(p), n = cs.filter((x) => h[x.k]).length, todo = n === cs.length;
    return `<article class="${cl} mio" data-id="${p.id}">${cab}${cuandoHTML(p)}
    <div class="tiene"><i>✓</i>Lo estás preparando tú · desde hace ${minTx(Date.now() - p.tomado)}</div>
    ${confirmarHTML(p, h)}<div class="prog"><i style="width:${cs.length ? n / cs.length * 100 : 0}%"></i></div>${porCobrar(p) ? `<div class="notas"><span class="cobrar">Por cobrar ${pesos2(aCobrar(p))}</span></div>` : ''}
    <div class="acc"><button class="btn na" data-a="listo" ${todo ? '' : 'disabled'}>${todo ? 'Empacado y listo para entregar' : `Confirma todo para empacar · ${n} de ${cs.length}`}</button><button class="btn sec chico" data-a="soltar">Soltar</button></div></article>`;
  }
  if (modo === 'otro') return `<article class="${cl} otro" data-id="${p.id}">${cab}
    <div class="tiene"><i>${esc((p.prepara_nombre || '?')[0])}</i>Lo tiene ${esc(p.prepara_nombre || 'alguien')} · hace ${minTx(Date.now() - p.tomado)}</div>${lineasHTML(p.items)}
    ${EQ.yo.permisos.includes('tablero') ? '<div class="acc"><button class="btn sec chico" data-a="soltar">Regresar a la cola</button></div>' : ''}</article>`;
  // empacado y listo
  return `<article class="${cl} ${p.llego ? 'llego' : ''}" data-id="${p.id}">${cab}${p.llego || p.canal === 'drive' ? '' : cuandoHTML(p)}
    <div class="tiene"><i>${esc((p.prepara_nombre || '?')[0])}</i>Lo empacó ${esc(p.prepara_nombre || '')} a las ${hm(p.listo_en)}${p.canal === 'app' ? ' · ya se le avisó' : ''}</div>${notasHTML(p)}
    <div class="acc"><button class="btn ok" data-a="entregar">Entregar</button><button class="btn sec chico" data-a="regresar">Regresar</button>${puedeNoLlego(p) ? '<button class="btn mal chico" data-a="no_llego">No llegó</button>' : ''}</div></article>`;
}

function pintar() {
  const ps = P.ped, nuevos = ps.filter((p) => p.estado === 'nuevo');
  const cola = filtrar(nuevos.filter(pasa)).sort(prioridad), tarde = filtrar(nuevos.filter((p) => !pasa(p))).sort((a, b) => a.recoge - b.recoge);
  const prep = ps.filter((p) => p.estado === 'preparando'), mios = filtrar(prep.filter(yoSoy)).sort(prioridad), otros = filtrar(prep.filter((p) => !yoSoy(p))).sort(prioridad);
  const listos = filtrar(ps.filter((p) => p.estado === 'listo')).sort(prioridad);
  const t = (xs, modo) => xs.map((p) => ({ id: p.id, html: tarjeta(p, modo) }));
  pintarVivo($('cola'), t(cola, 'cola'), `<div class="vacio"><b>☕</b>No hay pedidos en cola.${tarde.length ? ' Abajo están los que pasan más tarde.' : ''}</div>`);
  $('tardeBox').hidden = !tarde.length; $('tardeTit').textContent = `Más tarde hoy (${tarde.length}) · entran a la cola ${P.ventana} min antes de su hora ▾`;
  pintarVivo($('tarde'), t(tarde, 'tarde'));
  pintarVivo($('prep'), [...t(mios, 'mio'), ...t(otros, 'otro')], '<div class="vacio"><b>🫕</b>Nadie está preparando. Toma uno de la cola.</div>');
  pintarVivo($('listo'), t(listos, 'listo'), '<div class="vacio"><b>🛍️</b>Aquí aparecen los pedidos empacados hasta que se entregan.</div>');
  $('bSig').disabled = !nuevos.length; $('bSig').textContent = cola.length ? `Tomar el siguiente (${folioDe(cola[0])})` : nuevos.length ? 'Adelantar el siguiente' : 'No hay pedidos por tomar';
  [['Cola', cola.length], ['Prep', mios.length + otros.length], ['Listo', listos.length]].forEach(([k, n]) => { $('n' + k).textContent = n; $('tn' + k).textContent = n; });
  // las pestañas del teléfono también avisan si algo urge
  const urge = (xs) => xs.some((p) => { const a = alertaDe(p); return a && a.n !== 'ambar'; });
  $('tnCola').classList.toggle('urge', urge(cola)); $('tnPrep').classList.toggle('urge', urge([...mios, ...otros])); $('tnListo').classList.toggle('urge', urge(listos));
  // cuánto falta por hacer (cola + lo que se está preparando), para que una sola persona arme por tandas
  const ph = porHacer([...cola, ...prep]);
  $('porHacer').innerHTML = ph.length ? ph.map((x) => `<span class="ph">${x.col ? `<i style="background:${x.col}"></i>` : ''}${esc(x.t)} <b>${x.v}</b></span>`).join(' ') : '<span class="ph">Nada pendiente</span>';
  // el día: cuántos empacó cada quien y en cuánto tiempo
  const hoy = ps.filter((p) => p.listo_en && p.tomado && p.listo_en > Date.now() - 18 * 36e5), por = {};
  hoy.forEach((p) => { por[p.prepara_nombre] = (por[p.prepara_nombre] || 0) + 1; });
  const prom = hoy.length ? hoy.reduce((a, p) => a + (p.listo_en - p.tomado), 0) / hoy.length : 0;
  $('stats').innerHTML = `<i class="punto"></i>En vivo · ${hoy.length ? `hoy <b>${hoy.length}</b> empacados · ${Object.entries(por).map(([n, c]) => esc(n) + ' ' + c).join(' · ')} · <b>${minTx(prom)}</b> en promedio` : 'cada 3 segundos'}`;
  $('turno').innerHTML = turnoHTML(P.turno);
  $('bAgot').hidden = !EQ.yo.permisos.includes('disponible'); $('bAgot').textContent = P.agotado.length ? `Se acabó (${P.agotado.length})` : 'Se acabó…';
}

// ── acciones ──
async function accion(a, id, extra = {}) {
  try {
    const r = await post('/api/cocina/' + a, { id, suc: EQ.suc, ...extra });
    if (r.pedido) { const i = P.ped.findIndex((x) => x.id === r.pedido.id); if (i >= 0) P.ped[i] = r.pedido; else P.ped.push(r.pedido); }
    pintar();
    if (a === 'tomar' || a === 'siguiente') { toast(`Tomaste ${folioDe(r.pedido)}. Confirma cada línea mientras lo armas.`); if (innerWidth <= 900) cambiarCol('prep'); }
    if (a === 'listo') toast(`${folioDe(r.pedido)} empacado y listo.${r.pedido.canal === 'app' ? ' Ya se le avisó.' : ''}`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 7000);
    if (a === 'entregado') toast(`${folioDe(r.pedido)} entregado.`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 7000);
    if (a === 'soltar') toast(`${folioDe(r.pedido)} regresó a la cola.`);
    if (a === 'no_llego') { P.ped = P.ped.filter((x) => x.id !== id); pintar(); toast(`${folioDe(r.pedido)} cerrado: no llegó.`, [{ l: 'Deshacer', fn: () => accion('regresar', id) }], 9000); }
  } catch (e) {
    if (e.s === 409 && e.d && e.d.pedido && e.d.pedido.prepara_nombre && a === 'tomar') toast(`Ya lo tomó ${e.d.pedido.prepara_nombre}.`);
    else if (e.s === 404 && a === 'siguiente') toast('No hay pedidos por tomar.');
    else if (e.s === 409) toast('Alguien más lo movió. Ya se actualizó.');
    else if (e.s === 403) toast('No tienes permiso para esto. Pídelo a una de las dueñas.');
    else toast('No se pudo: revisa el internet.');
    cargar();
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b) {
    const art = b.closest('[data-id]'), id = art && art.dataset.id;
    if (b.dataset.a === 'entregar') { const p = P.ped.find((x) => x.id === id); if (p) hojaEntrega(p, (cobrado) => accion('entregado', id, cobrado ? { cobrado } : {})); return; }
    if (b.dataset.a === 'no_llego') { const p = P.ped.find((x) => x.id === id); if (!p || !confirmaNoLlego(p)) return; }
    b.disabled = true; accion(b.dataset.a, id); return;
  }
  const ln = e.target.closest('[data-ln]'); if (ln) { const id = ln.closest('[data-id]').dataset.id, h = P.hechas[id] = P.hechas[id] || { t: Date.now(), l: {} }; h.l[ln.dataset.ln] = !h.l[ln.dataset.ln]; guardaHechas(); pintar(); }
});
$('bSig').onclick = () => { $('bSig').disabled = true; accion('siguiente'); };
$('fil').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; P.filtro = b.dataset.f; [...$('fil').children].forEach((x) => x.classList.toggle('on', x === b)); pintar(); };
function cambiarCol(c) { P.col = c; [...$('tabs').children].forEach((x) => x.classList.toggle('on', x.dataset.c === c)); document.querySelectorAll('.col').forEach((x) => x.classList.toggle('on', x.dataset.col === c)); scrollTo(0, 0); }
$('tabs').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) cambiarCol(b.dataset.c); };
$('bAgot').onclick = () => hojaAgotados(P.agotado, (ids) => { P.agotado = ids; pintar(); });

addEventListener('load', () => setTimeout(() => entrar('Preparación', ['preparar', 'tablero'], (cambio) => { if (cambio) { P.vistos = null; ['cola', 'tarde', 'prep', 'listo'].forEach((k) => { $(k).innerHTML = ''; $(k)._vivo = false; }); } cargar(); if (!P.reloj) P.reloj = setInterval(() => { if (!document.hidden) cargar(); }, CADA); }), 50));
document.addEventListener('visibilitychange', () => { if (!document.hidden && EQ.yo) cargar(); });
