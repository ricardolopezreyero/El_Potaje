# Saltillo · dónde abrir El Potaje (13-dic-2026)

**En vivo:** https://elpotaje.capitaltorreon.com/tablero/#ubicaciones → Saltillo
Se corrió con la skill `potaje-ciudad` (`herramientas/ubicaciones/ciudades/saltillo.json`) y el mismo modelo de Torreón: regreso a casa de 1 a 9 pm, del lado derecho del sentido que va a las casas.

Las marcas: **[F]** dato con fuente · **[E]** estimación con su cálculo · **[M]** dicho de anuncios o de marketing.

## Lo corto

- **Con 1 % de captura, como Torreón, Saltillo no paga.** La razón no es el tráfico: aquí no hay CEDIS y surtir desde Torreón cuesta ~$175 mil al mes [E].
  - Con 1 % el mejor punto deja $58,900 al mes solo; con el camión queda en −$116 mil.
- **Desde 1.5 %** un punto con camión apenas recupera (45 meses).
- **Con 2 %** la red funciona:
  - **4 puntos con un camión diario desde Torreón recuperan $5.2 M en 11 meses** y dejan ~$469 mil al mes [E];
  - con 8 puntos ya conviene una cocina propia: $12.9 M, recupera en 17 meses.
- **Cómo hacerlo:** primero medir la captura real en el primer punto de Torreón (Mieleras).
  - Si da 2 % o más, Saltillo arranca con camión y hasta 4 puntos.
  - La cocina propia llega cuando esos 4 puntos prueben la captura.
  - El tablero ya lo dice así («Para arrancar sin cocina…»).
- **Ojo con el #1:** está en el entronque de **Derramadero**, frente al Parque Industrial Santa Mónica, y vive de los turnos de las plantas.
  - Hay que confirmar cuánta gente sale en autobús de personal; ese viaje no pasa por un drive-thru.
  - El B de la red queda a 500 m del A, en el mismo entronque: en campo cuentan como un solo lugar.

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
  - Carretera 40 en Zincamex: 16 %
  - Carretera 40 en Ramos Arizpe: 17 %
  - Carretera 57, entrada oriente: 25 %
  - Libramiento López Portillo: 13 %
  - Carretera 54, entrada sur: 13 %
  - Saltillo–Arteaga: 5 %. Este se sale del rango: la estación está en el bulevar a Arteaga, que lleva mucho tráfico de paso y de carga que este modelo no cuenta.
  - En Torreón dio 20 %, así que el orden es parecido.
- **Por dónde regresan más autos:** Carretera Saltillo–Monterrey (13,800 por sentido de 1 a 9 pm), Entronque Morelos–Saltillo (12,600), Carretera a General Cepeda (12,200), Periférico Luis Echeverría (12,000), Antonio Cárdenas (11,700) y V. Carranza (11,200).
- **De dónde sale la gente en la tarde:**
  - Universidad Autónoma de Coahuila (Arteaga, ~8 mil viajes);
  - Narro;
  - GM;
  - Holcim;
  - Parque Industrial Santa Mónica (Derramadero);
  - Deacero.
  - Estos polos se calculan por su superficie. Con un solo turno, las plantas pueden pesar menos.

## La red (puntos elegidos juntos)

Cada punto nuevo es el que más suma, ya descontando lo que le quita a los demás. Coordenadas del lado correcto de la calle:

| | Lugar | Sentido | Pasan rumbo a casa | Hogares a 2 km | Coordenadas |
|---|---|---|---|---|---|
| A | Carretera a General Cepeda, entronque de Derramadero | hacia el oriente (a Saltillo) | 12,191 | 815 | 25.26285, -101.09375 |
| B | Entronque Morelos–Saltillo (carr. 54), a 500 m del A | hacia el norte | 11,925 | 1,018 | 25.26706, -101.09105 |
| C | Carretera Saltillo–Monterrey, Ramos Arizpe | hacia el suroeste (a Saltillo) | 13,812 | 2,426 | 25.55521, -100.92728 |
| D | Periférico Luis Echeverría | hacia el sur | 11,998 | 11,478 | 25.43159, -100.97153 |
| — | Calzada Nazario Ortiz Garza | hacia el sureste | 5,374 | 8,213 | 25.47960, -100.98479 |
| — | Calle Otilio González | hacia el sureste | 4,430 | 15,670 | 25.40609, -100.97752 |
| — | Antonio Cárdenas | hacia el noreste | 11,681 | 8,193 | 25.35288, -101.02192 |

**C, D y Antonio Cárdenas son carreteras o periféricos:** solo sirven si hay lateral con entrada legal; el modelo ya les quita la mitad.
**Los de ciudad** (Otilio González, Nazario Ortiz Garza) tienen menos autos pero muchos hogares cerca, y son los primeros que entrarían si Derramadero no se confirma.

| Captura | Lo que conviene | Utilidad neta al mes | Inversión | Recupera |
|---|---|---|---|---|
| 1 % | nada | — | — | no recupera |
| 1.5 % | A con camión | $28,933 | $1.3 M | 45 meses |
| 2 % | **arranque: A–D con camión** | $469,273 | $5.2 M | **11 meses** |
| 2 % | 8 puntos con cocina propia | $751,735 | $12.9 M | 17 meses |
| 2.5 % | 8 puntos con 2 camiones | $1,159,353 | $10.4 M | 9 meses |

Todo es **[E]**: sale del modelo con el plan Dúo ($91.50 de contribución por orden, $242,350 de fijos al mes por punto, $1.3 M por punto).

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
- Las tres cifras se cambian en el tablero y la red se recalcula sola.

## Límites

- Es para saber **dónde ir a contar autos**, no dónde firmar: contar dos semanas, de 11 am a 9 pm, por sentido.
- La competencia está subregistrada en el mapa abierto: 34 locales registrados contra decenas reales sobre los bulevares.
- No se modelan los autobuses de personal de los parques industriales ni el transporte público.
- Las rentas por punto son estimadas por clase de vía.
