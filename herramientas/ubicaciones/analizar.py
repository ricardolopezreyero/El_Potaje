# RLR · El Potaje · dónde poner drive-thrus en cualquier ciudad — Ricardo López Reyero
# Modelo de tráfico de regreso a casa (tarde) con datos abiertos de OpenStreetMap y 50,000 puntos candidatos.
#
#   1. Hogares: largo de calles residenciales por celda de 250 m (dónde vive la gente).
#      Trabajo: comercios, oficinas, escuelas, hospitales (puntos) y zonas industriales y comerciales (área).
#   2. Viajes de regreso a casa: modelo de gravedad trabajo → casa (decae con la distancia, β = 4 km),
#      escalado a VIAJES_TARDE viajes en auto (supuesto, ver abajo).
#   3. Asignación: cada viaje sigue la ruta más rápida en la red real de calles (respeta sentidos). Cinco vueltas
#      con saturación (BPR): cuando una avenida se llena se vuelve lenta y parte del tráfico toma las alternas.
#   4. 50,000 puntos (o más) sobre avenidas (primaria, secundaria, terciaria, troncal), del lado DERECHO del sentido
#      que va a las casas: se entra sin vuelta izquierda ni retorno (criterio de la auditoría).
#   4b. Dónde SÍ se paran (desde Monterrey, dic-2026): no hay puntos en puentes, túneles ni gazas; una troncal solo cuenta
#      con lateral; y el paso que cuenta es el «cerca de casa»: completo si al viaje le faltan ≤ 6 km, y baja hasta un
#      piso de 40 % a los 20 km (la cena para llevar se compra cerca de casa, para que llegue caliente). Ver «parada».
#   5. Órdenes al día = captura del paso + pedidos programados de los hogares a 2 km, con castigos por
#      acceso (troncal sin lateral), competencia y cercanía a las sucursales actuales. Utilidad y meses
#      para recuperar con los números del plan Dúo (escenarios-2.json).
#
# Uso:  python analizar.py ciudades/saltillo.json      (escribe publico/tablero/ciudades/saltillo.json)
#   La ciudad se describe en un JSON (ver ciudades/*.json y SKILL.md): límites, población, aforos, sucursales.
# Necesita: osmium (pyosmium) y numpy.  Datos © colaboradores de OpenStreetMap (ODbL).
import sys, json, math, heapq, time, os
from collections import defaultdict
import numpy as np
import osmium
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rutas import cargar

AQUI = os.path.dirname(os.path.abspath(__file__))
CFG = json.load(open(sys.argv[1]))
PBF = os.path.join(AQUI, CFG['pbf'])
SALIDA = sys.argv[2] if len(sys.argv) > 2 else os.path.join(AQUI, '../../publico/tablero/ciudades', CFG['id'] + '.json')
BBOX = tuple(CFG['bbox'])                         # lat min, lon min, lat max, lon max (zona urbana con holgura)
LAT0, LON0 = CFG['centro']
MX = 111320 * math.cos(math.radians(LAT0)); MY = 110540   # metros por grado
xy = lambda lat, lon: ((lon - LON0) * MX, (lat - LAT0) * MY)
ll = lambda x, y: (LAT0 + y / MY, LON0 + x / MX)

# ── supuestos (todos se dicen en el mapa) ──
MUNIS = CFG['municipios']                                  # [{nombre, habitantes (Censo), por_hogar}]
HABITANTES = sum(m['habitantes'] for m in MUNIS)
HOGARES = sum(m['habitantes'] / m['por_hogar'] for m in MUNIS)
POR_HOGAR = round(HABITANTES / HOGARES, 2)
# con «autos» por municipio (fracción de viviendas con auto, Censo) los viajes se ajustan contra una referencia (autos_ref)
AUTO_REF = CFG.get('autos_ref', 0.65)
autos_de = {m['nombre']: m.get('autos', AUTO_REF) / AUTO_REF for m in MUNIS}
HOG_AUTO = sum(m['habitantes'] / m['por_hogar'] * autos_de[m['nombre']] for m in MUNIS)
VIAJES_TARDE = CFG.get('viajes_tarde') or round(HOG_AUTO * CFG.get('viajes_por_hogar', 0.7) / 1000) * 1000   # regresos a casa en auto de 1 a 9 pm (supuesto)
BETA_KM = CFG.get('beta_km', 4.0)
N_PUNTOS = CFG.get('n_puntos', 50000)
CAP_PASO = 0.010               # 1 % de quienes pasan del lado correcto (supuesto)
CAP_LOCAL = 0.0025             # 0.25 % de los hogares a 2 km pide cada día (supuesto)
TOPE_ORDENES = 230             # un carril con dos bahías: ~36 por hora pico (plan)
PLAN = dict(contribucion=91.50, fijos=242350, renta_plan=32000, inversion=1300000, dias=26)
PLAN.update(CFG.get('plan', {}))
PARADA = dict(cerca_km=6, lejos_km=20, peso_lejos=0.4, troncal_con_lateral=0.7, troncal_sin_lateral=0.15)   # supuestos [E]
PARADA.update(CFG.get('parada', {}))
INM = CFG.get('inmueble', {})                              # renta y precio de terreno por municipio (si la ciudad los trae)
SUC = [(s['nombre'], s['lat'], s['lng']) for s in CFG.get('sucursales', [])]
SCTS = CFG.get('sct', [])                                  # aforos reales para contrastar
LIMITES = set(CFG['limites'])                              # municipios (admin_level 6 en OpenStreetMap)

