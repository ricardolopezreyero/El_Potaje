# 03 · Dónde abrir el siguiente

*RLR · El Potaje · 13 de diciembre de 2026*

**En vivo:** tablero → Ubicaciones (https://elpotaje.capitaltorreon.com/tablero/#ubicaciones)

## La pregunta
¿En qué punto de Torreón pasa más gente **rumbo a su casa**, del lado de la avenida por el que puede entrar sin dar vuelta izquierda ni retorno, y dónde se recupera más rápido la inversión del plan Dúo?

## Cómo se calculó (`herramientas/ubicaciones/analizar.py`)
1. **Mapa:** el extracto abierto de OpenStreetMap de Coahuila (openstreetmap.fr, 17-nov-2026), con calles, sentidos, comercios, escuelas, hospitales y zonas industriales y comerciales. Solo el municipio de Torreón: Gómez Palacio y Lerdo están en Durango y no entran.
2. **Hogares:** 720,848 habitantes (Censo 2020) ÷ 3.4 por hogar = 212,014 hogares, repartidos según el largo de calles residenciales en cuadros de 250 m.
3. **De dónde regresan:** 60 % del trabajo (978 puntos de trabajo del mapa, más las zonas industriales y comerciales repartidas en su superficie) y 40 % de la actividad general (densidad de calles).
4. **Viajes:** 150,000 regresos a casa en auto de 1 a 9 pm (supuesto: ≈ 0.7 por hogar), repartidos por gravedad (4 km).
5. **Rutas:** cada viaje toma la ruta más rápida en las calles reales, respetando sentidos. En cuatro vueltas, la avenida que se satura se hace lenta y parte del tráfico toma otra (BPR).
6. **50,000 puntos:** uno cada 17 m sobre avenidas, bulevares y carreteras, del lado derecho del sentido.
7. **Órdenes:** 1 % de quienes pasan, más 0.25 % de los hogares a 2 km, con tope de 230 al día. Se descuenta en carretera (necesita lateral), con comida rápida a 400 m (−3 % cada una, hasta −15 %) y a menos de 2.5 km de una sucursal actual (−20 %).
8. **Dinero:** plan Dúo: $91.50 de contribución por orden, $242,350 de fijos al mes (con $32,000 de renta), 26 días y $1,300,000 de inversión. La renta cambia de 0.8 a 1.6 veces según el comercio alrededor.

## Resultado (con 1 % de captura)
| # | Punto | Pasan rumbo a casa | Órdenes al día | Utilidad al mes | Recupera |
|---|---|---|---|---|---|
| 1 | Carretera Mieleras, del lado de quien va al noroeste (25.4891, −103.3656) | 12,670 | 143 | $104,700 | 12.4 meses |
| 2 | Blvd. Revolución, hacia el poniente (25.5355, −103.3678) | 6,691 | 90 | −$21,000 | no recupera |
| 3 | Blvd. Diagonal de las Fuentes, hacia el noroeste (25.5098, −103.4030) | 5,649 | 91 | −$21,300 | no recupera |

Con 1 % solo el primero paga. El 2 y el 3 necesitan unas 102 órdenes al día con la renta del plan (≈ 1.15 % de captura o una renta menor). Con 2 %, 48 zonas recuperan en 24 meses o menos. El tablero deja mover la captura.

## Contraste y límites
- **Aforo real:** la SCT midió 28,440 vehículos al día por sentido en Torreón–San Pedro km 0 (2025, todo el día y todos los motivos). El modelo da 5,818 regresos a casa por la tarde en ese tramo (≈ 20 %). Es razonable, pero es un solo punto de contraste.
- Las capturas (1 % y 0.25 %) y los 150,000 viajes son **supuestos**, no datos medidos.
- El mapa abierto tiene pocos comercios registrados (978) y poca comida rápida (41): la competencia está subestimada.
- No ve terrenos en venta, precios reales, retornos ni accesos. Las sucursales actuales están en ubicaciones aproximadas.
- **Antes de firmar:** contar autos dos semanas, de lunes a sábado de 11 a 9, por sentido y por acceso, y revisar entrada y salida legales.

## Volver a correrlo
```
cd herramientas/ubicaciones
curl -o osm/coahuila.osm.pbf https://download.openstreetmap.fr/extracts/north-america/mexico/coahuila-latest.osm.pbf
python3 -m venv venv && venv/bin/pip install osmium numpy
venv/bin/python analizar.py ciudades/torreon.json   # sale en publico/tablero/ciudades/torreon.json y rehace el índice
```
Tarda unos 10 minutos. El extracto (17 MB) no se sube al repo.
