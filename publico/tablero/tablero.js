// RLR · El Potaje · tablero de las dueñas — Ricardo López Reyero
// Entra con el login de la casa; el servidor revisa que el correo sea de una dueña (secreto DUENAS + los que se agregan en Equipo).
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pesos = (v) => '$' + Math.round(v).toLocaleString('es-MX');
const num = (v, d = 0) => (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: d });
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const D = 864e5;
const d0 = (off = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + off); return d.getTime(); };
const inicio = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const hm = (t) => { const d = new Date(t), h = d.getHours(), m = d.getMinutes(); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
const nomDia = (off) => off === 0 ? 'HOY' : off === 1 ? 'MAÑANA' : DIAS[new Date(d0(off)).getDay()].toUpperCase();
const fechaC = (off) => { const d = new Date(d0(off)); return d.getDate() + ' ' + MES[d.getMonth()]; };
const abierto = (t) => { const d = new Date(t); return HORARIO.dias.includes(d.getDay()) && !HORARIO.cerrado.includes(String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); };
const ESTADO = { nuevo: 'EN COLA', preparando: 'PREPARANDO', listo: 'EMPACADO Y LISTO', entregado: 'ENTREGADO' };
const SIG = { nuevo: ['preparando', 'Empezar'], preparando: ['listo', 'Empacado y listo'], listo: ['entregado', 'Entregado'] };

const T = { pase: '', yo: null, ped: [], ej: [], aj: null, vista: 'hoy', pDia: 0, dDia: 0, colchon: +(localStorage.ep_colchon || 10), hor: +(localStorage.ep_hor || 7), suc: localStorage.ep_suc || '', sonido: localStorage.ep_sonido === '1', vistos: null, usarEj: null };
const toast = (t) => { const e = $('toast'); e.textContent = t; e.classList.add('si'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('si'), 3200); };
const api = async (ruta, op = {}) => { const r = await fetch(ruta, { ...op, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + T.pase, ...(op.headers || {}) } }); const d = await r.json().catch(() => ({})); if (r.status === 428) location.reload(); if (!r.ok) throw Object.assign(new Error(d.error || r.status), { s: r.status, d }); return d; };

// ═══ Entrar ═══
function pantallaEntrar(tx, otra) {
  $('vApp').hidden = true; $('vEntrar').hidden = false; $('eTx').innerHTML = tx;
  $('bEntrar').textContent = otra ? 'Entrar con otra cuenta' : 'Entrar con Google';
  $('bEntrar').onclick = () => window.LoginCT ? LoginCT.entrar(!!otra) : toast('Sin conexión con el login.');
}
async function arrancar() {
  const L = window.LoginCT; T.pase = L && L.pase ? L.pase() || '' : '';
  if (!T.pase) { pantallaEntrar('Pedidos en vivo, cuánto producir y qué comprar. Entra con tu cuenta de Google.'); if (L && L.al) L.al((q) => { if (q && !T.yo) arrancar(); }); return; }
  try { T.yo = await api('/api/tablero/yo'); } catch (e) { if (e.s === 401) return pantallaEntrar('Tu sesión venció. Entra otra vez con Google.'); return pantallaEntrar('No se pudo conectar. Revisa tu internet y recarga.'); }
  if (!T.yo.duena) {
    const ir = [T.yo.permisos.includes('preparar') ? '<a class="btn" href="/preparar/" style="margin:4px">Abrir preparación</a>' : '', T.yo.permisos.includes('ventanilla') ? '<a class="btn" href="/ventanilla/" style="margin:4px">Abrir ventanilla</a>' : ''].join('');
    return pantallaEntrar(ir ? `<b>${esc(T.yo.email)}</b> entra a preparación o ventanilla, no al tablero de las dueñas.<br><br>${ir}` : `<b>${esc(T.yo.email)}</b> todavía no tiene acceso al tablero. Pide a una de las dueñas que te agregue en «Usuarios», o entra con otra cuenta.`, true);
  }
  if (window.Filosofia && !T.leyo) return Filosofia.exigir({ yo: T.yo, enviar: (v) => api('/api/equipo/filosofia', { method: 'POST', body: JSON.stringify({ v }) }), alTerminar: () => { T.leyo = true; arrancar(); } });
  const P_ = T.yo.permisos || []; [['precios', 'precios'], ['menu', 'disponible'], ['equipo', 'usuarios']].forEach(([v, perm]) => { const b = document.querySelector(`#nav [data-v="${v}"]`); if (b) b.hidden = !P_.includes(perm); });
  $('vEntrar').hidden = true; $('vApp').hidden = false;
  $('yo').innerHTML = T.yo.foto ? `<img src="${esc(T.yo.foto.replace(/=s\d+(-[a-z0-9]+)*$/i, '=s192-c'))}" alt="" referrerpolicy="no-referrer">` : esc((T.yo.nombre || T.yo.email || '?').replace(/^(ing|lic|dr|dra)\.?\s+/i, '')[0].toUpperCase());
  $('yo').title = T.yo.email; $('yoNom').textContent = T.yo.nombre || 'Dueña'; $('yoMail').textContent = T.yo.email;
  $('bSalir').onclick = () => { if (window.LoginCT && LoginCT.salir) LoginCT.salir(); location.reload(); };
  $('fSuc').innerHTML = '<option value="">Todas las sucursales</option>' + SUC.filter((s) => !s.off).map((s) => `<option value="${s.id}">${esc(s.nombre)}</option>`).join('');
  $('fSuc').value = T.suc;
  await Promise.all([cargarAjustes(), cargarPedidos(true)]);
  T.ej = historiaEjemplo(d0());
  const bh = location.hash && document.querySelector(`#nav [data-v="${location.hash.slice(1)}"]`); if (bh) bh.click(); else pintar();
  // en vivo: cada 5 s en Pedidos y Hoy; en las demás secciones, cada 30 s. Con la pestaña escondida no pide nada.
  let tic = 0;
  setInterval(() => { tic++; if (document.hidden) return; if (!['pedidos', 'hoy'].includes(T.vista) && tic % 6) return;
    cargarPedidos(false).then(() => { if (T.vista === 'pedidos') pintarPedidos(); else if (T.vista === 'hoy') pintarHoy(); }); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cargarPedidos(false).then(() => { if (T.vista === 'pedidos') pintarPedidos(); else if (T.vista === 'hoy') pintarHoy(); }); });
}
addEventListener('load', () => setTimeout(arrancar, 50));

