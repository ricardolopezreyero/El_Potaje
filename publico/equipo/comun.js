// RLR · El Potaje · lo común de las pantallas del equipo (preparación y ventanilla) — Ricardo López Reyero
// Entra con el login de la casa (LoginCT); el servidor dice qué permisos tiene cada correo (tablero → Usuarios).
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pesos = (v) => '$' + Math.round(v).toLocaleString('es-MX');
const hm = (t) => { const d = new Date(t), h = d.getHours(), m = d.getMinutes(); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
const minTx = (ms) => { const m = Math.round(Math.abs(ms) / 60000); return m < 1 ? 'menos de 1 min' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : ''); };
const EQ = { pase: '', yo: null, suc: localStorage.ep_eq_suc || '', sonido: localStorage.ep_eq_sonido !== '0' };

async function api(ruta, op = {}) {
  const r = await fetch(ruta, { ...op, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + EQ.pase, ...(op.headers || {}) } });
  const d = await r.json().catch(() => ({}));
  if (r.status === 428) { location.reload(); throw Object.assign(new Error('filosofia'), { s: 428, d }); }   // cambió la filosofía: a leerla otra vez
  if (!r.ok) throw Object.assign(new Error(d.error || r.status), { s: r.status, d });
  return d;
}
const post = (ruta, cuerpo) => api(ruta, { method: 'POST', body: JSON.stringify(cuerpo || {}) });

// aviso abajo, con botones opcionales (Deshacer)
function toast(t, acciones = [], ms = 4500) {
  const e = $('toast'); e.innerHTML = `<span>${esc(t)}</span>` + acciones.map((a, i) => `<button data-i="${i}">${esc(a.l)}</button>`).join('');
  e.onclick = (ev) => { const b = ev.target.closest('[data-i]'); if (b) { e.classList.remove('si'); acciones[+b.dataset.i].fn(); } };
  e.classList.add('si'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('si'), ms);
}
// campanita: suena cuando entra un pedido nuevo (el navegador la deja sonar después del primer toque)
let ctxAudio = null;
function campana(veces = 2) {
  if (!EQ.sonido) return;
  try { ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ctxAudio.currentTime;
    for (let i = 0; i < veces; i++) [880, 1320].forEach((f, k) => { const o = ctxAudio.createOscillator(), g = ctxAudio.createGain(); o.type = 'sine'; o.frequency.value = f; const t = t0 + i * .42 + k * .14; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.28, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .38); o.connect(g).connect(ctxAudio.destination); o.start(t); o.stop(t + .4); });
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
}
// el navegador no deja sonar nada hasta el primer toque: mientras tanto, un aviso grande lo pide (después de recargar también)
function despiertaSonido() { try { ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)(); return ctxAudio.resume().then(revisaSonido, revisaSonido); } catch (e) { revisaSonido(); } }
addEventListener('pointerdown', despiertaSonido);
function revisaSonido() {
  const b = $('avisoSonido'); if (!b) return;
  b.hidden = !EQ.yo || !EQ.sonido || !!(ctxAudio && ctxAudio.state === 'running');
}

// ── la pantalla no se apaga sola (Screen Wake Lock) mientras esté abierta ──
let candado = null;
async function pantallaDespierta() {
  try {
    if (!('wakeLock' in navigator)) return marcaDespierta(false);
    if (!candado || candado.released) { candado = await navigator.wakeLock.request('screen'); candado.addEventListener('release', () => { if (!document.hidden) marcaDespierta(false); }); }
    marcaDespierta(true);
  } catch (e) { marcaDespierta(false); }
}
function marcaDespierta(ok) {
  const b = $('bDespierta'); if (!b) return;
  b.textContent = ok ? '☀️ Pantalla prendida' : '🌙 Se puede apagar'; b.classList.toggle('on', ok); b.classList.toggle('mal', !ok);
  b.title = ok ? 'Esta pantalla no se apaga sola mientras esté abierta.' : 'Esta pantalla se puede apagar sola y entonces no suenan los pedidos. Toca para mantenerla prendida o quita el bloqueo automático en los ajustes de la tableta.';
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && EQ.yo) pantallaDespierta(); });

