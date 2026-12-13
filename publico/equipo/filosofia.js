// RLR · El Potaje · «Por qué El Potaje es así» — Ricardo López Reyero
// Todo el equipo (dueñas, encargadas, cocina, ventanilla) pasa por aquí antes de entrar: unas láminas y un texto corto.
// No hay botón para cerrarlo: se entra al terminar de leer. El servidor lo registra y, sin eso, la API del equipo contesta 428.
// Si se cambia el texto, sube FILOSOFIA_V en src/pedidos.js y todos lo vuelven a leer.
(function () {
  const AZ = '#2B2E83', NA = '#E67E22', RO = '#C0392B', VE = '#2E8B57', VR = '#1F5F3F', FR = '#5A3B2E', AR = '#F2C77A';
  const enchis = (y, c) => [0, 1, 2].map((i) => `<rect x="${70 + i * 4}" y="${y + i * 26}" width="150" height="22" rx="11" fill="${c}" transform="rotate(-8 145 ${y + i * 26})"/><path d="M${92 + i * 4} ${y + 6 + i * 26}q8 6 16 0t16 0t16 0t16 0" stroke="#fff" stroke-width="3" fill="none" opacity=".75" transform="rotate(-8 145 ${y + i * 26})"/>`).join('');
  const plato = (c) => `<ellipse cx="200" cy="150" rx="170" ry="62" fill="#fff" stroke="#e5e7eb" stroke-width="3"/><ellipse cx="200" cy="150" rx="140" ry="46" fill="#f8fafc"/>${enchis(118, c)}<ellipse cx="282" cy="132" rx="44" ry="22" fill="${AR}"/><ellipse cx="282" cy="168" rx="44" ry="20" fill="${FR}"/>`;
  const vapor = (x) => [0, 1, 2].map((i) => `<path d="M${x + i * 34} 70c-10-14 10-22 0-38" stroke="#cbd5e1" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
  const SVG = {
    plato: `<svg viewBox="0 0 400 230">${vapor(150)}${plato(RO)}</svg>`,
    olla: `<svg viewBox="0 0 400 230">${vapor(150)}<rect x="110" y="90" width="180" height="110" rx="22" fill="${AZ}"/><rect x="96" y="80" width="208" height="22" rx="11" fill="#1b1d55"/><rect x="70" y="112" width="44" height="14" rx="7" fill="#1b1d55"/><rect x="286" y="112" width="44" height="14" rx="7" fill="#1b1d55"/><text x="200" y="160" font-size="30" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">HOY</text><text x="200" y="186" font-size="14" font-weight="700" fill="#c7caff" text-anchor="middle" font-family="system-ui">+60 °C</text></svg>`,
    facil: `<svg viewBox="0 0 400 230"><rect x="70" y="20" width="110" height="196" rx="20" fill="${AZ}"/><rect x="80" y="40" width="90" height="150" rx="8" fill="#fff"/>${[0, 1, 2].map((i) => `<circle cx="125" cy="${74 + i * 42}" r="15" fill="${i < 2 ? NA : VE}"/><text x="125" y="${80 + i * 42}" font-size="16" font-weight="900" fill="#fff" text-anchor="middle" font-family="system-ui">${i < 2 ? i + 1 : '✓'}</text>`).join('')}<g transform="translate(205 120)"><rect x="0" y="20" width="160" height="50" rx="16" fill="${NA}"/><path d="M24 20l20-30h70l22 30z" fill="${NA}"/><path d="M50 16l12-18h46l13 18z" fill="#fde7d1"/><circle cx="36" cy="72" r="16" fill="#1f2937"/><circle cx="124" cy="72" r="16" fill="#1f2937"/></g></svg>`,
    rapido: `<svg viewBox="0 0 400 230"><circle cx="200" cy="128" r="88" fill="#fff" stroke="${AZ}" stroke-width="12"/><rect x="186" y="18" width="28" height="22" rx="6" fill="${AZ}"/><path d="M200 128L200 62" stroke="${NA}" stroke-width="10" stroke-linecap="round"/><path d="M200 128L246 150" stroke="${AZ}" stroke-width="8" stroke-linecap="round"/><circle cx="200" cy="128" r="10" fill="${AZ}"/><path d="M200 40a88 88 0 0 1 76 44" stroke="${NA}" stroke-width="12" fill="none"/>${[40, 70, 100].map((x, i) => `<rect x="${x - 30}" y="${100 + i * 26}" width="${60 - i * 12}" height="8" rx="4" fill="#cbd5e1"/>`).join('')}</svg>`,
    simple: `<svg viewBox="0 0 400 230"><text x="96" y="34" font-size="15" font-weight="800" fill="#94a3b8" text-anchor="middle" font-family="system-ui">ANTES · 21</text>${Array.from({ length: 21 }, (_, i) => `<rect x="${44 + (i % 3) * 36}" y="${46 + Math.floor(i / 3) * 24}" width="30" height="16" rx="5" fill="#e2e8f0"/>`).join('')}<path d="M182 120h40" stroke="${NA}" stroke-width="10" stroke-linecap="round"/><path d="M214 104l18 16-18 16" stroke="${NA}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="304" y="34" font-size="15" font-weight="900" fill="${AZ}" text-anchor="middle" font-family="system-ui">HOY · 13</text>${Array.from({ length: 13 }, (_, i) => `<rect x="${252 + (i % 3) * 36}" y="${46 + Math.floor(i / 3) * 34}" width="30" height="24" rx="6" fill="${[RO, VE, NA, VR][i % 4]}"/>`).join('')}</svg>`,
    enfoque: `<svg viewBox="0 0 400 230">${[[RO, 'ROJAS'], [VE, 'VERDES'], [NA, 'ENTOMATADAS']].map(([c, t], i) => `<g transform="translate(${30 + i * 120} 30)"><circle cx="50" cy="50" r="46" fill="${c}"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="4" opacity=".55"/><text x="50" y="126" font-size="13" font-weight="900" fill="#334155" text-anchor="middle" font-family="system-ui">${t}</text></g>`).join('')}<rect x="80" y="178" width="240" height="34" rx="17" fill="${AZ}"/><text x="200" y="200" font-size="14" font-weight="800" fill="#fff" text-anchor="middle" font-family="system-ui">+ arroz · frijoles · aguas · torta</text></svg>`,
  };
  const LAMINAS = [
    ['plato', 'BIENVENIDA AL EQUIPO', 'Que comer bien sea más fácil que comer mal.', 'Es la razón de todo lo que hacemos. Antes de entrar, en un par de minutos, te contamos por qué El Potaje es así.'],
    ['olla', 'COMIDA DE VERDAD', 'Hecha hoy, como en casa.', 'Recetas de la casa, pocas y siempre iguales. Lo caliente, arriba de 60 °C; lo frío, abajo de 7 °C.'],
    ['facil', 'FÁCIL', 'Pedirla tiene que ser facilísimo.', 'Tres toques en la app, o desde el carro en la ventanilla. Sin bajarse.'],
    ['rapido', 'RÁPIDO', 'Y más rápido que el promedio.', 'Queremos que nadie espere: que llegue, se lo llevemos al carro y siga su camino a casa.'],
    ['simple', 'SIMPLE', 'Para ser rápidos, hay que ser simples.', 'El menú pasó de 21 cosas a 13, y lo que hace la cocina, de 41 a 13.'],
    ['enfoque', 'ENFOQUE', 'Hacemos pocas cosas, muy bien.', 'Enchiladas, arroz, frijoles, aguas y torta de elote: lo que Torreón le ha pedido a El Potaje durante años.'],
  ];
  const TEXTO = `
    <h2>Lo que queremos</h2>
    <p>El Potaje existe para que <b>comer bien sea más fácil que comer mal</b>. Comida de verdad, hecha hoy, como en casa. Y que pedirla sea tan fácil y tan rápido como pedir comida rápida.</p>
    <p>Eso es lo que nos hace distintos: <b>comida casera, con la rapidez de la comida rápida.</b></p>
    <h2>Por qué eso nos obliga a ser simples</h2>
    <p>Ser rápidos no sale de correr más. Sale de tener <b>pocas cosas, siempre iguales y preparadas desde antes</b>. Cada platillo que se agrega es otra receta, otros ingredientes, otro paso en la cocina y otra pregunta en la ventanilla. Y cada pregunta es un minuto más de fila.</p>
    <h2>Por qué enchiladas</h2>
    <p>En los años de El Potaje, lo que más se ha vendido, una y otra vez, son <b>las enchiladas</b>: rojas, verdes y entomatadas, con arroz y frijoles. No lo inventamos: es lo que la gente ya nos pide.</p>
    <p>Por eso son el centro de todo: <b>tres sabores fijos</b> (rojas de queso, verdes de pollo o de res, y entomatadas de queso), en plato o en orden de 6, y en paquetes para la casa.</p>
    <h2>Por qué arroz, frijoles y lo demás</h2>
    <p>El arroz y los frijoles completan el plato y se hacen en la cocina central en cantidad, siempre iguales. Las aguas de jamaica y de limón y la torta de elote completan la comida sin abrir otra cocina. Los litros son para la casa. <b>Todo sale de los mismos pocos ingredientes.</b></p>
    <h2>Qué nos da ser simples</h2>
    <ul>
      <li><b>Enfoque.</b> Todos sabemos qué hacemos y cómo se hace bien.</li>
      <li><b>Rapidez.</b> Lo que ya está listo se arma en segundos.</li>
      <li><b>Siempre igual.</b> El cliente sabe lo que va a recibir, y por eso regresa.</li>
      <li><b>Menos desperdicio.</b> Pocos ingredientes, que se compran mejor y no se echan a perder.</li>
      <li><b>Se aprende rápido.</b> Alguien nuevo aprende el menú completo pronto.</li>
      <li><b>Un día a día más tranquilo.</b> Menos que preparar, menos errores, menos estrés. Una vida más simple para todos.</li>
    </ul>
    <p>Y cuando todo es simple, El Potaje puede crecer: abrir otro lugar es repetir lo mismo.</p>
    <h2>Lo que te pedimos</h2>
    <ul>
      <li><b>Hazlo igual cada vez.</b> Así sale rápido y así sale bien.</li>
      <li><b>Antes de proponer algo nuevo para el menú</b>, pregúntate: ¿lo hace más fácil y más rápido, para el cliente y para nosotros? Si no, no entra.</li>
      <li><b>Si algo nos hace lentos, dilo.</b> Simplificarlo también es parte del trabajo.</li>
    </ul>
    <p class="firma">Que comer bien sea más fácil que comer mal.</p>`;
  const CSS = `
  .fil-velo{position:fixed;inset:0;z-index:9999;background:#f4f5fb;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:Roboto,system-ui,-apple-system,sans-serif;color:#0f172a}
  .fil-caja{max-width:720px;margin:0 auto;padding:28px 22px 40px;min-height:100%;display:flex;flex-direction:column;justify-content:center}
  .fil-top{display:flex;align-items:center;gap:10px;font-weight:900;letter-spacing:.14em;font-size:13px;color:${AZ}}
  .fil-top img{width:34px;height:34px;border-radius:10px}.fil-top span{margin-left:auto;letter-spacing:0;color:#64748b;font-weight:700}
  .fil-lam{background:#fff;border-radius:26px;padding:22px 26px 28px;margin-top:18px;box-shadow:0 10px 40px rgba(43,46,131,.10);display:flex;flex-direction:column}
  .fil-txt-caja{justify-content:flex-start}
  .fil-lam svg{width:100%;max-height:250px;margin:4px 0 10px}
  .fil-k{font-size:13px;font-weight:900;letter-spacing:.16em;color:${NA}}
  .fil-h{font-size:clamp(28px,6vw,42px);font-weight:900;line-height:1.08;letter-spacing:-.8px;margin:8px 0 12px}
  .fil-p{font-size:18px;line-height:1.5;color:#334155}
  .fil-pts{display:flex;gap:6px;justify-content:center;margin:20px 0 14px}.fil-pts i{width:9px;height:9px;border-radius:9px;background:#cbd5e1;transition:.2s}.fil-pts i.on{width:28px;background:${AZ}}
  .fil-bts{display:flex;gap:10px}.fil-bts button,.fil-ok{font:inherit;border:0;border-radius:16px;padding:16px 20px;font-size:17px;font-weight:800;cursor:pointer}
  .fil-sig{flex:1;background:${NA};color:#fff}.fil-atr{background:#fff;color:#334155;border:1.5px solid #e2e8f0!important}
  .fil-txt{background:#fff;border-radius:26px;padding:26px 28px;margin-top:18px;box-shadow:0 10px 40px rgba(43,46,131,.10)}
  .fil-txt h1{font-size:clamp(26px,5.5vw,36px);font-weight:900;letter-spacing:-.6px;line-height:1.1;margin:0 0 6px}
  .fil-txt .lee{color:#64748b;font-size:15px;margin:0 0 6px}
  .fil-txt h2{font-size:20px;font-weight:900;color:${AZ};margin:26px 0 8px}
  .fil-txt p,.fil-txt li{font-size:17px;line-height:1.6;color:#334155}.fil-txt p{margin:0 0 10px}.fil-txt ul{padding-left:20px;margin:6px 0 12px}.fil-txt li{margin-bottom:6px}
  .fil-txt .firma{margin-top:24px;font-size:20px;font-weight:900;color:#0f172a;text-align:center}
  .fil-fin{padding:18px 0 8px}
  .fil-chk{display:flex;gap:12px;align-items:flex-start;background:#fff;border:2px solid #e2e8f0;border-radius:16px;padding:14px 16px;font-size:16px;font-weight:700;cursor:pointer;line-height:1.4}
  .fil-chk input{width:24px;height:24px;flex:none;accent-color:${AZ}}.fil-chk.off{opacity:.55;cursor:default}
  .fil-ok{width:100%;margin-top:10px;background:${AZ};color:#fff}.fil-ok:disabled{background:#cbd5e1;cursor:default}
  .fil-nota{text-align:center;font-size:13.5px;color:#64748b;margin-top:8px}
  .fil-x{position:fixed;top:14px;right:16px;z-index:10000;border:0;background:#fff;border-radius:99px;padding:10px 16px;font-weight:800;box-shadow:0 2px 10px rgba(0,0,0,.12);cursor:pointer}`;
  let raiz = null;
  function montar() { if (!document.getElementById('fil-css')) { const st = document.createElement('style'); st.id = 'fil-css'; st.textContent = CSS; document.head.appendChild(st); } raiz = document.createElement('div'); raiz.className = 'fil-velo'; raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); document.body.appendChild(raiz); document.documentElement.style.overflow = 'hidden'; }
  function quitar() { if (raiz) raiz.remove(); raiz = null; document.documentElement.style.overflow = ''; document.removeEventListener('keydown', teclas); }
  let st = null;
  function teclas(e) { if (!st || st.paso >= LAMINAS.length) return; if (e.key === 'ArrowRight') ir(st.paso + 1); if (e.key === 'ArrowLeft' && st.paso > 0) ir(st.paso - 1); }
  function ir(n) { st.paso = n; raiz.scrollTop = 0; n < LAMINAS.length ? lamina() : texto(); }
  const cab = (lado) => `<div class="fil-top"><img src="/pedir/icono-192.png" alt="">EL POTAJE<span>${lado}</span></div>`;
  function lamina() {
    const [svg, k, h, p] = LAMINAS[st.paso], ult = st.paso === LAMINAS.length - 1;
    raiz.innerHTML = `${st.libre ? '<button class="fil-x" data-x>Cerrar</button>' : ''}<div class="fil-caja">${cab(`${st.paso + 1} de ${LAMINAS.length}`)}
      <div class="fil-lam">${SVG[svg]}<div class="fil-k">${k}</div><div class="fil-h">${h}</div><div class="fil-p">${p}</div></div>
      <div class="fil-pts">${LAMINAS.map((_, i) => `<i class="${i === st.paso ? 'on' : ''}"></i>`).join('')}</div>
      <div class="fil-bts">${st.paso ? '<button class="fil-atr" data-a>Atrás</button>' : ''}<button class="fil-sig" data-s>${ult ? 'Leer por qué' : 'Siguiente'}</button></div></div>`;
    raiz.querySelector('[data-s]').onclick = () => ir(st.paso + 1);
    const a = raiz.querySelector('[data-a]'); if (a) a.onclick = () => ir(st.paso - 1);
    const x = raiz.querySelector('[data-x]'); if (x) x.onclick = quitar;
  }
  function texto() {
    const nom = (st.nombre || '').split(' ')[0];
    raiz.innerHTML = `${st.libre ? '<button class="fil-x" data-x>Cerrar</button>' : ''}<div class="fil-caja fil-txt-caja">${cab('Lectura · 2 min')}
      <article class="fil-txt"><h1>Por qué El Potaje es así</h1><p class="lee">${nom ? esc2(nom) + ', léelo' : 'Léelo'} con calma. Al final hay que confirmarlo para entrar.</p>${TEXTO}<div id="fil-fin"></div></article>
      ${st.libre ? '<div class="fil-bts" style="margin-top:16px"><button class="fil-atr" data-a>Ver las láminas otra vez</button></div>' : `<div class="fil-fin">
        <label class="fil-chk off" id="fil-chk"><input type="checkbox" disabled><span>Lo leí y entiendo por qué El Potaje es así: pocas cosas, muy bien hechas, rápido y siempre igual.</span></label>
        <button class="fil-ok" disabled>Entrar</button><div class="fil-nota" id="fil-nota">Baja hasta el final para confirmar.</div>
        <div class="fil-bts" style="margin-top:8px"><button class="fil-atr" data-a style="flex:1">Ver las láminas otra vez</button></div></div>`}</div>`;
    const a = raiz.querySelector('[data-a]'); if (a) a.onclick = () => ir(0);
    const x = raiz.querySelector('[data-x]'); if (x) x.onclick = quitar;
    if (st.libre) return;
    const chkL = raiz.querySelector('#fil-chk'), chk = chkL.querySelector('input'), ok = raiz.querySelector('.fil-ok'), nota = raiz.querySelector('#fil-nota');
    // se confirma solo después de llegar al final del texto
    const fin = raiz.querySelector('#fil-fin');
    const ver = () => { const r = fin.getBoundingClientRect(); if (r.top < innerHeight - 120) { chk.disabled = false; chkL.classList.remove('off'); nota.textContent = 'Marca la casilla para entrar.'; raiz.removeEventListener('scroll', ver); } };
    raiz.addEventListener('scroll', ver, { passive: true }); setTimeout(ver, 300);
    chk.onchange = () => { ok.disabled = !chk.checked; };
    ok.onclick = async () => {
      ok.disabled = true; ok.textContent = 'Guardando…';
      try { await st.enviar(st.v); quitar(); st.alTerminar(); }
      catch (e) { ok.disabled = false; ok.textContent = 'Entrar'; nota.textContent = 'No se guardó: revisa el internet y vuelve a tocar «Entrar».'; }
    };
  }
  const esc2 = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.Filosofia = {
    // yo = respuesta de /api/equipo/yo; enviar(v) guarda en el servidor; alTerminar() abre la pantalla
    exigir({ yo, enviar, alTerminar }) {
      if ((yo.filosofia || 0) >= (yo.filosofiaV || 1)) return alTerminar();
      montar(); st = { paso: 0, v: yo.filosofiaV || 1, nombre: yo.nombre, enviar, alTerminar, libre: false }; document.addEventListener('keydown', teclas); lamina();
    },
    // para volver a verla cuando sea, sin candado
    ver() { montar(); st = { paso: 0, libre: true }; document.addEventListener('keydown', teclas); lamina(); },
  };
})();
