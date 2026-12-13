# El Potaje · Drive-Thru · Proyecto 2026

**En vivo: https://elpotaje.capitaltorreon.com**

El proyecto completo en una sola página: modelo 3D, planos (A-00 a A-05 y la carta), especificaciones, la decisión con la calculadora y la propuesta de **menú simple** (https://elpotaje.capitaltorreon.com/#menu).

## Menú simple (dic-2026)

Tres enchiladas fijas, dos formatos, dos guarniciones, dos aguas y una torta de elote: 13 cosas en el menú (hoy 21) y 13 preparaciones en el CEDIS (hoy 41). Proceso: borrador de Claude → auditoría de GPT-6.3 Astra → plan final.

- [Plan final](docs/menu/04-plan-final.md) · [Auditoría de Astra](docs/menu/03-auditoria-astra.md) · [Borrador](docs/menu/01-borrador-claude.md) · [Encargo](docs/menu/02-encargo-astra.md)
- Los escenarios viven en `docs/menu/escenarios.json`; después de cambiarlos: `python3 -I herramientas/menu_datos.py`.

- `publico/index.html` — el documento, tal cual (se itera aquí).
- `publico/vendor/` — three.js r128 y Chart.js 4.4.1 servidos desde el mismo dominio para que cargue rápido.
- El botón «Descargar HTML» entrega una copia que funciona sola, apuntando otra vez a las librerías públicas.
- La página no se indexa en buscadores (`noindex`); se comparte por liga.

Publicar:

```bash
env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_ACCOUNT_ID npx wrangler deploy
```

Ricardo López Reyero
