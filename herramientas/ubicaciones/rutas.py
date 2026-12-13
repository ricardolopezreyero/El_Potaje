# RLR · El Potaje · rutas rápidas para el modelo de ubicaciones — Ricardo López Reyero
# Dijkstra y carga de viajes en paralelo (numba). Antes, en Python puro, Saltillo tardaba 66 min; ahora, minutos.
#
# Por cada origen (salida de trabajo): ruta más rápida a todas las calles, y cada viaje a casa se carga
# sobre su ruta. Además se carga «cerca»: la parte del viaje que ya va a pocos km de su casa (ahí es donde
# alguien compra la cena para llevar), con un peso que baja con lo que le falta por recorrer.
import numpy as np
from numba import njit, prange


@njit(cache=True)
def _push(hk, hv, n, k, v):
    i = n; hk[i] = k; hv[i] = v
    while i > 0:
        p = (i - 1) >> 1
        if hk[p] <= hk[i]: break
        hk[p], hk[i] = hk[i], hk[p]; hv[p], hv[i] = hv[i], hv[p]; i = p
    return n + 1


@njit(cache=True)
def _pop(hk, hv, n):
    k = hk[0]; v = hv[0]; n -= 1
    hk[0] = hk[n]; hv[0] = hv[n]; i = 0
    while True:
        l = 2 * i + 1; r = l + 1; m = i
        if l < n and hk[l] < hk[m]: m = l
        if r < n and hk[r] < hk[m]: m = r
        if m == i: break
        hk[m], hk[i] = hk[i], hk[m]; hv[m], hv[i] = hv[i], hv[m]; i = m
    return k, v, n


@njit(parallel=True, cache=True)
def cargar(indptr, ady_e, cabeza, cola, largo, tiempo, orig_nodo, orig_zona, orig_fr, V, lj_ptr, lj_nodo, lj_w,
           cerca_m, lejos_m, hilos):
    N = indptr.shape[0] - 1; E = cabeza.shape[0]; O = orig_nodo.shape[0]
    flujo_h = np.zeros((hilos, E)); cerca_h = np.zeros((hilos, E))
    for t in prange(hilos):
        dist = np.empty(N); plen = np.empty(N); pred = np.empty(N, np.int64); orden = np.empty(N, np.int64)
        carga = np.zeros(N); hk = np.empty(E + N); hv = np.empty(E + N, np.int64); hecho = np.full(N, -1, np.int64)
        for oi in range(t, O, hilos):
            o = orig_nodo[oi]; z = orig_zona[oi]; fr = orig_fr[oi]
            dist[:] = np.inf; pred[:] = -1
            dist[o] = 0.0; plen[o] = 0.0; n = _push(hk, hv, 0, 0.0, o); no = 0
            while n > 0:
                d, u, n = _pop(hk, hv, n)
                if d > dist[u]: continue
                orden[no] = u; no += 1
                for q in range(indptr[u], indptr[u + 1]):
                    e = ady_e[q]; v = cabeza[e]; nd = d + tiempo[e]
                    if nd < dist[v]:
                        dist[v] = nd; plen[v] = plen[u] + largo[e]; pred[v] = e; n = _push(hk, hv, n, nd, v)
            # viajes de esta salida a cada zona de casas, repartidos en sus calles de llegada
            for j in range(V.shape[1]):
                c = V[z, j] * fr
                if c <= 0: continue
                for q in range(lj_ptr[j], lj_ptr[j + 1]):
                    nd_ = lj_nodo[q]
                    if dist[nd_] < np.inf: carga[nd_] += c * lj_w[q]
            # «cerca de casa»: desde cada llegada, hacia atrás por su ruta hasta lejos_m
            for q in range(lj_nodo.shape[0]):
                d0 = lj_nodo[q]; c = carga[d0]
                if c <= 0 or hecho[d0] == oi: continue
                hecho[d0] = oi
                u = d0
                while pred[u] >= 0:
                    e = pred[u]; r = plen[d0] - plen[u]
                    if r >= lejos_m: break
                    g = 1.0 if r <= cerca_m else (lejos_m - r) / (lejos_m - cerca_m)
                    cerca_h[t, e] += c * g; u = cola[e]
            # carga total: de las hojas a la raíz del árbol de rutas
            for i in range(no - 1, -1, -1):
                u = orden[i]; c = carga[u]
                if c > 0:
                    carga[u] = 0.0; e = pred[u]
                    if e >= 0: flujo_h[t, e] += c; carga[cola[e]] += c
            for q in range(lj_nodo.shape[0]): carga[lj_nodo[q]] = 0.0
    flujo = np.zeros(E); cerca = np.zeros(E)
    for t in range(hilos):
        flujo += flujo_h[t]; cerca += cerca_h[t]
    return flujo, cerca