// ═══ Datos ═══
async function cargarPedidos(todo) {
  const desde = todo ? d0(-56) : d0(-1), hasta = d0(17);
  let d; try { d = await api(`/api/tablero/pedidos?desde=${desde}&hasta=${hasta}`); } catch (e) { $('pAct').textContent = 'Sin conexión: reintentando…'; $('sEstado').textContent = 'Sin conexión: reintentando…'; $('sEstado').parentNode.classList.add('mal'); return; }
  const nuevos = d.pedidos;
  if (todo) T.ped = nuevos; else T.ped = T.ped.filter((p) => p.recoge < desde).concat(nuevos);
  // aviso de pedido nuevo
  const ids = new Set(T.ped.map((p) => p.id));
  if (T.vistos) { const llegaron = nuevos.filter((p) => !T.vistos.has(p.id)); if (llegaron.length) { llegaron.forEach((p) => p._nuevo = 1); if (T.sonido) campana(); toast(llegaron.length === 1 ? `Pedido nuevo #${llegaron[0].folio} · ${hm(llegaron[0].recoge)}` : `${llegaron.length} pedidos nuevos`); } }
  T.vistos = ids;
  $('pAct').textContent = 'Actualizado ' + hm(Date.now()) + ' · en vivo, cada 5 segundos';
  $('sEstado').textContent = 'En vivo · ' + hm(Date.now()); $('sEstado').parentNode.classList.remove('mal');
}
async function cargarAjustes() {
  let d = {}; try { d = await api('/api/tablero/ajustes'); } catch (e) {}
  const b = JSON.parse(JSON.stringify(BASE)), a = d.ajustes || {};
  // lo guardado gana; lo nuevo de la base (un insumo que no existía) se agrega
  T.aj = { ...b, ...a, pieza: { ...b.pieza, ...(a.pieza || {}) }, sub: { ...b.sub, ...(a.sub || {}) }, ins: { ...b.ins, ...(a.ins || {}) }, prov: a.prov || {}, tengo: a.tengo || {} };
}
let guardaT = null;
function guardarAjustes() { $('rGuard') && ($('rGuard').textContent = 'Guardando…'); clearTimeout(guardaT); guardaT = setTimeout(async () => { try { await api('/api/tablero/ajustes', { method: 'PUT', body: JSON.stringify({ ajustes: T.aj }) }); $('rGuard') && ($('rGuard').textContent = 'Guardado ' + hm(Date.now())); } catch (e) { toast('No se guardó: revisa tu internet.'); } }, 700); }

const reales = () => T.ped.filter((p) => p.estado !== 'cancelado' && (!T.suc || p.suc === T.suc));
const diasReales = () => new Set(T.ped.filter((p) => p.recoge < d0()).map((p) => inicio(p.recoge))).size;
// historia: pedidos reales ya pasados y, mientras no haya 14 días, la historia de ejemplo
const usarEjemplo = () => T.usarEj === null ? diasReales() < 14 : T.usarEj;
const historia = () => { const r = reales().filter((p) => p.recoge < d0()); return usarEjemplo() ? r.concat(T.ej.filter((p) => !T.suc || p.suc === T.suc)) : r; };

function avisoEjemplo() {
  const n = diasReales(), on = usarEjemplo();
  $('avEj').hidden = !['producir', 'compras', 'historial'].includes(T.vista);
  $('avEjTx').innerHTML = on ? `<b>Con historia de ejemplo.</b> Hay ${n} día${n === 1 ? '' : 's'} de pedidos reales; hasta tener 14, «esperado», compras e historial usan 8 semanas de ejemplo con el volumen y el ticket del plan (hasta 148 pedidos al día, ≈ $230 por pedido). Los pedidos ya hechos sí son reales.` : `<b>Con tu historia real</b> (${n} días de pedidos).`;
  $('cEj').checked = on;
}
$('cEj').onchange = (e) => { T.usarEj = e.target.checked; pintar(); };

// ═══ Navegación ═══
$('nav').onclick = (e) => { const b = e.target.closest('[data-v]'); if (!b) return; T.vista = b.dataset.v; document.querySelectorAll('#nav button').forEach((x) => x.classList.toggle('on', x === b)); document.querySelectorAll('[data-vista]').forEach((s) => s.hidden = s.dataset.vista !== T.vista); $('tTit').textContent = b.querySelector('b').textContent; $('vApp').classList.remove('menu'); history.replaceState(null, '', '#' + T.vista); pintar(); scrollTo(0, 0); };
$('bMenu').onclick = () => $('vApp').classList.add('menu'); $('velo').onclick = () => $('vApp').classList.remove('menu');
$('fSuc').onchange = (e) => { T.suc = e.target.value; localStorage.ep_suc = T.suc; pintar(); };
function pintar() {
  avisoEjemplo();
  ({ hoy: pintarHoy, pedidos: pintarPedidos, producir: pintarProducir, compras: pintarCompras, precios: pintarPrecios, menu: pintarAgotado, clientes: pintarClientes, referidos: pintarReferidos, bot: () => window.pintarBot && pintarBot(), corte: pintarCorte, historial: pintarHistorial, recetas: pintarRecetas, ubicaciones: pintarUbicaciones, empaques: () => {}, equipo: pintarEquipo })[T.vista]();
}

