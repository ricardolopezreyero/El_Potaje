// RLR · El Potaje · tablero: Bot y agentes, y los descuentos grupales de Precios — Ricardo López Reyero
// El bot vive en src/bot.js; aquí se ven sus canales, se prueba y se leen las conversaciones.
const VIAS = { app: '💬 Chat de la app', drive: '🚗 Drive-thru', web: '💬 Chat de la página', whatsapp: '🟢 WhatsApp', correo: '✉️ Correo', agente: '🤖 Agente de IA', liga: '🔗 Liga armada', prueba: '🧪 Prueba' };
const htmlBot = (t) => esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
const burbuja = (de, html) => `<div style="max-width:88%;align-self:${de === 'bot' ? 'flex-start' : 'flex-end'};background:${de === 'bot' ? '#fff' : 'var(--az)'};color:${de === 'bot' ? 'var(--tx)' : '#fff'};border-radius:12px;padding:9px 11px;font-size:13.5px;line-height:1.45;word-break:break-word">${html}</div>`;

let BT = null;
async function pintarBot() {
  try { BT = await api('/api/tablero/bot'); } catch (e) { $('btKpis').innerHTML = '<div class="kpi"><b>—</b><span>No se pudo leer: ' + esc(e.message) + '</span></div>'; return; }
  const v = Object.fromEntries((BT.vias || []).map((x) => [x.via, x])), n = (k) => (v[k] || {}).n || 0;
  const bot = ['web', 'whatsapp', 'correo', 'agente'].reduce((a, k) => a + n(k), 0);
  $('btKpis').innerHTML = `<div class="kpi"><b>${bot}</b><span>pedidos que levantó el bot o un agente (30 días)</span></div>`
    + `<div class="kpi"><b>${n('web')}</b><span>por el chat de la app y la página</span></div>`
    + `<div class="kpi"><b>${n('whatsapp')} · ${n('correo')}</b><span>por WhatsApp · por correo</span></div>`
    + `<div class="kpi"><b>${n('agente')}</b><span>por agentes de IA (API)</span></div>`
    + `<div class="kpi ok"><b>${BT.grupales.n}</b><span>pedidos grupales · ${pesos(BT.grupales.d)} de descuento dado</span></div>`
    + `<div class="kpi"><b>${BT.clientes_correo}</b><span>cuentas creadas con correo verificado</span></div>`;
  const C = BT.canales, fila = (ic, nom, est, ok, que) => `<tr><td style="font-size:20px">${ic}</td><td><b>${nom}</b><span class="pq">${que}</span></td><td><span class="tag ${ok ? 'ok' : 'na'}">${est}</span></td></tr>`;
  $('tCanales').innerHTML = '<tr><th></th><th>Canal</th><th>Estado</th></tr>'
    + fila('💬', 'Chat en la app y en la página', 'Activo', true, 'Botón «Pedir por chat» en /pedir/ y en la página. Si ya entró con Google, no pide código.')
    + fila('✉️', 'Correo · pedidos@elpotaje.capitaltorreon.com', C.correo_saliente ? 'Listo · falta prender la entrada' : 'Falta la llave de correo', false, 'El bot ya contesta y manda los códigos. Para que reciba, falta activar Email Routing de Cloudflare para esa dirección.')
    + fila('🟢', 'WhatsApp', C.whatsapp ? 'Conectado' : 'Listo para conectar', C.whatsapp, 'Webhook en /api/bot/whatsapp. Faltan los 4 datos de Meta (WA_TOKEN, WA_NUMERO_ID, WA_VERIFICA, WA_SECRETO).')
    + fila('🤖', 'Agentes de IA de los clientes', 'Activo', true, 'API en /api/agente/ con guía en /agentes/ y /llms.txt: menú vivo, cotizar, verificar correo, pedir y checkout.')
    + fila('🔗', 'Liga armada', 'Activo', true, 'Abre la app con el pedido puesto (/pedir/?lleva=…). El bot la manda siempre para revisar.');
  $('btFormato').textContent = BT.formato;
  $('tConv').innerHTML = '<tr><th>Canal</th><th>Quién</th><th>Último mensaje</th><th>Mensajes</th><th>Cuándo</th></tr>'
    + (BT.conversaciones.map((c) => `<tr data-conv="${esc(c.id)}" style="cursor:pointer"><td style="white-space:nowrap">${VIAS[c.canal] || esc(c.canal)}</td><td>${esc(c.correo || c.contacto || 'Sin correo todavía')}</td><td class="pq">${esc((c.ultimo || '').slice(0, 90))}</td><td>${c.n}</td><td>${fechaL(c.actualizado)}</td></tr>`).join('')
      || '<tr><td colspan="5" class="vacio">Aquí aparecen las conversaciones del chat, del correo y de WhatsApp.</td></tr>');
  if (!$('btChat').childElementCount) $('btChat').innerHTML = burbuja('bot', 'Escriban un pedido como lo haría un cliente. Ej.: <b>«2 paquetes de 16 rojas y verdes, uno sin cebolla, mañana a las 2 en Jardín»</b>.');
}
$('tConv').addEventListener('click', async (e) => {
  const r = e.target.closest('[data-conv]'); if (!r) return;
  const d = await api('/api/tablero/bot/conv?id=' + encodeURIComponent(r.dataset.conv));
  $('btConv').innerHTML = `<div style="background:var(--bg);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto">${d.mensajes.map((m) => burbuja(m.de, htmlBot(m.texto))).join('')}</div>`;
});
$('btForm').onsubmit = async (e) => {
  e.preventDefault(); const t = $('btTxt').value.trim(); if (!t) return; $('btTxt').value = '';
  const ch = $('btChat'); ch.insertAdjacentHTML('beforeend', burbuja('yo', esc(t))); ch.scrollTop = ch.scrollHeight;
  try { const r = await api('/api/tablero/bot/probar', { method: 'POST', body: JSON.stringify({ texto: t }) }); ch.insertAdjacentHTML('beforeend', burbuja('bot', htmlBot(r.respuesta))); }
  catch (err) { ch.insertAdjacentHTML('beforeend', burbuja('bot', 'No contestó: ' + esc(err.message))); }
  ch.scrollTop = ch.scrollHeight;
};
$('btReset').onclick = async () => { await api('/api/tablero/bot/probar', { method: 'POST', body: JSON.stringify({ reiniciar: true }) }); $('btChat').innerHTML = ''; pintarBot(); };
$('btCopiar').onclick = () => { navigator.clipboard.writeText($('btFormato').textContent).then(() => toast('Formato copiado.')); };

