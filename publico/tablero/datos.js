// RLR · El Potaje · tablero: recetas base, insumos, de pedidos a producción y de producción a compras — Ricardo López Reyero
// Todo lo de aquí es la BASE ESTIMADA: las dueñas la cambian en «Recetas y precios» y se guarda en el servidor.

// ── Base estimada (diciembre 2026) ──
// Por enchilada: auditoría del menú (cada 3: 3 tortillas de 25 g, 75 g de relleno cocido, 90 g de salsa, 15 g de crema, 10 g de queso, 5 g de cebolla).
// Rendimientos: pechuga ≈ 70 % y falda ≈ 55 % al cocerse y deshebrarse. Precios: estimados; Profeco reportó pechuga entre $95 y $162/kg y
// Soriana Torreón anunció bistec de res a $179.90/kg (jul-2026); la falda se estima arriba del bistec. Confirmar con cada proveedor.
const BASE = {
  merma: 3,
  pieza: { tortilla_g: 25, relleno_g: 25, salsa_ml: 30, crema_ml: 5, queso_g: 3.3, cebolla_g: 1.7 },
  sub: {
    relleno_queso: { n: 'Relleno de queso (por kg)', i: { queso_relleno: 1 } },
    pollo: { n: 'Pollo deshebrado (por kg cocido)', i: { pechuga: 1.43 } },
    res: { n: 'Res deshebrada · falda (por kg cocido)', i: { falda: 1.82 } },
    salsa_rojas: { n: 'Salsa roja de guajillo (por litro)', i: { guajillo: 0.045, jitomate: 0.25, cebolla: 0.04, ajo: 0.008 } },
    salsa_verdes: { n: 'Salsa verde (por litro)', i: { tomate_verde: 0.65, serrano: 0.03, cebolla: 0.05, cilantro: 0.015, ajo: 0.008 } },
    salsa_ento: { n: 'Salsa de jitomate (por litro)', i: { jitomate: 0.8, cebolla: 0.06, ajo: 0.008 } },
    arroz: { n: 'Arroz rojo (por litro cocido)', i: { arroz: 0.33, jitomate: 0.08, cebolla: 0.02, aceite: 0.025 } },
    frijoles: { n: 'Frijoles refritos (por litro)', i: { frijol: 0.38, aceite: 0.04 } },
    jamaica: { n: 'Agua de jamaica (por litro)', i: { flor_jamaica: 0.015, azucar: 0.08 } },
    limon: { n: 'Agua de limón (por litro)', i: { limon: 0.12, azucar: 0.08 } },
    torta: { n: 'Torta de elote (por rebanada)', i: { elote: 0.09, leche_condensada: 0.025, huevo: 0.3, mantequilla: 0.012 } },
  },
  ins: {
    pechuga: { n: 'Pechuga de pollo', u: 'kg', p: 130, g: 'Carnes, quesos y lácteos' },
    falda: { n: 'Falda de res', u: 'kg', p: 220, g: 'Carnes, quesos y lácteos' },
    queso_relleno: { n: 'Queso para relleno', u: 'kg', p: 140, g: 'Carnes, quesos y lácteos' },
    queso_fresco: { n: 'Queso fresco para espolvorear', u: 'kg', p: 140, g: 'Carnes, quesos y lácteos' },
    crema: { n: 'Crema', u: 'L', p: 70, g: 'Carnes, quesos y lácteos' },
    mantequilla: { n: 'Mantequilla', u: 'kg', p: 160, g: 'Carnes, quesos y lácteos' },
    huevo: { n: 'Huevo', u: 'pz', p: 3, g: 'Carnes, quesos y lácteos' },
    leche_condensada: { n: 'Leche condensada', u: 'kg', p: 60, g: 'Carnes, quesos y lácteos' },
    jitomate: { n: 'Jitomate', u: 'kg', p: 30, g: 'Verduras y frutas' },
    tomate_verde: { n: 'Tomate verde', u: 'kg', p: 25, g: 'Verduras y frutas' },
    cebolla: { n: 'Cebolla blanca', u: 'kg', p: 28, g: 'Verduras y frutas' },
    ajo: { n: 'Ajo', u: 'kg', p: 90, g: 'Verduras y frutas' },
    serrano: { n: 'Chile serrano', u: 'kg', p: 40, g: 'Verduras y frutas' },
    cilantro: { n: 'Cilantro', u: 'kg', p: 40, g: 'Verduras y frutas' },
    limon: { n: 'Limón', u: 'kg', p: 35, g: 'Verduras y frutas' },
    elote: { n: 'Elote en grano', u: 'kg', p: 45, g: 'Verduras y frutas' },
    tortilla_maiz: { n: 'Tortilla de maíz', u: 'kg', p: 24, g: 'Abarrotes' },
    guajillo: { n: 'Chile guajillo seco', u: 'kg', p: 180, g: 'Abarrotes' },
    arroz: { n: 'Arroz', u: 'kg', p: 32, g: 'Abarrotes' },
    frijol: { n: 'Frijol', u: 'kg', p: 40, g: 'Abarrotes' },
    aceite: { n: 'Aceite', u: 'L', p: 45, g: 'Abarrotes' },
    azucar: { n: 'Azúcar', u: 'kg', p: 30, g: 'Abarrotes' },
    flor_jamaica: { n: 'Flor de jamaica', u: 'kg', p: 250, g: 'Abarrotes' },
    charola: { n: 'Charola kraft (8 o 6)', u: 'pz', p: 6, g: 'Empaque' },
    cont_plato: { n: 'Contenedor de plato', u: 'pz', p: 5.5, g: 'Empaque' },
    cont_1l: { n: 'Contenedor de 1 litro', u: 'pz', p: 6, g: 'Empaque' },
    cont_450: { n: 'Contenedor de 450 ml', u: 'pz', p: 4, g: 'Empaque' },
    cont_60: { n: 'Vasito de 60 ml con tapa', u: 'pz', p: 1.2, g: 'Empaque' },
    vaso: { n: 'Vaso de 500 ml con tapa', u: 'pz', p: 4, g: 'Empaque' },
    cont_torta: { n: 'Contenedor de torta', u: 'pz', p: 3, g: 'Empaque' },
    bolsa: { n: 'Bolsa y sello', u: 'pz', p: 8, g: 'Empaque' },
  },
  prov: {}, tengo: {},
};