// ═══ PEDIDOS ═══
function lineas(items) {
  const ids = Object.keys(items).filter((id) => reg(id) || CAT[id]), hijo = (id) => padreDe(id) && items[padreDe(id)];
  return ids.filter((id) => !hijo(id)).map((id) => `<li class="${/(^|_)res(_|$)/.test(id) ? 'res' : ''}"><b>${items[id]}×</b> ${esc(CAT[id].nombre)}</li>` +
    ids.filter((x) => padreDe(x) === id).map((x) => `<li class="h">+ ${items[x]}× ${esc(CAT[x].corto)}</li>`).join('')).join('');
}
function tarjeta(p) {
  const suc = (SUC.find((s) => s.id === p.suc) || {}).nombre || p.suc, sig = SIG[p.estado];
  const tags = [p.canal === 'drive' ? (p.pagado ? `<span class="tag ok">Pagó en ${esc(p.pago)}</span>` : '<span class="tag na">Cobra al entregar</span>') : p.pagado ? `<span class="tag ok">${p.pago === 'efectivo' || p.pago === 'tarjeta' ? 'Pagó en ' + esc(p.pago) : 'Pagado en la app'}</span>` : '<span class="tag na">Paga al recoger</span>', p.recoge_por ? `<span class="tag az">Recoge ${esc(p.recoge_por)}</span>` : '', p.factura ? '<span class="tag">Factura</span>' : '', p.cubiertos ? '<span class="tag">Con cubiertos</span>' : '', p.origen && p.origen.anuncio ? `<span class="tag">Anuncio ${esc(p.origen.anuncio)}</span>` : '', new Date(p.creado).toDateString() !== new Date(p.recoge).toDateString() ? '<span class="tag az">Programado</span>' : ''].join('');
  const al = window.alertaDe ? alertaDe(p) : null;
  return `<div class="ped ${p.llego && p.estado !== 'entregado' ? 'llego' : ''} ${al ? alertaClase(al) : ''}" data-id="${p.id}">${al ? alertaHTML(al) : ''}
    ${p.llego && p.estado !== 'entregado' ? `<div class="bah">🚗 ${p.canal === 'drive' ? 'EN LA VENTANILLA' : 'LLEGÓ · ' + (p.bahia ? 'BAHÍA ' + p.bahia : 'VENTANILLA')} · ${hm(p.llego)}</div>` : ''}
    <div class="t"><b>${hm(p.recoge)}</b><span>${p.canal === 'drive' ? 'V-' : '#'}${esc(p.folio)}</span><em>${pesos(p.total)}</em></div>
    <div class="q">${p.canal === 'drive' ? '<span class="tag dr">🚗 Drive-thru</span> ' + esc(p.auto || 'Ventanilla') : '<span class="tag ap">' + ({ web: '💬 Chat', whatsapp: '🟢 WhatsApp', correo: '✉️ Correo', agente: '🤖 Agente IA' }[p.via] || '📱 App') + '</span> ' + esc(p.cliente || 'Cliente') + (p.nivel ? ' <span class="tag ok">' + esc(p.nivel) + '</span>' : '')} · ${esc(suc)}</div>
    ${p.prepara_nombre ? `<div class="q" style="font-size:12.5px">${p.estado === 'preparando' ? 'Lo prepara' : 'Lo preparó'} <b>${esc(p.prepara_nombre)}</b>${p.listo_en && p.tomado ? ' · ' + Math.max(1, Math.round((p.listo_en - p.tomado) / 60000)) + ' min' : ''}</div>` : ''}
    <ul>${lineas(p.items)}</ul><div class="tags">${tags}</div>
    ${sig ? `<div class="acc"><button data-e="${sig[0]}">${sig[1]}</button>${p.estado === 'nuevo' ? '<button class="x" data-e="cancelado">Cancelar</button>' : ''}${p.canal === 'app' && !p.llego && ['nuevo', 'preparando', 'listo'].includes(p.estado) && Date.now() > p.recoge + 15 * 60e3 ? '<button class="x" data-e="cancelado" data-m="no_llego">No llegó</button>' : ''}</div>` : ''}
  </div>`;
}
function pintarPedidos() {
  const todos = reales(), del = (off) => todos.filter((p) => p.recoge >= d0(off) && p.recoge < d0(off + 1));
  $('pDias').innerHTML = Array.from({ length: 16 }, (_, off) => off).filter((off) => off === 0 || abierto(d0(off)) || del(off).length).map((off) => { const n = del(off).length; return `<button data-o="${off}" class="${off === T.pDia ? 'on' : ''}"><small>${nomDia(off)}</small><b>${fechaC(off)}</b><i>${n ? n + ' pedido' + (n > 1 ? 's' : '') : '—'}</i></button>`; }).join('');
  const ps = del(T.pDia).sort((a, b) => a.recoge - b.recoge);
  $('pTit').textContent = T.pDia === 0 ? 'Pedidos de hoy' : T.pDia === 1 ? 'Pedidos para mañana' : 'Pedidos del ' + DIAS[new Date(d0(T.pDia)).getDay()] + ' ' + fechaC(T.pDia);
  const venta = ps.reduce((a, p) => a + p.total, 0), porHacer = ps.filter((p) => p.estado === 'nuevo').length, conRes = ps.filter((p) => Object.keys(p.items).some((k) => /(^|_)res(_|$)/.test(k))).length;
  $('pKpis').innerHTML = `<div class="kpi"><b>${ps.length}</b><span>pedidos</span></div><div class="kpi na"><b>${porHacer}</b><span>en cola</span></div><div class="kpi"><b>${pesos(venta)}</b><span>venta</span></div><div class="kpi"><b>${ps.length ? pesos(venta / ps.length) : '—'}</b><span>ticket promedio</span></div><div class="kpi res"><b>${conRes}</b><span>llevan verdes de res</span></div>`;
  const nN = todos.filter((p) => p.estado === 'nuevo' && p.recoge >= d0() && p.recoge < d0(1)).length; $('nNuevos').hidden = !nN; $('nNuevos').textContent = nN;
  // lo que hay que tener para lo ya pedido de ese día
  const pr = aProduccion(ps.reduce((a, p) => sumar(a, unidadesDe(p.items)), {}), T.aj);
  const enc = PROD.filter((r) => r.g === 'Enchiladas' && pr[r.k]).map((r) => `<b>${num(pr[r.k])}</b> ${r.n.toLowerCase()}`);
  const otros = [['arroz', 'L de arroz'], ['frijoles', 'L de frijoles'], ['jamaica', 'L de jamaica'], ['limon', 'L de limón'], ['torta', 'tortas']].filter(([k]) => pr[k]).map(([k, t]) => `<b>${num(pr[k], 1)}</b> ${t}`);
  $('pTira').innerHTML = ps.length ? `Para lo ya pedido: ${enc.concat(otros).join(' · ')}. <a href="#producir" onclick="document.querySelector('#nav [data-v=producir]').click();return false">Ver cuánto producir →</a>` : 'Todavía no hay pedidos para este día. En cuanto alguien pida en la app, aparece aquí.';
  const cols = ['nuevo', 'preparando', 'listo', 'entregado'];
  // columnas en vivo: se arman una vez y luego solo entra, sale o cambia la tarjeta que se movió
  if (!$('kanban')._cols) { $('kanban').innerHTML = cols.map((c) => `<div class="col"><h3><span>${ESTADO[c]}</span><span id="kn_${c}">0</span></h3><div id="kc_${c}"></div></div>`).join(''); $('kanban')._cols = true; }
  cols.forEach((c) => { const xs = ps.filter((p) => p.estado === c); if (c === 'entregado') xs.sort((a, b) => (b.entregado_en || 0) - (a.entregado_en || 0)); $('kn_' + c).textContent = xs.length; pintarVivo($('kc_' + c), xs.map((p) => ({ id: p.id, html: tarjeta(p) })), '<div class="vacio">—</div>'); });
  ps.forEach((p) => delete p._nuevo);
  $('bSonido').textContent = T.sonido ? '🔔 Suena con cada pedido nuevo' : '🔕 Sonar con cada pedido nuevo';
}
$('pDias').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; T.pDia = +b.dataset.o; $('kanban')._cols = false; pintarPedidos(); };
$('kanban').onclick = async (e) => {
  const b = e.target.closest('[data-e]'); if (!b) return; const id = b.closest('.ped').dataset.id, p = T.ped.find((x) => x.id === id); if (!p) return;
  const motivo = b.dataset.m || '';
  if (b.dataset.e === 'cancelado' && !confirm(motivo === 'no_llego' ? `¿Cerrar el pedido #${p.folio} porque no llegó? No cuenta como venta y, si usó saldo, se le regresa.` : `¿Cancelar el pedido #${p.folio}?`)) return;
  const antes = p.estado; p.estado = b.dataset.e; pintarPedidos();
  try { const r = await api('/api/tablero/estado', { method: 'POST', body: JSON.stringify({ id, estado: p.estado, de: antes, motivo }) }); if (r.pedido) Object.assign(p, r.pedido); pintarPedidos(); }
  catch (er) {
    if (er.s === 409 && er.d && er.d.pedido) { Object.assign(p, er.d.pedido); pintarPedidos(); toast(`Alguien más ya lo movió: ahora está en «${(ESTADO[p.estado] || p.estado).toLowerCase()}».`); }
    else { p.estado = antes; pintarPedidos(); toast('No se guardó el cambio: revisa tu internet.'); }
  }
};
$('bSonido').onclick = () => { T.sonido = !T.sonido; localStorage.ep_sonido = T.sonido ? '1' : '0'; if (T.sonido) campana(); pintarPedidos(); };
let ctxA = null;
function campana() { try { ctxA = ctxA || new (window.AudioContext || window.webkitAudioContext)(); [0, .18].forEach((t, i) => { const o = ctxA.createOscillator(), g = ctxA.createGain(); o.frequency.value = i ? 1320 : 880; g.gain.setValueAtTime(.0001, ctxA.currentTime + t); g.gain.exponentialRampToValueAtTime(.25, ctxA.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, ctxA.currentTime + t + .35); o.connect(g).connect(ctxA.destination); o.start(ctxA.currentTime + t); o.stop(ctxA.currentTime + t + .4); }); } catch (e) {} }

