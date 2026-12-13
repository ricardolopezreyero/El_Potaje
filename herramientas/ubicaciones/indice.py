# RLR · El Potaje · índice de ciudades para el tablero (Ubicaciones) — Ricardo López Reyero
# analizar.py lo rehace al terminar cada ciudad; esto lo rehace sin volver a correr nada:
#   python indice.py [carpeta]   (por omisión publico/tablero/ciudades)
import json, os, sys
DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'publico', 'tablero', 'ciudades')
indice = []
for f in sorted(os.listdir(DIR)):
    if not f.endswith('.json') or f == 'indice.json': continue
    d = json.load(open(os.path.join(DIR, f))); S_ = d['supuestos']
    indice.append(dict(id=d['id'], nombre=d['nombre'], habitantes=S_['habitantes'], hogares=S_['hogares'], viajes=S_['viajes_tarde'],
                       viables=d['viables'], recuperan_24=d['recuperan_24'], sucursales=len(d['sucursales']), abasto=d.get('abasto', {}).get('tipo', 'cedis'), fase=d.get('fase', 9),
                       mejor=dict(calle=d['mejores'][0]['calle'], meses=d['mejores'][0]['meses']) if d['mejores'] else None, generado=d['generado']))
indice.sort(key=lambda c: (c['fase'], c['abasto'] != 'cedis', -c['habitantes']))
json.dump(indice, open(os.path.join(DIR, 'indice.json'), 'w'), ensure_ascii=False, indent=1)
print('índice:', ', '.join(c['nombre'] for c in indice))
