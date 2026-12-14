// RLR · El Potaje · el chat del bot de pedidos en la app (/pedir/) y en la página — Ricardo López Reyero
// Es el mismo bot de WhatsApp y correo (src/bot.js): lee el pedido como se escribe, lo cotiza con los precios vivos,
// manda la liga armada y, con correo verificado, lo deja hecho. En la app, si ya entró con Google, no pide código.
// Uso: <script src="/chat.js" defer></script>
(function () {
  if (window.__chatPotaje) return; window.__chatPotaje = 1;
  const enApp = location.pathname.startsWith('/pedir');
  const LS = 'potaje_chat', ID = 'potaje_chat_id';
  let id = localStorage.getItem(ID); if (!id) { id = 'web-' + Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(ID, id); }
  let hist = []; try { hist = JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) {}
  const css = `
#cpB{position:fixed;right:16px;bottom:${enApp ? 92 : 20}px;z-index:40;border:0;border-radius:999px;background:#E67E22;color:#fff;font:800 15px/1 Roboto,system-ui,Arial,sans-serif;padding:14px 18px;box-shadow:0 8px 24px rgba(230,126,34,.4);cursor:pointer;display:flex;gap:8px;align-items:center;transition:bottom .25s}
#cpB.sinBarra{bottom:20px}
#cpP{position:fixed;right:16px;bottom:16px;z-index:41;width:min(400px,calc(100vw - 24px));height:min(620px,calc(100vh - 32px));background:#fff;border-radius:20px;box-shadow:0 18px 50px rgba(29,31,79,.3);display:none;flex-direction:column;overflow:hidden;font-family:Roboto,system-ui,Arial,sans-serif;color:#1d1f4f}
#cpP.on{display:flex}
#cpP header{background:#2B2E83;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}
#cpP header b{display:block;font-size:15px}#cpP header small{opacity:.8;font-size:12px}
#cpP header button{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;border-radius:10px;padding:6px 10px;font-size:15px;cursor:pointer}
#cpM{flex:1;overflow:auto;padding:14px;background:#f6f6fb;display:flex;flex-direction:column;gap:10px}
.cpm{max-width:88%;padding:10px 12px;border-radius:14px;font-size:14.5px;line-height:1.45;white-space:normal;word-wrap:break-word}
.cpm.cp-bot{background:#fff;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 1px 4px rgba(43,46,131,.08)}
.cpm.cp-yo{background:#2B2E83;color:#fff;align-self:flex-end;border-bottom-right-radius:4px;white-space:pre-wrap}
.cpm a{color:#E67E22;font-weight:700;word-break:break-all}
.cpm.cp-esc{opacity:.6;font-style:italic}
#cpC{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 0;background:#fff}
#cpC button{border:1px solid #d9dbef;background:#fff;color:#2B2E83;border-radius:999px;padding:6px 11px;font-size:13px;font-weight:700;cursor:pointer}
#cpF{display:flex;gap:8px;padding:10px 12px 12px;background:#fff;border-top:1px solid #eef0fb}
#cpT{flex:1;resize:none;border:1px solid #d9dbef;border-radius:12px;padding:10px 12px;font:15px Roboto,system-ui,Arial,sans-serif;max-height:120px;min-height:44px}
#cpS{border:0;background:#E67E22;color:#fff;border-radius:12px;padding:0 16px;font-weight:800;font-size:15px;cursor:pointer}
@media (max-width:520px){#cpP{right:0;bottom:0;width:100vw;height:100dvh;border-radius:0}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const b = document.createElement('button'); b.id = 'cpB'; b.type = 'button'; b.innerHTML = '💬 <span>Pedir por chat</span>'; b.setAttribute('aria-label', 'Pedir por chat');
  const p = document.createElement('section'); p.id = 'cpP'; p.setAttribute('aria-label', 'Chat de pedidos');
  p.innerHTML = `<header><span style="font-size:22px">💬</span><div><b>Pedidos por chat</b><small>Escribe tu pedido como lo dirías</small></div><button id="cpN" title="Empezar de nuevo" aria-label="Empezar de nuevo">↺</button><button id="cpX" aria-label="Cerrar">✕</button></header>
  <div id="cpM" aria-live="polite"></div>
  <div id="cpC"><button data-t="menú">Ver menú</button><button data-t="Quiero 2 paquetes de 16 rojas y verdes, uno sin cebolla">Ejemplo</button><button data-t="Somos un grupo de 30 personas, ¿cuánto sale?">Para un grupo</button><button data-t="horario">Horario</button></div>
  <form id="cpF"><textarea id="cpT" rows="1" placeholder="Ej.: 3 platos de verdes y 3 aguas, hoy a las 2 en Jardín" aria-label="Tu mensaje"></textarea><button id="cpS" type="submit">Enviar</button></form>`;
  document.body.appendChild(b); document.body.appendChild(p);
  const M = p.querySelector('#cpM'), T = p.querySelector('#cpT');
  const escH = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const burbuja = (de, html, cl = '') => { const d = document.createElement('div'); d.className = 'cpm cp-' + de + (cl ? ' cp-' + cl : ''); d.innerHTML = html; M.appendChild(d); M.scrollTop = M.scrollHeight; return d; };
  const pintar = () => { M.innerHTML = ''; if (!hist.length) burbuja('bot', '¡Hola! Escríbeme tu pedido como lo dirías: <b>«2 paquetes de 16 rojas y verdes, uno sin cebolla, mañana a las 2 en Jardín»</b>. Te digo el total al momento y lo dejo listo.'); hist.forEach((m) => burbuja(m.de, m.de === 'yo' ? escH(m.t) : m.h)); };
  const guardar = () => { hist = hist.slice(-40); localStorage.setItem(LS, JSON.stringify(hist)); };
  // el número de «Ejemplo» y «Para un grupo» se reemplaza por lo que la persona quiera
  async function enviar(t) {
    t = String(t || '').trim(); if (!t) return;
    hist.push({ de: 'yo', t }); guardar(); burbuja('yo', escH(t));
    const esp = burbuja('bot', 'Escribiendo…', 'esc');
    const L = window.LoginCT, pase = L && L.pase ? L.pase() || '' : '';
    try {
      const r = await fetch('/api/bot/web', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contacto: id, texto: t, pase, donde: enApp ? 'app' : 'web' }) });
      const d = await r.json(); esp.remove();
      const h = d.html || escH(d.error || 'No se pudo. Intenta otra vez.');
      hist.push({ de: 'bot', h }); guardar(); burbuja('bot', h);
    } catch (e) { esp.remove(); burbuja('bot', 'Sin conexión. Revisa tu internet e intenta otra vez.'); }
  }
  const abrir = (on) => { p.classList.toggle('on', on); b.style.display = on ? 'none' : ''; if (on) { pintar(); setTimeout(() => T.focus(), 50); } };
  b.onclick = () => abrir(true);
  p.querySelector('#cpX').onclick = () => abrir(false);
  p.querySelector('#cpN').onclick = () => { hist = []; guardar(); enviar('empezar de nuevo'); };
  p.querySelector('#cpC').onclick = (e) => { const x = e.target.closest('[data-t]'); if (x) enviar(x.dataset.t); };
  p.querySelector('#cpF').onsubmit = (e) => { e.preventDefault(); const t = T.value; T.value = ''; enviar(t); };
  T.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); p.querySelector('#cpF').requestSubmit(); } });
  // en la app el botón se sube cuando aparece la barra del pedido
  if (enApp) { const ver = () => { const br = document.getElementById('barra'); b.classList.toggle('sinBarra', !(br && br.classList.contains('si'))); }; setInterval(ver, 600); ver(); }
  window.ChatPotaje = { abrir: () => abrir(true), enviar };
  if (location.hash === '#chat') abrir(true);
})();