// ── sin internet: una franja roja que no se puede pasar por alto, con la hora de la última actualización ──
function enLinea(ok) {
  const b = $('sinRed'); if (!b) return;
  if (ok) { EQ.ultimaOk = Date.now(); EQ.fallas = 0; b.hidden = true; return; }
  EQ.fallas = (EQ.fallas || 0) + 1; if (EQ.fallas < 2) return;   // una falla suelta no asusta a nadie
  b.hidden = false; b.innerHTML = `📡 <b>Sin internet.</b> Los pedidos no se están actualizando${EQ.ultimaOk ? ' desde las ' + hm(EQ.ultimaOk) : ''}. Reintentando…`;
}
addEventListener('offline', () => { EQ.fallas = 1; enLinea(false); });

// ── «Llegué»: cuando un cliente de la app llega a la bahía suena fuerte, y se repite cada 45 s mientras siga esperando ──
function vigilaLlegadas(ps) {
  const ahora = Date.now(), esperan = ps.filter((p) => p.canal === 'app' && p.llego && ['nuevo', 'preparando', 'listo'].includes(p.estado));
  const nuevos = EQ.llegados ? esperan.filter((p) => !EQ.llegados.has(p.id)) : [];
  EQ.llegados = new Set(esperan.map((p) => p.id));
  if (nuevos.length) { campana(3); toast('🚗 ' + nuevos.map((p) => `${folioDe(p)} llegó${p.bahia ? ' a la bahía ' + p.bahia : ''}`).join(' · '), [], 8000); EQ.campanaT = ahora; return; }
  if (esperan.length && ahora - (EQ.campanaT || 0) > 45e3) { campana(1); EQ.campanaT = ahora; }
}

// ── «No llegó»: un pedido de la app que nadie recogió 15 min después de su hora (o de otro día) se puede cerrar ──
const puedeNoLlego = (p) => p.canal === 'app' && !p.llego && ['nuevo', 'preparando', 'listo'].includes(p.estado) && Date.now() > p.recoge + 15 * 60e3;
const confirmaNoLlego = (p) => confirm(`¿Cerrar ${folioDe(p)} porque no llegó?\n\nNo cuenta como venta y sale de la cola. Si después sí llega, lo regresas con «Deshacer».`);

