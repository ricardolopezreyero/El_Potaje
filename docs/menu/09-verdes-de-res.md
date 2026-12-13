# 09 · Verdes de res: en vez de pollo, carne de res

*RLR · El Potaje · 13 de diciembre de 2026*

## Qué cambia
En las enchiladas verdes el cliente elige **🐔 Pollo** o **🥩 Res**. La res es falda deshebrada con la misma salsa verde. En el catálogo (`publico/pedir/catalogo.js`) es el sabor `res`, con `base: 'verdes'`: la salsa extra que se sugiere es la verde y la app la muestra como un cambio dentro de Verdes, no como un cuarto sabor.

## Precios (sobreprecio en `RES`)
| Formato | Pollo | Res | Diferencia |
|---|---:|---:|---:|
| Plato (3 + arroz + frijoles) | $119 | $144 | +$25 |
| Orden de 6 | $169 | $214 | +$45 |
| Paquete de 8 | $209 | $269 | +$60 |
| Paquete de 16 / Para la casa | — | — | +$60 por cada charola de res |
| Comida para 2 | $285 | $335 | +$50 |
| Comida para 4 | — | — | +$45 por cada orden de 6 de res |

Los combos se calculan solos con estos precios.

## Costo (estimado: confirmar con el proveedor)
- Cada pieza lleva 25 g de relleno cocido (auditoría del menú: 75 g por cada 3).
- Pechuga ≈ $130/kg que rinde 70 %, o sea ≈ $186 por kg cocido: **$4.64 por pieza**.
- Falda ≈ $220/kg que rinde 55 %, o sea ≈ $400 por kg cocido: **$10.00 por pieza**.
- Diferencia: **+$5.36 por pieza**. En un plato son +$16 de costo por +$25 de precio. La res deja unos $9 más por plato, pero su margen en porcentaje es menor.

**Fuentes.** Profeco reportó pechuga entre $95 y $162/kg según el mercado (notas de Milenio y El Imparcial). Soriana Torreón anunció bistec de res a $179.90/kg en julio de 2026 (El Siglo de Torreón). No encontramos un precio publicado de la falda: **los $220 son un estimado**.

## Lo que sube el ticket (sin exagerar)
Si 35 % de quienes piden verdes las cambian a res, el ticket promedio sube unos **$2 a $5 por pedido (1 a 2 %)**. Lo que puede mover más la aguja son **clientes nuevos**, los que hoy no piden por no querer pollo ni queso. Eso no se puede saber antes. Se mide en el tablero: en «Historial» están el porcentaje de verdes que se piden de res y el ticket con res contra el ticket sin res.

## En el CEDIS
- La res se cuece, se deshebra y se rotula aparte del pollo.
- «Cuánto producir» separa las verdes de res y los kilos de res deshebrada.
- «Compras» calcula los kilos de falda.
