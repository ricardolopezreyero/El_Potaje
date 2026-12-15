# Saltillo · dónde abrir El Potaje (13-dic-2026)

**En vivo:** https://elpotaje.capitaltorreon.com/tablero/#ubicaciones → Saltillo
Se corrió con la skill `potaje-ciudad` (`herramientas/ubicaciones/ciudades/saltillo.json`) y el mismo modelo de Torreón: regreso a casa de 1 a 9 pm, del lado derecho del sentido que va a las casas.

Las marcas: **[F]** dato con fuente · **[E]** estimación con su cálculo · **[M]** dicho de anuncios o de marketing.

## Lo corto

*Vuelto a correr el 13-dic-2026 con el modelo de Monterrey: dónde sí se paran, hogares por municipio y trabajo calibrado con el IMSS. Cambió bastante.*

- **Con 1 % y con 1.5 %, Saltillo sola no paga en 24 meses.** No hay CEDIS: surtir desde Torreón cuesta ~$175 mil al mes, y una cocina propia, $175 mil al mes más $2.5 M [E].
- **Saltillo es la fase 2, antes que Monterrey** (decidido por Ricardo el 14-dic-2026). Por eso no cuenta con la cocina de Monterrey: con 1 % y 1.5 % espera a que la captura medida sea más alta. Si Monterrey fuera antes, surtida desde su cocina pagaría con 1.5 % (4 puntos, $5.2 M, 21.6 meses) [E].
- **Con 2 %:** 10 puntos con cocina propia, $15.5 M, recuperan en 12.5 meses y dejan $1.24 M al mes.
  - Para arrancar sin cocina: los primeros 8 con 2 camiones desde Torreón, $10.4 M y 11.9 meses.
- **Derramadero ya no va primero.** El mejor punto anterior (entronque de Derramadero, frente al Parque Industrial Santa Mónica) bajó al lugar H con 2 %.
  - Ahí la gente sale de las plantas a unos 25 km de su casa: pasan muchos, pero casi nadie compra la cena tan lejos de su casa.
  - Además, una parte va en autobús de personal.
- **El nuevo A es el Periférico Luis Echeverría, hacia el sur** (25.43148, −100.97149), con lateral y 13,800 hogares con auto a 2 km.

## La ciudad en números

| Dato | Valor | Fuente |
|---|---|---|
| Habitantes (Saltillo + Ramos Arizpe + Arteaga) | 1,031,779 (879,958 + 122,243 + 29,578) | [F] INEGI, Censo 2020 |
| Viviendas habitadas | 242,588 + 34,386 + 8,633 | [F] INEGI, Censo 2020 |
| Viviendas con auto | 66.6 % | [F] INEGI, Censo 2020 |
| Viajes al día en la zona | 3.46 millones; ~70 % en auto | [F secundaria] estudio de movilidad con datos de telefonía, 2026 |
| Hora pico de cambio de turno | 2:00 a 4:00 pm, dentro del horario del Dúo | [F] |
| Empleo formal (IMSS) | Saltillo 219,608 · Ramos 111,948 · Arteaga 17,935 | [F] IMSS |
| Plantas | GM Ramos Arizpe con un turno desde ene-2026; Stellantis con más de 10 mil personas | [F] notas de prensa |
| Carranza a la altura de Chrysler | más de 94 mil vehículos al día, ambos sentidos (2023) | [F] |
| Hacia dónde crece | sur-poniente y Derramadero (130 mil habitantes planeados); el ingreso alto está en el norte | [F] / [M] |
| Renta comercial | Colosio, $400–450/m² en local; terreno para franquicia $80–100/m² al mes | [M] anuncios |
| Competencia | Carl's Jr. 7, McDonald's ~5, Starbucks ~5, sobre Carranza, Colosio, Nogalera y Sendero. **El mapa abierto solo registra 34** | [F] / mapa |
| De Torreón | 257 km, ~3 h; casetas: auto $276, camión de 2 ejes $427; diésel $27.69 | [F] |

## Cómo se mueve por la tarde

- El modelo reparte 201 mil viajes de regreso a casa en la red real de calles: 0.7 por hogar, igual que en Torreón para poder comparar [E].
- **Es conservador:** el estudio de 2026 sugiere que podrían ser hasta el doble.
- **Contraste con la SCT** (lo que el modelo pone de regreso a casa ÷ el aforo de todo el día):
  - Carretera 40 en Zincamex: 20 %
  - Carretera 40 en Ramos Arizpe: 22 %
  - Carretera 57, entrada oriente: 33 %
  - Libramiento López Portillo: 11 %
  - Carretera 54, entrada sur: 14 %
  - Saltillo–Arteaga: 6 %. Este se sale del rango: la estación está en el bulevar a Arteaga, que lleva mucho tráfico de paso y de carga que este modelo no cuenta.
  - En Torreón dio 20 %, así que el orden es parecido.