// ═══ CUÁNTO PRODUCIR ═══
// esperado = promedio de los últimos cuatro días iguales con servicio; producir = el mayor entre lo ya pedido y lo esperado, más el colchón
function pronostico(off) {
  const dia = d0(off), dow = new Date(dia).getDay(), h = historia();
  const prev = []; for (let k = 1; prev.length < 4 && k <= 9; k++) { const t = inicio(dia - k * 7 * D + 12 * 36e5); if (t < d0() && abierto(t)) prev.push(t); }
  const deDia = (t) => h.filter((p) => p.recoge >= t && p.recoge < t + D);
  const usados = prev.filter((t) => deDia(t).length);
  const esp = {}, espN = { n: 0, comida: {}, cena: {} };
  usados.forEach((t) => { const ps = deDia(t); espN.n += ps.length; ps.forEach((p) => { const u = unidadesDe(p.items); sumar(esp, u, 1 / usados.length); sumar(new Date(p.recoge).getHours() < 17 ? espN.comida : espN.cena, u, 1 / usados.length); }); });
  const ya = reales().filter((p) => p.recoge >= dia && p.recoge < dia + D).reduce((a, p) => sumar(a, unidadesDe(p.items)), {});
  const yaN = reales().filter((p) => p.recoge >= dia && p.recoge < dia + D).length;
  const pYa = aProduccion(ya, T.aj), pEsp = aProduccion(esp, T.aj), pCo = aProduccion(espN.comida, T.aj), pCe = aProduccion(espN.cena, T.aj), c = 1 + T.colchon / 100, prod = {}, comida = {}, cena = {};
  for (const k in pYa) { prod[k] = Math.max(pYa[k] || 0, pEsp[k] || 0) * c; const tot = (pCo[k] || 0) + (pCe[k] || 0), f = tot ? (pCo[k] || 0) / tot : 0.55; comida[k] = prod[k] * f; cena[k] = prod[k] - comida[k]; }
  return { dia, dow, abierto: abierto(dia), ya: pYa, esp: pEsp, prod, comida, cena, yaN, espN: usados.length ? espN.n / usados.length : 0, usados: usados.length };
}
const fmtU = (v, u) => u === 'pz' ? num(Math.ceil(v - 1e-9)) : num(v, v < 10 ? 2 : 1);
function pintarProducir() {
  $('segColchon').innerHTML = [0, 5, 10, 15, 20].map((v) => `<button data-c="${v}" class="${v === T.colchon ? 'on' : ''}">${v} %</button>`).join('');
  $('dDias').innerHTML = Array.from({ length: 8 }, (_, off) => off).filter((off) => abierto(d0(off))).map((off) => `<button data-o="${off}" class="${off === T.dDia ? 'on' : ''}"><small>${nomDia(off)}</small><b>${fechaC(off)}</b></button>`).join('');
  if (!abierto(d0(T.dDia))) T.dDia = +($('dDias').querySelector('button') || { dataset: { o: 0 } }).dataset.o;
  document.querySelectorAll('#dDias button').forEach((b) => b.classList.toggle('on', +b.dataset.o === T.dDia));
  const f = pronostico(T.dDia), nomD = T.dDia === 0 ? 'hoy' : T.dDia === 1 ? 'mañana' : 'el ' + DIAS[f.dow] + ' ' + fechaC(T.dDia);
  $('dNota').textContent = `Esperado: promedio de ${f.usados} ${DIAS[f.dow]}${f.usados === 1 ? '' : (DIAS[f.dow].endsWith('s') ? '' : 's')} anteriores.`;
  const enc = (o) => (o.enc_rojas || 0) + (o.enc_verdes || 0) + (o.enc_res || 0) + (o.enc_ento || 0);
  $('dKpis').innerHTML = `<div class="kpi"><b>${f.yaN}</b><span>pedidos ya hechos para ${nomD}</span></div><div class="kpi"><b>${num(f.espN)}</b><span>pedidos esperados (promedio)</span></div><div class="kpi na"><b>${num(Math.ceil(enc(f.prod)))}</b><span>enchiladas a producir (${num(Math.ceil(enc(f.prod) / 8))} charolas de 8)</span></div><div class="kpi res"><b>${num(Math.ceil(f.prod.enc_res || 0))}</b><span>de res · ${num(f.prod.res || 0, 1)} kg de res cocida</span></div>`;
  $('dTit').textContent = 'Producción para ' + nomD;
  $('dSub').textContent = `Ya pedido + esperado, con ${T.colchon} % de colchón. «Comida» y «Cena» reparten lo de producir según cómo se pide a cada hora (comida 1 a 5 pm, cena 5 a 9 pm), para hacer dos tandas.`;
  let g = '';
  $('tProd').innerHTML = '<tr><th>Qué</th><th>Ya pedido</th><th>Esperado</th><th>Producir</th><th>Para comida</th><th>Para cena</th></tr>' + PROD.map((r) => { const fila = (g !== r.g ? `<tr class="grupo"><td colspan="6">${r.g.toUpperCase()}</td></tr>` : ''); g = r.g; return fila + `<tr><td>${r.res ? '🥩 ' : ''}${r.n}</td><td>${fmtU(f.ya[r.k] || 0, r.u)}</td><td>${fmtU(f.esp[r.k] || 0, r.u)}</td><td class="fuerte">${fmtU(f.prod[r.k] || 0, r.u)} <span class="pq">${r.u}${r.g === 'Enchiladas' ? ' · ' + num(Math.ceil((f.prod[r.k] || 0) / 8)) + ' charolas' : ''}</span></td><td>${fmtU(f.comida[r.k] || 0, r.u)}</td><td>${fmtU(f.cena[r.k] || 0, r.u)}</td></tr>`; }).join('');
  const sem = Array.from({ length: 8 }, (_, o) => o).filter((o) => abierto(d0(o))).slice(0, 7).map(pronostico);
  $('tSemana').innerHTML = `<tr><th>Qué</th>${sem.map((s) => `<th>${nomDia(Math.round((s.dia - d0()) / D))}<br>${fechaC(Math.round((s.dia - d0()) / D))}</th>`).join('')}<th>Total</th></tr>` + PROD.filter((r) => r.g !== 'Para servir').map((r) => `<tr><td>${r.res ? '🥩 ' : ''}${r.n} <span class="pq">${r.u}</span></td>${sem.map((s) => `<td>${fmtU(s.prod[r.k] || 0, r.u)}</td>`).join('')}<td class="fuerte">${fmtU(sem.reduce((a, s) => a + (s.prod[r.k] || 0), 0), r.u)}</td></tr>`).join('');
}
$('dDias').onclick = (e) => { const b = e.target.closest('[data-o]'); if (!b) return; T.dDia = +b.dataset.o; pintarProducir(); };
$('segColchon').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; T.colchon = +b.dataset.c; localStorage.ep_colchon = T.colchon; pintarProducir(); };