// ── Lo que produce el CEDIS, en el orden del tablero ──
const PROD = [
  { g: 'Enchiladas', k: 'enc_rojas', n: 'Rojas de queso', u: 'pz' },
  { g: 'Enchiladas', k: 'enc_verdes', n: 'Verdes de pollo', u: 'pz' },
  { g: 'Enchiladas', k: 'enc_res', n: 'Verdes de res', u: 'pz', res: 1 },
  { g: 'Enchiladas', k: 'enc_ento', n: 'Entomatadas de queso', u: 'pz' },
  { g: 'Rellenos (ya cocidos)', k: 'relleno_queso', n: 'Relleno de queso', u: 'kg' },
  { g: 'Rellenos (ya cocidos)', k: 'pollo', n: 'Pollo deshebrado', u: 'kg' },
  { g: 'Rellenos (ya cocidos)', k: 'res', n: 'Res deshebrada', u: 'kg', res: 1 },
  { g: 'Salsas (bañar y vender)', k: 'salsa_rojas', n: 'Salsa roja', u: 'L' },
  { g: 'Salsas (bañar y vender)', k: 'salsa_verdes', n: 'Salsa verde', u: 'L' },
  { g: 'Salsas (bañar y vender)', k: 'salsa_ento', n: 'Salsa de jitomate', u: 'L' },
  { g: 'Guarniciones', k: 'arroz', n: 'Arroz rojo', u: 'L' },
  { g: 'Guarniciones', k: 'frijoles', n: 'Frijoles refritos', u: 'L' },
  { g: 'Para servir', k: 'tortillas', n: 'Tortillas', u: 'pz' },
  { g: 'Para servir', k: 'crema', n: 'Crema', u: 'L' },
  { g: 'Para servir', k: 'queso', n: 'Queso fresco', u: 'kg' },
  { g: 'Para servir', k: 'cebolla', n: 'Cebolla picada', u: 'kg' },
  { g: 'Bebidas y postre', k: 'jamaica', n: 'Agua de jamaica', u: 'L' },
  { g: 'Bebidas y postre', k: 'limon', n: 'Agua de limón', u: 'L' },
  { g: 'Bebidas y postre', k: 'torta', n: 'Torta de elote', u: 'pz' },
];
const EMPAQUES = ['charola', 'cont_plato', 'cont_1l', 'cont_450', 'cont_60', 'vaso', 'cont_torta', 'bolsa'];