- **Por dónde regresan más autos** (por sentido de 1 a 9 pm): Carretera Saltillo - Monterrey (13,816), Carretera Entronque Morelos -Saltillo (13,473), Boulevard Venustiano Carranza (13,410), Carretera Saltillo - General Cepeda (13,244), Periférico Luis Echeverría Álvarez (12,716), Antonio Cárdenas (12,455).
- **De dónde sale la gente en la tarde:**
  - Universidad Autónoma de Coahuila (Arteaga, ~8 mil viajes);
  - Narro;
  - GM;
  - Holcim;
  - Parque Industrial Santa Mónica (Derramadero);
  - Deacero.
  - Estos polos se calculan por su superficie. Con un solo turno, las plantas pueden pesar menos.

## La red con 2 % (10 puntos, cocina propia)

Cada punto se eligió con la red completa, ya descontando lo que le quita a los demás. Del lado derecho del sentido que va a las casas:

| | Avenida | Municipio | Sentido | Pasan rumbo a casa | Van cerca de su casa | Hogares con auto a 2 km | Órdenes/día | Coordenadas |
|---|---|---|---|---|---|---|---|---|
| A | Periférico Luis Echeverría Álvarez | Saltillo | hacia el sur | 12,716 | 12,076 | 13,808 | 193 | 25.43148, -100.97149 |
| B | Boulevard Venustiano Carranza | Saltillo | hacia el sur | 13,410 | 11,823 | 4,846 | 174 | 25.50165, -100.96443 |
| C | Carretera Saltillo - Monterrey | Ramos Arizpe | hacia el suroeste | 13,814 | 11,780 | 3,462 | 171 | 25.55070, -100.93308 |
| D | Antonio Cárdenas | Saltillo | hacia el noreste | 12,030 | 10,093 | 12,563 | 163 | 25.36233, -101.01758 |
| E | Boulevard Fundadores | Saltillo | hacia el poniente | 11,263 | 10,170 | 11,145 | 162 | 25.43692, -100.90686 |
| F | Boulevard Venustiano Carranza | Saltillo | hacia el suroeste | 10,814 | 9,931 | 11,201 | 159 | 25.47959, -100.97410 |
| G | Periférico Luis Echeverría Álvarez | Saltillo | hacia el suroeste | 8,619 | 8,322 | 19,763 | 151 | 25.40438, -100.98295 |
| H | Carretera Saltillo - General Cepeda | Saltillo | hacia el oriente | 12,923 | 7,201 | 970 | 146 | 25.26220, -101.09619 |
| I | Calzada Emilio Carranza | Saltillo | hacia el suroeste | 5,541 | 5,447 | 16,070 | 149 | 25.43065, -101.00765 |
| J | Carretera Saltillo - Monterrey | Ramos Arizpe | hacia el suroeste | 12,834 | 9,771 | 1,366 | 139 | 25.56984, -100.91105 |

- **C y J (carretera a Monterrey, Ramos Arizpe) y H (Derramadero)** viven de la salida de las plantas, con pocas casas cerca: van después de los de ciudad.
- **Los de ciudad:** A, B, D, E, F, G e I. Tienen de 4,800 a 19,800 hogares con auto a 2 km.

| Captura | Lo que conviene | Utilidad neta al mes | Inversión | Recupera |
|---|---|---|---|---|
| 1 % | nada | — | — | — |
| 1.5 %, sola | nada | — | — | — |
| 1.5 %, surtida desde Monterrey | 4 puntos con camión desde Monterrey | $240,239 | $5.2 M | 21.6 meses |
| 2 % | **10 puntos con cocina propia** | $1,242,983 | $15.5 M | 12.5 meses |
| 2 %, arranque | 8 puntos con 2 camiones desde Torreón | $872,319 | $10.4 M | 11.9 meses |

Todo es **[E]**: sale del modelo con el plan Dúo. La red se queda en la cantidad más chica que logra al menos 95 % de lo máximo que se puede dejar en 24 meses.

## Cómo surtirla

- **Camión diario Torreón–Saltillo–Torreón (514 km), ~$175 mil al mes [E]:**
  - diésel: 128 L a $27.69;
  - casetas de 2 ejes;
  - mantenimiento: $0.80/km;
  - chofer;
  - pago del camión.
  - Alcanza para ~4 puntos [E].
- **Cocina propia, ~$175 mil al mes más $2.5 M de inversión [E]:**
  - nave de 350 m² a $105/m² [M];
  - 6 cocineros con carga social (mínimo 2027 $348.12 al día [F]);
  - servicios y administración.
- **Desde la cocina de Monterrey (88 km), ~$100 mil al mes por cada 4 puntos [E]:** diésel 44 L, casetas C2 2 × $309 [F], mantenimiento, chofer y camión. Solo aplica si Monterrey abre antes; con el orden actual, no.
- Las tres cifras se cambian en el tablero y la red se recalcula sola.

## Límites

- Es para saber **dónde ir a contar autos**, no dónde firmar: contar dos semanas, de 11 am a 9 pm, por sentido.
- La competencia está subregistrada en el mapa abierto: 34 locales registrados contra decenas reales sobre los bulevares.
- No se modelan los autobuses de personal de los parques industriales ni el transporte público.
- Las rentas por punto son estimadas por clase de vía.