VEL = {'motorway': 80, 'motorway_link': 40, 'trunk': 70, 'trunk_link': 40, 'primary': 50, 'primary_link': 35,
       'secondary': 40, 'secondary_link': 30, 'tertiary': 35, 'tertiary_link': 30, 'unclassified': 30,
       'residential': 25, 'living_street': 15}
AVENIDA = {'trunk', 'primary', 'secondary', 'tertiary', 'trunk_link', 'primary_link', 'secondary_link'}
CASA = {'residential', 'living_street', 'unclassified'}
dentro = lambda lat, lon: BBOX[0] <= lat <= BBOX[2] and BBOX[1] <= lon <= BBOX[3]


class H(osmium.SimpleHandler):
    def __init__(s):
        super().__init__(); s.vias = []; s.trabajo = []; s.comida = []; s.zonas = []; s.limite = []; s.limite_de = defaultdict(list); s.servicio = []

    def node(s, n):
        if not n.location.valid() or not dentro(n.location.lat, n.location.lon): return
        t = n.tags
        if 'shop' in t or 'office' in t or t.get('amenity') in ('school', 'university', 'college', 'hospital', 'clinic', 'bank', 'restaurant', 'cafe', 'fast_food', 'pharmacy'):
            s.trabajo.append((n.location.lat, n.location.lon, 3 if t.get('amenity') in ('university', 'hospital') else 1))
        if t.get('amenity') == 'fast_food' or (t.get('amenity') == 'restaurant' and t.get('drive_through') == 'yes'):
            s.comida.append((n.location.lat, n.location.lon, t.get('brand') or t.get('name', '')))

    def way(s, w):
        hw = w.tags.get('highway')
        if hw == 'service' and w.tags.get('service') not in ('parking_aisle', 'driveway', 'drive-through', 'alley'):
            try: pts = [(n.lat, n.lon) for n in w.nodes]
            except osmium.InvalidLocationError: return
            if any(dentro(*p) for p in pts): s.servicio.append(pts)      # posibles laterales (solo para saber si hay entrada)
            return
        if hw not in VEL: return
        try: pts = [(n.ref, n.lat, n.lon) for n in w.nodes]
        except osmium.InvalidLocationError: return
        if not any(dentro(p[1], p[2]) for p in pts): return
        ow = w.tags.get('oneway', 'no'); ow = 1 if ow in ('yes', 'true', '1') or hw in ('motorway', 'motorway_link') or w.tags.get('junction') == 'roundabout' else -1 if ow == '-1' else 0
        alto = w.tags.get('bridge', 'no') != 'no' or w.tags.get('tunnel', 'no') != 'no' or w.tags.get('layer', '0') not in ('0', '')
        s.vias.append((hw, ow, w.tags.get('name', ''), pts, alto))

    def area(s, a):
        t = a.tags
        if t.get('boundary') == 'administrative' and t.get('admin_level') == '6' and t.get('name') in LIMITES:
            rs = [[(n.lat, n.lon) for n in r] for r in a.outer_rings()]
            s.limite += rs; s.limite_de[t.get('name')] += rs
            return
        if t.get('amenity') == 'fast_food' and a.from_way():
            try:
                c = [(n.lat, n.lon) for n in next(iter(a.outer_rings()))]
                if c and dentro(*c[0]): s.comida.append((sum(p[0] for p in c) / len(c), sum(p[1] for p in c) / len(c), t.get('brand') or t.get('name', '')))
            except Exception: pass
        lu = t.get('landuse')
        if lu in ('industrial', 'commercial', 'retail') or t.get('amenity') in ('university', 'hospital'):
            try:
                for r in a.outer_rings():
                    c = [(n.lat, n.lon) for n in r]
                    if not c or not dentro(c[0][0], c[0][1]): continue
                    P = np.array([xy(la, lo) for la, lo in c]); x, y = P[:, 0], P[:, 1]
                    area = 0.5 * abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1)))
                    s.zonas.append((lu or t.get('amenity'), float(x.mean()), float(y.mean()), area, P, t.get('name', '')))
            except Exception: pass


t0 = time.time(); h = H(); h.apply_file(PBF, locations=True, idx='flex_mem')
print(f'leído en {time.time()-t0:.0f} s · laterales posibles {len(h.servicio)} · municipios {sorted(h.limite_de)} · vías {len(h.vias)} · puntos de trabajo {len(h.trabajo)} · zonas {len(h.zonas)} · comida rápida {len(h.comida)} · límite {"sí" if h.limite else "no"}')