// lo que lleva un pedido, sumando sus productos (catálogo de /pedir/catalogo.js) y una bolsa
function unidadesDe(items) {
  const r = { bolsa: 1 };
  for (const id in items) { const c = reg(id) || CAT[id]; if (!c || !c.u) continue; for (const k in c.u) r[k] = (r[k] || 0) + c.u[k] * items[id]; }
  return r;
}
const sumar = (a, b, f = 1) => { for (const k in b) a[k] = (a[k] || 0) + b[k] * f; return a; };

// de unidades de venta a lo que hay que producir (piezas, kg, litros)
function aProduccion(u, aj) {
  const pz = aj.pieza, n = (k) => u[k] || 0;
  const rojas = n('enc_rojas'), verdes = n('enc_verdes'), res = n('enc_res'), ento = n('enc_ento'), todas = rojas + verdes + res + ento;
  const p = {
    enc_rojas: rojas, enc_verdes: verdes, enc_res: res, enc_ento: ento,
    relleno_queso: (rojas + ento) * pz.relleno_g / 1000, pollo: verdes * pz.relleno_g / 1000, res: res * pz.relleno_g / 1000,
    salsa_rojas: (rojas * pz.salsa_ml + n('salsa_rojas')) / 1000, salsa_verdes: ((verdes + res) * pz.salsa_ml + n('salsa_verdes')) / 1000, salsa_ento: (ento * pz.salsa_ml + n('salsa_ento')) / 1000,
    arroz: n('arroz') / 1000, frijoles: n('frijoles') / 1000,
    tortillas: todas, crema: (todas * pz.crema_ml + n('crema')) / 1000, queso: (todas * pz.queso_g + n('queso')) / 1000, cebolla: todas * pz.cebolla_g / 1000,
    jamaica: n('jamaica') / 1000, limon: n('limon') / 1000, torta: n('torta'),
  };
  EMPAQUES.forEach((k) => p[k] = n(k));
  return p;
}

// de producción a insumos (con merma)
function aInsumos(p, aj) {
  const r = {}, add = (k, q) => { if (q) r[k] = (r[k] || 0) + q; }, m = 1 + (aj.merma || 0) / 100, s = aj.sub;
  const de = (sub, q) => { const x = s[sub]; if (x) for (const k in x.i) add(k, x.i[k] * q * m); };
  ['relleno_queso', 'pollo', 'res', 'salsa_rojas', 'salsa_verdes', 'salsa_ento', 'arroz', 'frijoles', 'jamaica', 'limon', 'torta'].forEach((k) => de(k, p[k] || 0));
  add('tortilla_maiz', (p.tortillas || 0) * aj.pieza.tortilla_g / 1000 * m);
  add('crema', (p.crema || 0) * m); add('queso_fresco', (p.queso || 0) * m); add('cebolla', (p.cebolla || 0) * m);
  EMPAQUES.forEach((k) => add(k, p[k] || 0));
  return r;
}