// ═══ COMPRAS ═══
const HOR = [[1, 'Mañana'], [3, '3 días'], [7, 'Una semana'], [14, 'Dos semanas']];
function necesidad() {
  const tot = {}, dias = [];
  for (let o = 1; dias.length < T.hor && o <= 30; o++) if (abierto(d0(o))) { dias.push(o); sumar(tot, pronostico(o).prod); }
  return { ins: aInsumos(tot, T.aj), dias };
}
const redondea = (q, u) => u === 'pz' ? Math.ceil(q - 1e-9) : Math.ceil(q * 10 - 1e-9) / 10;
function pintarCompras() {
  $('segHor').innerHTML = HOR.map(([v, t]) => `<button data-h="${v}" class="${v === T.hor ? 'on' : ''}">${t}</button>`).join('');
  const { ins, dias } = necesidad(), I = T.aj.ins; let total = 0, g = '';
  const ids = Object.keys(I).filter((k) => ins[k]).sort((a, b) => (I[a].g > I[b].g ? 1 : I[a].g < I[b].g ? -1 : 0));
  const filas = ids.map((k) => { const x = I[k], tengo = +T.aj.tengo[k] || 0, comprar = Math.max(0, redondea(ins[k] - tengo, x.u)), costo = comprar * (+x.p || 0); total += costo;
    const gr = g !== x.g ? `<tr class="grupo"><td colspan="7">${x.g.toUpperCase()}</td></tr>` : ''; g = x.g;
    return gr + `<tr><td>${esc(x.n)}</td><td>${num(ins[k], x.u === 'pz' ? 0 : 2)} <span class="pq">${x.u}</span></td><td><input type="number" min="0" step="any" data-t="${k}" value="${T.aj.tengo[k] ?? ''}" placeholder="0"></td><td class="${comprar ? 'na' : ''}">${comprar ? num(comprar, 1) + ' ' + x.u : 'Alcanza'}</td><td>${pesos(+x.p || 0)}/${x.u}</td><td>${comprar ? pesos(costo) : '—'}</td><td>${esc(T.aj.prov[k] || '—')}</td></tr>`; }).join('');
  $('tCompras').innerHTML = '<tr><th>Insumo</th><th>Necesito</th><th>Tengo</th><th>Comprar</th><th>Precio</th><th>Costo</th><th>Proveedor</th></tr>' + filas;
  const prim = dias[0], ult = dias[dias.length - 1];
  $('cKpis').innerHTML = `<div class="kpi"><b>${dias.length}</b><span>días de servicio: ${prim !== undefined ? DIAS[new Date(d0(prim)).getDay()] + ' ' + fechaC(prim) + (dias.length > 1 ? ' a ' + DIAS[new Date(d0(ult)).getDay()] + ' ' + fechaC(ult) : '') : '—'}</span></div><div class="kpi na"><b>${pesos(total)}</b><span>costo estimado de la compra</span></div><div class="kpi"><b>${num(ins.falda || 0, 1)} kg</b><span>de falda para las verdes de res</span></div><div class="kpi"><b>${num(T.aj.merma)} %</b><span>de merma incluida</span></div>`;
  T._lista = ids.map((k) => { const x = I[k], c = Math.max(0, redondea(ins[k] - (+T.aj.tengo[k] || 0), x.u)); return c ? { p: T.aj.prov[k] || 'Sin proveedor', t: `${num(c, 1)} ${x.u} de ${x.n.toLowerCase()}` } : null; }).filter(Boolean);
}
$('segHor').onclick = (e) => { const b = e.target.closest('[data-h]'); if (!b) return; T.hor = +b.dataset.h; localStorage.ep_hor = T.hor; pintarCompras(); };
$('tCompras').addEventListener('change', (e) => { const i = e.target.closest('[data-t]'); if (!i) return; const v = i.value === '' ? undefined : Math.max(0, +i.value); if (v === undefined) delete T.aj.tengo[i.dataset.t]; else T.aj.tengo[i.dataset.t] = v; guardarAjustes(); requestAnimationFrame(pintarCompras); });
$('bCopiar').onclick = () => {
  const por = {}; (T._lista || []).forEach((x) => (por[x.p] = por[x.p] || []).push(x.t));
  const txt = `Compras El Potaje · ${HOR.find((h) => h[0] === T.hor)[1].toLowerCase()}\n\n` + Object.keys(por).map((p) => `*${p}*\n` + por[p].map((t) => '• ' + t).join('\n')).join('\n\n');
  navigator.clipboard.writeText(txt).then(() => toast('Lista copiada: pégala en WhatsApp.'), () => toast('No se pudo copiar.'));
};

