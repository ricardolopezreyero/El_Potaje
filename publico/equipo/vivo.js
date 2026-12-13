// RLR · El Potaje · pedidos en vivo — Ricardo López Reyero
// Lo comparten Preparación, Ventanilla y el Tablero, para que las tres pantallas digan lo mismo:
//  · alertaDe(p): el color de la tarjeta y por qué (rojo = urge, ámbar = revisa, naranja = llévaselo).
//  · pintarVivo(lista, tarjetas, vacío): pinta una columna sin parpadear. Lo nuevo entra con brillo,
//    lo que se va sale de lado, y una tarjeta que no cambió no se toca.
(function () {
  // tiempos de alerta (minutos). Se ajustan aquí y aplican en las tres pantallas.
  const VIVO = { AVISA_ANTES: 5, PREP_LARGO: 12, DRIVE_AMBAR: 4, DRIVE_ROJO: 8, LISTO_ESPERA: 15, DRIVE_LISTO: 2 };
  const min = (ms) => Math.max(1, Math.round(ms / 60000));
  function alertaDe(p, ahora = Date.now()) {
    const e = p.estado, drive = p.canal === 'drive';
    if (e === 'entregado' || e === 'cancelado') return null;
    if (e === 'listo') {
      if (drive && ahora - (p.listo_en || ahora) > VIVO.DRIVE_LISTO * 60e3) return { n: 'nar', t: `Empacado hace ${min(ahora - p.listo_en)} min y el cliente está en la ventanilla: entrégalo` };
      if (!drive && p.llego) return { n: 'nar', t: `Ya llegó${p.bahia ? ' a la bahía ' + p.bahia : ''}: llévaselo` };
      if (!drive && ahora - Math.max(p.listo_en || 0, p.recoge) > VIVO.LISTO_ESPERA * 60e3) return { n: 'ambar', t: `Listo y no ha llegado: su hora era ${new Date(p.recoge).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}` };
      return null;
    }
    // en cola o preparando
    if (drive) {
      const w = ahora - p.creado;
      if (w > VIVO.DRIVE_ROJO * 60e3) return { n: 'rojo', t: `Lleva ${min(w)} min esperando en la ventanilla` };
      if (w > VIVO.DRIVE_AMBAR * 60e3) return { n: 'ambar', t: `Lleva ${min(w)} min esperando en la ventanilla` };
    } else {
      if (p.llego) return { n: 'rojo', t: `Ya llegó hace ${min(ahora - p.llego)} min y no está listo` };
      if (ahora > p.recoge) return { n: 'rojo', t: `Ya pasó su hora (${min(ahora - p.recoge)} min tarde)` };
      if (e === 'nuevo' && p.recoge - ahora < VIVO.AVISA_ANTES * 60e3) return { n: 'ambar', t: `Pasa en ${min(p.recoge - ahora)} min y nadie lo ha tomado` };
    }
    if (e === 'preparando' && p.tomado && ahora - p.tomado > VIVO.PREP_LARGO * 60e3) return { n: 'ambar', t: `Lleva ${min(ahora - p.tomado)} min preparándose` };
    return null;
  }
  const alertaHTML = (a) => a ? `<div class="al-ban al-${a.n}">${a.n === 'nar' ? '🚗' : '⚠'} ${a.t}</div>` : '';
  const alertaClase = (a) => a ? 'al al-' + a.n : '';

  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tpl = document.createElement('template');
  const nodo = (html) => { tpl.innerHTML = html.trim(); return tpl.content.firstElementChild; };
  function sacar(n) {
    n.classList.add('v-sale'); n.removeAttribute('data-id');
    if (quieto || !n.animate) return n.remove();
    const h = n.offsetHeight, mb = getComputedStyle(n).marginBottom;
    n.style.overflow = 'hidden';
    n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(28px) scale(.97)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () =>
      n.animate([{ height: h + 'px', marginBottom: mb, paddingTop: getComputedStyle(n).paddingTop, paddingBottom: getComputedStyle(n).paddingBottom }, { height: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).onfinish = () => n.remove();
  }
  // tarjetas = [{ id, html }] en el orden en que deben quedar; cada html es un solo elemento con data-id
  function pintarVivo(lista, tarjetas, vacio = '') {
    if (!lista) return;
    const primera = !lista._vivo; lista._vivo = true;
    const hay = new Map(); [...lista.children].forEach((n) => { if (n.dataset.id) hay.set(n.dataset.id, n); else if (n.hasAttribute('data-vacio')) n.remove(); });
    const quedan = new Set(tarjetas.map((t) => t.id));
    hay.forEach((n, id) => { if (!quedan.has(id)) sacar(n); });
    let cursor = lista.firstElementChild;
    for (const t of tarjetas) {
      let n = hay.get(t.id);
      if (n && n._h !== t.html) {
        const nuevo = nodo(t.html); nuevo._h = t.html;
        // lo que el usuario dejó abierto se queda abierto
        n.querySelectorAll('details[open]').forEach((d, i) => { const x = nuevo.querySelectorAll('details')[i]; if (x) x.open = true; });
        if (n._brillo) nuevo.classList.add('v-entra');
        n.replaceWith(nuevo); if (cursor === n) cursor = nuevo; n = nuevo;
      }
      if (!n) { n = nodo(t.html); n._h = t.html; if (!primera && !quieto) { n.classList.add('v-entra'); n._brillo = true; setTimeout(() => { n._brillo = false; }, 1700); } }
      while (cursor && cursor.classList.contains('v-sale')) cursor = cursor.nextElementSibling;
      if (cursor !== n) lista.insertBefore(n, cursor); else cursor = cursor.nextElementSibling;
    }
    if (!tarjetas.length && vacio) { const v = nodo(vacio); v.setAttribute('data-vacio', ''); lista.appendChild(v); }
  }

  const css = document.createElement('style');
  css.textContent = `
  @keyframes vEntra{from{opacity:0;transform:translateY(-10px) scale(.97)}to{opacity:1;transform:none}}
  @keyframes vBrillo{0%{box-shadow:0 0 0 4px rgba(230,126,34,.55)}100%{box-shadow:0 0 0 0 rgba(230,126,34,0)}}
  .v-entra{animation:vEntra .38s cubic-bezier(.2,.8,.2,1),vBrillo 1.6s ease-out}
  .v-sale{pointer-events:none}
  @keyframes vLate{0%,100%{box-shadow:0 0 0 3px #fecaca}50%{box-shadow:0 0 0 7px #fee2e2}}
  .al-rojo{border-color:#ef4444!important;background:#fff5f5!important}
  .al.al-rojo:not(.v-entra){animation:vLate 1.8s ease-in-out infinite}
  .al-ambar{border-color:#f59e0b!important;background:#fffbeb!important}
  .al-nar{border-color:#E67E22!important;background:#fff7ed!important;box-shadow:0 0 0 3px rgba(230,126,34,.22)}
  .al-ban{display:flex;gap:6px;align-items:flex-start;font-size:13.5px;font-weight:800;border-radius:10px;padding:7px 10px;margin:0 0 10px;line-height:1.3;background:none!important;border:0!important;animation:none!important;box-shadow:none!important}
  .al-ban.al-rojo{color:#b91c1c;background:#fee2e2!important}.al-ban.al-ambar{color:#92400e;background:#fef3c7!important}.al-ban.al-nar{color:#9a3412;background:#ffedd5!important}
  @media (prefers-reduced-motion: reduce){.v-entra,.al.al-rojo{animation:none!important}}`;
  document.head.appendChild(css);
  Object.assign(window, { VIVO, alertaDe, alertaHTML, alertaClase, pintarVivo });
})();