# límite municipal (para quedarnos con los municipios de la ciudad)
anillos = [np.array([xy(la, lo) for la, lo in r]) for r in (h.limite or [])]
def en_ciudad(X, Y):
    if not anillos: return np.ones(len(X), bool)
    r = np.zeros(len(X), bool)
    for A in anillos:
        x0, y0 = A[:, 0], A[:, 1]; x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
        for i in range(len(A)):
            c = ((y0[i] > Y) != (y1[i] > Y)) & (X < (x1[i] - x0[i]) * (Y - y0[i]) / (y1[i] - y0[i] + 1e-12) + x0[i])
            r ^= c
    return r

# ── grafo de calles ──
nodo_xy = {}; ady = defaultdict(list); aristas = []      # arista: (u, v, largo, clase, nombre)
largo_casa = []                                          # (x, y, metros) de calles residenciales
alto_e = []                                              # la arista va en puente, túnel o a otro nivel
for hw, ow, nom, pts, alto in h.vias:
    for (a, la1, lo1), (b, la2, lo2) in zip(pts, pts[1:]):
        x1, y1 = xy(la1, lo1); x2, y2 = xy(la2, lo2); L = math.hypot(x2 - x1, y2 - y1)
        if L == 0: continue
        nodo_xy[a] = (x1, y1); nodo_xy[b] = (x2, y2); t = L / (VEL[hw] / 3.6)
        if hw in CASA: largo_casa.append(((x1 + x2) / 2, (y1 + y2) / 2, L))
        if ow >= 0: ady[a].append((b, t, len(aristas))); aristas.append((a, b, L, hw, nom)); alto_e.append(alto)
        if ow <= 0: ady[b].append((a, t, len(aristas))); aristas.append((b, a, L, hw, nom)); alto_e.append(alto)
print(f'grafo: {len(nodo_xy)} nodos · {len(aristas)} aristas dirigidas')

