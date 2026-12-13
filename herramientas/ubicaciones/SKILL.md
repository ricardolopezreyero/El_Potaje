---
name: potaje-ciudad
description: Encuentra dónde abrir drive-thrus de El Potaje en una ciudad nueva (o vuelve a correr una que ya está) con el modelo de tráfico de regreso a casa, arma la red de puntos de esa ciudad y decide cómo surtirla (CEDIS actual, camión desde Torreón o cocina propia). Úsala cuando Ricardo pida «haz lo de Torreón/Saltillo en otra ciudad», «dónde pondríamos potajes en X», «agrega una ciudad al tablero» o «vuelve a correr ubicaciones».
---

# Potaje · una ciudad nueva

Repo: `~/Code/El_Potaje`. Herramienta: `herramientas/ubicaciones/analizar.py`.
Cada ciudad es un archivo `herramientas/ubicaciones/ciudades/<id>.json`. El resultado se escribe en `publico/tablero/ciudades/<id>.json` y se suma solo a `indice.json`. El tablero (→ Dónde abrir) la muestra sin tocar código.

Lo que aprendimos con Torreón y Saltillo ya está metido en el modelo, y la skill lo vuelve a pedir:
- El punto va **del lado derecho del sentido que va a las casas**: se entra sin vuelta izquierda ni retorno.
- Lo que manda es el **regreso a casa de 1 a 9 pm**, no el aforo total. El aforo de la SCT solo sirve para contrastar (en Torreón dio ≈ 20 %).
- Con 1 % de captura pocos puntos pagan. Siempre hay que enseñar la captura como algo que se mueve, nunca como un hecho.
- El mapa abierto tiene **poca competencia registrada**: hay que decirlo.
- **La red se elige junta.** Cada punto nuevo le quita a los demás: −20 % si está a menos de 2.5 km y la mitad de los autos si está en la misma avenida y sentido a menos de 4 km.
- **Una ciudad sin CEDIS** se compara de dos formas: un camión diario desde Torreón, o una cocina propia. Un punto suelto rara vez paga la cocina.
- Es para saber **dónde ir a contar autos**, no dónde firmar.

## Pasos

1. **Investigar la ciudad** (con un agente). Cada número va con fuente y se marca [F] si tiene fuente, [E] si es estimado o [M] si es dicho de marketing:
   - Censo 2020 de INEGI por municipio de la zona metropolitana: habitantes y promedio de ocupantes por vivienda.
   - Aforos TDPA de la SCT (Datos Viales) en las entradas de la ciudad, con su km y, si se puede, por sentido.
   - Estudios de movilidad (IMPLAN, PIMUS, encuestas origen-destino): corredores, horas pico y reparto por modo.
   - Parques industriales, plantas, turnos y empleo del IMSS.
   - Zonas que crecen y zonas de mayor ingreso.
   - Renta comercial por m² en bulevares.
   - Drive-thrus de la competencia.
   - Distancia y tiempo desde Torreón, casetas para camión de 2 ejes, precio del diésel y renta de una nave para cocina.
2. **Mapa.** Bajar el extracto del estado:
   ```
   curl -o osm/<estado>.osm.pbf https://download.openstreetmap.fr/extracts/north-america/mexico/<estado>-latest.osm.pbf
   ```
   Revisar los nombres exactos de los municipios (`admin_level` 6) con un `osmium.SimpleHandler` que imprima `relation.tags['name']`.
3. **Escribir `ciudades/<id>.json`.** Copiar `saltillo.json` y cambiar lo que aplique:
   - `bbox` (lat mín, lon mín, lat máx, lon máx): la mancha urbana más sus polos de trabajo de afuera (en Saltillo, Derramadero). `centro` y `zoom`.
   - `limites`: los nombres de municipio tal cual están en el mapa. `municipios`: cada uno con habitantes y `por_hogar`.
   - `viajes_por_hogar`: 0.7 si no hay un dato mejor; si se cambia, decir de dónde sale.
   - `sct`: una lista de aforos con `contiene` (texto en el nombre de la vía), `lat`, `lng` y `tdpa`.
   - `sucursales`: las existentes, si hay.
   - `plan`: solo lo que cambie del plan Dúo; normalmente nada, o `renta_plan` si la ciudad es más cara.
   - `abasto`: `{"tipo":"cedis"}` si ya hay CEDIS. Si no, `{"tipo":"nuevo", "distancia_km", "camion_mes", "cocina_inversion", "cocina_fijos", "fuentes"}`, cada cifra con su cálculo en `fuentes`.
   - `notas`: los límites propios de esa ciudad.
4. **Correr** en segundo plano, con `-u` para ver el avance. Torreón tarda ~13 min y Saltillo 66 min (crece con el número de colonias de trabajo):
   ```
   cd herramientas/ubicaciones && python3 -m venv venv && venv/bin/pip install osmium numpy
   venv/bin/python -u analizar.py ciudades/<id>.json
   ```
5. **Revisar antes de enseñar:**
   - Cada aforo, modelo ÷ TDPA, debe quedar entre 10 y 35 %. Si se sale mucho, revisar `bbox`, los nombres de vía o `viajes_por_hogar`.
   - Ver los 12 mejores en el mapa. Ninguno debe caer dentro de un parque industrial cerrado, en una carretera sin lateral ni en un tramo sin entrada.
   - Ver la red en el tablero con 1 %, 1.5 % y 2 %.
6. **Escribir el documento** `docs/operacion/ciudades/<id>.md`: la ciudad en números con fuentes, cómo se mueve, los puntos, la red, cómo surtirla y los límites. Agregar la ciudad a la tabla de `docs/operacion/06-ciudades.md`.
7. **Probar el tablero** (preview «elpotaje», → Dónde abrir → la ciudad). Desplegar con `&&`, hacer commit, subir y reportar «Commit #N · hash · subido a main» con capturas.

## No hacer
- No presentar un punto como «el lugar»: siempre es «dónde ir a contar autos».
- No inventar aforos, rentas ni costos de cocina. Si no hay dato, se marca [E] con su cálculo y se deja editable en el tablero.
- No subir el `.osm.pbf` al repo (está en `.gitignore`).
