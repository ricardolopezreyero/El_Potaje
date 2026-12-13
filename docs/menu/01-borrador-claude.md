# El Potaje · Menú simple para máxima rentabilidad
## Borrador 1 (Claude), para que Astra 6.3 lo audite

Fecha: 12-dic-2026 · Autor del encargo: Ricardo López Reyero

---

## 0. El problema, en palabras de Ricardo

- El Potaje lleva 30 años en Torreón: cocina central (CEDIS) + 2 sucursales (Constitución y Torreón Jardín). Comida casera para llevar, muy rica.
- Hoy tienen **demasiados platillos y cambian todos los días** (ver `fotos/menu-combos-actual.jpg` y `fotos/menu-semanal-actual.jpg`): 5 «diarios» + 2 guisos por día, y un «arma tu menú semanal» con 20 opciones. Combos Azul $110, Naranja $130, Morado $140.
- Es ultra personalizado y poco recurrente: no escala, no es rentable. «No le dicen que no a nada».
- **Lo que más venden: enchiladas (rojas, verdes), entomatadas, frijoles y arroz.**
- Frijoles y arroz se venden en ¼, ½ y 1 litro. Usan **unicel** en cantidad.
- Lo rentable es que la gente **pase y se lleve su comida en el menor tiempo posible**: pide en la app (o en la ventanilla), paga, recoge.
- Visión: El Potaje debe ser **el lugar más eficiente de todo Torreón** para comida para llevar. Variedad simple, eliges fácil, todo es rápido. Funciona para drive-thru, para recoger y para todas las plataformas (Rappi / Rappi Turbo, Uber Eats, DiDi Food): «hagan una base de repartidores aquí; piden, ya está preparado, empacamos y mandamos».
- Pago: tocar la tarjeta (contactless) para compras chicas; arriba del límite, tarjeta + NIP.

El proyecto arquitectónico actual (drive-thru V4, Zona Norte, en `publico/index.html`) dice lo contrario: planea **ampliar la carta a 14–18 platillos** gracias a la cámara fría. Este borrador lo voltea.

---

## 1. La tesis

**Un producto estrella, tres salsas, dos rellenos, dos guarniciones, seis bebidas, un postre.**
Todo lo demás (los 30 años de guisos) se queda en las sucursales actuales, o regresa como «el guiso de la semana» solo si los números lo justifican.

El cliente debe poder decidir en menos de 10 segundos y el equipo debe poder entregar en menos de 30.

---

## 2. El menú propuesto (drive-thru y plataformas)

### 2.1 Enchiladas: 6 tipos = 3 salsas × 2 rellenos

|             | Queso | Pollo |
|-------------|-------|-------|
| **Rojas** (guajillo)      | Rojas de queso | Rojas de pollo |
| **Verdes** (tomate verde) | Verdes de queso | Verdes de pollo |
| **Entomatadas** (jitomate) | Entomatadas de queso | Entomatadas de pollo |

Por qué así: la cocina solo prepara **3 salsas y 2 rellenos**, pero el cliente ve **6 opciones**. Cada combinación sale de los mismos insumos. Encima, iguales para todas: crema, queso fresco desmoronado, cebolla.

Formatos (todo en múltiplos de la misma charola):
- **Plato** — 3 enchiladas + arroz + frijoles, en charola de 3 compartimentos.
- **Orden de 6** — 6 enchiladas en la charola estándar (caben 6 en fila).
- **Charola familiar** — 12 enchiladas (2 charolas de 6) + arroz 1 L + frijoles 1 L.

### 2.2 Guarniciones: 2, en un solo tamaño a la carta

- Arroz rojo y frijoles (de la olla o refritos; escoger UNO).
- Dentro del Plato van en compartimento.
- A la carta: **un solo vaso de ½ L (16 oz)**. Se elimina el ¼. El litro se reemplaza por «2 vasos de ½ L» o solo existe dentro de la Charola familiar.

### 2.3 Bebidas: 6 licuados fijos, embotellados en CEDIS

Fresa, plátano, mango, choco-plátano, avena-manzana, papaya-naranja (por definir con temporada y costo).
Se hacen en el CEDIS en botella de 500 ml, viven en la vitrina fría, el cliente o el empleado solo los toma. **No se licúa en el punto de venta** (licuar en ventanilla mata la velocidad).

Pregunta abierta: ¿6 licuados, o 4 licuados + agua de jamaica + horchata (más margen, menos merma)?

### 2.4 Postre: 1

Torta de elote (ya la hacen, ya es «Favorito» en su menú). Porción individual en empaque de cartón. Es el «¿le agrego una torta de elote?» de la ventanilla.

