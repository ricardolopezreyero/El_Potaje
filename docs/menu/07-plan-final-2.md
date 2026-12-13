# El Potaje · Plan final, segunda vuelta («Dúo»)

12-dic-2026 · Borrador 2 de Claude (`05-encargo-astra-2.md`) → auditoría 2 de GPT-6.3 Astra (`06-auditoria-astra-2.md`, `escenarios-2.json`) → este plan.

## La decisión en una línea

**Casa + Mesa de 2 + Mesa de 4, abierto de 1:00 a 9:00 pm, en el lado derecho de una avenida de regreso a casa.** Meta a comprobar: ~$110 mil de utilidad al mes (Casa: ~$70 mil).

## Las hipótesis de Ricardo, una por una

| Hipótesis | Lo que salió | Qué hacemos |
|---|---|---|
| Subir el volumen por pedido para que el ticket suba solo | **Sola, baja la utilidad** ($41,974 contra $69,587 de Casa): la familia que ya compraba dos combos ahora paga menos y no llega más gente. | Mesas sí, pero **sin descuento real**: la Mesa de 2 cuesta $5 menos que dos Naranja y ahorra una bolsa; la de 4 es el ancla. **Fuera la Mesa de 6.** |
| Avenida principal de regreso a casa | Es la palanca más grande, **junto con la cena**: abrir de 1 a 9 pm vale ~$51 mil al mes más… si llegan las cenas. | Lado derecho en el sentido de regreso, entrar y salir sin vuelta izquierda, antes de que la gente se meta a su colonia. Tres corredores a medir en Torreón–San Pedro (SICT: ~28 mil vehículos diarios por sentido). |
| Quitar a quien no compra grande | **No.** Los individuales son 23 de cada 56 cenas; quitarlos cuesta ~$33 mil al mes. | El Plato de $119 se queda todo el día. |
| Pricing inteligente | Escalera por persona: **Naranja $145 → Mesa de 2 $142.50 → Mesa de 4 $131.25**. | Precios: Mesa de 2 $285 (2 Platos del mismo sabor + 2 aguas), Mesa de 4 $525 (2 charolas de 6, arroz y frijoles de 450 ml, 4 aguas). |
| Hábito: monedero $1,000 → $1,100 | Cuesta ~$13 mil al mes y no está probado que traiga gente. | **No hay monedero.** El beneficio es reservar tu hora, no un descuento. |
| Hábito: recurrentes y «lo de siempre» | Sí, sin descuento: recordatorio voluntario y repetir en un toque a tu hora de siempre. | Ya está en la app (etiquetas «Volver a pedir», hora de siempre); se agrega el recordatorio semanal. |

## Números de Dúo (estimados, a refutar en el piloto)

- 92 comidas + 56 cenas al día; ticket $230.58 → **$887,272 de venta y $109,749 de utilidad al mes**, margen 14.4 %.
- 8 personas escalonadas (4 al abrir, 8 de 2 a 7:30 pm, 4 al cierre). Cuatro tandas del CEDIS: 12:35, 2:45, 4:45 y 7:00 pm.
- Con 92 comidas: **17 cenas** cubren los gastos, **42** superan a Casa, **53** dan $100 mil al mes.
- Lo que lo tumba: si no llegan las cenas (20 cenas → ~$11 mil), o si la bolsa cuesta $17 y no $7.50 (~$52 mil).

Los complementos de la app (salsa, crema, queso) no están en el modelo de Astra: se suman como estimación aparte (~$5.5 mil al mes).

## Cambios a la app (de la auditoría, en orden)

1. Ver el menú sin registrarse; nombre y celular se piden al confirmar el primer pedido.
2. Mesa de 2 y Mesa de 4 arriba, con precio por persona y sabor elegible en la misma tarjeta.
3. La sugerencia de combo calcula la diferencia real (había un error: Plato + torta + agua es +$15, no +$26).
4. Horario 1:00–9:00 pm, lunes a sábado; la Mesa de 4 pide 25 min. Si mañana es domingo, ofrece el lunes con fecha.
5. «Llegué · bahía 1 / bahía 2»; «Listo» no se prende solo con el reloj.
6. Recordatorio semanal voluntario («¿te lo recordamos los martes a las 7:30 pm?»), sin cobro automático.
7. Cerrar sesión borra historial, tarjeta y carrito; la invitación a instalar pasa a la pantalla de «Listo».

Lo que sigue fuera de la demostración: cobro real con token, cupo por cuarto de hora y acuse de cocina en servidor.