// entrar: pide la cuenta de Google y revisa que tenga alguno de los permisos
function puerta(titulo, texto, otra) {
  $('vApp').hidden = true; $('vEntrar').hidden = false;
  $('eTit').textContent = titulo; $('eTx').innerHTML = texto;
  $('bEntrar').textContent = otra ? 'Entrar con otra cuenta' : 'Entrar con Google';
  $('bEntrar').onclick = () => window.LoginCT ? LoginCT.entrar(!!otra) : toast('Sin conexión con el login.');
}
async function entrar(nombre, permisos, alEntrar) {
  const L = window.LoginCT; EQ.pase = L && L.pase ? L.pase() || '' : '';
  if (!EQ.pase) { puerta(nombre, 'Entra con tu cuenta de Google. Si es tu primera vez, pide a una de las dueñas que te dé acceso.'); if (L && L.al) L.al((q) => { if (q && !EQ.yo) entrar(nombre, permisos, alEntrar); }); return; }
  try { EQ.yo = await api('/api/equipo/yo'); } catch (e) { if (e.s === 401) return puerta(nombre, 'Tu sesión venció. Entra otra vez con Google.'); return puerta(nombre, 'No se pudo conectar. Revisa el internet y recarga.'); }
  if (!permisos.some((p) => EQ.yo.permisos.includes(p))) return puerta(nombre, `<b>${esc(EQ.yo.email)}</b> todavía no tiene permiso para ${esc(nombre.toLowerCase())}. Pide a una de las dueñas que te lo dé en el tablero → Usuarios, o entra con otra cuenta.`, true);
  // antes de entrar, todo el equipo lee «Por qué El Potaje es así» (no se puede saltar)
  if (window.Filosofia && !EQ.leyo) return Filosofia.exigir({ yo: EQ.yo, enviar: (v) => post('/api/equipo/filosofia', { v }), alTerminar: () => { EQ.leyo = true; EQ.yo.filosofia = EQ.yo.filosofiaV; entrar(nombre, permisos, alEntrar); } });
  $('vEntrar').hidden = true; $('vApp').hidden = false;
  const ini = (EQ.yo.nombre || EQ.yo.email || '?').replace(/^(ing|lic|dr|dra)\.?\s+/i, '')[0].toUpperCase();
  $('yo').innerHTML = EQ.yo.foto ? `<img src="${esc(EQ.yo.foto.replace(/=s\d+(-[a-z0-9]+)*$/i, '=s96-c'))}" alt="" referrerpolicy="no-referrer">` : esc(ini);
  $('yo').title = (EQ.yo.nombre || '') + ' · ' + EQ.yo.email + ' · toca para salir';
  $('yo').onclick = () => { if (confirm('¿Salir de ' + EQ.yo.email + '?')) { if (window.LoginCT && LoginCT.salir) LoginCT.salir(); location.reload(); } };
  // sucursal: fija si se la pusieron en Usuarios; si no, la elige y se recuerda en este aparato
  const sucs = SUC.filter((s) => !s.off);
  if (EQ.yo.suc) EQ.suc = EQ.yo.suc; else if (!sucs.some((s) => s.id === EQ.suc)) EQ.suc = sucs[0].id;
  $('fSuc').innerHTML = sucs.map((s) => `<option value="${s.id}">${esc(s.nombre)}</option>`).join(''); $('fSuc').value = EQ.suc; $('fSuc').disabled = !!EQ.yo.suc;
  $('fSuc').onchange = (e) => { EQ.suc = e.target.value; localStorage.ep_eq_suc = EQ.suc; alEntrar(true); };
  $('bSonido').classList.toggle('on', EQ.sonido); $('bSonido').textContent = EQ.sonido ? '🔔 Sonido' : '🔕 Sin sonido';
  $('bSonido').onclick = () => { EQ.sonido = !EQ.sonido; localStorage.ep_eq_sonido = EQ.sonido ? '1' : '0'; $('bSonido').classList.toggle('on', EQ.sonido); $('bSonido').textContent = EQ.sonido ? '🔔 Sonido' : '🔕 Sin sonido'; if (EQ.sonido) campana(1); revisaSonido(); };
  // pantalla prendida, aviso de sonido y franja de internet: se arman una sola vez
  if (!$('bDespierta')) { const b = document.createElement('button'); b.className = 'ib'; b.id = 'bDespierta'; b.type = 'button'; b.onclick = pantallaDespierta; $('bSonido').before(b); }
  if (!$('avisoSonido')) { const a = document.createElement('button'); a.id = 'avisoSonido'; a.type = 'button'; a.className = 'aviso-sonido'; a.hidden = true; a.innerHTML = '🔔 <b>Toca aquí para prender el sonido</b> de los pedidos nuevos y de quien llega'; a.onclick = () => { Promise.resolve(despiertaSonido()).then(() => campana(1)); }; document.body.appendChild(a); }
  if (!$('sinRed')) { const r = document.createElement('div'); r.id = 'sinRed'; r.className = 'sin-red'; r.hidden = true; r.setAttribute('role', 'alert'); document.body.appendChild(r); }
  pantallaDespierta(); revisaSonido();
  alEntrar(false);
}

