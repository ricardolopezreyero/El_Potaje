# El Potaje · Drive-Thru · Proyecto 2026

**En vivo: https://elpotaje.capitaltorreon.com**

El proyecto completo en una sola página: modelo 3D, planos (A-00 a A-05 y la carta), especificaciones y la decisión con la calculadora.

- `publico/index.html` — el documento, tal cual (se itera aquí).
- `publico/vendor/` — three.js r128 y Chart.js 4.4.1 servidos desde el mismo dominio para que cargue rápido.
- El botón «Descargar HTML» entrega una copia que funciona sola, apuntando otra vez a las librerías públicas.
- La página no se indexa en buscadores (`noindex`); se comparte por liga.

Publicar:

```bash
env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_ACCOUNT_ID npx wrangler deploy
```

Ricardo López Reyero