// ── Precios → Descuentos grupales ──
async function pintarGrupal() {
  let g = null; try { g = (await api('/api/tablero/grupal')).grupal; } catch (e) {}
  const G = Object.assign({}, GRUPAL, g ? { max: g.max, dias: g.dias } : {}), N = GRUPAL.niveles.map((x, i) => ({ ...x, ...(g && g.niveles && g.niveles[i] ? g.niveles[i] : {}) }));
  const ej = (desde, pc) => { const enc = desde, p16 = Math.ceil(enc / 16), t = p16 * PACK.p16.precio; return `${p16} paquetes de 16 = ${pesos(t)} → ${pesos(Math.round(t * (1 - pc / 100)))}`; };
  $('grBox').innerHTML = `<div class="scroll"><table><tr><th></th><th>Nivel</th><th>Desde (enchiladas)</th><th>Descuento %</th><th>Ejemplo</th></tr>`
    + N.map((x, i) => `<tr><td><span style="display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:${x.color};color:#fff;font-size:18px">${x.icono}</span></td><td><b style="color:${x.color}">${esc(x.nombre)}</b></td><td><input type="number" min="1" max="5000" data-gr="desde" data-i="${i}" value="${x.desde}" style="width:90px"></td><td><input type="number" min="0" max="50" step="0.5" data-gr="pc" data-i="${i}" value="${x.pc}" style="width:80px"></td><td class="pq" data-grej="${i}">${ej(x.desde, x.pc)}</td></tr>`).join('')
    + `</table></div><div class="fila" style="margin:14px 0 0"><label>Máximo por pedido <input type="number" id="grMax" min="1" max="5000" value="${G.max}" style="width:90px"> enchiladas</label><label>Anticipación <input type="number" id="grDias" min="0" max="15" value="${G.dias}" style="width:70px"> días</label><button class="btn" id="grGuardar">Guardar descuentos</button><span class="nota" style="margin:0" id="grMsg"></span></div>`;
  $('grBox').oninput = () => N.forEach((x, i) => { const d = +document.querySelector(`[data-gr="desde"][data-i="${i}"]`).value, p = +document.querySelector(`[data-gr="pc"][data-i="${i}"]`).value; document.querySelector(`[data-grej="${i}"]`).textContent = ej(d, p); });
  $('grGuardar').onclick = async () => {
    const niveles = N.map((x, i) => ({ desde: +document.querySelector(`[data-gr="desde"][data-i="${i}"]`).value, pc: +document.querySelector(`[data-gr="pc"][data-i="${i}"]`).value }));
    try { await api('/api/tablero/grupal', { method: 'PUT', body: JSON.stringify({ grupal: { niveles, max: +$('grMax').value, dias: +$('grDias').value } }) }); toast('Guardado: la app, el bot y la API ya cobran estos descuentos.'); $('grMsg').textContent = ''; }
    catch (e) { $('grMsg').textContent = e.s === 403 ? 'Para cambiarlos se necesita el permiso de precios.' : 'No se guardó: ' + (e.d && e.d.error || e.message); }
  };
}
window.pintarBot = pintarBot; window.pintarGrupal = pintarGrupal;