// ── cómo se ve un pedido ──
const folioDe = (p) => (p.canal === 'drive' ? 'V-' : '#') + p.folio;
// via: por dónde llegó (app · web y app = chat del bot · whatsapp · correo · agente de IA)
const VIA_TX = { web: '💬 CHAT', whatsapp: '🟢 WHATSAPP', correo: '✉️ CORREO', agente: '🤖 AGENTE IA' };
const canalHTML = (p) => p.canal === 'drive' ? '<span class="canal drive">🚗 DRIVE-THRU</span>' : `<span class="canal app">${VIA_TX[p.via] || '📱 APP'}</span>`;
const nombreDe = (p) => p.canal === 'drive' ? (p.auto || 'En la ventanilla') : (p.recoge_por ? p.recoge_por + ' (por ' + (p.cliente || '').split(' ')[0] + ')' : p.cliente || 'Cliente');
const colorSab = (id) => { const c = CAT[id]; const s = c && c.sabores && c.sabores[0]; const e = ENCH.find((x) => x.id === s); return e ? e.color : null; };
// líneas: el producto y, debajo, lo que se le agregó («crema@p8_rojas»)
function lineasHTML(items, hechas = {}, clic = false) {
  const ids = Object.keys(items), main = ids.filter((id) => !id.includes('@'));
  const sueltos = ids.filter((id) => id.includes('@') && !items[id.split('@')[1]]);
  return '<ul class="lineas">' + [...main, ...sueltos].map((id) => {
    const c = reg(id) || CAT[id], col = colorSab(id), subs = ids.filter((k) => k.endsWith('@' + id));
    return `<li class="${hechas[id] ? 'ok' : ''}" ${clic ? `data-ln="${esc(id)}"` : ''}><b>${items[id]}×</b><span>${col ? `<i class="sab" style="background:${col}"></i>` : ''}${esc(c ? c.nombre : id)}</span></li>` +
      subs.map((k) => { const s = reg(k) || CAT[k.split('@')[0]]; return `<li class="sub"><b>+ ${items[k]}</b> ${esc(s ? s.corto || s.nombre : k)}</li>`; }).join('');
  }).join('') + '</ul>';
}
// cuánto hay que hacer: piezas por sabor, guarniciones y aguas (de «u» en el catálogo)
function porHacer(peds) {
  const u = {};
  peds.forEach((p) => { for (const id in p.items) { const c = reg(id) || CAT[id]; if (!c || !c.u) continue; for (const k in c.u) u[k] = (u[k] || 0) + c.u[k] * p.items[id]; } });
  const out = [];
  ENCH.forEach((e) => { if (u['enc_' + e.id]) out.push({ t: e.c, v: u['enc_' + e.id] + ' pzas', col: e.color }); });
  if (u.arroz) out.push({ t: 'Arroz', v: (u.arroz / 1000).toFixed(1).replace('.0', '') + ' L' });
  if (u.frijoles) out.push({ t: 'Frijoles', v: (u.frijoles / 1000).toFixed(1).replace('.0', '') + ' L' });
  ['rojas', 'verdes', 'ento'].forEach((s) => { if (u['salsa_' + s]) out.push({ t: 'Salsa ' + ({ rojas: 'roja', verdes: 'verde', ento: 'de jitomate' })[s], v: (u['salsa_' + s] / 1000).toFixed(1).replace('.0', '') + ' L' }); });
  if (u.jamaica || u.limon) out.push({ t: 'Aguas', v: Math.round(((u.jamaica || 0) + (u.limon || 0)) / 500) + '' });
  if (u.torta) out.push({ t: 'Torta', v: u.torta + '' });
  return out;
}
const turnoHTML = (t) => t.length ? t.map((x) => `<span title="${esc(x.correo)}"><i>${esc((x.nombre || '?')[0].toUpperCase())}</i>${esc(x.nombre)}<em>${x.donde === 'ventanilla' ? '· ventanilla' : ''}</em></span>`).join('') : '';

// agotados del día: la misma lista del tablero
function hojaAgotados(ids, alGuardar) {
  const s = new Set(ids), tg = (id, n) => `<button class="${s.has(id) ? 'off' : ''}" data-ag="${id}">${esc(n)}<small>${s.has(id) ? 'Se acabó hoy' : 'Disponible'}</small></button>`;
  $('hoja').innerHTML = `<h3>¿Se acabó algo?</h3><p>Lo que apagues aquí ya no se puede pedir hoy en la app ni en la ventanilla. Mañana vuelve solo.</p>
    <div class="tgs">${ENCH.map((e) => tg(e.id, e.nombre)).join('')}${LITRO.map((x) => tg(x.id, x.corto)).join('')}${EXTRA.map((x) => tg(x.id, x.nombre)).join('')}${COMP.map((x) => tg(x.id, x.corto)).join('')}</div>
    <div style="margin-top:16px;text-align:right"><button class="btn sec" id="hCerrar">Listo</button></div>`;
  $('hoja').hidden = $('velo').hidden = false;
  const cerrar = () => { $('hoja').hidden = $('velo').hidden = true; };
  $('hCerrar').onclick = cerrar; $('velo').onclick = cerrar;
  $('hoja').onclick = async (e) => { const b = e.target.closest('[data-ag]'); if (!b) return; const id = b.dataset.ag; if (s.has(id)) s.delete(id); else s.add(id);
    try { const r = await api('/api/tablero/agotado', { method: 'PUT', body: JSON.stringify({ ids: [...s] }) }); alGuardar(r.ids); hojaAgotados(r.ids, alGuardar); toast(s.has(id) ? 'Apagado: hoy ya no se puede pedir.' : 'Prendido otra vez.'); }
    catch (er) { toast(er.s === 403 ? 'No tienes permiso para apagar productos.' : 'No se guardó: revisa el internet.'); } };
}

