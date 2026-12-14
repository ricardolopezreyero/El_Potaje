// RLR · El Potaje · páginas para clientes: tamaño de letra, contraste y los datos vivos del tablero — Ricardo López Reyero
// Los precios, los porcentajes de saldo y los descuentos grupales salen de /pedir/catalogo.js (lo que está en el tablero hoy),
// así que la página nunca se queda con un número viejo. El texto escrito trae el número de hoy por si el script no carga.
(function () {
  const LS = 'potaje_sitio', st = JSON.parse(localStorage.getItem(LS) || '{}'), html = document.documentElement;
  const pon = () => { html.style.setProperty('--t', (st.t || 17) + 'px'); document.body.classList.toggle('contraste', !!st.c); localStorage.setItem(LS, JSON.stringify(st)); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    const a = b.dataset.acc; if (a === '-') st.t = Math.max(14, (st.t || 17) - 1); if (a === '+') st.t = Math.min(24, (st.t || 17) + 1); if (a === 'c') st.c = !st.c; pon();
  });
  pon();
  const M = self.MENU_POTAJE, AJ = self.AJUSTES_POTAJE || {};
  if (!M) return;
  const pesos = (n) => '$' + Math.round(n).toLocaleString('es-MX');
  const precio = (k) => {
    const [g, id] = k.split('.');
    if (g === 'form') return (M.FORM[id] || {}).precio; if (g === 'pack') return (M.PACK[id] || {}).precio; if (g === 'combo') return (M.COMBO[id] || {}).precio;
    const l = { litro: M.LITRO, extra: M.EXTRA, comp: M.COMP }[g]; return l ? (l.find((x) => x.id === id) || {}).precio : undefined;
  };
  document.querySelectorAll('[data-precio]').forEach((e) => { const v = precio(e.dataset.precio); if (v) e.textContent = pesos(v); });
  const sal = Object.assign({ ref: 3, tarjeta: 2 }, AJ.saldo || {});
  document.querySelectorAll('[data-saldo]').forEach((e) => { e.textContent = sal[e.dataset.saldo]; });
  const G = M.grupal();
  document.querySelectorAll('[data-grupal]').forEach((e) => {
    const k = e.dataset.grupal, m = k.match(/^(desde|pc|nombre|icono)(\d)$/);
    e.textContent = m ? G.niveles[+m[2]][m[1]] : k === 'max' ? G.max : k === 'dias' ? G.dias : e.textContent;
  });
  window.SitioPotaje = { M, G, pesos, sal };
})();
