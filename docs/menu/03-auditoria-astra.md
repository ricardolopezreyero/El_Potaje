# El Potaje · ¿Abrir en Viñedos? | Dictamen para las socias

1. **Autoricen un piloto de cuatro semanas en Zona Norte, no la obra V4 ni el crédito.**
2. Prueben **Casa**: rojas de queso, verdes de pollo y entomatadas de queso; tres recetas, no seis a elegir.
3. Son 13 renglones de venta: tres Platos, tres órdenes de seis, dos mejoras de combo y cinco extras.
4. Cobren $119 el Plato, $145 con agua, $169 con agua y torta; seis sin guarniciones a $169.
5. Con 120 órdenes diarias y ticket de $183.40, el modelo da $572,194 cobrados y $69,587 operativos al mes.
6. Se cubre la operación con 84 órdenes/día; para recuperar $1.3 millones en 24 meses con arranque hacen falta 116.
7. El guiso gana sólo $748 más al mes si atrae tres órdenes adicionales al día; no lo hagan permanente todavía.
8. Prueben cinco personas, un carril lateral, dos bahías de recogida y entrega a motos por separado.
9. No compren la cámara de 42 m²: primero prueben ruta caliente, calidad del producto y frío de apoyo.
10. **No firmen** sin aforo, pedidos pagados incrementales, cotización integral y plano que permita entrar, recoger y salir.

**Torreón, Coahuila · 12 de diciembre de 2026 · MXN.** Cifras redondeadas para lectura; el [modelo de cálculo](escenarios.json) conserva los promedios sin redondear. Son escenarios de una sucursal nueva, no estados de resultados de las dos actuales. Beneficio operativo antes de financiamiento, depreciación e ISR; no es dinero libre para repartir.

**Cómo leer la evidencia.** **P** = [proyecto V4, mayo de 2026](../../publico/index.html), incluyendo los generadores de planos, la animación y `dCalc`. **F** = fotos de [combos](fotos/menu-combos-actual.jpg) y [semanal](fotos/menu-semanal-actual.jpg). **B** = [borrador y testimonio del dueño](01-borrador-claude.md). **R** = referencia externa enlazada, consultada el 12-dic-2026. **E** = estimación de esta auditoría: todos los costos operativos, porciones, precios nuevos, canastas, ritmos y volúmenes no identificados como P, F, B o R. No recibí tickets, facturas, contratos, aforo, terreno específico ni pruebas de ruta.

## A · Qué negocio construir y qué no autorizar

**Sí a producir una vez en el CEDIS y despachar cerca del cliente.** Aprovecha recetas, compras y marca sin duplicar cocina. Pero requiere capacidad marginal real de enrollado, dos salidas calientes puntuales, producto que no se rompa y un costo de transferencia que pague mano de obra y reparto. Si se ocupa la misma cuadrilla o camioneta que abastece Constitución y Torreón Jardín, medir ventas perdidas allí. La población municipal, el perfil C+ a AB y la supuesta ausencia de competencia de P no prueban compras en una esquina específica.

### A1 · Conciliación de las promesas

| Dónde | Qué falla | Corrección para decidir |
|---|---|---|
| Especificaciones, HUD y A-04 | 280–330 órdenes × $400 sí dan $112–132 mil **diarios**. | A 26 días son **$2,912,000–3,432,000**. Los $280–330 mil mensuales publicados compran sólo 26.9–31.7 órdenes diarias a $400. |
| Decisión y carta A-06 | $400 mil al mes a $400 son 1,000 tickets, 38.46 diarios. La carta junta 300 diarios y $330 mil. | A 300/día el segundo caso exige un ticket de $42.31. Para promediar $400 se necesitan 3.64 Azules de $110 por compra. Contar folios, platos y personas por separado. El deslizador termina en $900 mil: ni siquiera representa la previsión de Especificaciones. |
| Personal A-05 | KPI de $130 mil/día con 300 clientes; “NPS ≥4.5/5”. | Implicaría $433.33 por cliente; Casa cobra en promedio $22,007 **por día**. Medir contribución/hora, exactitud, recompra a 14 días y tiempo p90; llamar a la calificación sobre 5 satisfacción, no NPS. |
| HTML inicial frente a `dCalc()` | Se leen $290 mil de costos, $110 mil de utilidad, PE $224 mil y 11.8 meses antes de ejecutar el cálculo. | El código usa $136 mil comida + $10 mil empaque + $88 mil nómina + $25 mil crédito + $14 mil servicios + $13 mil varios = **$286 mil**. Saldo $114 mil; PE $140 mil / 0.635 = **$220,472**; 11.4 meses simples. A $330 mil: saldo $69,550 y 18.7 meses, no los 23 de la carta. |
| Gráfica y “costo de esperar” | Multiplica la utilidad por la rampa, como si también bajaran los fijos. Se omiten renta explícita, IVA de venta, desglose de ruta, cobro, apps y merma. | Mes 1 de P: 70% × $400 mil × 0.635 − $140 mil = $37,800, no $79,800. Separar deuda del resultado operativo. No presentar utilidades hipotéticas como pérdidas por no abrir. |
| A-04 y Especificaciones | 60 autos/h × 5.5 h = 330 sólo sin horas flojas. Ni 103 ni 180 entregas teóricas/h prueban capacidad de cocina o demanda. | Con 55% en dos horas, 300 pedidos requieren 82.5/h de línea. Ni cobrar antes ni duplicar ventanas resuelve ese cuello. Medir por cuartos de hora. |
| A-04, A-05 y B | Pico 12–14 contra 13–15; sólo entrega contra cajero que cobra de nuevo; 4–5 personas contra 7. | Medir 11–16:30, reforzar 12–15 y una sola autorización de pago por folio. Los turnos A-05 sí suman 46.5 horas-persona, pero varios terminan justo al cierre y el encargado acumula 51 h de presencia en seis días. |

