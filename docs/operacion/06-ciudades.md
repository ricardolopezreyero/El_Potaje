# Ciudades · dónde abrir El Potaje en cada una

**En vivo:** https://elpotaje.capitaltorreon.com/tablero/#ubicaciones. Arriba está el plan de las ciudades; con los botones de cada ciudad se abre su mapa.

Cada ciudad se agrega con la skill **`potaje-ciudad`** (`herramientas/ubicaciones/SKILL.md`):

1. investigar la ciudad;
2. escribir `herramientas/ubicaciones/ciudades/<id>.json`;
3. correr `analizar.py`;
4. revisar los aforos.

El tablero la muestra sin tocar código.

## El plan (orden decidido por Ricardo el 14-dic-2026: Torreón → Saltillo → Monterrey)

| Fase | Ciudad | Con 1 % | Con 1.5 % | Con 2 % | Documento |
|---|---|---|---|---|---|
| 1 | **Torreón** (720 mil hab., CEDIS) | 1 punto: Carretera Mieleras, 16.7 meses | 2 puntos, $2.6 M, 9.2 meses | 4 puntos, $5.2 M, 8 meses | [03-ubicaciones](03-ubicaciones.md) |
| 2 | **Saltillo** (1 M hab., sin CEDIS) | todavía no | todavía no (sola no recupera en 24 meses) | **10 puntos con cocina propia, $15.5 M, 12.5 meses** | [ciudades/saltillo](ciudades/saltillo.md) |
| 3 | **Monterrey** (5.3 M hab., cocina propia) | todavía no (10 puntos: 26 meses) | **20 puntos y 2 cocinas, $33 M, 11.2 meses**; primera ola: 10 puntos, $16.5 M, 8.8 meses | 46 puntos y 5 cocinas, $77.3 M, 9.4 meses | [ciudades/monterrey](ciudades/monterrey.md) |

- Con 1.5 %: Torreón y Monterrey suman 22 puntos y $35.6 M; dejan $3.23 M al mes y recuperan en 11 meses. Saltillo espera [E].
- Con 2 %: las tres suman 60 puntos y $98 M; dejan $10.15 M al mes y recuperan en 9.7 meses [E].

**Lo que cambia con Saltillo antes que Monterrey**
- Saltillo ya no se puede surtir desde la cocina de Monterrey (88 km, ~$100 mil al mes), porque Monterrey abre después.
- Sin esa cocina, Saltillo se surte con camión desde Torreón (257 km, ~$175 mil al mes por cada 4 puntos) o con su propia cocina.
- Con 1 % y 1.5 % Saltillo sola no recupera en 24 meses: espera, y el plan sigue con Monterrey. Con 2 % conviene con su propia cocina.
- Antes el orden era Torreón → Monterrey → Saltillo porque así Saltillo se surtía desde Monterrey y pagaba con 1.5 % (4 puntos, $5.2 M, 21.6 meses) [E].

**San Pedro Garza García no va primero.**
- Su renta es de 3 a 5 veces la de la periferia.
- Por la tarde su gente va lejos de casa.
- Detalle en el documento de Monterrey.

## El modelo, igual en todas (versión de Monterrey)

- **Lo que manda es el regreso a casa de 1 a 9 pm**, en la red real de calles, con saturación.
  - Las rutas se calculan en paralelo (`rutas.py`).
  - El aforo de la SCT sirve para contrastar: lo que pone el modelo debe quedar entre 10 y 35 % del aforo de todo el día.
- **Dónde sí se paran.** Hay calles con mucho tráfico donde nadie se para. Por eso:
  - no hay puntos en puentes, túneles ni gazas;
  - una troncal cuenta al 70 % si tiene lateral a la derecha y al 15 % si no;
  - el paso que cuenta es el que ya va **cerca de su casa**: completo a 6 km o menos de llegar, y baja hasta 40 % a los 20 km. La cena para llevar se compra cerca de casa.
- **Varios municipios:**
  - cada uno con sus hogares del Censo;
  - los viajes pesan con su % de viviendas con auto;
  - el trabajo se calibra con el empleo IMSS donde lo hay.
- **Órdenes al día:**
  - el % de captura de quienes van cerca de su casa, más 0.25 % de los hogares con auto a 2 km, con tope de 230;
  - se descuenta por comida rápida a 400 m y por otra sucursal a 2.5 km.
- **Dinero por punto, plan Dúo:** $91.50 de contribución por orden, $242,350 de fijos al mes, 26 días y $1.3 M de inversión.
  - La renta sale del municipio y del comercio alrededor.
- **La red se elige junta:**
  - −20 % a cada par de puntos a menos de 2.5 km;
  - la mitad de los autos si están en la misma avenida y sentido a menos de 4 km.
- **Cuántos puntos, sin exagerar:** la red más chica que logra al menos 95 % de lo máximo que se puede dejar en 24 meses, ya pagada la inversión.

## Rentar o comprar

- **Siempre conviene rentar, con opción a compra, y construir un local desmontable.**
- En Monterrey, con 1.5 %:
  - comprar los 20 terrenos costaría $145 M;
  - su renta es 9 % al año de lo que valen, más 7.5 % de plusvalía;
  - el mismo dinero metido en puntos rinde 107 % al año.
- El tablero lo compara con crédito y con dinero propio. La tasa, la plusvalía y los gastos de compra se pueden mover.

## El modelo de negocio para crecer

1. **Se mide la captura real en Torreón**, en Carretera Mieleras. Todo cambia entre 1 % y 2 %; ese número decide cuándo se pasa a la fase siguiente.
2. **Saltillo.** Abre cuando la captura medida lo pague: con 2 %, 10 puntos con su propia cocina. Para arrancar sin cocina, los primeros 8 con 2 camiones desde Torreón [E].
3. **Monterrey, por olas de una cocina.** Cada cocina surte hasta 10 puntos. La segunda cocina se pone cuando los primeros 10 puntos ya probaron la captura.
4. **Nunca un punto suelto en otra ciudad.** Un camión diario para un solo punto se come lo que deja.

## Agregar otra ciudad

Pídele a Claude: «haz lo de Monterrey en <ciudad>». Tiempos de corrida: Torreón ~1 min, Saltillo ~2 min, Monterrey ~25 min. La ciudad aparece sola en el tablero y en el plan.
