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
7. **Órdenes:** 1 % de quienes pasan **cerca de su casa** (completo a ≤ 6 km de llegar, baja a 40 % a los 20 km), más 0.25 % de los hogares a 2 km, con tope de 230 al día. Sin puntos en puentes, túneles ni gazas; una troncal cuenta al 70 % con lateral y al 15 % sin ella (desde dic-2026, con lo aprendido en Monterrey). Se descuenta con comida rápida a 400 m (−3 % cada una, hasta −15 %) y a menos de 2.5 km de una sucursal actual (−20 %).
8. **Dinero:** plan Dúo: $91.50 de contribución por orden, $242,350 de fijos al mes (con $32,000 de renta), 26 días y $1,300,000 de inversión. La renta cambia de 0.8 a 1.6 veces según el comercio alrededor.

## Resultado (con 1 % de captura, modelo del 13-dic-2026)
| # | Punto | Pasan rumbo a casa | Van cerca de su casa | Órdenes al día | Utilidad al mes | Recupera |
|---|---|---|---|---|---|---|
| 1 | Carretera Mieleras, del lado de quien va al noroeste (25.4890, −103.3655) | 12,670 | 11,544 | 132 | $77,900 | 16.7 meses |
| 2 | Blvd. Diagonal de las Fuentes, hacia el noroeste (25.5100, −103.4035) | 5,649 | 5,567 | 90 | negativo | no recupera |
| 3 | Blvd. Revolución, hacia el poniente (25.5354, −103.3674) | 6,691 | — | 86 | negativo | no recupera |

- **Con 1 %** solo el primero paga. Con el modelo anterior recuperaba en 12.4 meses; ahora solo cuenta quien ya va cerca de su casa.
- **Con 1.5 %:** 2 puntos (Mieleras noroeste y Mieleras norte), $2.6 M, 9.2 meses.
- **Con 2 %:** 4 puntos, $5.2 M, 8 meses.
- Torreón es la fase 1 del plan de ciudades ([06-ciudades](06-ciudades.md)). Primero se abre Mieleras y se mide la captura real.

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
python3 -m venv venv && venv/bin/pip install osmium numpy scipy numba
venv/bin/python analizar.py ciudades/torreon.json   # sale en publico/tablero/ciudades/torreon.json y rehace el índice
```
Tarda unos 10 minutos. El extracto (17 MB) no se sube al repo.