### A2 · El plano no demuestra un drive-thru operable

| Revisión | Hallazgo verificable en P | Cambio exigible al proyectista |
|---|---|---|
| A-00, conjunto | Predio 30 × 26 = 780 m²; fachada a 8 m del lindero. Marquesina desde y = −14 y tableros en −7.5, fuera del predio dibujado. Carriles de 4.2 rotulados 3.8. Dock invade estacionamiento. | No aceptar la esquina sólo por tener dos frentes. Pedir deslinde, accesos autorizables, radios barridos de camioneta y sedán, acumulación, salida y ruta peatonal accesible íntegramente resueltas. Validar uso de suelo, anuncios, protección civil, drenaje y servicios antes del contrato. |
| A-01 y 3D | Carriles perpendiculares a la fachada; la animación avanza de frente y se reinicia, no sale. Columnas x = 3.2 y 9.8 dentro de carriles. Kioscos a unos 3 m en planta, 9.5 m en memoria. | Un carril **paralelo**, conductor del lado de la ventanilla, sombra sin obstáculos, escape y dos bahías fuera de fila. Probar 5 autos × 5.5 m = 27.5 m útiles de cola, no prometer 8–10 en 14.5 m. Tableta con terminal móvil, respaldo en caja y ducto futuro; no dos kioscos. |
| Ventanas y motos | 2.31 + 0.75 por lado = **3.81**, no 3.06 m. La repisa declarada a 1.55 m no se valida con la altura de mostrador de 1.15. El área de motos coincide parcialmente con el dock en A-01 y queda lejos de V-WU. | Probar alcance real con maqueta y distintos vehículos. Entrega lateral cubierta, personal entrega por código, tres lugares de moto separados, sin cruzar cola ni descarga. Quitar las cuatro mesas al inicio. Dimensionar descarga a la camioneta real antes de pagar rampa a 1.10 m. |
| Planta interior | El tabique continuo en y = 8.5 aísla D de C; la mesa de 10 m interfiere con P-1. El sanitario citado no está trazado. El anaquel figura en A y se describe también en B. | Ruta limpia recepción → control → reserva térmica → armado → despacho. Paso independiente para secos y personal, retorno sucio separado, lavamanos exclusivo, lavado y desinfección, sanitario, casilleros, residuos, químicos y evacuación. |
| A-02 y A-03 | A-02 rotula 2.22 y 4.55 m para cubierta. A-03 acota 11 sobre 14 unidades, mezcla profundidades con alturas y coloca zonas bajo el piso; A-A en planta corre este–oeste, no norte–sur. | Rehacer corte, niveles, puertas, gálibos y cuadro de áreas netas. No medir el SVG impreso como plano a escala. El 3D es ilustrativo, no una simulación de colas. |

**Programa de prueba, no plano ejecutivo (E).** Los 35 + 35 + 42 + 28 + 14 de P sí suman 154 m². No son áreas útiles comprobadas: por ejemplo, la franja coloreada de frío mide 13.4 × 3.5 = 46.9 m²; su trama interior, 13.4 × 3.1 = 41.54. Se anuncian 15 módulos, se dibujan 13 en planta y 10 en 3D. Cotizar también **96 m² brutos**, 58 menos, sin asumir que se ahorra ese mismo porcentaje de obra:

| Uso | m² E | Operación |
|---|---:|---|
| A · Despacho y pase | 18 | Una ventanilla de auto, entrega lateral y cuatro posiciones numeradas controladas; POS principal y respaldo móvil. |
| B · Armado y conservación | 24 | Línea de 5 m en lugar de 12 + 10 m. Dos personas a distancia de un giro, un gabinete de reserva y otro de respaldo según pruebas. |
| C · Frío de apoyo | 10 | Espacio para verticales, acceso y separación de lácteos, bebidas y postre, no 10 m² de cámara obligatoria. |
| D · Recepción y seco | 12 | Control por lote, estiba de empaques y acceso sin atravesar refrigeración. |
| Higiene y personal | 12 | Lavado, sanitario y cambio; separar alimentos de limpieza. |
| Circulación, muros e instalaciones | 20 | Verificar claros de servicio, salida, accesibilidad y ventilación. |

**Qué sí necesita la línea.** La cámara V4 financia una carta de 14–18 guisos y varios días de inventario; seis recipientes enteros tampoco exhiben 18 guisos a la vez. Casa necesita **siete posiciones calientes**, no tres ni seis: dos para rollos, tres salsas, arroz y frijoles. Probar cuatro módulos GN 1/1: dos completos para rollos, uno con tres tercios para salsas y otro con dos mitades para guarniciones. Verificar carga, recuperación térmica y frecuencia de cambio; acabados en frío aparte. Cuatro huecos de pase bastarían en promedio: 33/h × 45% digitales × 5 min / 60 = 1.24 pedidos esperando; picos y retrasos exigen reserva térmica, no almacenar en anaquel abierto.

**Frío y reparto.** P calcula bien 300 × 450 g × 4 = 540 kg y 240 L de bebidas, pero eso no determina m², caducidad ni el supuesto 30% extra. Casa implica por día unos 125 Platos incluidos combos, 20 órdenes de seis, 13 vasos, 58 aguas y 22 tortas. Son ~497 rollos, ~70 kg de platos y órdenes de seis antes de merma, más extras; ~29 L de bebida. Para un día más 30% de reserva de fríos, probar 76 botellas, 29 tortas y ~6.5 kg de acabados en sus cajas reales. Medir litros útiles, separación y carga térmica. Si llegan alimentos fríos para varios días, **esta prueba no aplica**: redimensionar por GN, lotes máximos, pasillos y capacidad de regeneración.

