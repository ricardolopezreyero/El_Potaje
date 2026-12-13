#!/usr/bin/env python3
# RLR · El Potaje · arma la pestaña «Anuncios» de publico/index.html, el ZIP y el documento de textos
# desde herramientas/anuncios/anuncios.json (la misma fuente de las imágenes).
# Uso: python3 -I herramientas/anuncios/armar.py   (antes: node herramientas/anuncios/fotos.mjs publico/anuncios)
import json, pathlib, zipfile, html, re

RAIZ = pathlib.Path(__file__).resolve().parents[2]
D = json.loads((RAIZ / 'herramientas/anuncios/anuncios.json').read_text())
PUB = RAIZ / 'publico/anuncios'
BASE = 'https://elpotaje.capitaltorreon.com/pedir/'
CAMP = 'ep_lanzamiento_2026_12'

def url(a):
    u = f"{BASE}?utm_source=instagram&utm_medium=paid_social&utm_campaign={CAMP}&utm_content={a['n']:02d}_{a['slug'].replace('-', '_')}"
    return u + ('#' + a['meta']['hash'] if a['meta']['hash'] else '')

def archivos(a):
    b = f"ep-{a['n']:02d}-{a['slug']}"
    return [(f'{b}-historia-9x16.png', 'Stories y Reels · 9:16 · 1080 × 1920'), (f'{b}-feed-4x5.png', 'Feed · 4:5 · 1080 × 1350')]

def kb(nombre):
    return f"{round((PUB / nombre).stat().st_size / 1024)} KB"

# ── documento de textos (va en el ZIP y en docs/) ──
lin = ['# El Potaje · 6 anuncios para Instagram', '', 'Listos para copiar y pegar en el Administrador de anuncios de Meta. Las imágenes están en esta misma carpeta.', '']
lin += ['## Antes de prender', ''] + [f'- {x}' for x in D['antes']] + ['']
lin += ['## Campaña', ''] + [f'- **{k.capitalize()}:** {v}' for k, v in D['campana'].items()] + ['']
lin += ['## Igual en los 6', ''] + [f'- **{k.replace("_", " ").capitalize()}:** {v}' for k, v in D['comunes'].items()] + ['']
for a in D['anuncios']:
    m = a['meta']
    lin += [f"## {a['n']:02d} · {a['angulo']}", '',
            f"**Nombre del anuncio:** {m['nombre']}", '', '**Texto principal:**', '', m['texto'], '',
            f"**Título:** {m['titulo']}", '', f"**Descripción:** {m['descripcion']}", '',
            f"**Botón:** {D['comunes']['boton']}", '', f"**URL del sitio web:** {url(a)}", '',
            f"**Enlace visible:** {D['comunes']['enlace_visible']}", '', f"**Texto alternativo:** {m['alt']}", '',
            '**Imágenes:** ' + ' · '.join(n for n, _ in archivos(a)), '']
texto = '\n'.join(lin)
(RAIZ / 'docs/anuncios').mkdir(parents=True, exist_ok=True)
(RAIZ / 'docs/anuncios/anuncios-instagram.md').write_text(texto)

ZIP = 'el-potaje-anuncios-instagram.zip'
with zipfile.ZipFile(PUB / ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('El Potaje · Anuncios Instagram/textos-para-meta.md', texto)
    for a in D['anuncios']:
        for n, _ in archivos(a):
            z.write(PUB / n, f'El Potaje · Anuncios Instagram/{n}')

# ── datos para la pestaña ──
datos = {'antes': D['antes'], 'campana': D['campana'], 'comunes': D['comunes'], 'zip': {'n': ZIP, 'kb': kb(ZIP)},
         'anuncios': [{**a, 'url': url(a), 'imgs': [{'n': n, 'd': d, 'kb': kb(n)} for n, d in archivos(a)]} for a in D['anuncios']]}
bloque = '<script type="application/json" id="adsData">' + json.dumps(datos, ensure_ascii=False).replace('</', '<\\/') + '</script>'

idx = RAIZ / 'publico/index.html'
h = idx.read_text()
h = re.sub(r'<script type="application/json" id="adsData">.*?</script>', lambda _: bloque, h, flags=re.S)
idx.write_text(h)
print('listo:', ZIP, datos['zip']['kb'], '· docs/anuncios/anuncios-instagram.md')
