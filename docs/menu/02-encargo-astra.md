# Encargo para GPT-6.3 Astra · Auditoría de El Potaje

Eres el auditor de un negocio de comida casera para llevar en Torreón, Coahuila, México. Trabaja en español de México. Sé concreto, con cuentas, y di con honestidad lo que no sabes.

## Lo que tienes en este directorio

- `publico/index.html` — el proyecto actual: un drive-thru nuevo de El Potaje en Zona Norte/Viñedos (modelo 3D, planos A-00 a A-05, memoria descriptiva, personal, carta, especificaciones y la pestaña «Decisión» con una calculadora financiera). Léelo completo: es el modelo de negocio que vas a auditar.
- `docs/menu/fotos/menu-combos-actual.jpg` y `menu-semanal-actual.jpg` — el menú que usan hoy (también van adjuntas como imágenes).
- `docs/menu/01-borrador-claude.md` — el borrador de Claude con el problema (en palabras del dueño del proyecto) y una propuesta de menú simple. **Léelo primero.**

## Lo que te pido

### Parte A · Auditoría del modelo de negocio y del proyecto actual
1. ¿El modelo de negocio del drive-thru (CEDIS + punto sin cocina, doble carril, cámara fría de 42 m², 7 colaboradores, horario 11:00–16:30, inversión $1.3 M) tiene sentido? ¿Qué sobra, qué falta?
2. Revisa la **composición y el acomodo** del proyecto: el programa del edificio (zonas, m²), el flujo de carriles, kiosco, ventanillas, anaquel de pre-pedidos, cámara fría, mostrador de 12 m con 6 chafers. ¿Está dimensionado para el menú simple que se busca o para el menú de 14–18 platillos que plantea la memoria? Di qué cambiarías (por ejemplo, ¿hace falta una cámara de 42 m² con un menú de 6 SKU calientes?).
3. Encuentra los números que no cuadran (el borrador ya señala algunos) y propone números realistas: órdenes por día, ticket promedio, venta mensual, costos, utilidad, punto de equilibrio, recuperación.
4. ¿El orden del documento (pestañas y hojas) es el correcto para convencer a las socias de tomar la decisión? ¿Qué movería?

### Parte B · Auditoría del borrador de menú de Claude
Critícalo sin piedad. Para cada decisión (6 enchiladas 3×2, guarniciones en un solo tamaño, 6 licuados embotellados, 1 postre, combos y precios, sacar los guisos, empaques, flujo de 30 s, pago sin contacto) di si la mantienes, la cambias o la quitas, y por qué.

### Parte C · Escenarios (lo más importante)
Construye **al menos 5 escenarios** comparables y encuentra **la cantidad de productos y los productos correctos** que maximizan la rentabilidad del drive-thru y de los pedidos por plataforma. Como mínimo:
1. **Hoy** — el menú actual (línea base).
2. **Borrador de Claude** — tal cual.
3. **Ultra simple** — solo enchiladas + arroz + frijoles + 2 bebidas.
4. **Simple + guiso de la semana**.
5. **Tu escenario óptimo** — el que tú recomiendes, con el número exacto de SKU, cuáles, formatos, porciones y precios.

Para cada escenario, con supuestos explícitos (y marca cuáles son estimados tuyos y cuáles vienen del proyecto o de una fuente):
- SKU visibles al cliente y SKU que produce el CEDIS (salsas, rellenos, guarniciones…).
- Ticket promedio por canal (drive-thru, recoger con pre-pedido, plataformas con su comisión).
- Tiempo en ventanilla por orden y autos por hora sostenibles.
- Órdenes por día realistas en Zona Norte de Torreón.
- Costo de comida %, costo de empaque por orden (sin unicel), merma %, comisión de plataformas.
- Personal necesario y nómina.
- Venta mensual, utilidad mensual, margen, punto de equilibrio, meses para recuperar $1.3 M.
- Riesgos y qué tendría que ser cierto para que funcione.

Incluye también:
- **Precios** recomendados para cada producto y combo (compáralos con lo que cobran hoy, $110–$140).
- **Empaques exactos**: medidas de la charola para 6 enchiladas, del Plato de 3 compartimentos, del vaso de guarnición, material (bagazo, PP, cartón…), costo aproximado por pieza en México, y cuántos empaques distintos en total.
- **El flujo de servicio segundo a segundo** para drive-thru, pre-pedido y repartidor.
- **El acomodo del menú** en el letrero y en la app (qué va primero, cuántas decisiones toma el cliente).
- Pago sin contacto: el límite general sin NIP en México se reporta en $1,000 desde 2025 (varía por banco; billeteras del celular sin tope). Considéralo.
- Bolsas: Coahuila prohíbe dar bolsas de plástico y popotes.

Si puedes buscar en la web, verifica precios de insumos y empaques en México y comisiones de Rappi/Uber Eats/DiDi Food; cita la fuente. Si no puedes, dilo y usa rangos.

## Entregables (escríbelos en `docs/menu/`)
1. `03-auditoria-astra.md` — la auditoría completa (Partes A, B y C) con tu recomendación final al principio, en 10 líneas.
2. `escenarios.json` — los escenarios en datos, para una página interactiva. Estructura sugerida (puedes ampliarla):
```json
{
  "supuestos_globales": { "dias_al_mes": 26, "inversion": 1300000, "...": "..." },
  "escenarios": [
    {
      "id": "hoy", "nombre": "...", "resumen": "...",
      "sku_cliente": 0, "sku_cedis": 0,
      "productos": [ { "nombre": "...", "formato": "...", "precio": 0, "costo_comida": 0, "costo_empaque": 0 } ],
      "mezcla_canales": { "drive_thru": 0.0, "pre_pedido": 0.0, "plataformas": 0.0 },
      "ticket_promedio": 0, "segundos_ventanilla": 0, "autos_hora": 0, "ordenes_dia": 0,
      "costo_comida_pct": 0, "empaque_por_orden": 0, "merma_pct": 0, "comision_plataformas_pct": 0,
      "personal": 0, "nomina_mes": 0, "otros_fijos_mes": 0,
      "venta_mes": 0, "utilidad_mes": 0, "margen_pct": 0, "punto_equilibrio_mes": 0, "meses_recuperar": 0,
      "riesgos": ["..."]
    }
  ],
  "recomendado": "id",
  "menu_recomendado": { "secciones": [ { "titulo": "...", "productos": [ { "nombre": "...", "descripcion": "...", "precio": 0 } ] } ] },
  "empaques": [ { "nombre": "...", "medidas": "...", "material": "...", "costo_pieza": 0, "uso": "..." } ],
  "flujo": [ { "canal": "...", "pasos": [ { "segundos": 0, "paso": "..." } ] } ],
  "cambios_al_edificio": [ "..." ],
  "numeros_que_no_cuadran": [ { "dice": "...", "deberia": "...", "por_que": "..." } ]
}
```
Que el JSON sea válido y que las cuentas cuadren (venta = órdenes × ticket × días, etc.).

No modifiques `publico/` ni nada fuera de `docs/menu/`.