P estima $2,400/mes de ahorro de gasolina, pero 8–12 kW continuos serían 5,760–8,640 kWh en 30 días: a sólo $0.42–0.28/kWh respectivamente ya se agotaría ese ahorro, antes de mantenimiento y capital. No es tarifa CFE ni consumo medido. Conciliar con los 15–18 kW de refrigeración en instalaciones y pedir cálculo de demanda. Pasar de 10% de desperdicio a 3% sería **7 puntos o 70% relativo**, no 18%; sin registros no acreditar ahorro ni el supuesto aumento de ticket de 12–18% por vitrinas.

**Condición sanitaria.** Probar dos entregas calientes diarias, 10:30 y 13:15, con frío separado; lotes pequeños, termómetro verificado, registro de salida, recepción, cambio de tanda y cierre. Rotar por primera caducidad, aislar desviaciones y no regresar sobrantes de línea al inventario por rutina. La [NOM-251, 7.2–7.4](https://dof.gob.mx/normasOficiales/3980/salud/salud.htm) establece más de 60 °C en caliente, máximo 7 °C en frío y al menos 74 °C si se recalienta. Meta interna de frío 2–4 °C. La mesa caliente conserva; no dar por hecho que recalienta de forma segura. Si falla la ruta o la textura antes de la siguiente tanda, detener esa venta, ajustar frecuencia o cotizar regeneración validada y sus instalaciones. No vender producto fuera de control.

### A3 · Qué deben ver primero las socias

Cambiar **3D → Planos → Especificaciones → Decisión** por **Decisión → Menú y canales → Operación → Planos → 3D → Anexos**. Abrir con el monto en riesgo, prueba solicitada, umbrales, escenario malo y dependencia de renta. Después A-04 abreviada, A-05 con horarios y costos, A-00 con trayectorias, A-01 con producto y personas, A-03 corregido y finalmente A-02. Dejar carta A-06 como antecedente o retirarla: no aporta evidencia de salud ni de retorno. Unificar la numeración de siete hojas (hoy conviven “de 4”, “de 5” y “de 6”). Las 12–16 semanas de obra no son las 35 de preparación a apertura. Cotizar la cámara **después** de comprobar necesidad, no comprometerla en semanas 9–12.

## B · Auditoría del borrador y carta para la prueba

**Qué dicen realmente las fotos.** En la primera hay cinco diarios: cortadillo y picadillo a $130; chile relleno, enchiladas rojas y entomatadas a $110. Se alternan dos especiales: lunes pollo con rajas y albóndigas; martes mole y pastel de carne; miércoles salpicón ($140) y pescado; jueves lasaña ($110) y pollo en salsa de cacahuate; viernes taquitos ($110) y chicharrón. Los demás especiales son de $130. “Pollo pimiento” no coincide con el contenido: resolver nombre y alérgenos antes de vender.

La segunda foto **no añade 20 platos simultáneos**: vende la elección anticipada de uno de cuatro por día, cinco entregas de lunes a viernes. Incluye variantes fuera de la primera, por ejemplo verdes de pollo con rajas el lunes y pescado al ajillo el viernes. Ni su precio ni sus ventas constan. Conservar el plan en las sucursales; probar que el cliente programe cinco recogidas de Casa sin inventar otro menú. El interés por enchiladas, entomatadas, arroz y frijoles es testimonio B, no ranking cuantificado.

| Decisión B | Veredicto y motivo |
|---|---|
| 3 salsas × 2 rellenos | **Cambiar.** Mantener los cinco componentes, fijar tres parejas. El ahorro no es de tres ollas: baja la lectura, el error y la necesidad de preguntar por relleno. Si una combinación ausente tiene demanda, sustituir la menos rentable antes de ampliar. |
| Plato, seis y familiar | **Mantener dos.** La orden de seis permite compartir sin comprar dos Platos con sus guarniciones. **Quitar familiar** al inicio. $399 contra 2 × $149 + 2 × $39 + 2 × $45 = $466, descuento de $67 y seis recipientes. Con receta $138, merma 7%, primarios $27 y externos app $12.80, deja ~$36 por pedido en app: menos de $10 por cada tres piezas. |
| Guarnición única | **Mantener, corregir volumen.** Refritos, no dos recetas de frijol. Vender 450 ml netos en vaso nominal de 16 fl oz estadounidenses (~473 ml); dos no son un litro. Para reproducir B se presupuestan vasos mayores con 500 ml útiles. |
| Seis licuados embotellados | **Quitar los seis.** Fruta, lácteos, oxidación y seis pronósticos sin datos. Dos aguas de 500 ml hechas en CEDIS, sin licuadora en el punto. Validar agua, vida útil, lote, etiquetado y tratamiento fiscal de bebidas antes de vender; no asumir que el frío basta. |
| Una torta de elote | **Probar una.** Ya aparece como acompañamiento. El ícono Favorito del lunes está en #2, albóndigas, no en #1 con torta. No confundir presencia con venta. Retirar si contribución adicional menos sobrantes y trabajo es negativa. |
| Colores y precios | **Mantener colores, cambiar la promesa.** Azul sube $9 (+8.2%) frente al equivalente. Naranja sube $15 y Morado $29 frente a los colores actuales, pero éstos hoy distinguen guisos, no extras. Escribir qué incluyen. Frente a B, agua en vez de licuado permite bajar $14 y $20. |
| Sacar guisos | **Sí en apertura, no en toda la marca.** Probar un mole de lote limitado en semanas alternas, nunca “lo que haya”. No aceptar cambios de guarnición, salsa partida ni medios sabores. |
| Dos moldes, cuatro o cinco empaques | **Cambiar.** Dos charolas de igual huella no son un solo SKU. Faltan caja del postre, cierre y costo real de una bolsa que no incline el Plato. |
| Entregar en 30 s | **Mantener sólo como meta de ventanilla.** No dejar producto bañado 20 min por costumbre. Cronometrar tanda, armado, fila y entrega por separado. La espera en salsa se decide con prueba de textura y temperatura, no con el reloj solo. |
| Contactless | **Mantener sin promesa universal.** [Banorte](https://www.banorte.com/Personal/Contactless.html) usa $1,000; [HSBC](https://www.hsbc.com.mx/tarjetas-de-credito/contactless/) publica hasta $1,500 sujeto al adquirente. El umbral de $1,000 reportado desde 2025 no es regla para todos. [Apple](https://support.apple.com/es-mx/118627) advierte que emisor o comercio pueden limitar o pedir verificación. No prometer celular ilimitado. Seguir la terminal; chip/NIP, efectivo o enlace confirmado como respaldo. No duplicar el cargo si se pierde conexión. |

### B1 · Menú Casa: 13 renglones, precios finales al público

| Renglones | Producto y porción | Auto y recogida propia | App de reparto | Costo receta E |
|---|---|---:|---:|---:|
| 1–3 | Azul: rojas de queso / verdes de pollo / entomatadas de queso; 3 + arroz rojo 100 g + frijoles refritos 100 g | $119 | $145 | $30 / 35 / 30 |
| 4–6 | Las mismas tres recetas; 6 del mismo sabor, sin guarnición | $169 | $205 | $44 / 54 / 44 |
| 7 | Arroz rojo 450 ml | $39 | $49 | $9 |
| 8 | Frijoles refritos 450 ml | $45 | $55 | $11 |
| 9–10 | Agua de jamaica o limón 500 ml | $32 | $39 | $5 |
| 11 | Torta de elote 90 g | $35 | $43 | $10 |
| 12 | Naranja: un Azul + un agua | $145 | $175 | $37 promedio |
| 13 | Morado: un Naranja + una torta | $169 | $205 | $47 promedio |

Por cada tres: tortillas de maíz 3 × 25 g, relleno cocido 75 g, salsa 90 g, crema 15 g, queso fresco 10 g y cebolla 5 g. Total **470 g con guarniciones** o **540 g por seis sin ellas**. Un solo cucharón calibrado por componente; pesar diez porciones al abrir. Identificar lácteos y alérgenos de cada receta, también huevo, trigo y cacahuate cuando correspondan; no prometer ausencia de trazas. Si se confirma precio distinto por plataforma, publicar sólo donde lo permita el contrato.

**Letrero antes del pedido:** “1 Rojas de queso · 2 Verdes de pollo · 3 Entomatadas de queso”. Debajo: “Plato con arroz y frijoles $119 · con agua $145 · con agua y torta $169”. Franja separada: “6 del mismo sabor, sin guarnición $169”. Al pie, extras con precios. Dos decisiones para el Plato: receta y presentación; tercera sólo si elige agua. No preguntar por cinco extras. Mostrar texto además de color. En app de reparto abrir con Naranja y Morado, luego seis, Azul y extras como complementos. Foto de la porción real, máximo tres selecciones principales, sin notas para sustituciones. En canal propio ofrecer repetir y seleccionar hora de recogida.

**Por qué el orden cambia en app.** Con los costos de C, un Azul de pollo solo deja $50.25 en auto y $26.74 en reparto; un Naranja promedio $66.06 y $37.52; seis de queso $82.98 y $51.09. Sueltos, agua o torta no absorben el empaque exterior medio de reparto. No promoverlos como pedidos independientes. Los listados de Torreón no permiten suponer precio ilimitado: [Vips Cuatro Caminos](https://www.ubereats.com/store/vips-cuatro-caminos/3rdUt4q5S8SvsGFR9N2Abw) mostraba rojas promocionales a $109 y [Master Pollo Cd. Industrial](https://www.ubereats.com/store/master-pollo-cd-industrial/7dM6gVJ2Sr677FofaeIePg) a $100 con arroz y ensalada. No son equivalentes ni muestras de demanda en Viñedos. Probar conversión de $145 antes de subirlo.

### B2 · Compra y prueba de empaque

**Seis formatos más un sello = siete referencias funcionales** comprando vaso y botella con sus tapas; nueve piezas de inventario si ambas tapas se compran aparte. Costos E son presupuestos por unidad puesta en operación, no cotizaciones firmes. Precios R publicados pueden incluir IVA, no necesariamente flete ni existencia. No se descontó un segundo IVA de estos presupuestos.

| Uso | Especificación para muestra | R: referencia mexicana | E: costo usado |
|---|---|---|---:|
| Seis | Bagazo de caña, almeja lisa 22.86 × 22.86 cm; exigir base útil ≥19 × 14 cm y altura útil ≥4 cm | [Packgreen SH-09](https://packgreen.com.mx/products/contenedor-cuadrado-g), $974/200 = $4.87 | $5.50 |
| Plato | Mismo exterior 22.86 × 22.86 cm, tres cavidades; exigir principal ≥14 × 10 cm y dos de ≥150 ml | [Packgreen SH-93](https://packgreen.com.mx/products/contenedor-cuadrado-g-con-divisiones), $964.93/200 = $4.82 | $5.50 |
| Vaso caliente | PP 16 oz, 9.5 × 11.5 × 8 cm, tapa de presión cerrada compatible | [MultiE](https://www.multie.com.mx/product-page/envasesname-3), $51.99/25 = $2.08; reservar $1.92 para tapa y suministro | $4.00 |
| Agua fría | PET 500 ml con taparrosca y evidencia de apertura | [Easydrinks ECO](https://www.easydrinks.com.mx/botellas-pet-biodegradables-vacias/), $1,212/341 con tapas = $3.55 | $4.00 |
| Torta | Cartón kraft, objetivo 13 × 13 × 5 cm | [LEC 9](https://indlec.com.mx/producto/contenedor-9-alimentos/), $350.03/100 sobre pedido; confirmar medida | $3.50 |
| Transporte | Kraft, fondo plano 27.5 × 24 cm, alto 34.5 cm | [Regis](https://www.disenosregis.com.mx/productos/Bolsa-Contenedor-Delivery-Mediano-28x3524-asa-de-papel-pegada-Kraft/) $17; [Base Kraft](https://www.basekraft.mx/catalogo/bolsas-kraft/bolsa-de-papel-kraft-sin-asa) grande $7.09, **sin confirmar el fuelle** | $7.50 meta |
| Cierre | Etiqueta de papel 7 × 3 cm, folio y hora | Estimación sin oferta | $0.50 |

Las medidas internas son **criterios de aceptación**, no datos garantizados por el fabricante. Seis rollos de máximo 3 cm de diámetro y 13 cm de largo ocupan 18 × 13 cm. Probar 30 entregas con cada molde, dos alturas de apilado, frenado, inclinación y moto a 15 y 30 minutos. Exigir cero fugas, cierre íntegro y salsa sin migración; si falla, probar PP para caliente y recalcular. Separar fríos al entregar. La [ley estatal, arts. 150 bis y 156 bis](https://www.congresocoahuila.gob.mx/transparencia/03/Leyes_Coahuila/coa67.pdf) restringe facilitar u obsequiar también poliestireno expandido; prohíbe bolsas plásticas gratuitas y contempla excepción para popotes biodegradables. Política más simple: **sin unicel, sin bolsa plástica, sin popote**. Confirmar disposiciones municipales.

### B3 · Cronómetro para una orden sencilla, sin fila (E)

| Canal | Segundos consecutivos desde llegada | Trabajo previo o simultáneo |
|---|---|---|
| Auto | 0–10 lee; 10–25 confirma y genera comanda; 25–40 paga; 40–60 avanza; **60–66** folio y pago; **66–75** cotejo; **75–86** entrega; **86–90** libera. | Minuto y medio sin cola, 30 s en ventana. De 25–35 tomar charola y rollos; 35–47 lados; 47–56 salsear y terminar; 56–66 cerrar, marcar y pasar. Otro operador concilia el cobro. |
| Prepedido propio | 0–5 avisa bahía y folio; 5–10 verifica pago; 10–16 reúne bolsa y frío; 16–25 lleva, confirma y entrega. | Pago y hora confirmados antes. Iniciar armado ~90 s antes de cita confirmada. No prometer 25 s si llega temprano; dar tiempo real. |
| Repartidor | 0–6 plataforma y folio; 6–15 piezas, bultos y sello; 15–22 entrega lateral; 22–30 confirma retiro en app. | Aceptar sólo con inventario y capacidad; armar cerca de llegada, marcar listo al terminar. Si se retrasa, controlar temperatura y rehacer si no cumple. No exhibir nombres ni dar acceso libre. |

Pedido grande, cobro rechazado o faltante: desviar a bahía y asignar responsable; la fila sigue. Registrar tiempos desde entrada, orden, pago, listo, llegada de repartidor y salida. No confundir los 41 s de armado de un Plato con el ciclo medio de una línea que también repone, limpia y arma pedidos múltiples. No se presupone flotilla esperando ni acceso a Rappi Turbo.

## C · Seis escenarios comparables

**Resultado:** Casa obtiene más contribución por pedido tanto en el carril como en reparto y la mayor utilidad a volumen igual. Con las demandas supuestas, **guiso** obtiene la mayor utilidad total, por apenas $748 mensuales. No hay evidencia para afirmar que tres clientes adicionales acudirán todos los días. Elegiría Casa hasta medirlos. Comparar contribución —lo que queda para pagar fijos— evita elegir sólo por facturación o por tamaño del ticket.

### C1 · Qué se vende y qué se produce

Un SKU de venta es una receta por formato que se cobra, o un combo anunciado como paquete. Azul es el Plato, no otro código. Naranja y Morado son paquetes con modificadores, no cada permutación. Un SKU CEDIS es un componente distinto que se produce o porciona y envía, no cada ingrediente comprado. Los rollos ya incluyen tortilla y relleno. La lista exhaustiva y las unidades por 100 folios de cada canal están en `productos` y `componentes_cedis` del JSON.

| Escenario | Venta / CEDIS | Alcance, riesgo y condición de éxito |
|---|---:|---|
| Hoy (F+B) | 21 / 41 | En la rotación: 15 platos + 2 lados × 3 tamaños; **13 disponibles al día** contando lados. CEDIS E: 12 principales sin chiles ni enchiladas, dos chiles, un rollo, dos salsas, 21 acompañamientos y tres acabados. Trato frijoles de olla y ensaladas distintas por separado. Sin plan semanal por falta de precio, canibalización y calendario de cobro. La complejidad tendría que generar mucha más venta y caber en el pico. |
| Claude (B) | 24 / 17 | 6 Platos + 6 de seis + 2 lados + 6 licuados + torta + 3 paquetes (incluye familiar). CEDIS: 7 calientes + 3 acabados + 6 licuados + torta. Sin recargo en app. Se necesitan venta de licuados y poca caducidad. |
| Claude +20% app (E) | 24 / 17 | Control: mismos folios y unidades, multiplicar sólo precios de reparto por 1.20 y redondear al peso. Mide efecto precio, no simplificación. Riesgo: caída de conversión o restricción contractual. |
| Ultra (E) | 6 / 11 | Sólo dos Platos (rojas de queso y verdes de pollo), dos lados y dos aguas a precios Casa; sin seis, paquetes ni torta. Seis calientes, tres acabados y dos aguas. Gana velocidad; debe compensar la menor compra por visita con frecuencia. |
| Casa + guiso (E) | 14 / 14 | Casa más pollo con mole poblano 150 g + 100 g de cada lado, $139/$169 en app, receta $50. Un solo lote de guiso terminado, mismo toda la semana, sin mejoras de combo. Riesgo: cambiar Platos por mole sin ganar clientes. |
| **Casa (E)** | **13 / 13** | Los 13 de B1. CEDIS: rollos de queso y pollo, roja, verde y jitomate, arroz y refritos, crema, queso, cebolla, jamaica, limón y torta. Depende de repetición, dos rutas y precio aceptado en app. |

**Precios no visibles en F o B, sólo para simular:** Hoy, cuarto/medio/litro $25/45/80 de ambos lados; platos de $110/130/140 en apps $135/159/169, lados +20%. Usar un sábado representativo, no inventar dos especiales. En Claude, $119/159/189/399 son B; $149 por seis es la referencia de su costeo; arroz/frijol de 500 ml $39/45, licuado $49, torta $35 son E. Los seis sabores del borrador se mantienen, sin reemplazarlos por aguas en ese escenario.

### C2 · Canales, demanda y capacidad

Todas las alternativas usan **55% auto espontáneo / 25% prepedido propio / 20% plataformas**, por número de folios. El prepedido se recoge en bahía, no pasa por ventanilla. La comisión sólo afecta a plataformas. Cobro directo efectivo promedio 2% del ticket, incluido el efecto de clientes en efectivo. Precio de menú sin envío ni propina. Tras comisión no significa utilidad ni depósito bancario.

| Escenario | Órd./día | Ticket auto | Propio | App bruto → menos 30% | Ticket ponderado | Contribución por orden: auto / propio / app |
|---|---:|---:|---:|---:|---:|---:|
| Hoy | 96 | $141.57 | $182.14 | $204.83 → $143.38 | $164.36 | $50.89 / 67.16 / 31.07 |
| Claude | 112 | $162.90 | $229.46 | $221.68 → $155.18 | $191.30 | $68.98 / 97.36 / 27.65 |
| Claude +20% | 112 | $162.90 | $229.46 | $266.33 → $186.43 | $200.23 | $68.98 / 97.36 / 52.74 |
| Ultra | 102 | $143.86 | $180.81 | $210.34 → $147.24 | $166.39 | $66.34 / 84.66 / 49.34 |
| Guiso | 123 | $157.77 | $206.52 | $243.08 → $170.16 | $187.02 | $69.30 / 92.60 / 53.41 |
| **Casa** | **120** | **$154.57** | **$202.52** | **$238.76 → $167.13** | **$183.40** | **$70.58 / 94.27 / 55.59** |

**Cómo sale el ticket.** Por cada 100 folios de Casa, no por cada 100 artículos:

| Canal | Azul | Naranja | Morado | Seis | Vasos extra | Aguas extra | Tortas extra |
|---|---:|---:|---:|---:|---:|---:|---:|
| Auto | 60 | 25 | 12 | 12 | 8 | 5 | 4 |
| Propio | 72 | 28 | 14 | 24 | 16 | 10 | 6 |
| App | 60 | 32 | 18 | 22 | 14 | 10 | 6 |

Auto = (60 × 119 + 25 × 145 + 12 × 169 + 12 × 169 + 8 × 42 + 5 × 32 + 4 × 35) / 100 = **$154.57**. No volver a sumar el agua del combo. Recetas Casa 40/40/20 en el orden de B1, lados y aguas por mitades. Guiso sustituye 16/20/18 Azules por 100 folios según canal. Hoy pondera los cinco diarios 12/12/10/20/16% y cada especial 3% en la rotación. No son ventas observadas.

**Prueba de plausibilidad, no pronóstico de Viñedos.** Casa necesita 66 autos, 30 prepagos y 24 repartos por jornada. A 2% de captura hacen falta 3,300 autos **con acceso efectivo** en 5.5 h; a 1%, 6,600. Con 1,500 y 2%, aun consiguiendo los 54 digitales serían 84 pedidos, apenas equilibrio y con mezcla distinta que debe recostearse. Contar sentidos, retornos, entradas y abandonos frente al predio. Las diferencias E son hipótesis contra Casa: Hoy −20% por fricción y saturación, Ultra −15% por surtido, Claude −8 pedidos por complejidad, guiso +3 por recurrencia. También se comparan a 100/día para no hacer depender el ganador de esos supuestos.

| Escenario | Ventana s | Ciclo carril / línea s | Autos DT/h sostenibles con mezcla | Línea total/h | Pico total/h requerido |
|---|---:|---:|---:|---:|---:|
| Hoy | 55 | 96 / 100 | 15 | 28 | 26.4 |
| Claude y control | 35 | 76 / 80 | 19 | 36 | 30.8 |
| Ultra | 24 | 55 / 48 | 33 | 60 | 28.1 |
| Guiso | 35 | 76 / 75 | 21 | 38 | 33.8 |
| Casa | 30 | 66 / 60 | 26 | 48 | 33.0 |

Ciclo = intervalo medio entre salidas de una estación trabajando en paralelo, no tiempo completo de la visita. E: 80% de utilización para admitir variación; línea = parte entera de 2,880 / ciclo de línea. Autos = parte entera del menor entre 2,880 / ciclo de carril y 55% de la capacidad de línea antes de redondear. Pico = 55% del día en dos horas. En Casa, 18.15 autos/h en pico frente a 26 disponibles; **no hay argumento para segundo carril**. Si 70% de los pedidos se concentra en dos horas, Casa requiere 42/h y guiso 43.1/h: éste ya rebasa sus 38. Hoy ni siquiera soporta su equilibrio de 145 diarios a la concentración base.

### C3 · Costos y resultado mensual

**Referencias R para contrastar el costeo, no precios de mayoreo lagunero.** Walmart México publicaba [pechuga deshuesada importada $165/kg](https://www.walmart.com.mx/ip/pechuga-de-pollo-carnes-frescas-sin-hueso-importada-por-kilogramo/00020127400000), [tortilla $13.50/kg](https://www.walmart.com.mx/browse/panaderia-y-tortilleria/tortilleria/tortillas-de-maiz/120010_120118_120302), [arroz $24/kg](https://www.walmart.com.mx/c/ftp/great-value-arroz) y [frijol pinto $26/900 g](https://www.walmart.com.mx/ip/frijol-great-value-pinto-900-g/00750179162452). Ubicación de tienda variable. Con rendimiento de pollo de 75% E, 150 g cocidos cuestan $33 sólo en pollo; para gastar $20 se necesita comprar a $100/kg. No aceptar el $35–40 por seis de B como costo general.

**Escandallo E por seis:** tortilla $2 + pollo $33 o queso $23 + salsa $6 + acabados $6 + aceite $2 + transformación variable CEDIS $5 = **$54 o $44**. Plato = media receta + $8 de lados preparados. De éstos, unos $2 son grano seco (35 g de arroz + 40 g de frijol); el resto cubre sazonado, grasas y elaboración. Aguas $5, torta $10 y licuado $16 antes de envase. Sin doble conteo de ruta o nómina del punto. Sustituir por facturas, peso de salida y minutos por lote; si el CEDIS requiere otra cuadrilla, cargarla como fijo incremental.

**Canales R.** [Uber Eats México](https://merchants.ubereats.com/mx/es/pricing/) publica Lite 25%, Plus 27%, Premium 29%; Uber One añade 3/2/1 puntos y Lite/Plus indican inversión comercial de 5/4%. [DiDi Food México](https://didi-food.com/es-MX/store?trk=public_post_reshare-text) distingue tarifa de servicio de 30% en entrega y 5% en recolección; confirmar ciudad y términos. [Rappi México](https://merchants.rappi.com/es-mx/que-costo-tiene-registrar-mi-negocio-en-rappi) informa porcentaje variable más impuestos al registrarse. No hay oferta de Rappi Turbo aquí. Presupuesto E: 30% efectivo sobre venta bruta de app, sin otra TPV; probar 35% con pauta. Pedir liquidaciones que separen base, IVA acreditable, descuentos, devoluciones y retenciones. La recogida propia del modelo no es la de DiDi.

**Personal.** Cinco en pico: responsable de recepción/temperaturas y relevos 09:45–17:15; dos de armado 10:00–17:00 y 10:30–17:30; caja móvil 10:30–17:00; despacho y canales digitales 10:45–17:15. Pausas escalonadas fuera del pico y relevo de caja con higiene de manos; simular ausencias. Claude suma surtido/fríos; Hoy agrega además apoyo de porcionado. Nómina mensual E = ($17,000 + $12,000 × restantes) × 1.35, carga aproximada de P, por validar con nóminas y mínimos profesionales. [CONASAMI](https://www.gob.mx/conasami/articulos/incremento-a-los-salarios-minimos-para-2027?idiom=es) anunció $348.12 diarios generales desde el 1-ene-2027, frente a $315.04 en 2026. Siete a $10,588.65 mensuales generales ya suman $74,121 **sin** carga, por encima del máximo de $73 mil base de A-05.

**Otros fijos E iguales: $72,000/mes.** Renta u oportunidad del terreno $32,000, servicios $11,500, ruta CEDIS $12,000 (52 viajes a ~$231: verificar chofer, combustible y vehículo), limpieza/mantenimiento $6,000, sistemas/seguros/administración $5,500 y promoción local $5,000. No son cotizaciones de V4: se compara el menú bajo el mismo local compacto para no regalarle ahorro de obra al favorito. Si la carta larga exige V4, Hoy podría ser peor.

| Caso | Receta % sin merma¹ | Merma² | Empaque/folio | Personas / nómina | Contribución/folio | Utilidad si todos venden 100/día |
|---|---:|---:|---:|---:|---:|---:|
| Hoy | 37.11% | 10% | $17.51 | 7 / $120,150 | $50.99 | −$59,568 |
| Claude | 34.56% | 7% | $19.59 | 6 / $103,950 | $67.81 | $349 |
| Claude +20% | 33.02% | 7% | $19.59 | 6 / $103,950 | $72.83 | $13,398 |
| Ultra | 29.22% | 3% | $17.61 | 5 / $87,750 | $67.52 | $15,809 |
| Guiso | 30.96% | 6% | $18.83 | 5 / $87,750 | $71.95 | $27,311 |
| **Casa** | **29.59%** | **4%** | **$18.83** | **5 / $87,750** | **$73.51** | **$31,364** |

¹ Sobre venta sin IVA. ² Fracción del valor producido que se desperdicia, adicional al rendimiento de cocción. Empaque = primarios de cada artículo más bolsa y sello × 1.0/1.1/1.6 por folio de auto/propio/app. Por eso no bastan $6–10 por pedido ni el 2.5% de P: en Casa son 10.27% del cobro bruto.

| Caso | Venta con IVA | Venta sin IVA | Utilidad operativa | Margen¹ | Equilibrio bruto / órdenes día | Meses simples / con arranque |
|---|---:|---:|---:|---:|---:|---:|
| Hoy | $410,244 | $353,659 | −$64,871 | −18.34% | $619,336 / 145 | No recupera |
| Claude | $557,054 | $480,219 | $21,505 | 4.48% | $496,385 / 100 | 60.45 / 67.34 |
| Claude +20% | $583,055 | $502,634 | $36,119 | 7.19% | $483,750 / 93 | 35.99 / 40.40 |
| Ultra | $441,276 | $380,410 | $19,320 | 5.08% | $393,667 / 91 | 67.29 / 74.24 |
| Guiso | $598,088 | $515,593 | $70,335 | 13.64% | $415,259 / 86 | 18.48 / 20.94 |
| **Casa** | **$572,194** | **$493,271** | **$69,587** | **14.11%** | **$398,576 / 84** | **18.68 / 21.15** |

**Cuentas reproducibles.** Tomo 26 días de lunes a sábado como mes promedio y $1.3 M de inversión P para todos. Precios finales; modelo 16% de IVA en venta preparada para llevar ([LIVA, art. 2-A](https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf)), validar por producto con contador. No confundir la separación de IVA con el entero fiscal. Aplicar cada tasa sobre su base, no sobre el promedio de todos los canales.

- Ticket = suma de tickets por canal × peso de órdenes. Casa: 0.55 × 154.57 + 0.25 × 202.52 + 0.20 × 238.76 = **183.3955**. Cobro = 120 × 26 × 183.3955 = **$572,193.96**.
- Contribución unitaria = ticket / 1.16 − receta / (1 − merma) − empaque − costo del canal. Ejemplo app: 238.76 / 1.16 − 52.56 / 0.96 − 23.86 − 71.628 = **$55.59**. En el mes, auto aporta $121,120, propio $73,529, reparto $34,688 antes de fijos. No prorratear renta para decidir una orden incremental con capacidad libre.
- Casa sin IVA $493,270.66 − receta $145,944.24 − merma $6,081.01 − empaque $58,748.82 − apps $44,695.87 − cobros $8,464.15 − nómina $87,750 − otros $72,000 = **$69,586.56** al calcular sin redondeos intermedios (centavo de diferencia al sumar importes mostrados).
- Equilibrio mensual = fijos × ticket / contribución media; órdenes/día = redondeo hacia arriba de fijos / (26 × contribución). Margen = utilidad / venta sin IVA. Recuperación simple = inversión / utilidad positiva, `null` si no recupera. Con arranque E se cobra 60%, 75%, 90% y luego 100% de ventas, sin reducir fijos. Casa: **−$22,148, +$12,252, +$46,653, +$69,587** los primeros cuatro meses. Recuperación desde apertura, sin descuento financiero ni plazo de obra.

### C4 · Dónde cambia la decisión

| Cambio aislado salvo última fila | Utilidad Casa/mes |
|---|---:|
| 75 / 100 / 120 / 145 órdenes diarias | −$16,415 / $31,364 / $69,587 / $117,365 |
| App cobra 35% | $62,137 |
| Reparto sube a 40% sustituyendo auto; propio sigue en 25% | $60,231 |
| Recetas cuestan 10% más | $54,384 |
| Renta $47,000 | $54,587 |
| Sólo se consigue la bolsa compatible a $17 | $35,649 |
| 100/día, app 40% de órdenes y tarifa 35%, receta +10%, renta +$15 mil | **−$17,127** |

**Guiso contra Casa.** Para igualar 120 folios de Casa se requieren 120 × 73.5053 / 71.9464 = 122.60, o **123 diarios** con guiso. Vender 21 moles no equivale a sumar 21 clientes. Si requiere otro operativo cargado ($16,200), hacen falta **132 diarios**. A 123 sin refuerzo la ventaja equivale a menos de $30 al día. Reparto deja $34,688/mes en Casa contra $34,158 con guiso y $16,103 en Claude. El control de precios eleva este último a $30,717 sin cambiar recetas. A igualdad de volumen el mejor prepedido unitario es Claude ($97.36), no Casa ($94.27), pero no paga por sí solo la sexta plaza.

**Disciplina de inversión.** Los $25,000 de crédito de P dejarían ~$44,587 mensuales a régimen y exigirían 97 pedidos/día para cubrir operación y cuota. En los primeros dos meses con cuota se acumularía un faltante cercano a $59,896; fondearlo aparte de depósitos e inventario. No restar amortización y luego exigir recuperar todo el capital con la misma caja. Sin deuda, 24 meses con arranque generan 23.25 × 26 × pedidos/día × contribución − 24 × fijos. Así se obtienen **116 pedidos/día** para $1.3 M y un máximo teórico invertible de **$1,498,075** a 120/día, antes de impuestos, reposición y capital de trabajo. El margen para sobrecostos es pequeño: +20% de obra sobre $1.3 M ya lo rebasa.

Los $1.3 M equivalen a $8,442/m² para 154 m² **si todo fuera edificio**. No hay catálogo que compruebe si incluyen predio, pavimentos y sombra, ingeniería, licencias, conexión eléctrica, frío y calor, POS, fletes, preapertura y contingencia. Pedir tres presupuestos comparables por partida para adaptación y obra nueva, más calendario de desembolsos; sustituir renta si se compra el predio y recalcular capital. No declarar viable la obra por el plazo simple.

### C5 · Piloto de cuatro semanas y decisión

1. **Antes:** dirección consigue punto temporal autorizado en la zona, rutas, muestras y precios por escrito. Finanzas extrae ocho semanas de folios por hora, canal, colonia, piezas, descuentos y costos de ambas sucursales. Sin punto comparable, las pruebas de cocina sí sirven, las de demanda no.
2. **Semanas 1 y 3:** Casa sin promociones extraordinarias, lunes a sábado 11–16:30. **2 y 4:** mismo sitio, horario y pauta, más mole limitado. Comparar mismos días y franjas; contar agotados y rechazos. Medir pago, repetición, costo de lote, sobrantes, fallas de bolsa, temperatura y tiempos p50/p90. Si la diferencia de tres órdenes se pierde en la variación diaria, prolongar, no declarar ganador.
3. **Cada cierre:** separar clientes nuevos de trasladados. Restar la contribución perdida en las dos tiendas, no sólo el número de tickets. En reparto comparar pedido, factura y depósito, incluyendo promociones. Si falta capacidad, limitar cupos por franja antes de desplazar prepedidos propios.
4. **Autorizar sólo si** el promedio incremental normalizado y dos semanas repetibles equivalen al menos a 116 órdenes a $73.51 de contribución, con los fijos modelados y capital total ≤$1.3 M. Recalcular si cambia cualquiera. Metas E: p90 entrada–salida ≤4 min, exactitud ≥99%, merma ≤4%, cero incumplimientos térmicos y sin cola en vía pública. Validar 48/h con prueba de carga aparte.
5. **Si da 84–115**, seguir con recogida de bajo costo y renegociar sitio, empaque o capital; no aprobar V4. **Por debajo de 84**, detener la expansión con estos fijos. Evaluar segunda línea sólo si persiste saturación medida; otro carril por sí solo no arma un solo Plato más.