// ═══ HISTORIAL ═══
let graf = null;
function pintarHistorial() {
  const h = historia(), dias = []; for (let o = -56; o < 0; o++) if (abierto(d0(o))) dias.push(o);
  const por = dias.map((o) => { const ps = h.filter((p) => p.recoge >= d0(o) && p.recoge < d0(o + 1)); return { o, n: ps.length, v: ps.reduce((a, p) => a + p.total, 0) }; });
  const ult = h.filter((p) => p.recoge >= d0(-28)), sem = h.filter((p) => p.recoge >= d0(-7));
  const venta = ult.reduce((a, p) => a + p.total, 0), dAb = dias.filter((o) => o >= -28).length || 1;
  const u = ult.reduce((a, p) => sumar(a, unidadesDe(p.items)), {}), verdesT = (u.enc_verdes || 0) + (u.enc_res || 0);
  const esRes = (p) => Object.keys(p.items).some((k) => /(^|_)res(_|$)/.test(k)), cr = ult.filter(esRes), sr = ult.filter((p) => !esRes(p));
  const tk = (xs) => xs.length ? xs.reduce((a, p) => a + p.total, 0) / xs.length : 0;
  $('hKpis').innerHTML = `<div class="kpi"><b>${num(ult.length / dAb)}</b><span>pedidos al día (4 semanas)</span></div><div class="kpi"><b>${pesos(tk(ult))}</b><span>ticket promedio</span></div><div class="kpi"><b>${pesos(sem.reduce((a, p) => a + p.total, 0))}</b><span>venta de los últimos 7 días</span></div><div class="kpi res"><b>${verdesT ? num((u.enc_res || 0) / verdesT * 100) : 0} %</b><span>de las verdes se pidieron de res</span></div><div class="kpi res"><b>${pesos(tk(cr))}</b><span>ticket con res · sin res ${pesos(tk(sr))}</span></div>`;
  if (window.Chart) {
    const lab = por.map((x) => { const d = new Date(d0(x.o)); return d.getDate() + ' ' + MES[d.getMonth()]; });
    if (graf) graf.destroy();
    graf = new Chart($('gDias'), { data: { labels: lab, datasets: [{ type: 'bar', label: 'Pedidos', data: por.map((x) => x.n), backgroundColor: '#2B2E83', borderRadius: 4, yAxisID: 'y' }, { type: 'line', label: 'Ticket promedio', data: por.map((x) => x.n ? Math.round(x.v / x.n) : null), borderColor: '#E67E22', backgroundColor: '#E67E22', tension: .3, pointRadius: 0, borderWidth: 2.5, yAxisID: 'y2' }] },
      options: { maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { labels: { font: { family: 'Roboto' }, boxWidth: 12 } } }, scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 10, font: { family: 'Roboto' } } }, y: { beginAtZero: true, grid: { color: '#f1f2f5' }, ticks: { font: { family: 'Roboto' } } }, y2: { position: 'right', beginAtZero: false, grid: { display: false }, ticks: { callback: (v) => '$' + v, font: { family: 'Roboto' } } } } } });
  }
  const top = {}; ult.forEach((p) => { for (const k in p.items) { const c = reg(k) || CAT[k]; if (!c || padreDe(k)) continue; const t = top[c.nombre] = top[c.nombre] || { q: 0, v: 0 }; t.q += p.items[k]; t.v += c.precio * p.items[k]; } });
  $('tTop').innerHTML = '<tr><th>Producto</th><th>Vendidos</th><th>Venta</th></tr>' + Object.entries(top).sort((a, b) => b[1].v - a[1].v).slice(0, 12).map(([n, t]) => `<tr><td>${/de res/.test(n) ? '🥩 ' : ''}${esc(n)}</td><td>${num(t.q)}</td><td>${pesos(t.v)}</td></tr>`).join('');
  const dw = [1, 2, 3, 4, 5, 6].map((w) => { const ds = dias.filter((o) => new Date(d0(o)).getDay() === w), ps = h.filter((p) => new Date(p.recoge).getDay() === w && p.recoge >= d0(-56)); const k = ds.length || 1; return { w, co: ps.filter((p) => new Date(p.recoge).getHours() < 17).length / k, ce: ps.filter((p) => new Date(p.recoge).getHours() >= 17).length / k }; });
  $('tDow').innerHTML = '<tr><th>Día</th><th>Comida</th><th>Cena</th><th>Total</th></tr>' + dw.map((x) => `<tr><td>${DIAS[x.w].replace(/^./, (c) => c.toUpperCase())}</td><td>${num(x.co)}</td><td>${num(x.ce)}</td><td class="fuerte">${num(x.co + x.ce)}</td></tr>`).join('');
}