// ── Historia de ejemplo: 8 semanas con el volumen del plan Dúo (148 pedidos al día, con rampa) ──
// Solo se usa mientras no hay 14 días de pedidos reales, y el tablero lo dice arriba. Es la misma siempre (semilla fija).
function historiaEjemplo(hoy0) {
  let s = 20261213; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = (w) => { let x = rnd() * w.reduce((a, b) => a + b[1], 0); for (const [v, p] of w) { if ((x -= p) <= 0) return v; } return w[0][0]; };
  const SAB = [['rojas', .38], ['verdes', .32], ['ento', .18], ['res', .12]];
  const DOW = { 1: .85, 2: .9, 3: .95, 4: 1, 5: 1.15, 6: 1.2 };
  const par = () => { const a = pick(SAB), b = pick(SAB), o = ENCH.map((e) => e.id); return [a, b].sort((x, y) => o.indexOf(x) - o.indexOf(y)).join('_'); };
  const out = [];
  for (let d = 56; d >= 1; d--) {
    const dia = new Date(hoy0 - d * 864e5 + 12 * 36e5); dia.setHours(0, 0, 0, 0);
    if (!HORARIO.dias.includes(dia.getDay())) continue;
    const n = Math.round(148 * DOW[dia.getDay()] * (0.75 + 0.25 * (56 - d) / 55) * (0.9 + rnd() * 0.2));
    for (let i = 0; i < n; i++) {
      const cena = rnd() < 0.45, min = cena ? 17 * 60 + Math.min(239, Math.floor((rnd() + rnd()) * 120)) : 13 * 60 + Math.min(239, Math.floor((rnd() + rnd()) * 120));
      const recoge = dia.getTime() + min * 6e4, anticipado = rnd() < 0.37;
      const creado = anticipado ? recoge - (1 + Math.floor(rnd() * 5)) * 864e5 - rnd() * 36e5 : recoge - (15 + rnd() * 100) * 6e4;
      const t = pick([['plato', 44], ['dos', 8], ['seis', 9], ['m2', 8], ['m4', 3], ['p8', 12], ['p16', 5], ['casa', 4], ['litro', 6], ['p8x2', 1]]);   // calibrado al ticket del plan (≈ $230)
      const it = {}, add = (k, q = 1) => it[k] = (it[k] || 0) + q, sab = () => pick(SAB);
      let padre = null;
      if (t === 'plato') { padre = sab() + '_plato'; add(padre); if (rnd() < .5) add(rnd() < .55 ? 'jamaica' : 'limon'); if (rnd() < .15) add('torta'); }
      else if (t === 'dos') { add(sab() + '_plato'); add(sab() + '_plato'); add('jamaica'); add('limon'); }
      else if (t === 'seis') { padre = sab() + '_seis'; add(padre); }
      else if (t === 'm2') { padre = 'm2_' + sab(); add(padre); }
      else if (t === 'm4') { padre = 'm4_' + par(); add(padre); }
      else if (t === 'p8') { padre = 'p8_' + sab(); add(padre); if (rnd() < .4) add(rnd() < .5 ? 'l_frijoles' : 'l_arroz'); }
      else if (t === 'p8x2') { add('p8_' + sab()); add('p8_' + sab()); add('l_frijoles'); }
      else if (t === 'p16') { padre = 'p16_' + par(); add(padre); if (rnd() < .35) add('l_frijoles'); }
      else if (t === 'casa') { padre = 'casa_' + par(); add(padre); if (rnd() < .2) add('torta', 2); }
      else { add(pick([['l_frijoles', 3], ['l_arroz', 2], ['l_salsa_rojas', 1], ['l_salsa_verdes', 1]])); }
      if (padre && rnd() < .25) { const cs = compsDe0(padre); const x = cs[Math.floor(rnd() * cs.length)]; if (x) { reg(x); add(x); } }
      let total = 0; for (const k in it) { const c = reg(k) || CAT[k]; if (c) total += c.precio * it[k]; }
      out.push({ id: 'ej' + out.length, folio: String(100 + Math.floor(rnd() * 900)), creado, recoge, suc: rnd() < .55 ? 'jardin' : 'constitucion', items: it, total, estado: 'entregado', ejemplo: 1 });
    }
  }
  return out;
}
// complementos de una línea (igual que en la app)
function compsDe0(id) { const c = CAT[id]; if (!c || !c.sabores) return []; const vol = /^(p8|p16|casa)_/.test(id); return [...new Set(c.sabores.map((s) => (vol ? 'l_salsa_' : 'salsa_') + salsaDe(s))), 'crema', 'queso'].map((x) => x + '@' + id); }