### 2.5 Combos (se conservan los colores que ya tienen)

| Combo | Qué lleva | Precio tentativo |
|-------|-----------|------------------|
| **Azul** | Plato (3 enchiladas + arroz + frijoles) | $119 |
| **Naranja** | Plato + licuado | $159 |
| **Morado** | Plato + licuado + torta de elote | $189 |
| **Familiar** | 12 enchiladas + arroz 1 L + frijoles 1 L | $399 |

Precios a validar contra costo real y contra los combos actuales ($110–140).

### 2.6 Lo que sale del drive-thru

Mole, picadillo, cortadillo, chile relleno, lasaña, salpicón, pescado, pollo con rajas, albóndigas, taquitos, chicharrón, pastel de carne, etc. Todos ricos, pero cada uno es un guiso más en el CEDIS, una bandeja más en el mostrador, una decisión más para el cliente y una merma más.

Opción a evaluar: **un solo «guiso de la semana»** (mole los martes, por ejemplo), en el mismo formato de Plato. Solo si aporta ticket o tráfico que las enchiladas no dan.

---

## 3. Empaque (adiós unicel)

Ojo: Coahuila ya prohíbe que los comercios den bolsas de plástico y popotes; no encontré que prohíba el unicel, pero se ve mal y es caro para la marca.

- **Charola estándar** de fibra de bagazo de caña (o PP para microondas), del tamaño exacto para 6 enchiladas enrolladas en fila; **la misma charola con 3 compartimentos** para el Plato. Dos moldes en total.
- **Vaso de ½ L** de papel con tapa para arroz y frijoles (o de fibra; que aguante caldo de frijol caliente sin escurrir).
- **Botella** de 500 ml para licuado (PET reciclable o vidrio retornable con depósito; evaluar).
- **Bolsa de papel kraft con fondo plano** al tamaño de 2 charolas (sin plástico por ley).
- Total de empaques distintos: 4 o 5 (hoy son muchos más).

---

## 4. La operación (el flujo de 30 segundos)

1. **El CEDIS** cocina las 3 salsas, los 2 rellenos, arroz, frijoles, licuados y tortas de elote. Las enchiladas llegan enrolladas y rellenas, sin salsa, en bandejas GN; las salsas, calientes aparte.
2. **En el punto** (sin cocinar, como dice la memoria del proyecto): bandeja de enchiladas en baño maría; al pedido, 6 a la charola, salsa con cucharón de porción, crema, queso, cebolla, tapa. Meta: 20–30 s por orden.
3. **En el pico (13:00–15:00)**: se pre-arman las 3 o 4 combinaciones que más salen, según la venta de la semana anterior, con vida máxima en caliente de 20 minutos.
4. **Canales**:
   - Carril 1: pide y paga en el kiosco o con quien toma la orden en tableta; ventanilla solo entrega.
   - Carril 2 / app: pre-pagado; dice su nombre o número; entrega en 15 s.
   - Repartidores (Rappi, Uber Eats, DiDi): **base de repartidores** con anaquel o lockers numerados; nunca pasan por ventanilla.
5. **Pago**: tocar la tarjeta o el celular. Ojo: el límite general en México para pagar con tarjeta sin NIP subió a **$1,000** (no $1,500) a inicios de 2025, y depende del banco; las billeteras del celular (Apple Pay / Google Pay) no tienen ese tope. Con un ticket de $120–$400, casi todo cae abajo del límite. Efectivo: aceptarlo, pero empujar el pago digital.

---

## 5. Números de arranque (a validar por Astra)

Costo de comida estimado por orden de 6 enchiladas: tortilla ~$5, relleno ~$15–20, salsa ~$5, crema/queso/cebolla ~$8, aceite ~$2 → **~$35–40**. Vendida a ~$149 → costo de comida ~25 %.
Empaque sin unicel: ~$6–10 por orden (vs ~$2 de unicel).

Supuestos del proyecto actual que **no cuadran entre sí** (para que Astra los revise):
- Especificaciones: 280–330 órdenes/día × ticket $400 = $112,000–$132,000 al día, pero la misma tabla dice venta mensual $280,000–$330,000 (eso son ~3 días de venta, no un mes).
- La calculadora usa $400,000 al mes. Con ticket de $400 son ~1,000 órdenes al mes, ~38 al día: muy lejos de 300 al día.
- Ticket de $400 se ve alto para un drive-thru de comida casera (sus combos cuestan $110–140).

---

## 6. Lo que le pido a Astra

Ver `02-encargo-astra.md`.