// ═══ RECETAS Y PRECIOS ═══
const PIEZA = [['tortilla_g', 'Tortilla', 'g'], ['relleno_g', 'Relleno cocido (queso, pollo o res)', 'g'], ['salsa_ml', 'Salsa para bañar', 'ml'], ['crema_ml', 'Crema', 'ml'], ['queso_g', 'Queso fresco espolvoreado', 'g'], ['cebolla_g', 'Cebolla', 'g']];
function pintarRecetas() {
  const A = T.aj;
  $('tPieza').innerHTML = '<tr><th>Qué</th><th>Cantidad</th><th>Unidad</th></tr>' + PIEZA.map(([k, n, u]) => `<tr><td>${n}</td><td><input type="number" step="any" min="0" data-p="${k}" value="${A.pieza[k]}"></td><td>${u}</td></tr>`).join('') + `<tr><td>Merma general</td><td><input type="number" step="any" min="0" data-m="1" value="${A.merma}"></td><td>%</td></tr>`;
  $('tSub').innerHTML = '<tr><th>Preparación · insumo</th><th>Cantidad</th><th>Unidad</th></tr>' + Object.keys(A.sub).map((s) => `<tr class="grupo"><td colspan="3">${esc(A.sub[s].n).toUpperCase()}</td></tr>` + Object.keys(A.sub[s].i).map((i) => `<tr><td>${esc((A.ins[i] || { n: i }).n)}</td><td><input type="number" step="any" min="0" data-s="${s}" data-i="${i}" value="${A.sub[s].i[i]}"></td><td>${(A.ins[i] || {}).u || ''}</td></tr>`).join('')).join('');
  let g = '';
  $('tIns').innerHTML = '<tr><th>Insumo</th><th>Unidad</th><th>Precio</th><th>Proveedor</th></tr>' + Object.keys(A.ins).sort((a, b) => (A.ins[a].g > A.ins[b].g ? 1 : -1)).map((k) => { const x = A.ins[k], gr = g !== x.g ? `<tr class="grupo"><td colspan="4">${x.g.toUpperCase()}</td></tr>` : ''; g = x.g; return gr + `<tr><td>${esc(x.n)}</td><td>${x.u}</td><td><input type="number" step="any" min="0" data-pr="${k}" value="${x.p}"></td><td><input class="ancho" data-pv="${k}" value="${esc(A.prov[k] || '')}" placeholder="Nombre o WhatsApp"></td></tr>`; }).join('');
}
document.querySelector('[data-vista="recetas"]').addEventListener('change', (e) => {
  const t = e.target, A = T.aj, v = Math.max(0, +t.value || 0);
  if (t.dataset.p) A.pieza[t.dataset.p] = v; else if (t.dataset.m) A.merma = v;
  else if (t.dataset.s) { A.sub[t.dataset.s] = JSON.parse(JSON.stringify(A.sub[t.dataset.s])); A.sub[t.dataset.s].i[t.dataset.i] = v; }
  else if (t.dataset.pr) A.ins[t.dataset.pr] = { ...A.ins[t.dataset.pr], p: v }; else if (t.dataset.pv !== undefined) A.prov[t.dataset.pv] = t.value.trim().slice(0, 60); else return;
  guardarAjustes();
});
$('bRestaurar').onclick = () => { if (!confirm('¿Volver a la receta y los precios base? Se conservan el inventario y los proveedores.')) return; const b = JSON.parse(JSON.stringify(BASE)); T.aj = { ...b, prov: T.aj.prov, tengo: T.aj.tengo, lista: T.aj.lista }; guardarAjustes(); pintarRecetas(); };

