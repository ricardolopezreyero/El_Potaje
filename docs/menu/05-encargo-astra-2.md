# Encargo 2 para GPT-6.3 Astra · Más rentabilidad

12-dic-2026. Es la segunda vuelta: ya auditaste el proyecto (`03-auditoria-astra.md`, `escenarios.json`) y de ahí salió el menú «Casa» (`04-plan-final.md`), la pestaña «Menú simple» de `publico/index.html` y una app de pedidos de demostración en `publico/pedir/index.html` (léela: es lo que el cliente usaría).

## Lo que pide el dueño del proyecto ahora (en sus palabras, resumidas)

- «Quiero mucha más rentabilidad. A lo mejor no es un buen negocio, pero la comida hecha de forma eficiente siempre lo es. Hay que volverlo muy, muy negocio.»
- «A lo mejor hay que **aumentar los volúmenes por pedido para que el ticket suba de forma natural**. Con eso vamos a quitar a muchas personas que no van a poder ir, y está correcto, pero vamos a maximizar.»
- «Tiene que estar **siempre en una avenida principal por donde la gente va de regreso a su casa, no de ida al trabajo**. Con eso se maximiza la cantidad de carros que pasan por su comida y se van a la casa.»
- «La combinación de productos y el pricing tienen que ser **espectacularmente inteligentes**.»
- «Quiero que la gente meta El Potaje en su día a día y que se le haga incómodo ir a otro lado, por lo conveniente y cómodo que es, porque pensamos en absolutamente todo.»
- «Revisa todos los pensamientos y razonamientos que hemos hecho.»

## Borrador 2 de Claude (hipótesis para que las audites, no conclusiones)

1. **La unidad de venta es la casa, no la persona.** Formatos que suben el ticket solos:
   - «Mesa de 2»: 6 enchiladas + arroz + frijoles + 1 L de agua. ~$279.
   - «Mesa de 4»: 12 enchiladas (puede ser 6 y 6 de dos sabores) + arroz 900 ml + frijoles 900 ml + 2 L de agua. ~$489.
   - «Mesa de 6»: 18 enchiladas + guarniciones grandes + 3 L de agua + torta de elote entera. ~$699.
   - Precio por persona que baja al crecer la mesa (se muestra en el letrero y en la app). El Plato individual se queda solo como entrada, o se quita en la cena: evalúa.
2. **Dos «regresos a casa»: la comida y la cena.** En Torreón mucha gente regresa a comer 14:00–16:00 (salida de colegios y oficinas) y otra vez de 18:30 a 21:00. Las enchiladas y entomatadas también son cena. Hipótesis: el horario debería ser algo como 13:00–21:00, no 11:00–16:30 del proyecto ni 11:00–20:00 de la app. Evalúa curvas, plantilla y producción para dos picos.
3. **Ubicación:** avenida principal con flujo de regreso a las colonias (Zona Norte/Viñedos y similares), **del lado derecho en el sentido de regreso** (entrar y salir sin dar vuelta a la izquierda ni en U), antes del punto donde la gente se mete a su colonia, con fila fuera de la avenida. Propón cómo medir y comparar sitios (aforo por sentido y por hora, velocidad, semáforos, acceso), y si puedes, avenidas candidatas de Torreón con fuente.
4. **Hábito (que se vuelva incómodo ir a otro lado):**
   - «Lo de siempre a la hora de siempre»: la app propone el último pedido y la hora habitual; un toque.
   - Pedido recurrente: «cada martes y jueves a las 7:30 pm», se cobra solo; con un pequeño beneficio.
   - Monedero prepagado: cargas $1,000 y recibes $1,100 (flujo de caja por adelantado y amarre).
   - Recordatorio a la hora en que suele pedir.
   - Planes semanales para la casa (hoy existe «arma tu menú semanal» en las sucursales).
5. **Pricing inteligente:** ancla (Mesa de 6 primero), señuelo, precio por persona, precios redondos, diferencia ventanilla/app, sin descuentos sobre el producto central, cobrar el extra que sube margen (aguas, torta), no regalar el familiar como en el borrador 1.
6. **Producción:** la demanda recurrente y prepagada permite cocinar a pronóstico y bajar merma.
7. **Lo que podría estar mal en todo esto:** dímelo.

## Lo que te pido

### A · Revisa todo el razonamiento acumulado
Las dos rondas, la propuesta, la app y el borrador 2. ¿Qué supuestos clave están mal o sin sustento? ¿Qué palancas de rentabilidad no hemos visto? Ordena las palancas por impacto en utilidad mensual y por esfuerzo.

### B · Escenarios nuevos con cuentas (mismo modelo que la ronda 1, para que se comparen)
Como mínimo:
1. **Casa** (ronda 1, línea base).
2. **Mesas** — formatos por casa con precio por persona decreciente.
3. **Regreso a casa** — Mesas + ubicación en la avenida correcta + horario de dos picos.
4. **Hábito** — lo anterior + recurrentes, monedero y «lo de siempre».
5. **Tu óptimo** — el que tú recomiendes, con productos, formatos, porciones, precios ventanilla/app, horario y plantilla exactos.
Para cada uno: SKU, ticket por canal, órdenes por día y por franja (comida/cena), mezcla de formatos, costo de comida, empaque, merma, comisiones, personal y nómina, fijos, venta, utilidad, margen, equilibrio, recuperación de $1.3 M, y riesgos. Marca qué es supuesto tuyo.

### C · El sistema de precios
Una tabla final de precios (ventanilla y app) de cada producto y formato, con el porqué de cada número (ancla, señuelo, precio por persona, margen por pedido), y qué NO hacer.

### D · Ubicación
Criterios medibles, cómo contar el flujo de regreso, y candidatos si encuentras datos públicos. Di qué cambia en el edificio si el pico fuerte es la cena.

### E · La app
Revisa `publico/pedir/index.html` y di exactamente qué cambiar para subir frecuencia y ticket sin agregar pantallas ni clics (orden del menú, formatos por casa, hora sugerida, recurrentes, monedero, avisos). Lista concreta, en orden de prioridad.

## Entregables (en `docs/menu/`)
1. `06-auditoria-astra-2.md` — empieza con la recomendación final en 10 líneas.
2. `escenarios-2.json` — **misma estructura que `escenarios.json`** (mismos campos por escenario y en `supuestos_globales`, `menu_recomendado`, `empaques`, `flujo`, `cambios_al_edificio`, `numeros_que_no_cuadran`), más estas llaves nuevas:
   - `franjas`: por escenario, órdenes y ticket en comida y en cena.
   - `precios`: lista con `nombre`, `contenido`, `personas`, `precio`, `precio_plataformas`, `precio_por_persona`, `costo_comida`, `costo_empaque`, `porque`.
   - `palancas`: lista con `palanca`, `impacto_utilidad_mes`, `esfuerzo` (bajo/medio/alto), `como`.
   - `ubicacion`: `criterios` (lista) y `candidatos` (lista con `nombre`, `por_que`, `fuente`).
   - `app_cambios`: lista con `prioridad`, `cambio`, `por_que`.
   - `habito`: lista de mecanismos con `nombre`, `como_funciona`, `efecto_esperado`, `riesgo`.
   Que el JSON sea válido y que las cuentas cuadren.

Busca en la web lo que puedas verificar (aforos de Torreón, precios de competidores para llevar, costos) y cita la fuente. No modifiques nada fuera de `docs/menu/`.