# ── hogares y trabajo en celdas de 250 m, zonas de 1 km ──
C = 250; Z = 1000
LC = np.array(largo_casa); hog_celda = defaultdict(float)
for x, y, L in LC: hog_celda[(int(x // C), int(y // C))] += L
tot_casa = sum(hog_celda.values())
for k in hog_celda: hog_celda[k] *= HOGARES / tot_casa                 # metros de calle → hogares
def muni_de(X, Y):
    r = np.array([''] * len(X), dtype=object)
    for nm, rs in h.limite_de.items():
        for ring in rs:
            A_ = np.array([xy(la, lo) for la, lo in ring]); x0, y0 = A_[:, 0], A_[:, 1]; x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
            d_ = np.zeros(len(X), bool)
            for k in range(len(A_)): d_ ^= ((y0[k] > Y) != (y1[k] > Y)) & (X < (x1[k] - x0[k]) * (Y - y0[k]) / (y1[k] - y0[k] + 1e-12) + x0[k])
            r[d_] = nm
    return r
# cada municipio con sus hogares del Censo (si hay más de uno), y el peso de los que tienen auto
auto_celda = defaultdict(lambda: 1.0)
if len(MUNIS) > 1 and h.limite_de:
    ks = list(hog_celda); mc = muni_de(np.array([(k[0] + .5) * C for k in ks]), np.array([(k[1] + .5) * C for k in ks]))
    por_m = defaultdict(float)
    for k, m_ in zip(ks, mc): por_m[m_] += hog_celda[k]
    meta = {m['nombre']: m['habitantes'] / m['por_hogar'] for m in MUNIS}
    for k, m_ in zip(ks, mc):
        if m_ in meta and por_m[m_] > 0: hog_celda[k] *= meta[m_] / por_m[m_]
        auto_celda[k] = autos_de.get(m_, 1.0)
    print('hogares por municipio:', ', '.join(f'{m_} {round(meta[m_])}' for m_ in meta if por_m.get(m_)), '· sin mapa:', [m_ for m_ in meta if not por_m.get(m_)])
trab = defaultdict(float)
# De dónde se regresa a casa: 60 % trabajo (comercios, oficinas, escuelas y hospitales en el mapa, más zonas industriales
# y comerciales repartidas en toda su superficie) y 40 % «actividad» (súper, escuelas, trámites) según la densidad de calles.
PESO_HA = {'industrial': 3, 'commercial': 10, 'retail': 10, 'university': 15, 'hospital': 15}
trab_c = defaultdict(float)                              # por celda de 250 m
for la, lo, w in h.trabajo: x, y = xy(la, lo); trab_c[(int(x // C), int(y // C))] += w
def dentro_pol(px, py, A):
    x0, y0 = A[:, 0], A[:, 1]; x1, y1 = np.roll(x0, -1), np.roll(y0, -1)
    return bool((((y0 > py) != (y1 > py)) & (px < (x1 - x0) * (py - y0) / (y1 - y0 + 1e-12) + x0)).sum() % 2)
polos = []
for lu, x, y, A, Pz, nz in h.zonas:
    v = A / 10000 * PESO_HA.get(lu, 5); polos.append((nz, lu, A / 10000, v, x, y))
    xs = np.arange(Pz[:, 0].min(), Pz[:, 0].max() + C, C); ys = np.arange(Pz[:, 1].min(), Pz[:, 1].max() + C, C)
    cel = [(int(cx // C), int(cy // C)) for cx in xs for cy in ys if dentro_pol(cx, cy, Pz)] or [(int(x // C), int(y // C))]
    for c in cel: trab_c[c] += v / len(cel)
# empleo IMSS por municipio (si la ciudad lo trae): el mapa abierto subregistra oficinas; se reparte el trabajo de los
# municipios con dato según su empleo formal, sin mover el total de esos municipios ni tocar a los que no tienen dato
EMP = {m['nombre']: m['empleo'] for m in MUNIS if m.get('empleo')}
if EMP and h.limite_de:
    ks = list(trab_c); mc = muni_de(np.array([(k[0] + .5) * C for k in ks]), np.array([(k[1] + .5) * C for k in ks]))
    T = defaultdict(float)
    for k, m_ in zip(ks, mc): T[m_] += trab_c[k]
    tot_c = sum(T[m_] for m_ in EMP); tot_e = sum(EMP.values())
    f_ = {m_: (EMP[m_] / tot_e * tot_c) / T[m_] for m_ in EMP if T[m_] > 0}
    for k, m_ in zip(ks, mc): trab_c[k] *= f_.get(m_, 1.0)
    print('empleo IMSS → trabajo:', ', '.join(f'{m_} ×{v:.2f}' for m_, v in f_.items()))
act_c = defaultdict(float)
for hw, ow, nom, pts, _ in h.vias:
    for (a, la1, lo1), (b, la2, lo2) in zip(pts, pts[1:]):
        x1, y1 = xy(la1, lo1); x2, y2 = xy(la2, lo2); act_c[(int((x1 + x2) / 2 // C), int((y1 + y2) / 2 // C))] += math.hypot(x2 - x1, y2 - y1)
tt, ta = sum(trab_c.values()), sum(act_c.values())
for c, v in act_c.items(): trab_c[c] += v / ta * tt * (0.4 / 0.6)
for (i, j), v in trab_c.items(): trab[(i * C // Z, j * C // Z)] += v
hogZ = defaultdict(float)
for (i, j), v in hog_celda.items(): hogZ[(i * C // Z, j * C // Z)] += v * auto_celda[(i, j)]
# quedarnos con las zonas dentro de la ciudad
def filtra(d):
    ks = list(d.keys()); X = np.array([(k[0] + .5) * Z for k in ks]); Y = np.array([(k[1] + .5) * Z for k in ks]); m = en_ciudad(X, Y)
    return {k: d[k] for k, ok in zip(ks, m) if ok and d[k] > 0}
hogZ = filtra(hogZ); trab = filtra(trab)
s = sum(hogZ.values()); hogZ = {k: v * HOGARES / s for k, v in hogZ.items()}
print(f'zonas con hogares: {len(hogZ)} · zonas con trabajo: {len(trab)}')

# nodo más cercano de cada zona (sobre calles de avenida o residenciales)
ids = np.array(list(nodo_xy.keys())); P = np.array([nodo_xy[i] for i in ids]); ARB = cKDTree(P)
def cercano(x, y): return ids[ARB.query((x, y))[1]]
# llegadas: cada zona reparte sus viajes entre sus celdas de 250 m (cada una entra por su calle más cercana)
llega = defaultdict(list)                                 # zona → [(nodo, fracción)]
celdas_de = defaultdict(list)
for c, v in hog_celda.items():
    if v > 0: celdas_de[(c[0] * C // Z, c[1] * C // Z)].append((c, v * auto_celda[c]))
trab_de = defaultdict(list)
for c, v in trab_c.items(): trab_de[(c[0] * C // Z, c[1] * C // Z)].append((v, c))
for k in hogZ:
    cs = celdas_de[k]
    tot = sum(v for _, v in cs) or 1
    agg = defaultdict(float)
    for c, v in cs: agg[cercano((c[0] + .5) * C, (c[1] + .5) * C)] += v / tot
    llega[k] = list(agg.items()) or [(cercano((k[0] + .5) * Z, (k[1] + .5) * Z), 1.0)]
# salidas: hasta 3 puntos por zona de trabajo, en sus celdas con más trabajo
sale = {}
for k in trab:
    cs = sorted(trab_de[k], reverse=True)[:4]
    tot = sum(v for v, _ in cs)
    sale[k] = [(cercano((c[0] + .5) * C, (c[1] + .5) * C), v / tot) for v, c in cs] if tot else [(cercano((k[0] + .5) * Z, (k[1] + .5) * Z), 1.0)]
print(f'salidas: {sum(len(v) for v in sale.values())} puntos · llegadas: {sum(len(v) for v in llega.values())} puntos')

# ── gravedad: viajes trabajo → casa ──
hk = list(hogZ); HV = np.array([hogZ[k] for k in hk]); HX = np.array([(k[0] + .5) * Z for k in hk]); HY = np.array([(k[1] + .5) * Z for k in hk])
tk = list(trab); TW = np.array([trab[k] for k in tk]); TW = TW / TW.sum() * VIAJES_TARDE
viajes = {}
for i, k in enumerate(tk):
    d = np.hypot(HX - (k[0] + .5) * Z, HY - (k[1] + .5) * Z) / 1000
    f = HV * np.exp(-d / BETA_KM); viajes[k] = TW[i] * f / f.sum()

# ── asignación con saturación: promedios sucesivos (MSA), 5 vueltas ──
# capacidad por sentido en la tarde: vehículos por hora × 4 horas efectivas de regreso
CAPH = {'motorway': 3600, 'trunk': 3000, 'primary': 1800, 'secondary': 1200, 'tertiary': 800, 'unclassified': 500, 'residential': 400, 'living_street': 150}
cap = np.array([CAPH.get(a[3].replace('_link', ''), 600) * (0.6 if a[3].endswith('_link') else 1) * 4 for a in aristas])
t_libre = np.array([a[2] / (VEL[a[3]] / 3.6) for a in aristas]); tiempo = t_libre.copy()
# arreglos para el motor en paralelo (rutas.py)
nid = {u: i for i, u in enumerate(nodo_xy)}; NN = len(nid)
cola_a = np.array([nid[a[0]] for a in aristas], np.int64); cabeza_a = np.array([nid[a[1]] for a in aristas], np.int64)
largo_a = np.array([a[2] for a in aristas])
ordn = np.argsort(cola_a, kind='stable'); indptr = np.zeros(NN + 1, np.int64); np.add.at(indptr, cola_a + 1, 1); indptr = np.cumsum(indptr)
ady_e = ordn.astype(np.int64)
orig = [(nid[o], ki, fr) for ki, k in enumerate(tk) for o, fr in sale[k]]
orig_nodo = np.array([o[0] for o in orig], np.int64); orig_zona = np.array([o[1] for o in orig], np.int64); orig_fr = np.array([o[2] for o in orig])
V = np.array([viajes[k] for k in tk])
lj_ptr = [0]; lj_nodo = []; lj_w = []
for k in hk:
    for nd_, w_ in llega[k]: lj_nodo.append(nid[nd_]); lj_w.append(w_)
    lj_ptr.append(len(lj_nodo))
lj_ptr = np.array(lj_ptr, np.int64); lj_nodo = np.array(lj_nodo, np.int64); lj_w = np.array(lj_w)
HILOS = os.cpu_count() or 4
flujo = np.zeros(len(aristas)); cerca = np.zeros(len(aristas)); t0 = time.time()
for it in range(1, 5):
    f_, c_ = cargar(indptr, ady_e, cabeza_a, cola_a, largo_a, tiempo, orig_nodo, orig_zona, orig_fr, V, lj_ptr, lj_nodo, lj_w,
                    PARADA['cerca_km'] * 1000.0, PARADA['lejos_km'] * 1000.0, HILOS)
    flujo += (f_ - flujo) / it; cerca += (c_ - cerca) / it
    tiempo = t_libre * (1 + 0.15 * (flujo / cap) ** 4)
    print(f'  vuelta {it}: máximo {flujo.max():.0f} vehículos en un tramo · {time.time()-t0:.0f} s')
print(f'asignación: {len(orig)} salidas × 4 vueltas en {time.time()-t0:.0f} s ({HILOS} hilos)')
# paso que cuenta: completo cerca de casa, con piso de peso_lejos para el que todavía va lejos
util_paso = PARADA['peso_lejos'] * flujo + (1 - PARADA['peso_lejos']) * cerca

# contraste con aforos reales (SCT o municipio): el tramo con más flujo cerca del punto medido
sct = []
for st in SCTS:
    keys = [k.lower() for k in st['contiene']]
    cand = [e for e, (a, b, L, hw, nom) in enumerate(aristas) if hw.replace('_link', '') in ('motorway', 'trunk', 'primary', 'secondary') and any(k in nom.lower() for k in keys)]
    if 'lat' in st:
        sx, sy = xy(st['lat'], st['lng'])
        cand = [e for e in cand if math.hypot((nodo_xy[aristas[e][0]][0] + nodo_xy[aristas[e][1]][0]) / 2 - sx, (nodo_xy[aristas[e][0]][1] + nodo_xy[aristas[e][1]][1]) / 2 - sy) < st.get('radio_m', 2000)]
    r = {k: v for k, v in st.items() if k not in ('contiene', 'radio_m')}
    if cand:
        e = max(cand, key=lambda e: flujo[e]); r.update(modelo=round(float(flujo[e])), arista=aristas[e][4])
        print(f'aforo {st["nombre"]}: {st["tdpa"]} por sentido (todo el día) · modelo regreso a casa {r["modelo"]} ({r["modelo"] / st["tdpa"] * 100:.0f} %)')
    sct.append(r)

# ── 50,000 puntos: del lado derecho del sentido de cada avenida ──
PUNTO_CLASE = {'trunk', 'primary', 'secondary', 'tertiary'}               # nunca en gazas (rampas), puentes ni túneles
el = [i for i, a in enumerate(aristas) if a[3] in PUNTO_CLASE and not alto_e[i] and flujo[i] > 0]
Ltot = sum(aristas[i][2] for i in el); paso = Ltot / (N_PUNTOS * 1.12)   # de más: luego se recortan a los de la ciudad
pts = []; resto = 0.0
for i in el:
    a, b, L, hw, nom = aristas[i]; (x1, y1), (x2, y2) = nodo_xy[a], nodo_xy[b]; dx, dy = (x2 - x1) / L, (y2 - y1) / L
    s_ = paso - resto
    while s_ <= L: pts.append((x1 + dx * s_ + dy * 25, y1 + dy * s_ - dx * 25, i)); s_ += paso
    resto = (resto + L) % paso
X = np.array([p[0] for p in pts]); Y = np.array([p[1] for p in pts]); E = np.array([p[2] for p in pts])
m = en_ciudad(X, Y); X, Y, E = X[m][:N_PUNTOS], Y[m][:N_PUNTOS], E[m][:N_PUNTOS]
print(f'puntos: {len(pts)} generados · {len(X)} dentro de la ciudad (paso {paso:.0f} m)')

F = flujo[E]; FU = util_paso[E]
# troncal: solo cuenta si hay lateral a la derecha (calle o servicio paralelo a 8–70 m, mismo rumbo ± 30°)
seg = []                                                  # (x, y, rumbo) de calles que pueden ser lateral
def trozos(xs, ys):
    for (x1, y1), (x2, y2) in zip(zip(xs, ys), list(zip(xs, ys))[1:]):
        L = math.hypot(x2 - x1, y2 - y1)
        if L == 0: continue
        r = math.atan2(x2 - x1, y2 - y1); k = max(1, int(L // 40))
        for q in range(k): seg.append((x1 + (x2 - x1) * (q + .5) / k, y1 + (y2 - y1) * (q + .5) / k, r))
for hw, ow, nom, pts, alto in h.vias:
    if hw in ('trunk', 'motorway', 'trunk_link', 'motorway_link') or alto: continue
    if hw in ('residential', 'living_street') and ow == 0: continue
    c = [xy(la, lo) for _, la, lo in pts]; trozos([q[0] for q in c], [q[1] for q in c])
for pts in h.servicio:
    c = [xy(la, lo) for la, lo in pts]; trozos([q[0] for q in c], [q[1] for q in c])
SEG = np.array(seg) if seg else np.zeros((0, 3)); SARB = cKDTree(SEG[:, :2]) if len(SEG) else None
def con_lateral(i):
    a, b, L, hw, nom = aristas[E[i]]; (x1, y1), (x2, y2) = nodo_xy[a], nodo_xy[b]; dx, dy = (x2 - x1) / L, (y2 - y1) / L
    cx, cy = X[i] - dy * 25, Y[i] + dx * 25                # el punto sobre la troncal
    r0 = math.atan2(dx, dy)
    for q in (SARB.query_ball_point((cx, cy), 70) if SARB is not None else []):
        sx, sy, sr = SEG[q]; lado = (sx - cx) * dy - (sy - cy) * dx       # > 0: a la derecha del sentido
        dr = abs((sr - r0 + math.pi) % (2 * math.pi) - math.pi)
        if lado > 8 and (dr < 0.52 or abs(dr - math.pi) < 0.52): return True
    return False
lat_ok = np.zeros(len(X), bool)
for i in np.where([aristas[e][3] == 'trunk' for e in E])[0]: lat_ok[i] = con_lateral(i)
acc = np.array([(PARADA['troncal_con_lateral'] if lat_ok[i] else PARADA['troncal_sin_lateral']) if aristas[e][3] == 'trunk' else 1.0 for i, e in enumerate(E)])
print(f'troncales: {int(sum(aristas[e][3] == "trunk" for e in E))} puntos · con lateral {int(lat_ok.sum())}')
# hogares a 2 km
HC = np.array([((i + .5) * C, (j + .5) * C, v * auto_celda[(i, j)]) for (i, j), v in hog_celda.items()])
CX, CY = np.array([xy(*c[:2])[0] for c in h.comida]) if h.comida else np.array([]), np.array([xy(*c[:2])[1] for c in h.comida]) if h.comida else np.array([])
TX = np.array([xy(la, lo)[0] for la, lo, w in h.trabajo]); TY = np.array([xy(la, lo)[1] for la, lo, w in h.trabajo])
hog2 = np.zeros(len(X)); comp = np.zeros(len(X)); comer = np.zeros(len(X))
for k in range(0, len(X), 2000):
    xs, ys = X[k:k + 2000, None], Y[k:k + 2000, None]
    hog2[k:k + 2000] = ((np.hypot(HC[:, 0] - xs, HC[:, 1] - ys) < 2000) * HC[:, 2]).sum(1)
    if len(CX): comp[k:k + 2000] = (np.hypot(CX - xs, CY - ys) < 400).sum(1)
    comer[k:k + 2000] = (np.hypot(TX - xs, TY - ys) < 500).sum(1)
canib = np.ones(len(X))
for _, la, lo in SUC: sx, sy = xy(la, lo); canib = np.minimum(canib, np.where(np.hypot(X - sx, Y - sy) < 2500, 0.8, 1.0))
compf = 1 - np.minimum(comp * 0.03, 0.15)
ordenes = np.minimum((CAP_PASO * FU + CAP_LOCAL * hog2) * acc * compf * canib, TOPE_ORDENES)
fcom = 0.8 + 0.8 * np.minimum(comer / max(np.percentile(comer, 95), 1), 1)   # más comercio alrededor = renta más cara (estimado)
# municipio de cada punto (para renta y precio del terreno, si la ciudad los trae)
muni = muni_de(X, Y)
LOTE = INM.get('lote_m2', 800); CAPR = INM.get('rendimiento', 0.08)
if INM.get('por_municipio'):
    pm = INM['por_municipio']; base = INM.get('base', {})
    renta = np.array([pm.get(m, base).get('renta_m2', base.get('renta_m2', 40)) for m in muni]) * LOTE * fcom
    precio = np.array([pm.get(m, base).get('precio_m2', base.get('precio_m2', 6000)) for m in muni]) * LOTE * fcom
else:
    renta = PLAN['renta_plan'] * fcom; precio = renta * 12 / CAPR
util = ordenes * PLAN['dias'] * PLAN['contribucion'] - (PLAN['fijos'] - PLAN['renta_plan'] + renta)
meses = np.where(util > 0, PLAN['inversion'] / np.maximum(util, 1), np.inf)

# ── los mejores, separados al menos 2.5 km ──
orden_ = np.argsort(-util); top = []
# los 3 principales en avenidas distintas; luego hasta 12, separados 2.5 km
for i in orden_:
    nom = aristas[E[i]][4]
    if all(math.hypot(X[i] - X[j], Y[i] - Y[j]) > 2500 for j in top) and (len(top) >= 3 or all(aristas[E[j]][4] != nom for j in top)): top.append(i)
    if len(top) == 12: break
def rumbo_de(e):
    (x1, y1), (x2, y2) = nodo_xy[aristas[e][0]], nodo_xy[aristas[e][1]]
    return (math.degrees(math.atan2(x2 - x1, y2 - y1)) + 360) % 360
def ficha(i):
    a, b, L, hw, nom = aristas[E[i]]
    rumbo = rumbo_de(E[i])
    hacia = ['norte', 'noreste', 'oriente', 'sureste', 'sur', 'suroeste', 'poniente', 'noroeste'][int((rumbo + 22.5) // 45) % 8]
    la, lo = ll(X[i], Y[i])
    return dict(lat=round(la, 5), lng=round(lo, 5), calle=nom or '(sin nombre en el mapa)', clase=hw, sentido=hacia,
                paso=round(float(F[i])), paso_util=round(float(FU[i])), lateral=bool(lat_ok[i]), municipio=muni[i], precio=round(float(precio[i]), -3),
                hogares_2km=round(float(hog2[i])), competencia=int(comp[i]), ordenes=round(float(ordenes[i])),
                renta=round(float(renta[i]), -2), utilidad_mes=round(float(util[i]), -2), meses=None if not np.isfinite(meses[i]) else round(float(meses[i]), 1),
                acceso=float(acc[i]), cerca_sucursal=bool(canib[i] < 1), factor=round(float(acc[i] * compf[i] * canib[i]), 3))
mejores = [ficha(i) for i in top]

# ── capas para el mapa ──
# flujo por avenida (sumando los dos sentidos por tramo, para pintar)
tramos = []
for i, (a, b, L, hw, nom) in enumerate(aristas):
    if hw in AVENIDA and flujo[i] > 300:
        (x1, y1), (x2, y2) = nodo_xy[a], nodo_xy[b]; l1, l2 = ll(x1, y1), ll(x2, y2)
        tramos.append([round(l1[0], 5), round(l1[1], 5), round(l2[0], 5), round(l2[1], 5), round(float(flujo[i]))])
tramos = sorted(tramos, key=lambda t: -t[4])[:CFG.get('tramos_max', 30000)]   # el mapa ligero en ciudades grandes
# los 50,000 puntos, resumidos en una rejilla de 300 m con el mejor de cada celda
rej = {}; REJ = CFG.get('rejilla_m', 300)
for i in range(len(X)):
    k = (int(X[i] // REJ), int(Y[i] // REJ))
    if k not in rej or util[i] > util[rej[k]]: rej[k] = i
# cada punto: lat, lng, pasan, hogares a 2 km, factor (acceso × competencia × sucursales), renta estimada — el mapa recalcula con la captura que elijan
# + calle (índice en «calles») y rumbo, para que el tablero arme la red de puntos sin que dos compitan por los mismos autos
MUNI_L = [m['nombre'] for m in MUNIS]; MUNI_I = {n: i for i, n in enumerate(MUNI_L)}
calles = []; ci = {}
def calle_i(nom):
    if nom not in ci: ci[nom] = len(calles); calles.append(nom or '(sin nombre en el mapa)')
    return ci[nom]
puntos = [[*[round(v, 5) for v in ll(X[i], Y[i])], round(float(FU[i])), round(float(hog2[i])), round(float(acc[i] * compf[i] * canib[i]), 3), round(float(renta[i]), -2), calle_i(aristas[E[i]][4]), round(rumbo_de(E[i])), round(float(F[i])), round(float(precio[i]), -3), MUNI_I.get(muni[i], -1)] for i in rej.values()]
# de dónde salen los viajes (trabajo y actividad) en celdas de 500 m, y los polos con nombre
sal = defaultdict(float)
for (i, j), v in trab_c.items(): sal[(i * C // 500, j * C // 500)] += v
tv = sum(sal.values()); salidas = [[*[round(v, 4) for v in ll((i + .5) * 500, (j + .5) * 500)], round(v / tv * VIAJES_TARDE)] for (i, j), v in sal.items() if v / tv * VIAJES_TARDE >= 60]
mp = en_ciudad(np.array([p[4] for p in polos]), np.array([p[5] for p in polos])) if polos else []
agr = defaultdict(lambda: [0.0, 0.0, '', 0.0, 0.0])
for (nz, lu, ha, v, x, y), ok in zip(polos, mp):
    if not ok or not nz: continue
    g = agr[nz]; g[0] += ha; g[1] += v; g[2] = lu; g[3] = x; g[4] = y
ttot = sum(trab_c.values())
polos_top = sorted(([nz, g[2], round(g[0]), round(g[1] / ttot * VIAJES_TARDE), *[round(v, 4) for v in ll(g[3], g[4])]] for nz, g in agr.items()), key=lambda r: -r[3])[:12]
# avenidas con más regreso a casa (máximo por sentido en cualquier tramo con ese nombre)
porcalle = defaultdict(float)
for e, (a, b, L, hw, nom) in enumerate(aristas):
    if hw in AVENIDA and nom: porcalle[nom] = max(porcalle[nom], float(flujo[e]))
corredores = [[n, round(v)] for n, v in sorted(porcalle.items(), key=lambda kv: -kv[1])[:10]]
hogares = [[*[round(v, 4) for v in ll((i + .5) * C, (j + .5) * C)], round(v)] for (i, j), v in hog_celda.items() if v > 20]

res = dict(
    id=CFG['id'], nombre=CFG['nombre'], fase=CFG.get('fase', 9), centro=CFG['centro'], zoom=CFG.get('zoom', 12), municipios=MUNIS, notas=CFG.get('notas', []),
    generado=time.strftime('%Y-%m-%d'), fuente=CFG['fuente'],
    puntos_analizados=int(len(X)), paso_m=round(paso), viables=int((util > 0).sum()), recuperan_24=int((meses <= 24).sum()),
    supuestos=dict(habitantes=HABITANTES, por_hogar=POR_HOGAR, hogares=round(HOGARES), hogares_con_auto=round(HOG_AUTO * AUTO_REF), autos_ref=AUTO_REF, viajes_tarde=VIAJES_TARDE, beta_km=BETA_KM,
                   cap_paso=CAP_PASO, cap_local=CAP_LOCAL, tope_ordenes=TOPE_ORDENES, **PLAN),
    parada=PARADA, inmueble=dict(lote_m2=LOTE, rendimiento=CAPR, **{k: v for k, v in INM.items() if k not in ('lote_m2', 'rendimiento')}),
    red_max=CFG.get('red_max', 8), rejilla_m=REJ,
    sct=sct, sucursales=[dict(nombre=n, lat=la, lng=lo) for n, la, lo in SUC], abasto=CFG.get('abasto', {}),
    mejores=mejores, tramos=tramos, puntos=puntos, calles=calles, hogares=hogares, salidas=salidas, polos=polos_top, corredores=corredores,
    comida=[[round(la, 5), round(lo, 5), n] for la, lo, n in h.comida if en_ciudad(np.array([xy(la, lo)[0]]), np.array([xy(la, lo)[1]]))[0]],
)
json.dump(res, open(SALIDA, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'viables {res["viables"]} · recuperan en 24 meses o menos {res["recuperan_24"]}')
for k, f in enumerate(mejores[:5], 1): print(k, f['calle'], f['sentido'], f['paso'], 'pasan', f['ordenes'], 'órdenes', f['meses'], 'meses', f['lat'], f['lng'])

# ── índice de ciudades para el tablero: se rehace con todas las ciudades ya calculadas ──
DIR = os.path.dirname(SALIDA); indice = []
for f in sorted(os.listdir(DIR)):
    if not f.endswith('.json') or f == 'indice.json': continue
    d = json.load(open(os.path.join(DIR, f)))
    if not isinstance(d, dict) or 'supuestos' not in d: continue
    S_ = d['supuestos']
    indice.append(dict(id=d['id'], nombre=d['nombre'], habitantes=S_['habitantes'], hogares=S_['hogares'], viajes=S_['viajes_tarde'],
                       viables=d['viables'], recuperan_24=d['recuperan_24'], sucursales=len(d['sucursales']), abasto=d.get('abasto', {}).get('tipo', 'cedis'), fase=d.get('fase', 9),
                       mejor=dict(calle=d['mejores'][0]['calle'], meses=d['mejores'][0]['meses']) if d['mejores'] else None, generado=d['generado']))
indice.sort(key=lambda c: (c['fase'], c['abasto'] != 'cedis', -c['habitantes']))
json.dump(indice, open(os.path.join(DIR, 'indice.json'), 'w'), ensure_ascii=False, indent=1)
print('índice:', ', '.join(c['nombre'] for c in indice))