// ═══ USUARIOS Y PERMISOS ═══
const PERM = [['preparar', 'Preparación', 'Toma pedidos y los marca empacados'], ['ventanilla', 'Ventanilla', 'Pedidos en persona y entregas'], ['disponible', 'Se acabó', 'Apaga lo que se terminó'], ['tablero', 'Tablero', 'Ventas, clientes, corte y compras'], ['precios', 'Precios', 'Cambia precios'], ['usuarios', 'Usuarios', 'Agrega y quita personas']];
const PRESET = { cocina: ['preparar', 'disponible'], ventanilla: ['ventanilla'], encargada: ['preparar', 'ventanilla', 'disponible', 'tablero'], duena: PERM.map((x) => x[0]) };
let USU = null;
const leidaTx = (t) => t ? `<span class="tag ok">Leída · ${new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</span>` : '<span class="tag na">Pendiente</span>';
$('eqFilo').onclick = () => window.Filosofia && Filosofia.ver();
async function pintarEquipo() {
  try { USU = await api('/api/equipo/usuarios'); } catch (e) { $('tEq').innerHTML = `<tr><td>${e.s === 403 ? 'No tienes permiso para ver a las personas.' : 'No se pudo cargar.'}</td></tr>`; return; }
  T.usu = USU; const yo = (T.yo.email || '').toLowerCase(), ahora = Date.now();
  const sucOp = (v) => '<option value="">Todas</option>' + SUC.filter((x) => !x.off).map((x) => `<option value="${x.id}" ${v === x.id ? 'selected' : ''}>${esc(x.nombre)}</option>`).join('');
  $('tEq').innerHTML = `<tr><th>Persona</th><th>Sucursal</th>${PERM.map(([k, n, d]) => `<th title="${esc(d)}" style="text-align:center">${n}</th>`).join('')}<th>Filosofía</th><th>Última vez</th><th></th></tr>` +
    USU.fijas.map((m) => `<tr><td><b>${esc(m)}</b><span class="pq">Dueña fija${m === yo ? ' · tú' : ''} · no se puede quitar aquí</span></td><td>Todas</td>${PERM.map(() => '<td style="text-align:center"><input type="checkbox" checked disabled></td>').join('')}<td>${leidaTx((USU.filosofia || {})[m])}</td><td></td><td></td></tr>`).join('') +
    USU.usuarios.map((u) => { const turno = u.visto && ahora - u.visto < 3 * 60e3;
      return `<tr data-u="${esc(u.correo)}"><td><input class="ancho" data-f="nombre" value="${esc(u.nombre || '')}" placeholder="Nombre"><span class="pq">${esc(u.correo)}${u.correo === yo ? ' · tú' : ''}</span></td>
      <td><select data-f="suc">${sucOp(u.suc)}</select></td>${PERM.map(([k]) => `<td style="text-align:center"><input type="checkbox" data-p="${k}" ${u.permisos.includes(k) ? 'checked' : ''} ${u.correo === yo && k === 'usuarios' ? 'disabled' : ''}></td>`).join('')}
      <td>${leidaTx(u.filosofia)}</td>
      <td>${turno ? `<span class="tag ok">En turno · ${u.visto_donde === 'ventanilla' ? 'ventanilla' : 'preparación'}</span>` : u.visto ? new Date(u.visto).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '<span class="pq">Nunca ha entrado</span>'}</td>
      <td>${u.correo === yo ? '' : `<button class="btn sec" style="padding:7px 12px;font-size:13px" data-q="${esc(u.correo)}">Quitar</button>`}</td></tr>`; }).join('');
  $('eqSuc').innerHTML = sucOp('');
  $('eqTurno').textContent = USU.usuarios.filter((u) => u.visto && ahora - u.visto < 3 * 60e3).map((u) => u.nombre || u.correo).join(', ') || 'nadie en este momento';
}
async function guardarUsuario(u) { try { await api('/api/equipo/usuarios', { method: 'PUT', body: JSON.stringify(u) }); toast('Guardado. Ya puede entrar con su cuenta de Google.'); pintarEquipo(); } catch (e) { toast(e.d && e.d.error === 'correo' ? 'Escribe un correo de Google válido.' : 'No se guardó.'); } }
const filaUsuario = (tr) => ({ correo: tr.dataset.u, nombre: tr.querySelector('[data-f="nombre"]').value, suc: tr.querySelector('[data-f="suc"]').value, permisos: [...tr.querySelectorAll('[data-p]')].filter((c) => c.checked || c.disabled).map((c) => c.dataset.p) });
$('tEq').addEventListener('change', (e) => { const tr = e.target.closest('[data-u]'); if (tr) guardarUsuario(filaUsuario(tr)); });
$('eqPres').onclick = (e) => { const b = e.target.closest('[data-pre]'); if (!b) return; const ps = PRESET[b.dataset.pre]; document.querySelectorAll('#eqPerm [data-p]').forEach((c) => c.checked = ps.includes(c.dataset.p)); [...$('eqPres').children].forEach((x) => x.classList.toggle('on', x === b)); };
$('eqPerm').innerHTML = PERM.map(([k, n, d]) => `<label class="perm"><input type="checkbox" data-p="${k}" ${PRESET.cocina.includes(k) ? 'checked' : ''}><span><b>${n}</b>${d}</span></label>`).join('');
$('eqAdd').onclick = () => { const m = $('eqMail').value.trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return toast('Escribe un correo de Google.');
  const permisos = [...document.querySelectorAll('#eqPerm [data-p]')].filter((c) => c.checked).map((c) => c.dataset.p); if (!permisos.length) return toast('Elige al menos un permiso.');
  guardarUsuario({ correo: m, nombre: $('eqNom').value.trim(), suc: $('eqSuc').value, permisos }); $('eqMail').value = ''; $('eqNom').value = ''; };
$('tEq').onclick = async (e) => { const b = e.target.closest('[data-q]'); if (!b || !confirm(`¿Quitarle el acceso a ${b.dataset.q}? Ya no podrá entrar a nada.`)) return; try { await api('/api/equipo/usuarios?correo=' + encodeURIComponent(b.dataset.q), { method: 'DELETE' }); toast('Listo: ya no tiene acceso.'); pintarEquipo(); } catch (er) { toast('No se pudo quitar.'); } };
