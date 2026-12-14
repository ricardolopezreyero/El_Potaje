# RLR · El Potaje · arma /preguntas-frecuentes/ desde preguntas.py: la página y el JSON-LD de FAQPage salen del mismo texto
# Uso: python3 herramientas/preguntas/armar.py   (escribe publico/preguntas-frecuentes/index.html)
import html, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from preguntas import SECCIONES

RAIZ = pathlib.Path(__file__).resolve().parents[2]
DESTINO = RAIZ / "publico/preguntas-frecuentes/index.html"

# {precio:form.plato|119} → número vivo en la página (sitio.js) y el número de hoy en el texto plano
def a_html(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\{precio:([a-z0-9_.]+)\|(\d+)\}", lambda m: f'<span data-precio="{m[1]}">${int(m[2]):,}</span>', t)
    t = re.sub(r"\{(saldo|grupal):([a-z0-9]+)\|([^}]+)\}", lambda m: f'<span data-{m[1]}="{m[2]}">{m[3]}</span>', t)
    t = re.sub(r"\[([^\]]+)\]\((/[^)]*|mailto:[^)]*)\)", r'<a href="\2">\1</a>', t)
    return t
def a_texto(t):
    t = re.sub(r"\{precio:[a-z0-9_.]+\|(\d+)\}", lambda m: f"${int(m[1]):,}", t)
    t = re.sub(r"\{(?:saldo|grupal):[a-z0-9]+\|([^}]+)\}", r"\1", t)
    return re.sub(r"\[([^\]]+)\]\(([^)]*)\)", r"\1", t)

total = sum(len(s["p"]) for s in SECCIONES)
faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
    {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a_texto(r)}} for s in SECCIONES for q, r in s["p"]]}
ld = json.dumps(faq, ensure_ascii=False).replace("</", "<\\/")
indice = "".join(f'<a href="#{s["id"]}">{s["ic"]} {html.escape(s["t"])}</a>' for s in SECCIONES)
cuerpo = ""
n = 0
for s in SECCIONES:
    cuerpo += f'<h2 id="{s["id"]}">{s["ic"]} {html.escape(s["t"])}</h2>\n'
    for q, r in s["p"]:
        n += 1
        cuerpo += f'<details id="p{n}"><summary>{html.escape(q)}</summary><div class="r">{a_html(r)}</div></details>\n'

pagina = f"""<!DOCTYPE html>
<!-- RLR · El Potaje · {total} preguntas frecuentes (generada por herramientas/preguntas/armar.py: no editar a mano) — Ricardo López Reyero -->
<html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Preguntas frecuentes · El Potaje Torreón</title>
<meta name="description" content="{total} preguntas y respuestas sobre El Potaje: cómo pedir enchiladas para llevar en Torreón, horario, sucursales, sin cebolla, pedidos grupales, pago, factura, saldo y referidos.">
<link rel="canonical" href="https://elpotaje.capitaltorreon.com/preguntas-frecuentes/">
<meta property="og:type" content="website"><meta property="og:url" content="https://elpotaje.capitaltorreon.com/preguntas-frecuentes/">
<meta property="og:title" content="Preguntas frecuentes · El Potaje"><meta property="og:description" content="Todo sobre pedir en El Potaje: horario, sucursales, menú, pedidos grupales, pago y saldo.">
<meta property="og:image" content="https://elpotaje.capitaltorreon.com/pedir/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2B2E83"><link rel="icon" href="/pedir/icono-192.png"><link rel="apple-touch-icon" href="/pedir/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap">
<link rel="stylesheet" href="/sitio.css">
<script type="application/ld+json">{ld}</script>
</head><body>
<header class="top"><div class="w">
  <a class="marca" href="/pedir/"><img src="/pedir/icono-192.png" alt="">EL POTAJE</a>
  <nav aria-label="Páginas"><a href="/pedidos-grupales/">Pedidos grupales</a><a href="/referidos/">Invita y gana</a><a href="/preguntas-frecuentes/" class="on">Preguntas</a><a href="/pedir/" class="pedir">Pedir</a></nav>
  <div class="acc"><button data-acc="-" aria-label="Letra más chica">A−</button><button data-acc="+" aria-label="Letra más grande">A+</button><button data-acc="c" aria-label="Más contraste">◐</button></div>
</div></header>
<section class="hero"><div class="w">
  <div class="ceja">PREGUNTAS FRECUENTES</div>
  <h1>Todo lo que nos preguntan, contestado</h1>
  <p>{total} respuestas sobre cómo pedir, el menú, el horario, los pedidos grupales, el pago y el saldo. ¿No está la tuya? Escríbela en el <a href="/pedir/#chat" style="color:#ffd1a6">chat</a> y te contestamos al momento.</p>
</div></section>
<main><div class="w">
<input class="busca" id="fBusca" type="search" placeholder="Busca: horario, factura, sin cebolla, grupo…" aria-label="Buscar una pregunta">
<nav class="indice" aria-label="Temas">{indice}</nav>
<p class="nota" id="fNada" hidden>No encontramos esa pregunta. Escríbela en el <a href="/pedir/#chat">chat</a>.</p>
{cuerpo}
<p style="margin-top:30px"><a class="btn" href="/pedir/">Abrir la app y pedir</a></p>
</div></main>
<footer><div class="w"><span>El Potaje · comida casera para llevar · Torreón, Coahuila</span><span><a href="/pedir/">Pedir</a> · <a href="/pedidos-grupales/">Pedidos grupales</a> · <a href="/referidos/">Invita y gana</a> · <a href="/agentes/">Agentes de IA</a></span></div></footer>
<script src="/pedir/catalogo.js"></script>
<script src="/sitio.js"></script>
<script>
(function(){{const b=document.getElementById('fBusca'),ds=[...document.querySelectorAll('details')],hs=[...document.querySelectorAll('main h2')];
const sin=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
b.oninput=()=>{{const q=sin(b.value.trim());let n=0;ds.forEach(d=>{{const si=!q||sin(d.textContent).includes(q);d.hidden=!si;if(si)n++;if(q&&si)d.open=true;if(!q)d.open=false;}});
hs.forEach(h=>{{let e=h.nextElementSibling,v=false;while(e&&e.tagName==='DETAILS'){{if(!e.hidden)v=true;e=e.nextElementSibling;}}h.hidden=!v;}});document.getElementById('fNada').hidden=n>0;}};
const h=location.hash&&document.querySelector(location.hash);if(h&&h.tagName==='DETAILS')h.open=true;}})();
</script>
<script src="/chat.js" defer></script>
</body></html>
"""
DESTINO.parent.mkdir(parents=True, exist_ok=True)
DESTINO.write_text(pagina)
print(f"{total} preguntas en {len(SECCIONES)} temas → {DESTINO.relative_to(RAIZ)}")
