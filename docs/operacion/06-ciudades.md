# Ciudades · dónde abrir El Potaje en cada una

**En vivo:** https://elpotaje.capitaltorreon.com/tablero/#ubicaciones (botones de ciudad arriba del mapa)

Cada ciudad se agrega con la skill **`potaje-ciudad`** (`herramientas/ubicaciones/SKILL.md`):

1. investigar la ciudad;
2. escribir `herramientas/ubicaciones/ciudades/<id>.json`;
3. correr `analizar.py`;
4. revisar los aforos.

El tablero la muestra sin tocar código.

## Las ciudades

| Ciudad | Habitantes | Surtido | Con 1 % de captura | Con 2 % | Documento |
|---|---|---|---|---|---|
| Torreón | 720,848 | CEDIS actual | 1 punto: Carretera Mieleras, 12.4 meses | 8 puntos con el CEDIS: $10.4 M, 11 meses | [03-ubicaciones](03-ubicaciones.md) |
| Saltillo | 1,031,779 (con Ramos Arizpe y Arteaga) | sin CEDIS: camión desde Torreón o cocina propia | no paga | 4 puntos con camión, 11 meses; 8 con cocina, 17 meses | [ciudades/saltillo](ciudades/saltillo.md) |

## El modelo, igual en todas

- **Lo que manda es el regreso a casa de 1 a 9 pm**, en la red real de calles, con saturación. El aforo de la SCT solo sirve para contrastar: lo que pone el modelo debe quedar entre 10 y 35 % del aforo de todo el día.
- **Órdenes al día:**
  - 1 % de los autos que pasan del lado de su casa, más 0.25 % de los hogares a 2 km, con tope de 230.
  - Se descuenta si es carretera sin lateral (la mitad), si hay comida rápida a 400 m o si hay otra sucursal a 2.5 km.
- **Dinero por punto, plan Dúo:**
  - $91.50 de contribución por orden;
  - $242,350 de fijos al mes;
  - 26 días;
  - $1.3 M de inversión.
- **La red se elige junta:**
  - −20 % a cada par a menos de 2.5 km;
  - la mitad de los autos si están en la misma avenida y sentido a menos de 4 km.

## El modelo de negocio para crecer a otra ciudad

1. **Primero se mide la captura real en Torreón**, con el primer punto. El 1 % es un supuesto; todo cambia entre 1 % y 2 %.
2. **Ciudad sin CEDIS: hub y rayos.**
   - Torreón cocina y un camión diario surte hasta ~4 puntos de la otra ciudad. No se invierte en cocina hasta que la ciudad pruebe la captura.
   - Mientras haya 4 puntos o menos, el camión le gana a la cocina propia: no hay inversión de cocina y el costo se reparte entre los puntos.
3. **Cocina propia** cuando la red pide más de un camión, o cuando el tablero la marca como lo que más deja.
   - En Saltillo, con 2 %, eso pasa de 5 puntos en adelante.
4. **Nunca un punto suelto en otra ciudad**: un camión diario para un solo punto se come lo que deja.

## Agregar otra ciudad

Pídele a Claude: «haz lo de Saltillo en <ciudad>». La skill pide:
- los datos con fuente (INEGI, SCT, movilidad, IMSS, rentas, competencia);
- el mapa del estado;
- la corrida: **Torreón tarda ~13 min y Saltillo 66 min**; crece con el número de colonias.

Al terminar, la ciudad aparece sola en el tablero.