// ── confirmar para no equivocarse ──
// lo que se confirma al empacar: cada producto, cada extra (crema, salsa, queso) y los cubiertos
function confirmables(p) {
  const ids = Object.keys(p.items), out = [];
  const main = ids.filter((id) => !id.includes('@')), sueltos = ids.filter((id) => id.includes('@') && !p.items[id.split('@')[1]]);
  [...main, ...sueltos].forEach((id) => {
    const c = reg(id) || CAT[id] || CAT[id.split('@')[0]];
    out.push({ k: id, n: p.items[id], t: c ? c.nombre : id, col: colorSab(id), extra: id.includes('@') });
    ids.filter((k) => k.endsWith('@' + id)).forEach((k) => { const s = CAT[k.split('@')[0]]; out.push({ k, n: p.items[k], t: s ? s.nombre : k, de: c ? (c.corto || c.nombre) : '', extra: true }); });
  });
  if (p.cubiertos) out.push({ k: 'cubiertos', n: 1, t: 'Cubiertos y servilletas', extra: true });
  return out;
}
const porCobrar = (p) => (p.canal === 'app' && !p.pagado) || p.pago === 'por cobrar';
// antes de entregar: que sea el pedido correcto, que vayan los extras y, si falta, que se cobró
// lo que se cobra en la ventanilla: el total menos el saldo que el cliente ya usó en la app
const aCobrar = (p) => Math.round((p.total - (p.saldo_usado || 0)) * 100) / 100;
const pesos2 = (v) => '$' + v.toLocaleString('es-MX', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
function hojaEntrega(p, alConfirmar) {
  const extras = confirmables(p).filter((x) => x.extra), cobra = porCobrar(p);
  const quien = p.canal === 'drive' ? `Es <b>${esc(folioDe(p))} · ${esc(p.auto || 'ventanilla')}</b>` : `Le preguntaste su nombre y es <b>${esc(p.recoge_por || p.cliente || 'el cliente')}</b>, folio <b>${esc(folioDe(p))}</b>`;
  const ck = (k, html) => `<label class="ent-ck"><input type="checkbox" data-ck="${k}"><span>${html}</span></label>`;
  $('hoja').innerHTML = `<h3>Entregar ${esc(folioDe(p))}</h3><p>Confirma antes de entregar. Así no se va un pedido equivocado ni sin sus extras.</p>
    <div class="ent">${ck('quien', quien)}${extras.map((x, i) => ck('x' + i, x.k === 'cubiertos' ? 'Van <b>cubiertos y servilletas</b>' : `Va${x.n > 1 ? 'n' : ''} <b>${x.n > 1 ? x.n + '× ' : ''}${esc(x.t)}</b>${x.de ? ' <small>(para ' + esc(x.de) + ')</small>' : ''}`)).join('')}
    ${cobra ? `<div class="ent-cobro"><b>Cobra ${pesos2(aCobrar(p))}</b>${p.saldo_usado ? `<small style="display:block;font-weight:700;margin:2px 0 6px">Total ${pesos2(p.total)} · ya usó ${pesos2(p.saldo_usado)} de saldo en la app</small>` : ''}<div class="seg" id="entPago"><button data-c="efectivo">Cobré en efectivo</button><button data-c="tarjeta">Cobré con tarjeta</button></div></div>` : `<div class="ent-pagado">✓ Ya está pagado (${esc(p.canal === 'app' ? 'en la app' : p.pago || 'pagado')})</div>`}</div>
    <div class="acc" style="display:flex;gap:8px;margin-top:16px"><button class="btn sec" id="hCerrar">Cancelar</button><button class="btn ok" id="entOk" style="flex:1" disabled>Confirmar entrega</button></div>`;
  $('hoja').hidden = $('velo').hidden = false;
  let cobrado = '';
  const cerrar = () => { $('hoja').hidden = $('velo').hidden = true; $('hoja').onclick = null; };
  const revisa = () => { const todo = [...$('hoja').querySelectorAll('[data-ck]')].every((c) => c.checked) && (!cobra || cobrado); $('entOk').disabled = !todo; $('entOk').textContent = todo ? 'Confirmar entrega' : 'Marca todo para entregar'; };
  $('hoja').onchange = revisa; revisa();
  $('hoja').onclick = (e) => { const b = e.target.closest('[data-c]'); if (!b) return; cobrado = b.dataset.c; [...$('entPago').children].forEach((x) => x.classList.toggle('on', x === b)); revisa(); };
  $('hCerrar').onclick = cerrar; $('velo').onclick = cerrar;
  $('entOk').onclick = () => { cerrar(); alConfirmar(cobrado); };
}
